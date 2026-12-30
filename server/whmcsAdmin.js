// WHMCS admin-API mappings for the staff consoles. Each function throws on any
// error so the route can fall back to demo data. Metrics WHMCS does not expose
// directly (MRR trends, revenue-by-line, payment-method mix, dunning) are left
// to the route to fill from demo and are clearly illustrative until a dedicated
// metrics/reporting source is wired.
import { whmcs } from './whmcs.js';

const num = (v) => Number(v || 0);

// ---- Operations overview: live KPIs where WHMCS has a clean source ----------
export async function getOverviewLive() {
  const [pending, active] = await Promise.all([
    whmcs('GetOrders', { status: 'Pending', limitnum: 1 }),
    whmcs('GetClients', { status: 'Active', limitnum: 1 }),
  ]);
  return {
    pendingOrders: num(pending.totalresults),
    activeClients: num(active.totalresults),
  };
}

// ---- Clients directory ------------------------------------------------------
export async function getClientsLive() {
  const r = await whmcs('GetClients', { limitnum: 100, sorting: 'ASC' });
  const rows = r.clients?.client || [];
  return rows.map((c) => ({
    id: c.id,
    name: [c.firstname, c.lastname].filter(Boolean).join(' ') || c.companyname || 'Client',
    company: c.companyname || [c.firstname, c.lastname].filter(Boolean).join(' '),
    email: c.email,
    status: c.status,
    since: (c.datecreated || '').slice(0, 10),
    country: c.countrycode || c.country || '',
    mrr: 0, ltv: 0, currency: c.currency_code || 'MYR',
    health: c.status === 'Active' ? 'Good' : c.status === 'Inactive' ? 'Churn risk' : 'At risk',
    serviceCount: 0, openTickets: 0, unpaid: 0,
  }));
}

export async function getClientLive(id) {
  const [d, prod, inv] = await Promise.all([
    whmcs('GetClientsDetails', { clientid: id, stats: true }),
    whmcs('GetClientsProducts', { clientid: id, limitnum: 100 }).catch(() => ({})),
    whmcs('GetInvoices', { userid: id, limitnum: 100 }).catch(() => ({})),
  ]);
  const c = d.client || d;
  const services = (prod.products?.product || []).map((p) => ({
    name: p.name || p.productname, status: p.status,
    nextdue: p.nextduedate, amount: num(p.recurringamount), cycle: p.billingcycle,
  }));
  const invoices = (inv.invoices?.invoice || []).map((x) => ({
    id: x.id, date: x.date, total: num(x.total), status: x.status,
  }));
  return {
    id: c.id || c.userid,
    name: [c.firstname, c.lastname].filter(Boolean).join(' '),
    company: c.companyname || [c.firstname, c.lastname].filter(Boolean).join(' '),
    email: c.email, phone: c.phonenumber,
    status: c.status, since: (c.datecreated || '').slice(0, 10),
    country: c.countrycode || c.country || '',
    mrr: services.filter((s) => s.status === 'Active').reduce((t, s) => t + (s.cycle === 'Monthly' ? s.amount : s.amount / 12), 0),
    ltv: num(c.credit), currency: c.currency_code || 'MYR',
    health: c.status === 'Active' ? 'Good' : 'At risk',
    services, invoices, tickets: [], timeline: [],
  };
}

// ---- Billing operations: live invoices + computed outstanding/aging ----------
export async function getBillingLive() {
  const [all, unpaid] = await Promise.all([
    whmcs('GetInvoices', { limitnum: 100, orderby: 'id', order: 'desc' }),
    whmcs('GetInvoices', { status: 'Unpaid', limitnum: 200 }).catch(() => ({})),
  ]);
  const rows = (all.invoices?.invoice || []).map((x) => ({
    id: x.id,
    client: [x.firstname, x.lastname].filter(Boolean).join(' '),
    company: x.companyname || [x.firstname, x.lastname].filter(Boolean).join(' '),
    date: x.date, duedate: x.duedate, total: num(x.total), status: x.status,
    method: x.paymentmethod || '-',
  }));
  const unpaidRows = unpaid.invoices?.invoice || [];
  const outstanding = unpaidRows.reduce((t, x) => t + num(x.total), 0);
  const overdueCount = unpaidRows.filter((x) => x.status === 'Overdue' || (x.duedate && x.duedate < new Date().toISOString().slice(0, 10))).length;

  // Aging buckets from unpaid invoices by days overdue.
  const today = Date.now();
  const buckets = { '0-30 days': 0, '31-60 days': 0, '61-90 days': 0, '90+ days': 0 };
  for (const x of unpaidRows) {
    const days = Math.max(0, Math.round((today - new Date(x.duedate || x.date).getTime()) / 86400000));
    const k = days <= 30 ? '0-30 days' : days <= 60 ? '31-60 days' : days <= 90 ? '61-90 days' : '90+ days';
    buckets[k] += num(x.total);
  }
  const aging = Object.entries(buckets).map(([bucket, value]) => ({ bucket, value }));

  return { invoices: rows, outstanding, overdueCount, aging };
}
