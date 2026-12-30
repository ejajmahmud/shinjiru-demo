// In-browser stand-in for the Express API, used by the static demo build
// (GitHub Pages has no server). It serves the same sample data modules the
// real server uses in demo mode. Nothing leaves the browser.
import * as demo from '../server/demoData.js';
import * as staff from '../server/demoStaff.js';
import * as reseller from '../server/demoReseller.js';
import * as hr from '../server/demoHr.js';
import * as biz from '../server/demoBiz.js';
import { salesFor } from '../server/demoSales.js';
import * as web from '../server/demoWeb.js';

const KIND = { client: 'portal', reseller: 'portal', employee: 'portal' };
const STAFF = ['support', 'sales', 'marketing', 'billing', 'hr', 'admin', 'clevel'];
const LABEL = { client: 'Client', reseller: 'Reseller', employee: 'Employee', support: 'Shift Support', sales: 'Sales', marketing: 'Marketing', billing: 'Billing Ops', hr: 'HR', admin: 'Admin', clevel: 'C-Level' };

class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const fail = (status, message) => { throw new HttpError(status, message); };

const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const dec = (t) => { try { return JSON.parse(decodeURIComponent(escape(atob(t)))); } catch { return null; } };

function publicClient(c, role) {
  return {
    id: c.id, firstname: c.firstname, lastname: c.lastname, companyname: c.companyname, email: c.email,
    phonenumber: c.phonenumber, address1: c.address1, city: c.city, state: c.state, postcode: c.postcode,
    country: c.country, credit: c.credit, currency: c.currency_code || 'MYR', status: c.status,
    role, roleKind: KIND[role] || 'console',
  };
}
function distanceM(lat1, lng1, lat2, lng2) {
  const R = 6371000, rad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}
const myAttendance = {};

