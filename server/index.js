import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { whmcs, isLive, signSession, verifySession } from './whmcs.js';
import * as demo from './demoData.js';
import * as staff from './demoStaff.js';
import * as reseller from './demoReseller.js';
import * as hr from './demoHr.js';
import * as biz from './demoBiz.js';
import { salesFor } from './demoSales.js';
import * as web from './demoWeb.js';
import * as tickets from './tickets.js';
import * as wadmin from './whmcsAdmin.js';
import { securityHeaders, httpsOnly, rateLimit, isEmail, isIsoDate, isId, isNumericId, text, inRange } from './security.js';

const TICKETS_LIVE = tickets.isTicketsLive();

// Roles the single app serves. `portal` roles use the mobile client shell;
// `console` roles use the desktop staff console.
const ROLES = {
  client:    { kind: 'portal',  label: 'Client' },
  reseller:  { kind: 'portal',  label: 'Reseller' },
  employee:  { kind: 'portal',  label: 'Employee' },
  support:   { kind: 'console', label: 'Shift Support' },
  sales:     { kind: 'console', label: 'Sales' },
  marketing: { kind: 'console', label: 'Marketing' },
  billing:   { kind: 'console', label: 'Billing Ops' },
  hr:        { kind: 'console', label: 'HR' },
  admin:     { kind: 'console', label: 'Admin' },
  clevel:    { kind: 'console', label: 'C-Level' },
};
const STAFF_ROLES = new Set(['support', 'sales', 'marketing', 'billing', 'hr', 'admin', 'clevel']);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable('x-powered-by');
// Trust the proxy's client address only when told how many proxies sit in front.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
app.use(httpsOnly);
app.use(securityHeaders);
app.use(express.json({ limit: '20kb', strict: true, type: 'application/json' }));
// Every API call is rate limited per address; sign-in far more tightly.
app.use('/api/', rateLimit({ windowMs: 60_000, max: 300 }));
const loginByIp = rateLimit({ windowMs: 15 * 60_000, max: 20, message: 'Too many sign-in attempts. Try again in a few minutes.' });
const loginByEmail = rateLimit({ windowMs: 15 * 60_000, max: 8, key: (req) => 'e:' + String(req.body?.email || '').toLowerCase(), message: 'Too many sign-in attempts for this account. Try again in a few minutes.' });

const LIVE = isLive();
console.log(
  LIVE
    ? `[shinjiru] LIVE mode - proxying ${process.env.WHMCS_API_URL}`
    : '[shinjiru] DEMO mode - serving sample data (set WHMCS_* in .env for live)',
);

// --- auth middleware ---------------------------------------------------------
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const session = verifySession(token);
  if (!session || !ROLES[session.role]) return res.status(401).json({ error: 'Not authenticated' });
  req.session = session;
  next();
}

// Guard that a session belongs to a staff (console) role.
function staffOnly(req, res, next) {
  if (!STAFF_ROLES.has(req.session.role)) return res.status(403).json({ error: 'Staff access required' });
  next();
}

// Guard that only the listed roles may pass. Access is decided here, on the
// server; hiding a screen in the app is never the control.
const only = (...roles) => (req, res, next) => (roles.includes(req.session.role) ? next() : res.status(403).json({ error: 'Not permitted for this role' }));
const ACCESS = {
  tickets: ['admin', 'clevel', 'support', 'sales', 'billing'], sales: ['admin', 'clevel', 'sales'], clients: ['admin', 'clevel', 'sales', 'billing'],
  billing: ['admin', 'clevel', 'billing'], marketing: ['admin', 'clevel', 'marketing'], network: ['admin', 'clevel', 'support'],
  web: ['admin', 'clevel', 'marketing'],
  people: ['hr', 'admin', 'clevel'], shifts: ['admin', 'clevel', 'hr', 'support'],
};

// Guard for the reseller portal (resellers, plus staff for oversight).
function resellerOnly(req, res, next) {
  if (req.session.role !== 'reseller' && !STAFF_ROLES.has(req.session.role)) {
    return res.status(403).json({ error: 'Reseller access required' });
  }
  next();
}

