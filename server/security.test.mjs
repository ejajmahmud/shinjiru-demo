// Security checks against the running API.
const B = process.argv[2]; let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  [' + extra + ']' : '')); };
const j = async (path, opt = {}) => { const r = await fetch(B + path, { ...opt, headers: { 'Content-Type': 'application/json', ...(opt.headers || {}) } }); let body = null; try { body = await r.json(); } catch {} return { r, body }; };
const login = async (role, email = role + '@demo.shinjiru.app') => (await j('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password: 'demo1234', role }) })).body?.token;
const get = (path, tok) => j(path, { headers: tok ? { Authorization: 'Bearer ' + tok } : {} });
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');

const h = (await get('/api/meta')).r.headers;
ok('CSP header present, no unsafe script', /script-src 'self'(;|$)/.test(h.get('content-security-policy') || ''));
ok('frame blocking', h.get('x-frame-options') === 'DENY' && /frame-ancestors 'none'/.test(h.get('content-security-policy')));
ok('nosniff, HSTS, referrer', h.get('x-content-type-options') === 'nosniff' && /max-age=31536000/.test(h.get('strict-transport-security') || '') && h.get('referrer-policy') === 'no-referrer');
ok('no x-powered-by', !h.get('x-powered-by'));
ok('API responses not cached', h.get('cache-control') === 'no-store');

ok('no token is refused', (await get('/api/me')).r.status === 401);
const client = await login('client'), support = await login('support'), sales = await login('sales'), hr = await login('hr'), admin = await login('admin'), emp = await login('employee');
ok('demo sign-in works', !!client && !!admin);
const [body, sig] = admin.split('.'); const claims = JSON.parse(Buffer.from(body, 'base64url').toString());
ok('token carries expiry and mode', typeof claims.exp === 'number' && claims.exp - claims.iat <= 86400 && claims.mode === 'demo');
ok('forged role (client token edited to admin) refused', (await get('/api/staff/billing', b64({ ...JSON.parse(Buffer.from(client.split('.')[0], 'base64url').toString()), role: 'admin' }) + '.' + client.split('.')[1])).r.status === 401);
ok('token signed with the old default secret refused', await (async () => { const { createHmac } = await import('node:crypto'); const b = b64({ clientId: 1024, email: 'x@y.z', role: 'admin', demo: true, mode: 'demo', iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600 }); return (await get('/api/staff/billing', b + '.' + createHmac('sha256', 'dev-insecure-secret').update(b).digest('base64url'))).r.status === 401; })());
ok('unsigned browser-demo style token refused', (await get('/api/me', Buffer.from(JSON.stringify({ role: 'admin', email: 'a@b.c' })).toString('base64'))).r.status === 401);
ok('garbage and oversized tokens refused', (await get('/api/me', 'a.b.c')).r.status === 401 && (await get('/api/me', 'x'.repeat(5000) + '.y')).r.status === 401);

const m = async (tok, path) => (await get(path, tok)).r.status;
ok('client cannot read staff data', (await m(client, '/api/staff/overview')) === 403 && (await m(client, '/api/hr/employees')) === 403 && (await m(client, '/api/biz/reports')) === 403);
ok('support cannot read sales, billing or client records', (await m(support, '/api/staff/sales')) === 403 && (await m(support, '/api/staff/billing')) === 403 && (await m(support, '/api/staff/clients')) === 403 && (await m(support, '/api/staff/clients/1024')) === 403);
ok('support can read tickets and network', (await m(support, '/api/staff/tickets')) === 200 && (await m(support, '/api/staff/network')) === 200);
ok('sales cannot read payroll, employees or billing', (await m(sales, '/api/hr/payroll')) === 403 && (await m(sales, '/api/hr/employees')) === 403 && (await m(sales, '/api/staff/billing')) === 403);
const marketing = await login('marketing');
ok('web projects: marketing yes, support and sales no', (await m(marketing, '/api/staff/web')) === 200 && (await m(support, '/api/staff/web')) === 403 && (await m(sales, '/api/staff/web')) === 403 && (await m(client, '/api/staff/web')) === 403);
ok('daily sales report: sales yes, marketing and support no', (await m(sales, '/api/staff/sales-daily')) === 200 && (await m(marketing, '/api/staff/sales-daily')) === 403 && (await m(support, '/api/staff/sales-daily')) === 403);
ok('employee cannot read staff or HR admin data', (await m(emp, '/api/staff/overview')) === 403 && (await m(emp, '/api/hr/payroll')) === 403 && (await m(emp, '/api/hr/employees')) === 403);
ok('employee can read own attendance', (await m(emp, '/api/hr/me')) === 200);
ok('hr can read payroll; admin can read everything tried', (await m(hr, '/api/hr/payroll')) === 200 && (await m(admin, '/api/staff/billing')) === 200 && (await m(admin, '/api/biz/reports')) === 200);
const dec = (tok, id, status) => j(`/api/hr/leave/${id}/decision`, { method: 'POST', headers: { Authorization: 'Bearer ' + tok }, body: JSON.stringify({ status }) });
ok('only HR, Admin, C-Level decide leave', (await dec(support, 'L-1043', 'Approved')).r.status === 403 && (await dec(emp, 'L-1043', 'Approved')).r.status === 403 && (await dec(hr, 'L-1043', 'Approved')).r.status === 200);
ok('leave decision rejects other values', (await dec(hr, 'L-1043', 'Deleted')).r.status === 400);

const post = (tok, path, b) => j(path, { method: 'POST', headers: { Authorization: 'Bearer ' + tok }, body: typeof b === 'string' ? b : JSON.stringify(b) });
ok('clock-in rejects impossible coordinates', (await post(emp, '/api/hr/attendance/clock', { type: 'in', lat: 999, lng: 101 })).r.status === 400);
ok('clock-in rejects an unknown location name', (await post(emp, '/api/hr/attendance/clock', { type: 'in', lat: 3.1, lng: 101.6, place: '<script>alert(1)</script>' })).r.status === 400);
ok('clock-out before clock-in refused', (await post(await login('employee', 'fresh' + Date.now() + '@demo.shinjiru.app'), '/api/hr/attendance/clock', { type: 'out', lat: 3.1, lng: 101.6 })).r.status === 409);
ok('leave rejects unknown type and bad dates', (await post(emp, '/api/hr/leave', { type: 'Hack', from: '2027-01-05', to: '2027-01-06' })).r.status === 400 && (await post(emp, '/api/hr/leave', { type: 'Annual leave', from: '2027-01-06', to: '2027-01-05' })).r.status === 400 && (await post(emp, '/api/hr/leave', { type: 'Annual leave', from: 'x', to: 'y' })).r.status === 400);
const lv = await post(emp, '/api/hr/leave', { type: 'Annual leave', from: '2027-01-05', to: '2027-01-05', reason: 'a'.repeat(5000) });
ok('leave reason is cut to a safe length', lv.r.status === 200 && lv.body.reason.length <= 200);
ok('bad ids and query values refused', (await m(admin, '/api/staff/clients/1%20OR%201=1')) === 400 && (await m(admin, '/api/staff/tickets/..%2F..%2Fetc')) >= 400 && (await m(admin, '/api/staff/sales?year=abc')) === 400 && (await m(emp, '/api/hr/history?month=2026-13')) === 400 && (await m(client, '/api/invoices/abc')) === 400);
ok('malformed JSON gives a clean 400', await (async () => { const r = await post(emp, '/api/hr/leave', '{bad'); return r.r.status === 400 && !/at |Error:|node_modules/.test(JSON.stringify(r.body)); })());
ok('oversized body refused', (await post(emp, '/api/hr/leave', { reason: 'x'.repeat(60000) })).r.status === 413);
ok('unknown API route gives 404 JSON', await (async () => { const r = await get('/api/does-not-exist', admin); return r.r.status === 404 && r.body?.error === 'Not found'; })());
ok('sign-in rejects a malformed email', (await j('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 'not-an-email', password: 'x' }) })).r.status === 400);
let limited = false; for (let i = 0; i < 12 && !limited; i++) { const r = await j('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 'brute@demo.shinjiru.app', password: 'guess' + i, role: 'client' }) }); if (r.r.status === 429) limited = true; }
ok('repeated sign-ins for one account are throttled', limited);
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
