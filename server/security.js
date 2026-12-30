// Security middleware and input checks shared by every route.
import crypto from 'node:crypto';

// ---- Response headers -------------------------------------------------------
// Sent on every response. The policy allows only this origin, the map tiles
// and the two font hosts; nothing may frame the app or run inline script.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://*.tile.openstreetmap.org",
  "media-src 'self'",
  "connect-src 'self'",
  "frame-src 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

export function securityHeaders(req, res, next) {
  res.setHeader('Content-Security-Policy', CSP);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(), microphone=(), payment=(), usb=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (req.path.startsWith('/api/')) { res.setHeader('Cache-Control', 'no-store'); res.setHeader('Pragma', 'no-cache'); }
  next();
}

// Behind a TLS-terminating proxy in production, refuse plain HTTP.
export function httpsOnly(req, res, next) {
  if (process.env.NODE_ENV === 'production' && req.headers['x-forwarded-proto'] === 'http') {
    return res.redirect(308, `https://${req.headers.host}${req.originalUrl}`);
  }
  next();
}

// ---- Rate limiting ----------------------------------------------------------
// Fixed-window counters held in memory, with a hard cap on how many keys are
// tracked so the limiter cannot itself be used to exhaust memory.
export function rateLimit({ windowMs, max, key = (req) => req.ip, message = 'Too many requests. Try again shortly.' }) {
  const hits = new Map();
  const sweep = () => { const now = Date.now(); for (const [k, v] of hits) if (v.reset <= now) hits.delete(k); };
  setInterval(sweep, windowMs).unref();
  return (req, res, next) => {
    const k = String(key(req)).slice(0, 200); const now = Date.now();
    let e = hits.get(k);
    if (!e || e.reset <= now) { if (hits.size > 50000) sweep(); if (hits.size > 50000) hits.clear(); e = { n: 0, reset: now + windowMs }; hits.set(k, e); }
    e.n += 1;
    res.setHeader('RateLimit-Limit', String(max)); res.setHeader('RateLimit-Remaining', String(Math.max(0, max - e.n)));
    if (e.n > max) { res.setHeader('Retry-After', String(Math.ceil((e.reset - now) / 1000))); return res.status(429).json({ error: message }); }
    next();
  };
}

// ---- Input checks -----------------------------------------------------------
export const isEmail = (s) => typeof s === 'string' && s.length <= 254 && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(s);
export const isIsoDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
export const isId = (s) => typeof s === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(s);
export const isNumericId = (s) => /^\d{1,12}$/.test(String(s));
export const text = (s, max) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');
export const inRange = (n, lo, hi) => typeof n === 'number' && Number.isFinite(n) && n >= lo && n <= hi;

// Constant-time string comparison.
export function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
