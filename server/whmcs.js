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
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-insecure-secret';

export function signSession(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifySession(token) {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  if (
    sig.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  ) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}
