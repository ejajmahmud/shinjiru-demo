// Client data for the glass app: loaded once per sign-in from the API, then
// kept in memory so renewals, payments and new tickets show at once.
import { useSyncExternalStore } from 'react';
import { api, getToken } from '../api.js';

const DAY = 864e5;
export const D = (s) => Date.parse(String(s).slice(0, 10) + 'T00:00:00Z');
export const today = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
export const days = (t) => Math.round((t - today()) / DAY);
export const fmt = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const left = (t) => { const d = days(t); return d < 0 ? `${-d} days overdue` : d === 0 ? 'today' : `in ${d} days`; };
export const addM = (t, m) => { const d = new Date(t); d.setUTCMonth(d.getUTCMonth() + m); return +d; };
export const money = (v) => Number(v || 0).toFixed(2);

const MONTHS = { monthly: 1, quarterly: 3, 'semi-annually': 6, annually: 12, biennially: 24, triennially: 36 };
const art = (n) => (/hosting/i.test(n) ? 'stack' : /vps|server/i.test(n) ? 'chip' : /365|mail|cloud|office|workspace/i.test(n) ? 'clouds' : 'card');

let S = { ready: false, token: null, items: [], inv: [], tix: [] };
let pending = null;
const subs = new Set();
const set = (p) => { S = { ...S, ...p }; subs.forEach((f) => f()); };

export function loadClient() {
  const token = getToken();
  if (S.token === token && (S.ready || pending)) return pending;
  S = { ready: false, token, items: [], inv: [], tix: [] };
  pending = Promise.all([api.services(), api.domains(), api.invoices(), api.tickets()].map((p) => p.catch(() => []))).then(([sv, dm, inv, tix]) => {
    if (getToken() !== token) return;
    const items = [
      ...sv.map((x) => { const n = String(x.name).replace(/\s+[—–-]\s+/g, ' '); return { k: 's' + x.id, t: 'svc', n, d: x.domain, at: D(x.nextduedate), p: money(x.amount), c: x.billingcycle || 'Monthly', m: MONTHS[String(x.billingcycle).toLowerCase()] || 1, img: art(n) }; }),
      ...dm.map((x) => ({ k: 'd' + x.id, t: 'dom', n: x.domain, at: D(x.nextduedate), m: 12, y: String(x.registrationdate).slice(0, 4), auto: !!x.autorenew, img: 'card' })),
    ];
    set({ ready: true, items, inv: inv.map((i) => ({ id: String(i.id), due: D(i.duedate), total: money(i.total), status: i.status })),
      tix: tix.map((t) => ({ subject: t.subject, tid: t.tid, team: t.department, status: t.status })) });
  }).catch(() => set({ ready: true })).finally(() => { pending = null; });
  return pending;
}

export const useClient = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => S);

// Demo-side changes. With live billing these become API calls.
export function renewItem(k) {
  let until = 0;
  set({ items: S.items.map((x) => (x.k === k ? { ...x, at: (until = addM(Math.max(x.at, today() - 1), x.m)) } : x)) });
  return until;
}
export const toggleAuto = (k) => set({ items: S.items.map((x) => (x.k === k ? { ...x, auto: !x.auto } : x)) });
export const payInvoice = (id) => set({ inv: S.inv.map((i) => (i.id === id ? { ...i, status: 'Paid' } : i)) });
export function addTicket(subject, dept) {
  const tid = 'SJR-' + (Math.max(7781, ...S.tix.map((t) => +String(t.tid).replace(/\D/g, '') || 0)) + 1);
  set({ tix: [{ subject, tid, team: dept === 'Technical' ? 'Technical Support' : dept, status: 'Open' }, ...S.tix] });
  return tid;
}