// --- meta --------------------------------------------------------------------
app.get('/api/meta', (_req, res) => {
  res.json({
    mode: LIVE ? 'live' : 'demo',
    billingHost: 'billing.shinjiru.com.my',
    dataSources: { billing: LIVE ? 'live' : 'demo', tickets: TICKETS_LIVE ? 'live' : 'demo' },
    roles: Object.entries(ROLES).map(([id, r]) => ({ id, ...r })),
  });
});

// --- login -------------------------------------------------------------------
app.post('/api/auth/login', loginByIp, loginByEmail, async (req, res) => {
  const { email, password } = req.body || {};
  if (!isEmail(email) || typeof password !== 'string' || !password || password.length > 256) return res.status(400).json({ error: 'Email and password required' });

  if (!LIVE) {
    // Demo mode: accept any credentials, return the demo client in the chosen role.
    const role = ROLES[req.body?.role] ? req.body.role : 'client';
    const token = signSession({ clientId: demo.demoClient.id, email, role, demo: true });
    return res.json({ token, client: publicClient(demo.demoClient), role, roleKind: ROLES[role].kind, mode: 'demo' });
  }

  try {
    const r = await whmcs('ValidateLogin', { email, password2: password });
    // ValidateLogin returns userid/contactid (WHMCS >=8 uses userid)
    const clientId = r.userid || r.clientid;
    if (!clientId) return res.status(401).json({ error: 'Invalid credentials' });
    const details = await whmcs('GetClientsDetails', { clientid: clientId, stats: false });
    const token = signSession({ clientId, email, role: 'client' });
    res.json({ token, client: publicClient(details.client || details), role: 'client', roleKind: 'portal', mode: 'live' });
  } catch (e) {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// --- client details ----------------------------------------------------------
app.get('/api/me', auth, async (req, res) => {
  const role = req.session.role || 'client';
  const roleKind = ROLES[role]?.kind || 'portal';
  if (req.session.demo) return res.json({ ...publicClient(demo.demoClient), role, roleKind });
  try {
    const d = await whmcs('GetClientsDetails', { clientid: req.session.clientId, stats: true });
    res.json({ ...publicClient(d.client || d), role, roleKind });
  } catch (e) {
    res.status(502).json({ error: 'Upstream error' });
  }
});

// --- dashboard summary -------------------------------------------------------
app.get('/api/dashboard', auth, async (req, res) => {
  if (req.session.demo) {
    return res.json({
      domains: demo.demoDomains.length,
      services: demo.demoServices.filter((s) => s.status === 'Active').length,
      unpaidInvoices: demo.demoInvoices.filter((i) => i.status === 'Unpaid').length,
      openTickets: demo.demoTickets.filter((t) => t.status !== 'Closed').length,
      credit: demo.demoClient.credit,
      currency: demo.demoClient.currency_code,
    });
  }
  try {
    const cid = req.session.clientId;
    const [domains, products, invoices, tickets, details] = await Promise.all([
      whmcs('GetClientsDomains', { clientid: cid, limitnum: 1000 }).catch(() => ({})),
      whmcs('GetClientsProducts', { clientid: cid, limitnum: 1000 }).catch(() => ({})),
      whmcs('GetInvoices', { userid: cid, status: 'Unpaid', limitnum: 1000 }).catch(() => ({})),
      whmcs('GetTickets', { clientid: cid, limitnum: 1000 }).catch(() => ({})),
      whmcs('GetClientsDetails', { clientid: cid, stats: true }).catch(() => ({})),
    ]);
    res.json({
      domains: domains.totalresults || 0,
      services: products.totalresults || 0,
      unpaidInvoices: invoices.totalresults || 0,
      openTickets: (tickets.tickets?.ticket || []).filter((t) => t.status !== 'Closed').length,
      credit: details.client?.credit ?? '0.00',
      currency: details.client?.currency_code || 'MYR',
    });
  } catch (e) {
    res.status(502).json({ error: 'Upstream error' });
  }
});

// --- domains -----------------------------------------------------------------
app.get('/api/domains', auth, async (req, res) => {
  if (req.session.demo) return res.json(demo.demoDomains);
  try {
    const d = await whmcs('GetClientsDomains', { clientid: req.session.clientId, limitnum: 1000 });
    const rows = d.domains?.domain || [];
    res.json(rows.map((x) => ({
      id: x.id, domain: x.domainname || x.domain, status: x.status,
      registrationdate: x.regdate, nextduedate: x.nextduedate,
      registrar: x.registrar || 'Shinjiru', autorenew: x.donotrenew === '0',
    })));
  } catch (e) {
    res.status(502).json({ error: 'Upstream error' });
  }
});

// --- services / products -----------------------------------------------------
app.get('/api/services', auth, async (req, res) => {
  if (req.session.demo) return res.json(demo.demoServices);
  try {
    const d = await whmcs('GetClientsProducts', { clientid: req.session.clientId, limitnum: 1000 });
    const rows = d.products?.product || [];
    res.json(rows.map((x) => ({
      id: x.id, name: x.name || x.productname, domain: x.domain, status: x.status,
      nextduedate: x.nextduedate, amount: x.recurringamount, billingcycle: x.billingcycle,
    })));
  } catch (e) {
    res.status(502).json({ error: 'Upstream error' });
  }
});

// --- invoices (billing) ------------------------------------------------------
app.get('/api/invoices', auth, async (req, res) => {
  if (req.session.demo) return res.json(demo.demoInvoices);
  try {
    const d = await whmcs('GetInvoices', { userid: req.session.clientId, limitnum: 1000 });
    const rows = d.invoices?.invoice || [];
    res.json(rows.map((x) => ({
      id: x.id, date: x.date, duedate: x.duedate, total: x.total,
      status: x.status, currency: x.currencycode || 'MYR',
    })));
  } catch (e) {
    res.status(502).json({ error: 'Upstream error' });
  }
});

app.get('/api/invoices/:id', auth, async (req, res) => {
  if (!isNumericId(req.params.id)) return res.status(400).json({ error: 'Invalid invoice number' });
  const id = Number(req.params.id);
  if (req.session.demo) {
    const inv = demo.demoInvoices.find((i) => i.id === id);
    if (!inv) return res.status(404).json({ error: 'Not found' });
    return res.json({ ...inv, items: demo.demoInvoiceItems[id] || [] });
  }
  try {
    const d = await whmcs('GetInvoice', { invoiceid: id });
    // Verify the invoice belongs to the logged-in client.
    if (String(d.userid) !== String(req.session.clientId)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    res.json({
      id: d.invoiceid, date: d.date, duedate: d.duedate, total: d.total,
      status: d.status, currency: d.currencycode || 'MYR',
      items: (d.items?.item || []).map((it) => ({ description: it.description, amount: it.amount })),
    });
  } catch (e) {
    res.status(502).json({ error: 'Upstream error' });
  }
});

// --- support tickets ---------------------------------------------------------
app.get('/api/tickets', auth, async (req, res) => {
  // Prefer the live ticket desk (247LiveSupport) when configured.
  if (TICKETS_LIVE && req.session.email) {
    try { return res.json(await tickets.listCustomerTickets(req.session.email)); } catch { /* fall through */ }
  }
  if (req.session.demo) return res.json(demo.demoTickets);
  try {
    const d = await whmcs('GetTickets', { clientid: req.session.clientId, limitnum: 1000 });
    const rows = d.tickets?.ticket || [];
    res.json(rows.map((x) => ({
      id: x.id, tid: x.tid, subject: x.subject, status: x.status,
      lastreply: x.lastreply, department: x.deptname,
    })));
  } catch (e) {
    res.status(502).json({ error: 'Upstream error' });
  }
});

// =============================================================================
// Staff consoles (Admin, C-level, Support, Sales, Marketing, Billing).
// In demo mode these serve sample data. In live mode they would aggregate the
// WHMCS admin API and the 247LiveSupport (ticket) API - wired later.
// =============================================================================

// Ops / executive overview. Live KPIs where WHMCS/ticket desk expose them;
// revenue trends and breakdowns stay illustrative until a metrics source exists.
app.get('/api/staff/overview', auth, staffOnly, async (req, res) => {
  const out = { ...staff.opsOverview };
  if (LIVE) { try { Object.assign(out, await wadmin.getOverviewLive()); } catch { /* keep demo */ } }
  if (TICKETS_LIVE) { try { out.ticketsWaiting = (await tickets.listTickets()).stats.waiting; } catch { /* keep demo */ } }
  res.json(out);
});

// Infrastructure / network node status.
app.get('/api/staff/network', auth, only(...ACCESS.network), (req, res) => {
  res.json(staff.networkStatus);
});

// Staff presence.
app.get('/api/staff/team', auth, staffOnly, (req, res) => {
  res.json(staff.staffOnline);
});

// Support ticket queue + per-ticket stats (live desk when configured).
app.get('/api/staff/tickets', auth, only(...ACCESS.tickets), async (req, res) => {
  if (TICKETS_LIVE) { try { return res.json(await tickets.listTickets()); } catch { /* fall back */ } }
  res.json({ stats: staff.ticketStats, tickets: staff.ticketQueue.map(({ messages, ...t }) => t) });
});

app.get('/api/staff/tickets/:id', auth, only(...ACCESS.tickets), async (req, res) => {
  if (!isNumericId(req.params.id)) return res.status(400).json({ error: 'Invalid ticket number' });
  if (TICKETS_LIVE) { try { return res.json(await tickets.getTicket(req.params.id)); } catch { /* fall back */ } }
  const t = staff.ticketQueue.find((x) => String(x.id) === String(req.params.id));
  if (!t) return res.status(404).json({ error: 'Not found' });
  res.json(t);
});

// Sales pipeline.
app.get('/api/staff/sales', auth, only(...ACCESS.sales), (req, res) => {
  const year = req.query.year;
  if (year !== undefined && !/^20\d{2}$/.test(String(year))) return res.status(400).json({ error: 'Invalid year' });
  res.json(salesFor(year));
});

// Daily sales report (local and offshore), for the sales roles.
app.get('/api/staff/sales-daily', auth, only(...ACCESS.sales), (req, res) => res.json(web.salesDaily));

// Marketing department: web services revenue, new projects and project tracking.
app.get('/api/staff/web', auth, only(...ACCESS.web), (req, res) => res.json({ revenue: web.webRevenue, fresh: web.webNew, designers: web.webDesigners }));

// Clients 360 - directory (summaries) + full per-client profile.
app.get('/api/staff/clients', auth, only(...ACCESS.clients), async (req, res) => {
  if (LIVE) { try { return res.json(await wadmin.getClientsLive()); } catch { /* fall back */ } }
  res.json(staff.clientsDirectory.map(({ services, invoices, tickets: ct, timeline, ...c }) => ({
    ...c,
    serviceCount: services.length,
    openTickets: ct.filter((t) => t.status !== 'Closed').length,
    unpaid: invoices.filter((i) => i.status === 'Unpaid' || i.status === 'Overdue').length,
  })));
});

app.get('/api/staff/clients/:id', auth, only(...ACCESS.clients), async (req, res) => {
  if (!isNumericId(req.params.id)) return res.status(400).json({ error: 'Invalid client number' });
  if (LIVE) {
    try {
      const c = await wadmin.getClientLive(req.params.id);
      if (TICKETS_LIVE && c.email) { try { c.tickets = await tickets.listCustomerTickets(c.email); } catch { /* keep [] */ } }
      return res.json(c);
    } catch { /* fall back */ }
  }
  const c = staff.clientsDirectory.find((x) => String(x.id) === String(req.params.id));
  if (!c) return res.status(404).json({ error: 'Not found' });
  res.json(c);
});

// Billing operations (finance view across WHMCS). Live invoices + computed
// outstanding/aging when configured; collections/methods/dunning illustrative.
app.get('/api/staff/billing', auth, only(...ACCESS.billing), async (req, res) => {
  const out = { ...staff.billingOps };
  if (LIVE) { try { Object.assign(out, await wadmin.getBillingLive()); } catch { /* keep demo */ } }
  res.json(out);
});

// Marketing (campaigns, funnel, channels, coupons).
app.get('/api/staff/marketing', auth, only(...ACCESS.marketing), (req, res) => {
  res.json(staff.marketing);
});

// =============================================================================
// Reseller portal (white-label hosting business on top of Shinjiru).
// Demo data now; live mode would use the WHMCS reseller/sub-account APIs.
// =============================================================================
app.get('/api/reseller/overview', auth, resellerOnly, (req, res) => res.json(reseller.resellerOverview));
app.get('/api/reseller/clients', auth, resellerOnly, (req, res) => {
  res.json(reseller.resellerClients.map(({ services, invoices, ...c }) => ({ ...c, serviceCount: services.length })));
});
app.get('/api/reseller/clients/:id', auth, resellerOnly, (req, res) => {
  if (!isNumericId(req.params.id)) return res.status(400).json({ error: 'Invalid client number' });
  const c = reseller.resellerClients.find((x) => String(x.id) === String(req.params.id));
  if (!c) return res.status(404).json({ error: 'Not found' });
  res.json(c);
});
app.get('/api/reseller/plans', auth, resellerOnly, (req, res) => res.json(reseller.resellerPlans));
app.get('/api/reseller/earnings', auth, resellerOnly, (req, res) => res.json(reseller.resellerEarnings));

// =============================================================================
// People (HRMS) and Company modules. Demo data, held in memory.
// =============================================================================
const myName = (req) => 'Demo User';

// Great-circle distance in metres between two points.
function distanceM(lat1, lng1, lat2, lng2) {
  const R = 6371000, rad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}
const myAttendance = {}; // keyed by session email

// Employee self-service is open to every staff role plus the Employee role.
function empOnly(req, res, next) {
  if (req.session.role !== 'employee' && !STAFF_ROLES.has(req.session.role)) return res.status(403).json({ error: 'Staff access required' });
  next();
}
app.get('/api/hr/me', auth, empOnly, (req, res) => res.json({ ...hr.myHr, office: hr.office, locations: hr.locations, today: myAttendance[String(req.session.email).toLowerCase().slice(0, 254)] || { in: null, out: null } }));
app.get('/api/hr/history', auth, empOnly, (req, res) => {
  const month = req.query.month;
  if (month !== undefined && !/^20\d{2}-(0[1-9]|1[0-2])$/.test(String(month))) return res.status(400).json({ error: 'Invalid month' });
  res.json(hr.buildHistory(month));
});

app.get('/api/hr/employees', auth, only(...ACCESS.people), (req, res) => res.json(hr.employees));

app.get('/api/hr/attendance', auth, empOnly, (req, res) => {
  res.json({ office: hr.office, locations: hr.locations, me: myAttendance[String(req.session.email).toLowerCase().slice(0, 254)] || { in: null, out: null }, log: hr.attendanceLog, trend: hr.attendanceTrend });
});

// Clock in/out. The browser sends its position; the server measures the
// distance to the office and records whether it was inside the geofence.
app.post('/api/hr/attendance/clock', auth, empOnly, (req, res) => {
  const { type, lat, lng, accuracy, place } = req.body || {};
  if (!['in', 'out'].includes(type)) return res.status(400).json({ error: 'type must be in or out' });
  if (!inRange(lat, -90, 90) || !inRange(lng, -180, 180)) return res.status(400).json({ error: 'Location is required to clock in or out' });
  if (accuracy !== undefined && !inRange(accuracy, 0, 100000)) return res.status(400).json({ error: 'Invalid accuracy' });
  if (place !== undefined && !hr.locations.some((l) => l.name === place)) return res.status(400).json({ error: 'Unknown work location' });
  const who = String(req.session.email).toLowerCase().slice(0, 254);
  if (!myAttendance[who] && Object.keys(myAttendance).length >= 5000) return res.status(503).json({ error: 'Attendance store is full' });
  const rec = myAttendance[who] || { in: null, out: null };
  if (type === 'out' && !rec.in) return res.status(409).json({ error: 'Clock in before clocking out' });
  rec[type] = hr.clockRecord({ lat, lng, accuracy, place });
  myAttendance[who] = rec;
  res.json({ me: rec, office: hr.office });
});

app.get('/api/hr/leave', auth, empOnly, (req, res) => res.json(hr.leave));
app.post('/api/hr/leave', auth, empOnly, (req, res) => {
  const { type, from, to, reason } = req.body || {};
  if (!hr.myHr.leave.some((l) => l.type === type)) return res.status(400).json({ error: 'Unknown leave type' });
  if (!isIsoDate(from) || !isIsoDate(to) || to < from) return res.status(400).json({ error: 'Type and dates are required' });
  const days = Math.max(1, Math.round((new Date(to) - new Date(from)) / 86400000) + 1);
  if (days > 90) return res.status(400).json({ error: 'A request can cover at most 90 days' });
  if (hr.leave.requests.length >= 2000) return res.status(503).json({ error: 'Leave store is full' });
  const row = { id: `L-${1045 + hr.leave.requests.length}`, name: myName(req), type, from, to, days, status: 'Applied', reason: text(reason, 200) };
  hr.leave.requests.unshift(row);
  res.json(row);
});
app.post('/api/hr/leave/:id/decision', auth, only(...ACCESS.people), (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ error: 'Invalid request number' });
  const row = hr.leave.requests.find((r) => r.id === req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  if (!['Approved', 'Rejected'].includes(req.body?.status)) return res.status(400).json({ error: 'Invalid status' });
  row.status = req.body.status;
  res.json(row);
});

app.get('/api/hr/shifts', auth, only(...ACCESS.shifts), (req, res) => res.json(hr.shifts));
app.get('/api/hr/payroll', auth, staffOnly, (req, res) => {
  if (!['hr', 'admin', 'clevel'].includes(req.session.role)) return res.status(403).json({ error: 'Payroll is restricted' });
  res.json(hr.payroll);
});
app.get('/api/hr/claims', auth, staffOnly, (req, res) => res.json(hr.claims));
app.get('/api/hr/announcements', auth, staffOnly, (req, res) => res.json(hr.announcements));
app.get('/api/hr/assets', auth, only(...ACCESS.people), (req, res) => res.json(hr.assets));

// Business modules (sample data).
app.get('/api/biz/recruitment', auth, only('hr', 'admin', 'clevel'), (req, res) => res.json(biz.recruitment));
app.get('/api/biz/performance', auth, only('hr', 'admin', 'clevel'), (req, res) => res.json(biz.performance));
app.get('/api/biz/projects', auth, staffOnly, (req, res) => res.json(biz.projects));
app.get('/api/biz/knowledge', auth, staffOnly, (req, res) => res.json(biz.knowledge));
app.get('/api/biz/datacentre', auth, only('admin', 'clevel', 'support'), (req, res) => res.json(biz.datacentre));
app.get('/api/biz/procurement', auth, only('admin', 'clevel', 'billing', 'hr'), (req, res) => res.json(biz.procurement));
app.get('/api/biz/approvals', auth, only('admin', 'clevel', 'hr', 'billing'), (req, res) => res.json(biz.approvals));
app.get('/api/biz/reports', auth, only('admin', 'clevel'), (req, res) => res.json(biz.reports));

// Unknown API routes, and a final handler so no error ever returns a stack trace.
app.use('/api/', (req, res) => res.status(404).json({ error: 'Not found' }));

// --- serve built frontend in production --------------------------------------
const dist = path.join(__dirname, '..', 'dist');
app.use(express.static(dist));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(dist, 'index.html'), (err) => err && next());
});

function publicClient(c = {}) {
  return {
    id: c.id || c.userid,
    firstname: c.firstname, lastname: c.lastname, companyname: c.companyname,
    email: c.email, phonenumber: c.phonenumber,
    address1: c.address1, city: c.city, state: c.state, postcode: c.postcode, country: c.country,
    credit: c.credit, currency: c.currency_code || c.currency || 'MYR', status: c.status,
  };
}

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err?.type === 'entity.too.large' ? 413 : err?.type === 'entity.parse.failed' || err?.status === 400 ? 400 : 500;
  if (status === 500) console.error('[shinjiru] request failed:', err?.message);
  res.status(status).json({ error: status === 413 ? 'Request too large' : status === 400 ? 'Malformed request' : 'Something went wrong' });
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => console.log(`[shinjiru] API on http://localhost:${PORT}`));
