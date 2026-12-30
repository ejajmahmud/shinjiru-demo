// Ticket-desk adapter for 247LiveSupport.
//
// The desk UI (247livesupport.biz) is Zammad-style, so this targets Zammad's
// REST API by default; set TICKET_API_KIND to adapt later. Credentials stay on
// the server. When not configured, callers fall back to demo data.
//
//   TICKET_API_URL    e.g. https://247livesupport.biz/api/v1
//   TICKET_API_TOKEN  a Zammad API token (Profile > Token Access)
//   TICKET_API_KIND   "zammad" (default)

const BASE = (process.env.TICKET_API_URL || '').replace(/\/$/, '');
const TOKEN = process.env.TICKET_API_TOKEN || '';
const KIND = process.env.TICKET_API_KIND || 'zammad';

export const isTicketsLive = () => Boolean(BASE && TOKEN);

function authHeaders() {
  // Zammad accepts "Authorization: Token token=XXX".
  return { Authorization: `Token token=${TOKEN}`, 'Content-Type': 'application/json' };
}

async function zammadGet(path) {
  const res = await fetch(`${BASE}${path}`, { headers: authHeaders() });
  if (!res.ok) throw new Error(`Ticket API HTTP ${res.status}`);
  return res.json();
}

// Relative "2m" / "3h" / "5d" from an ISO timestamp.
function rel(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60000);
  if (m < 60) return `${Math.max(1, m)}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.round(h / 24)}d`;
}

const STATE_MAP = { new: 'New', open: 'Open', 'pending reminder': 'Pending', 'pending close': 'Pending', closed: 'Closed', merged: 'Closed' };
const PRIO_MAP = { '1 low': 'Standard', '2 normal': 'Standard', '3 high': 'High' };

function mapState(s) { return STATE_MAP[(s || '').toLowerCase()] || (s ? s[0].toUpperCase() + s.slice(1) : 'Open'); }
function mapPrio(p) { return PRIO_MAP[(p || '').toLowerCase()] || 'Standard'; }

// ---- Zammad: list tickets (expanded so state/group/owner are names) ---------
async function zammadList() {
  const rows = await zammadGet('/tickets?expand=true&per_page=50&sort_by=updated_at&order_by=desc');
  return (rows || []).map((t) => ({
    id: t.id,
    ref: `#${t.number}`,
    subject: t.title,
    group: t.group || 'General',
    owner: t.owner && t.owner !== '-' ? t.owner : 'Unassigned',
    state: mapState(t.state),
    priority: mapPrio(t.priority),
    requester: t.customer || 'Customer',
    channel: 'Portal',
    updated: rel(t.updated_at),
    created: t.created_at,
    tags: Array.isArray(t.tags) ? t.tags : [],
    unread: mapState(t.state) === 'New',
  }));
}

async function zammadOne(id) {
  const t = await zammadGet(`/tickets/${id}?expand=true`);
  const articles = await zammadGet(`/ticket_articles/by_ticket/${id}?expand=true`);
  const messages = (articles || []).map((a) => ({
    from: a.from || a.created_by || 'Unknown',
    side: (a.sender || '').toLowerCase() === 'customer' ? 'in' : 'out',
    at: rel(a.created_at) + ' ago',
    body: (a.body || '').replace(/<[^>]+>/g, '').trim(),
  }));
  return {
    id: t.id, ref: `#${t.number}`, subject: t.title,
    group: t.group || 'General', owner: t.owner && t.owner !== '-' ? t.owner : 'Unassigned',
    state: mapState(t.state), priority: mapPrio(t.priority),
    requester: t.customer || 'Customer', channel: 'Portal',
    updated: rel(t.updated_at), created: t.created_at,
    tags: Array.isArray(t.tags) ? t.tags : [], messages,
  };
}

// Staff desk - full queue + light stats.
export async function listTickets() {
  if (KIND !== 'zammad') throw new Error(`Unsupported TICKET_API_KIND: ${KIND}`);
  const tickets = await zammadList();
  const open = tickets.filter((t) => t.state !== 'Closed');
  const stats = {
    waiting: open.length,
    newUnassigned: tickets.filter((t) => t.state === 'New' || t.owner === 'Unassigned').length,
    openMine: open.length,
    overdue: tickets.filter((t) => t.priority === 'Urgent').length,
    firstResponseMins: null,
    resolvedToday: tickets.filter((t) => t.state === 'Closed').length,
    slaSeries: [],
  };
  return { stats, tickets };
}

export async function getTicket(id) {
  if (KIND !== 'zammad') throw new Error(`Unsupported TICKET_API_KIND: ${KIND}`);
  return zammadOne(id);
}

// Client portal - tickets for one customer email, mapped to the simple shape.
export async function listCustomerTickets(email) {
  if (KIND !== 'zammad') throw new Error(`Unsupported TICKET_API_KIND: ${KIND}`);
  const rows = await zammadGet(`/tickets/search?query=${encodeURIComponent(`customer.email:${email}`)}&expand=true&limit=100`);
  const list = Array.isArray(rows) ? rows : (rows?.assets ? Object.values(rows.assets.Ticket || {}) : []);
  return list.map((t) => ({
    id: t.id, tid: `#${t.number}`, subject: t.title,
    status: mapState(t.state), lastreply: rel(t.updated_at) + ' ago',
    department: t.group || 'Support',
  }));
}
