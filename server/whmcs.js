// Thin WHMCS API client. All calls are POST form-encoded to the WHMCS
// api.php endpoint. Credentials come from env and never leave the server.
import crypto from 'node:crypto';

const API_URL = process.env.WHMCS_API_URL || '';
const IDENTIFIER = process.env.WHMCS_API_IDENTIFIER || '';
const SECRET = process.env.WHMCS_API_SECRET || '';

export const isLive = () => Boolean(API_URL && IDENTIFIER && SECRET);

/**
 * Call a WHMCS API action. Returns parsed JSON.
 * Throws on transport/API errors.
 */
export async function whmcs(action, params = {}) {
  if (!isLive()) throw new Error('WHMCS not configured (demo mode)');

  const body = new URLSearchParams({
    identifier: IDENTIFIER,
    secret: SECRET,
    action,
    responsetype: 'json',
    ...stringifyValues(params),
  });

  const res = await fetch(API_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    redirect: 'error',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) throw new Error(`WHMCS HTTP ${res.status}`);
  const data = await res.json();
  if (data.result && data.result !== 'success') {
    const err = new Error(data.message || 'WHMCS API error');
    err.whmcs = data;
    throw err;
  }
  return data;
}

function stringifyValues(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    out[k] = String(v);
  }
  return out;
}

// ---- Session tokens (stateless, HMAC-signed) --------------------------------
// The signing secret must come from the environment when the server talks to
// real systems. In demo mode a random one is made at start-up, so demo
// sessions end when the server restarts and can never be replayed against a
// live server.
const WEAK = new Set(['', 'dev-insecure-secret', 'change-me-to-a-long-random-string']);
const configured = process.env.SESSION_SECRET || '';
if (isLive() && (WEAK.has(configured) || configured.length < 32)) {
  console.error('[shinjiru] Refusing to start: SESSION_SECRET must be set to a random string of at least 32 characters in live mode.');
  process.exit(1);
}
const SESSION_SECRET = WEAK.has(configured) || configured.length < 32 ? crypto.randomBytes(48).toString('base64url') : configured;
const SESSION_TTL_S = Math.min(24 * 3600, Math.max(300, Number(process.env.SESSION_TTL_SECONDS) || 8 * 3600));
const MODE = isLive() ? 'live' : 'demo';
const mac = (body) => crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');

export function signSession(payload) {
  const now = Math.floor(Date.now() / 1000);
  const body = Buffer.from(JSON.stringify({ ...payload, mode: MODE, iat: now, exp: now + SESSION_TTL_S, jti: crypto.randomBytes(9).toString('base64url') })).toString('base64url');
  return `${body}.${mac(body)}`;
}

export function verifySession(token) {
  if (typeof token !== 'string' || token.length > 2048) return null;
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [body, sig] = parts;
  const expected = mac(body);
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  let s;
  try { s = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); } catch { return null; }
  if (!s || typeof s !== 'object') return null;
  const now = Math.floor(Date.now() / 1000);
  if (typeof s.exp !== 'number' || s.exp <= now || typeof s.iat !== 'number' || s.iat > now + 60) return null;
  // A session made in demo mode is never accepted by a live server, and the reverse.
  if (s.mode !== MODE || Boolean(s.demo) !== (MODE === 'demo')) return null;
  return s;
}
