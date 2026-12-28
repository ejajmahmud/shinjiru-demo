# Shinjiru — Client Portal App

A client portal for Shinjiru hosting customers: dashboard, domains, services,
billing/invoices, support tickets and profile. Built as a **web app (React)**
plus a **thin backend proxy** that talks to the Shinjiru WHMCS billing system
(`billing.shinjiru.com.my`).

> **Authorized use only.** This app is intended to be built and operated by
> Shinjiru (or with Shinjiru's authorization). It requires WHMCS API credentials
> that only the account owner can issue.

## Why there's a backend

The WHMCS API needs an **identifier + secret**. Those must never be shipped in a
browser. So:

```
Browser (React)  ──►  /api/*  (Express proxy, holds the secret)  ──►  WHMCS api.php
```

- End users log in with **their own** Shinjiru email + password (WHMCS
  `ValidateLogin`). The app issues a short signed session token; it never stores
  the user's password.
- The proxy maps clean endpoints (`/api/domains`, `/api/invoices`, …) to WHMCS
  API actions (`GetClientsDomains`, `GetInvoices`, …).

## Run it

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # web on http://localhost:5173, API on :8787
```

### Demo mode (default)
With no `WHMCS_*` values set, the backend serves **clearly-labelled sample data**
and accepts any login. Good for trying the UI and the flows.

### Live mode
In WHMCS admin: **Setup → Staff Management → API Credentials**, create a role with
at least `GetClientsDetails`, `GetClientsDomains`, `GetClientsProducts`,
`GetInvoices`, `GetInvoice`, `GetTickets`, `ValidateLogin`. Then set in `.env`:

```
WHMCS_API_URL=https://billing.shinjiru.com.my/includes/api.php
WHMCS_API_IDENTIFIER=xxxx
WHMCS_API_SECRET=xxxx
SESSION_SECRET=<long random string>
```

Restart `npm run dev`. The login banner disappears and real account data loads.
WHMCS **API IP Access Restriction** must allow the server's IP.

## Production build

```bash
npm run build     # outputs static frontend to /dist
npm start         # Express serves /dist + /api on PORT (default 8787)
```

Put it behind HTTPS (e.g. Nginx) before exposing it.

## Structure

```
server/
  index.js      Express API + session auth + demo fallback
  whmcs.js      WHMCS API client + HMAC session tokens
  demoData.js   sample data (demo mode only)
src/
  api.js        frontend API client (talks to /api only)
  auth.jsx      auth context
  App.jsx       routes + protected layout
  theme.css     Shinjiru brand theme (red #D70F2A, Mulish)
  components/   Layout, UI primitives
  pages/        Login, Dashboard, Domains, Services, Billing, Support, Profile
```

## Branding

The theme uses Shinjiru's brand palette (primary red `#D70F2A`, deep red
`#9F1C20`, near-black sidebar) and the Mulish typeface, with a CSS wordmark.
To use the **official logo**, drop the asset into `public/` and reference it in
`src/components/ui.jsx` (`Wordmark`). Supply only brand assets you are authorized
to use.

## Notes / next steps

- Payment buttons currently hand off to WHMCS; wire them to your pay URL
  (`billing.shinjiru.com.my/viewinvoice.php?id=…`) or a gateway.
- "New ticket" and profile editing are read-only stubs; add `OpenTicket` /
  `UpdateClient` proxy routes when needed.
- To package as a mobile app, wrap this in Capacitor/Expo or point a React Native
  shell at the same `/api` backend.

## Going live (wiring the real APIs)

The app runs on demo data until credentials are set in `.env`. Each data source
flips to live independently — there is no all-or-nothing switch, and any source
that errors falls back to demo so the app keeps working.

### 1. WHMCS (billing.shinjiru.com.my)
Create API credentials in WHMCS: **Setup → Staff Management → API Credentials**
(grant the roles for `GetClients`, `GetClientsDetails`, `GetClientsProducts`,
`GetClientsDomains`, `GetInvoices`, `GetOrders`, `GetTickets`). Then set:

```
WHMCS_API_URL=https://billing.shinjiru.com.my/includes/api.php
WHMCS_API_IDENTIFIER=...
WHMCS_API_SECRET=...
```

Goes live: client login + dashboard/domains/services/invoices, the staff
**Clients 360** directory & profiles, **Billing Ops** invoices/outstanding/aging,
and the **Overview** KPIs (pending orders, active clients).

### 2. 247LiveSupport ticket desk
The desk is Zammad-style. Create an API token (**Profile → Token Access**) and set:

```
TICKET_API_URL=https://247livesupport.biz/api/v1
TICKET_API_TOKEN=...
TICKET_API_KIND=zammad
```

Goes live: the client **Support** page and the staff **Support desk**
(queue + conversation).

> Confirm the desk platform. If 247LiveSupport is **not** Zammad (e.g. Kayako,
> Freshdesk, osTicket), the adapter in `server/tickets.js` needs a matching
> `TICKET_API_KIND` implementation — the interface is already isolated there.

### Still illustrative (no direct source yet)
Sales pipeline, Marketing analytics, Network status, Team presence, reseller
margins, and the revenue **trend charts / payment-method mix / dunning** on the
dashboards are sample data. They need a CRM, a monitoring system, and a
reporting/analytics source respectively — wire those when available.

`GET /api/meta` reports the live/demo status of each source under `dataSources`.
