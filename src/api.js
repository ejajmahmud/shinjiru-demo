import { clockWithQueue, flushClockQueue } from './native.js';
// Tiny API client. Talks only to our own backend proxy (/api/*),
// never directly to WHMCS. The session token is attached as a Bearer header.
const TOKEN_KEY = 'sjr_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// The static demo build (GitHub Pages) has no server: it answers from
// bundled sample data instead of the network.
export const STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === '1';

// Send the browser to a route, whichever router the build uses.
export function goTo(route) {
  if (STATIC_DEMO) { window.location.hash = '#' + route; window.location.reload(); } else window.location.assign(route);
}

const sendClock = (body) => request('/hr/attendance/clock', { method: 'POST', body: JSON.stringify(body) });

async function request(path, options = {}) {
  const token = getToken();
  if (STATIC_DEMO) {
    const { mockRequest } = await import('./mockApi.js');
    try { return await mockRequest(path, options, token); }
    catch (e) {
      if (e.status === 401) { clearToken(); if (!path.startsWith('/auth')) goTo('/login'); }
      throw new Error(e.message || 'Request failed');
    }
  }
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api${path}`, { ...options, headers });
  if (res.status === 401) {
    clearToken();
    if (!path.startsWith('/auth')) goTo('/login');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  meta: () => request('/meta'),
  login: (email, password, role = 'client') =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password, role }) }),
  me: () => request('/me'),
  dashboard: () => request('/dashboard'),
  domains: () => request('/domains'),
  services: () => request('/services'),
  invoices: () => request('/invoices'),
  invoice: (id) => request(`/invoices/${id}`),
  tickets: () => request('/tickets'),

  // Staff consoles
  staff: {
    overview: () => request('/staff/overview'),
    network: () => request('/staff/network'),
    team: () => request('/staff/team'),
    tickets: () => request('/staff/tickets'),
    ticket: (id) => request(`/staff/tickets/${id}`),
    sales: (year) => request(`/staff/sales${year ? `?year=${year}` : ''}`),
    clients: () => request('/staff/clients'),
    client: (id) => request(`/staff/clients/${id}`),
    billing: () => request('/staff/billing'),
    marketing: () => request('/staff/marketing'),
    salesDaily: () => request('/staff/sales-daily'),
    web: () => request('/staff/web'),
  },

  // People (HRMS) and Company
  hr: {
    me: () => request('/hr/me'),
    history: (month) => request(`/hr/history${month ? `?month=${month}` : ''}`),
    employees: () => request('/hr/employees'),
    attendance: () => request('/hr/attendance'),
    clock: (body) => clockWithQueue(sendClock, body),
    flushClocks: () => flushClockQueue(sendClock),
    leave: () => request('/hr/leave'),
    requestLeave: (body) => request('/hr/leave', { method: 'POST', body: JSON.stringify(body) }),
    decideLeave: (id, status) => request(`/hr/leave/${id}/decision`, { method: 'POST', body: JSON.stringify({ status }) }),
    shifts: () => request('/hr/shifts'),
    payroll: () => request('/hr/payroll'),
    claims: () => request('/hr/claims'),
    announcements: () => request('/hr/announcements'),
    assets: () => request('/hr/assets'),
  },

  // Business modules
  biz: Object.fromEntries(['recruitment', 'performance', 'projects', 'knowledge', 'datacentre', 'procurement', 'approvals', 'reports'].map((k) => [k, () => request(`/biz/${k}`)])),

  // Reseller portal
  reseller: {
    overview: () => request('/reseller/overview'),
    clients: () => request('/reseller/clients'),
    client: (id) => request(`/reseller/clients/${id}`),
    plans: () => request('/reseller/plans'),
    earnings: () => request('/reseller/earnings'),
  },
};
