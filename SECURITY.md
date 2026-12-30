# Security

This describes the controls in the app as built. It is not a certification:
nothing here has been through an independent penetration test.

## Modes
- **Demo mode** (no WHMCS credentials set): any email and password signs in, and
  every screen shows bundled sample data. No real system is contacted.
- **Live mode** (WHMCS credentials set): only client sign-in exists, checked by
  WHMCS. Staff sign-in is not built yet, so no staff route is reachable.

## Controls
| Area | Control |
|---|---|
| Sessions | HMAC-SHA256 signed, expire after 8 hours (configurable, 24 hours at most), carry the mode they were issued in. A demo session is refused by a live server. |
| Signing secret | Required in live mode, at least 32 characters; the server refuses to start without it. In demo mode a random secret is made at each start. |
| Access | Every route checks the role on the server (`ACCESS` in server/index.js). Hiding a screen is never the control. |
| Sign-in throttling | 8 attempts per account and 20 per address every 15 minutes; 300 API calls per address per minute. |
| Input | Ids, dates, coordinates, leave types and location names are validated; free text is length-limited and stripped of control characters; request bodies are capped at 20 KB. |
| Upstream calls | WHMCS and ticket-desk credentials stay on the server. Calls time out after 15 seconds and do not follow redirects. |
| Browser | Content-Security-Policy with no inline or third-party script, frame blocking, no-sniff, HSTS, no referrer, and a Permissions-Policy that allows only location. API responses are not cached. |
| Errors | Unknown routes and failures return a short JSON message; no stack traces. |
| Dependencies | `npm audit` reports no known vulnerabilities as of this change. |

## Testing
`npm run test:security` runs 32 checks against a running server: forged and
expired tokens, role access for each role, input validation, throttling and
response headers.

## Known gaps
- No staff sign-in, single sign-on or two-step verification.
- No database and no audit log: demo records live in memory.
- The session token is kept in browser storage, so a script-injection flaw
  would expose it. The content policy reduces that risk; moving to an
  HTTP-only cookie removes it.
- Attendance location comes from the device and can be falsified.
- Rate limits are per server process, not shared across several servers.
- The demo's public repository contains the server source.