export async function mockRequest(fullPath, options = {}, token) {
  const [path, qs = ''] = fullPath.split('?');
  const query = Object.fromEntries(new URLSearchParams(qs));
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};

  if (path === '/meta') {
    return { mode: 'demo', billingHost: 'billing.shinjiru.com.my', dataSources: { billing: 'demo', tickets: 'demo' }, roles: Object.keys(LABEL).map((id) => ({ id, label: LABEL[id], kind: KIND[id] || 'console' })) };
  }
  if (path === '/auth/login') {
    if (!body.email || !body.password) fail(400, 'Email and password required');
    const role = LABEL[body.role] ? body.role : 'client';
    return { token: enc({ role, email: body.email }), client: publicClient(demo.demoClient, role), role, roleKind: KIND[role] || 'console', mode: 'demo' };
  }

  const s = dec(token || '');
  if (!s) fail(401, 'Not authenticated');
  const isStaff = STAFF.includes(s.role);
  const need = (...roles) => { if (!roles.includes(s.role)) fail(403, 'Not permitted for this role'); };
  const needStaff = () => { if (!isStaff) fail(403, 'Staff access required'); };
  const m = (re) => path.match(re);
  let x;

  // ---- client portal ----
  if (path === '/me') return publicClient(demo.demoClient, s.role);
  if (path === '/dashboard') return { domains: demo.demoDomains.length, services: demo.demoServices.filter((v) => v.status === 'Active').length, unpaidInvoices: demo.demoInvoices.filter((i) => i.status === 'Unpaid').length, credit: demo.demoClient.credit, currency: 'MYR' };
  if (path === '/domains') return demo.demoDomains;
  if (path === '/services') return demo.demoServices;
  if (path === '/invoices') return demo.demoInvoices;
  if ((x = m(/^\/invoices\/(\d+)$/))) { const inv = demo.demoInvoices.find((i) => i.id === Number(x[1])); if (!inv) fail(404, 'Not found'); return { ...inv, items: demo.demoInvoiceItems[inv.id] || [] }; }
  if (path === '/tickets') return demo.demoTickets;

  // ---- staff ----
  if (path.startsWith('/staff/')) {
    needStaff();
    if (path === '/staff/overview') return staff.opsOverview;
    // Same access rules as the server (server/index.js ACCESS).
    if (path.startsWith('/staff/tickets')) need('admin', 'clevel', 'support', 'sales', 'billing');
    if (path.startsWith('/staff/sales')) need('admin', 'clevel', 'sales');
    if (path.startsWith('/staff/clients')) need('admin', 'clevel', 'sales', 'billing');
    if (path === '/staff/billing') need('admin', 'clevel', 'billing');
    if (path === '/staff/marketing') need('admin', 'clevel', 'marketing');
    if (path === '/staff/network') need('admin', 'clevel', 'support');
    if (path === '/staff/sales-daily') { need('admin', 'clevel', 'sales'); return web.salesDaily; }
    if (path === '/staff/web') { need('admin', 'clevel', 'marketing'); return { revenue: web.webRevenue, fresh: web.webNew, designers: web.webDesigners }; }
    if (path === '/staff/network') return staff.networkStatus;
    if (path === '/staff/team') return staff.staffOnline;
    if (path === '/staff/tickets') return { stats: staff.ticketStats, tickets: staff.ticketQueue.map(({ messages, ...t }) => t) };
    if ((x = m(/^\/staff\/tickets\/(.+)$/))) { const t = staff.ticketQueue.find((v) => String(v.id) === x[1]); if (!t) fail(404, 'Not found'); return t; }
    if (path === '/staff/sales') return salesFor(query.year);
    if (path === '/staff/clients') return staff.clientsDirectory.map(({ services, invoices, tickets, timeline, ...c }) => ({ ...c, serviceCount: services.length, openTickets: tickets.filter((t) => t.status !== 'Closed').length, unpaid: invoices.filter((i) => i.status === 'Unpaid' || i.status === 'Overdue').length }));
    if ((x = m(/^\/staff\/clients\/(.+)$/))) { const c = staff.clientsDirectory.find((v) => String(v.id) === x[1]); if (!c) fail(404, 'Not found'); return c; }
    if (path === '/staff/billing') return staff.billingOps;
    if (path === '/staff/marketing') return staff.marketing;
  }

  // ---- people ----
  if (path.startsWith('/hr/')) {
    const emp = s.role === 'employee';
    const selfService = ['/hr/me', '/hr/history', '/hr/attendance', '/hr/attendance/clock', '/hr/leave'].includes(path);
    if (!(emp && selfService)) needStaff();
    if (path === '/hr/me') return { ...hr.myHr, office: hr.office, locations: hr.locations, today: myAttendance[s.email] || { in: null, out: null } };
    if (path === '/hr/history') return hr.buildHistory(query.month);
    if (path === '/hr/employees') { need('hr', 'admin', 'clevel'); return hr.employees; }
    if (path === '/hr/attendance') return { office: hr.office, locations: hr.locations, me: myAttendance[s.email] || { in: null, out: null }, log: hr.attendanceLog, trend: hr.attendanceTrend };
    if (path === '/hr/attendance/clock' && method === 'POST') {
      if (!['in', 'out'].includes(body.type)) fail(400, 'type must be in or out');
      if (typeof body.lat !== 'number' || typeof body.lng !== 'number') fail(400, 'Location is required to clock in or out');
      const rec = myAttendance[s.email] || { in: null, out: null };
      rec[body.type] = hr.clockRecord(body);
      myAttendance[s.email] = rec;
      return { me: rec, office: hr.office };
    }
    if (path === '/hr/leave' && method === 'GET') return hr.leave;
    if (path === '/hr/leave' && method === 'POST') {
      if (!body.type || !body.from || !body.to) fail(400, 'Type and dates are required');
      const days = Math.max(1, Math.round((new Date(body.to) - new Date(body.from)) / 86400000) + 1);
      const row = { id: `L-${1045 + hr.leave.requests.length}`, name: 'Demo User', type: body.type, from: body.from, to: body.to, days, status: 'Applied', reason: body.reason || '' };
      hr.leave.requests.unshift(row);
      return row;
    }
    if ((x = m(/^\/hr\/leave\/(.+)\/decision$/))) { need('hr', 'admin', 'clevel'); if (!['Approved', 'Rejected'].includes(body.status)) fail(400, 'Invalid status'); const row = hr.leave.requests.find((r) => r.id === x[1]); if (!row) fail(404, 'Not found'); row.status = body.status; return row; }
    if (path === '/hr/shifts') { need('admin', 'clevel', 'hr', 'support'); return hr.shifts; }
    if (path === '/hr/payroll') { need('hr', 'admin', 'clevel'); return hr.payroll; }
    if (path === '/hr/claims') return hr.claims;
    if (path === '/hr/announcements') return hr.announcements;
    if (path === '/hr/assets') { need('hr', 'admin', 'clevel'); return hr.assets; }
  }

  // ---- business modules ----
  if ((x = m(/^\/biz\/(\w+)$/))) {
    needStaff();
    const allow = { recruitment: ['hr', 'admin', 'clevel'], performance: ['hr', 'admin', 'clevel'], datacentre: ['admin', 'clevel', 'support'], procurement: ['admin', 'clevel', 'billing', 'hr'], approvals: ['admin', 'clevel', 'hr', 'billing'], reports: ['admin', 'clevel'] };
    if (allow[x[1]]) need(...allow[x[1]]);
    if (biz[x[1]]) return biz[x[1]];
  }

  // ---- reseller ----
  if (path.startsWith('/reseller/')) {
    if (s.role !== 'reseller' && !isStaff) fail(403, 'Reseller access required');
    if (path === '/reseller/overview') return reseller.resellerOverview;
    if (path === '/reseller/clients') return reseller.resellerClients.map(({ services, invoices, ...c }) => ({ ...c, serviceCount: services.length }));
    if ((x = m(/^\/reseller\/clients\/(.+)$/))) { const c = reseller.resellerClients.find((v) => String(v.id) === x[1]); if (!c) fail(404, 'Not found'); return c; }
    if (path === '/reseller/plans') return reseller.resellerPlans;
    if (path === '/reseller/earnings') return reseller.resellerEarnings;
  }

  fail(404, `No demo data for ${path}`);
}
