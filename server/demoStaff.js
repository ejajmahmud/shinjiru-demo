// Clearly-labelled SAMPLE data for the staff-facing consoles (Admin, C-level,
// Support, Sales, Marketing, Billing). None of this is real customer or
// employee data - staff names here are fictional, not Shinjiru's real team.

// ---- Operations overview (mirrors the WHMCS admin dashboard) ----------------
export const opsOverview = {
  pendingOrders: 289,
  ticketsWaiting: 23,
  pendingCancellations: 209,
  pendingModuleActions: 4,
  activeClients: 17361,
  usersOnlineLastHour: 41,
  mrr: 486200,
  currency: 'MYR',
  // 14-day revenue (MYR, thousands) for the trend chart
  revenueSeries: [38, 41, 36, 44, 47, 43, 52, 49, 55, 51, 58, 54, 61, 63],
  // New signups per day, same window
  signupSeries: [22, 31, 18, 27, 40, 33, 29, 44, 38, 51, 42, 47, 55, 61],
  // Revenue split by product line
  revenueByLine: [
    { label: 'Shared Hosting', value: 142000 },
    { label: 'Dedicated & Colo', value: 161000 },
    { label: 'Cloud VPS', value: 98000 },
    { label: 'Domains', value: 41200 },
    { label: 'Microsoft 365', value: 44000 },
  ],
};

// ---- Infrastructure / network status ---------------------------------------
export const networkStatus = [
  { id: 'sh-v13', node: 'Biz SH-v13', host: 'snapper.zetadns.net', status: 'Operational', uptime: 99.99, load: 0.42 },
  { id: 'sh-v14', node: 'Biz SH-v14', host: 'otter.zetadns.net', status: 'Operational', uptime: 99.98, load: 0.55 },
  { id: 'sh-v15', node: 'Biz SH-v15', host: 'kitsune.zetadns.net', status: 'Degraded', uptime: 99.71, load: 0.88 },
  { id: 'sh-v1', node: 'Biz SH-v1', host: 'ferret.awedns.com', status: 'Operational', uptime: 99.95, load: 0.37 },
  { id: 'colo-kl1', node: 'Colo KL-1', host: 'rack-a12.shinjiru.net', status: 'Operational', uptime: 100.0, load: 0.29 },
];

// ---- Staff presence (fictional names) --------------------------------------
export const staffOnline = [
  { id: 1, name: 'Aisyah R.', role: 'Shift Support', since: '14m', tickets: 6 },
  { id: 2, name: 'Daniel T.', role: 'Shift Support', since: '12m', tickets: 4 },
  { id: 3, name: 'Priya N.', role: 'Sales', since: '12m', tickets: 2 },
  { id: 4, name: 'Faiz M.', role: 'Billing', since: '10m', tickets: 3 },
  { id: 5, name: 'Chloe W.', role: 'Shift Support', since: '7m', tickets: 5 },
  { id: 6, name: 'Arjun S.', role: 'Marketing', since: '5m', tickets: 0 },
];

// ---- Support ticket queue (mirrors the 247LiveSupport desk) -----------------
export const ticketQueue = [
  {
    id: 121181, ref: '#89120742', subject: 'Colocation Pricing & Business Partnership - Malaysia',
    group: 'Sales Support - Local', owner: 'Priya N.', state: 'Assigned', priority: 'Standard',
    requester: 'Paul (Amano Malaysia)', channel: 'Email', updated: '2m', created: '2026-12-25 18:25',
    tags: ['ai-rnd-draft', 'colocation'], unread: true,
    messages: [
      { from: 'Paul', side: 'in', at: '2026-12-25 18:25', body: 'Hi Team,\n\nPlease advise on:\n1. Is the 1Gbps shared bandwidth subject to any usage limits or additional charges?\n2. Can we upgrade the 1.5kW power allocation if our customers require more power?\n3. Can you confirm that we can rent smaller portions of this rack to multiple customers under our own company brand?\n\nThanks' },
      { from: 'Priya N.', side: 'out', at: '2026-12-28 14:16', body: '1Gbps shared bandwidth: no fixed data-transfer cap or overage charges. Usage must comply with our Acceptable Use Policy and must not affect other customers on the shared network. Sustained high usage requires a dedicated bandwidth subscription.\n\nPower upgrade: plan includes 1.5kW; upgradable to a maximum of 5kW per rack.\n\nRack space resale: you may sub-let portions of the rack under your own brand; you remain responsible for all charges billed by us.' },
    ],
  },
  {
    id: 121180, ref: '#89122052', subject: 'BERMINAT NAK LANGGAN - pakej hosting bisnes',
    group: 'Sales Support - Local', owner: 'Unassigned', state: 'New', priority: 'High',
    requester: 'Nurul A.', channel: 'WhatsApp', updated: '6m', created: '2026-12-28 11:02',
    tags: ['lead'], unread: true,
    messages: [{ from: 'Nurul A.', side: 'in', at: '2026-12-28 11:02', body: 'Saya berminat nak langgan pakej hosting untuk kedai online. Boleh bagi quotation?' }],
  },
  {
    id: 121176, ref: '#89122884', subject: 'Enquiry - Microsoft 365 seat add-on',
    group: 'Technical Support', owner: 'Daniel T.', state: 'Open', priority: 'Standard',
    requester: 'GUSSMANN Integrated', channel: 'Portal', updated: '18m', created: '2026-12-28 09:40',
    tags: [], unread: false,
    messages: [{ from: 'GUSSMANN Integrated', side: 'in', at: '2026-12-28 09:40', body: 'We need to add 12 Microsoft 365 Business seats to our existing tenant. What is the pro-rated cost?' }],
  },
  {
    id: 121160, ref: '#89106626', subject: 'Re: Quotation request - dedicated server',
    group: 'Sales Support - Local', owner: 'Priya N.', state: 'Pending', priority: 'Standard',
    requester: 'Nexcode Sdn Bhd', channel: 'Email', updated: '42m', created: '2026-12-27 16:12',
    tags: ['quote-sent'], unread: false,
    messages: [{ from: 'Nexcode Sdn Bhd', side: 'in', at: '2026-12-27 16:12', body: 'Following up on the dedicated server quote - can you confirm the DDoS protection tier included?' }],
  },
  {
    id: 121142, ref: '#89098120', subject: 'VPS reboot not completing',
    group: 'Technical Support', owner: 'Chloe W.', state: 'Open', priority: 'Urgent',
    requester: 'Amano IT Support', channel: 'Portal', updated: '1h', created: '2026-12-28 08:05',
    tags: ['incident'], unread: true,
    messages: [{ from: 'Amano IT Support', side: 'in', at: '2026-12-28 08:05', body: 'Our VPS is stuck on reboot for 20 minutes. Production is down. Please help urgently.' }],
  },
  {
    id: 121100, ref: '#89090011', subject: 'Invoice #20390 - payment not reflected',
    group: 'Billing', owner: 'Faiz M.', state: 'Answered', priority: 'Standard',
    requester: 'Demo Sdn. Bhd.', channel: 'Portal', updated: '3h', created: '2026-12-27 10:22',
    tags: ['payment'], unread: false,
    messages: [{ from: 'Demo Sdn. Bhd.', side: 'in', at: '2026-12-27 10:22', body: 'I paid invoice #20390 via FPX yesterday but it still shows unpaid.' }],
  },
];

export const ticketStats = {
  waiting: 23, openMine: 6, newUnassigned: 4, overdue: 2,
  firstResponseMins: 14, resolvedToday: 38,
  // SLA attainment last 7 days (%)
  slaSeries: [92, 94, 88, 96, 91, 97, 95],
};

// ---- Sales pipeline (for the Sales console, Wave 2 preview) -----------------
export const salesPipeline = {
  stages: [
    { key: 'new', label: 'New lead', count: 34, value: 128000 },
    { key: 'qualified', label: 'Qualified', count: 21, value: 96000 },
    { key: 'quoted', label: 'Quote sent', count: 15, value: 174000 },
    { key: 'won', label: 'Won', count: 9, value: 132000 },
  ],
  currency: 'MYR',
};

// ---- Clients 360 - unified directory across billing + support (SAMPLE) ------
export const clientsDirectory = [
  {
    id: 1024, name: 'Demo User', company: 'Demo Sdn. Bhd.', email: 'demo@example.com',
    phone: '+60 3-1234 5678', status: 'Active', since: '2021-03-14', country: 'MY',
    mrr: 127, ltv: 4820, currency: 'MYR', health: 'Good',
    services: [
      { name: 'Business Web Hosting', status: 'Active', nextdue: '2027-02-11', amount: 180, cycle: 'Annually' },
      { name: 'Cloud VPS - 4GB', status: 'Active', nextdue: '2027-01-15', amount: 95, cycle: 'Monthly' },
      { name: 'Microsoft 365 Business', status: 'Suspended', nextdue: '2026-12-01', amount: 32, cycle: 'Monthly' },
    ],
    invoices: [
      { id: 20451, date: '2026-12-01', total: 127, status: 'Unpaid' },
      { id: 20390, date: '2026-11-01', total: 95, status: 'Paid' },
      { id: 20288, date: '2026-10-11', total: 180, status: 'Paid' },
    ],
    tickets: [
      { ref: '#89090011', subject: 'Invoice #20390 - payment not reflected', status: 'Answered', updated: '3h' },
      { ref: 'SJR-7781', subject: 'VPS reboot request', status: 'Closed', updated: '8d' },
    ],
    timeline: [
      { at: '3h', kind: 'ticket', text: 'Opened billing ticket #89090011' },
      { at: '2d', kind: 'invoice', text: 'Invoice #20451 generated (MYR 127.00)' },
      { at: '27d', kind: 'service', text: 'Microsoft 365 Business suspended - overdue' },
    ],
  },
  {
    id: 1337, name: 'Paul Tan', company: 'Amano Malaysia Sdn Bhd', email: 'paul@amano.my',
    phone: '+60 3-7788 1200', status: 'Active', since: '2019-08-02', country: 'MY',
    mrr: 2450, ltv: 98200, currency: 'MYR', health: 'Good',
    services: [
      { name: 'Colocation - 1 Rack', status: 'Active', nextdue: '2027-06-30', amount: 2200, cycle: 'Monthly' },
      { name: 'Dedicated Bandwidth 1Gbps', status: 'Active', nextdue: '2027-06-30', amount: 250, cycle: 'Monthly' },
    ],
    invoices: [
      { id: 20470, date: '2026-12-01', total: 2450, status: 'Paid' },
      { id: 20361, date: '2026-11-01', total: 2450, status: 'Paid' },
    ],
    tickets: [
      { ref: '#89120742', subject: 'Colocation Pricing & Business Partnership', status: 'Open', updated: '2m' },
    ],
    timeline: [
      { at: '2m', kind: 'ticket', text: 'Sales enquiry on colocation partnership' },
      { at: '30d', kind: 'invoice', text: 'Invoice #20470 paid (MYR 2,450.00)' },
      { at: '1y', kind: 'service', text: 'Upgraded to dedicated 1Gbps bandwidth' },
    ],
  },
  {
    id: 1402, name: 'Lim Wei', company: 'GUSSMANN Integrated Solution', email: 'wei@gussmann.com',
    phone: '+60 4-220 9981', status: 'Active', since: '2022-01-19', country: 'MY',
    mrr: 640, ltv: 21400, currency: 'MYR', health: 'At risk',
    services: [
      { name: 'Microsoft 365 Business ×18', status: 'Active', nextdue: '2027-01-19', amount: 576, cycle: 'Monthly' },
      { name: 'Email Security Add-on', status: 'Active', nextdue: '2027-01-19', amount: 64, cycle: 'Monthly' },
    ],
    invoices: [
      { id: 20455, date: '2026-12-02', total: 640, status: 'Unpaid' },
      { id: 20340, date: '2026-11-02', total: 640, status: 'Overdue' },
    ],
    tickets: [
      { ref: '#89122884', subject: 'Enquiry - Microsoft 365 seat add-on', status: 'Open', updated: '18m' },
    ],
    timeline: [
      { at: '18m', kind: 'ticket', text: 'Requested 12 additional M365 seats' },
      { at: '2d', kind: 'invoice', text: 'Invoice #20340 went overdue' },
      { at: '40d', kind: 'risk', text: 'Flagged at-risk - 2 late payments' },
    ],
  },
  {
    id: 1455, name: 'Siti Noor', company: 'Nexcode Sdn Bhd', email: 'siti@nexcode.my',
    phone: '+60 3-5566 7788', status: 'Active', since: '2020-05-30', country: 'MY',
    mrr: 1180, ltv: 54300, currency: 'MYR', health: 'Good',
    services: [
      { name: 'Dedicated Server - E-2388G', status: 'Active', nextdue: '2027-03-10', amount: 980, cycle: 'Monthly' },
      { name: 'DDoS Protection - Advanced', status: 'Active', nextdue: '2027-03-10', amount: 200, cycle: 'Monthly' },
    ],
    invoices: [
      { id: 20466, date: '2026-12-01', total: 1180, status: 'Paid' },
      { id: 20358, date: '2026-11-01', total: 1180, status: 'Paid' },
    ],
    tickets: [
      { ref: '#89106626', subject: 'Re: Quotation request - dedicated server', status: 'Pending', updated: '42m' },
    ],
    timeline: [
      { at: '42m', kind: 'ticket', text: 'Follow-up on dedicated server quote' },
      { at: '30d', kind: 'invoice', text: 'Invoice #20466 paid (MYR 1,180.00)' },
      { at: '6mo', kind: 'service', text: 'Added Advanced DDoS protection' },
    ],
  },
  {
    id: 1490, name: 'Aaron Koh', company: 'Zeta Digital', email: 'aaron@zetadigital.co',
    phone: '+60 3-9012 3344', status: 'Active', since: '2023-07-11', country: 'MY',
    mrr: 890, ltv: 15600, currency: 'MYR', health: 'Good',
    services: [
      { name: 'Reseller Hosting - Pro', status: 'Active', nextdue: '2027-02-01', amount: 690, cycle: 'Monthly' },
      { name: 'WHM/cPanel Licenses ×10', status: 'Active', nextdue: '2027-02-01', amount: 200, cycle: 'Monthly' },
    ],
    invoices: [
      { id: 20461, date: '2026-12-01', total: 890, status: 'Paid' },
    ],
    tickets: [],
    timeline: [
      { at: '30d', kind: 'invoice', text: 'Invoice #20461 paid (MYR 890.00)' },
      { at: '5mo', kind: 'service', text: 'Scaled reseller plan to 10 licenses' },
    ],
  },
  {
    id: 1512, name: 'Nurul Aina', company: 'Kedai Online Sdn', email: 'nurul@kedaionline.my',
    phone: '+60 11-2345 6789', status: 'Suspended', since: '2024-02-28', country: 'MY',
    mrr: 0, ltv: 1240, currency: 'MYR', health: 'Churn risk',
    services: [
      { name: 'Cloud VPS - 8GB', status: 'Suspended', nextdue: '2026-11-28', amount: 160, cycle: 'Monthly' },
    ],
    invoices: [
      { id: 20452, date: '2026-11-28', total: 160, status: 'Overdue' },
    ],
    tickets: [
      { ref: '#89122052', subject: 'BERMINAT NAK LANGGAN - pakej hosting', status: 'New', updated: '6m' },
    ],
    timeline: [
      { at: '6m', kind: 'ticket', text: 'New sales enquiry (WhatsApp)' },
      { at: '30d', kind: 'risk', text: 'Service suspended - invoice overdue' },
    ],
  },
];

// ---- Billing operations (SAMPLE) -------------------------------------------
export const billingOps = {
  currency: 'MYR',
  mrr: 486200,
  outstanding: 38420,
  overdueCount: 17,
  collectedThisMonth: 442900,
  failedPayments: 9,
  refundsPending: 3,
  // 14-day collections (MYR, thousands)
  collectionsSeries: [31, 28, 35, 40, 38, 44, 41, 47, 52, 49, 55, 58, 54, 61],
  // AR aging buckets
  aging: [
    { bucket: '0-30 days', value: 21400 },
    { bucket: '31-60 days', value: 9800 },
    { bucket: '61-90 days', value: 4600 },
    { bucket: '90+ days', value: 2620 },
  ],
  // Payment method mix (share of collected value)
  methods: [
    { label: 'FPX / Online banking', value: 58 },
    { label: 'Credit / Debit card', value: 29 },
    { label: 'PayPal', value: 9 },
    { label: 'Bank transfer', value: 4 },
  ],
  invoices: [
    { id: 20455, client: 'Lim Wei', company: 'GUSSMANN Integrated', date: '2026-12-02', duedate: '2026-12-16', total: 640, status: 'Unpaid', method: 'FPX' },
    { id: 20452, client: 'Nurul Aina', company: 'Kedai Online Sdn', date: '2026-11-28', duedate: '2026-12-12', total: 160, status: 'Overdue', method: 'Card' },
    { id: 20451, client: 'Demo User', company: 'Demo Sdn. Bhd.', date: '2026-12-01', duedate: '2026-12-15', total: 127, status: 'Unpaid', method: 'FPX' },
    { id: 20470, client: 'Paul Tan', company: 'Amano Malaysia', date: '2026-12-01', duedate: '2026-12-15', total: 2450, status: 'Paid', method: 'Bank transfer' },
    { id: 20466, client: 'Siti Noor', company: 'Nexcode Sdn Bhd', date: '2026-12-01', duedate: '2026-12-15', total: 1180, status: 'Paid', method: 'Card' },
    { id: 20461, client: 'Aaron Koh', company: 'Zeta Digital', date: '2026-12-01', duedate: '2026-12-15', total: 890, status: 'Paid', method: 'FPX' },
    { id: 20340, client: 'Lim Wei', company: 'GUSSMANN Integrated', date: '2026-11-02', duedate: '2026-11-16', total: 640, status: 'Overdue', method: 'FPX' },
    { id: 20358, client: 'Siti Noor', company: 'Nexcode Sdn Bhd', date: '2026-11-01', duedate: '2026-11-15', total: 1180, status: 'Paid', method: 'Card' },
    { id: 20150, client: 'Demo User', company: 'Demo Sdn. Bhd.', date: '2026-09-01', duedate: '2026-09-15', total: 32, status: 'Cancelled', method: '-' },
  ],
  // Failed payments / dunning queue
  dunning: [
    { client: 'Kedai Online Sdn', invoice: 20452, amount: 160, attempts: 3, lastError: 'Card declined (insufficient funds)', nextRetry: 'in 2 days' },
    { client: 'GUSSMANN Integrated', invoice: 20340, amount: 640, attempts: 2, lastError: 'FPX timeout', nextRetry: 'tomorrow' },
    { client: 'Orbit Media', invoice: 20299, amount: 420, attempts: 4, lastError: 'Card expired', nextRetry: 'manual review' },
  ],
};

// ---- Marketing (SAMPLE) -----------------------------------------------------
export const marketing = {
  currency: 'MYR',
  visitors: 128400,
  signups: 2140,
  conversionRate: 1.67,
  activeCampaigns: 5,
  mqlToPaid: 18.4,
  // 14-day trend
  visitorSeries: [7800, 8200, 7600, 9100, 9800, 9300, 10200, 9600, 10800, 10100, 11200, 10700, 11800, 12200],
  signupSeries: [120, 138, 110, 152, 171, 160, 182, 169, 195, 181, 205, 196, 221, 238],
  // Acquisition funnel
  funnel: [
    { stage: 'Visitors', value: 128400 },
    { stage: 'Leads', value: 14600 },
    { stage: 'Signups', value: 2140 },
    { stage: 'Paid', value: 394 },
  ],
  // Traffic channels
  channels: [
    { label: 'Organic search', visitors: 54300, share: 42 },
    { label: 'Paid search (Google Ads)', visitors: 29500, share: 23 },
    { label: 'Social (FB/IG)', visitors: 20500, share: 16 },
    { label: 'Direct', visitors: 15400, share: 12 },
    { label: 'Referral / affiliate', visitors: 8700, share: 7 },
  ],
  campaigns: [
    { id: 'c1', name: 'Year-End Hosting Sale', channel: 'Google Ads', status: 'Active', impressions: 412000, clicks: 9800, conversions: 186, spend: 7400, revenue: 41200 },
    { id: 'c2', name: 'Colocation Partner Push', channel: 'LinkedIn', status: 'Active', impressions: 88000, clicks: 2100, conversions: 22, spend: 3200, revenue: 52800 },
    { id: 'c3', name: 'M365 Migration Webinar', channel: 'Email', status: 'Active', impressions: 24000, clicks: 3600, conversions: 74, spend: 600, revenue: 18800 },
    { id: 'c4', name: 'Ramadan Promo (.my domains)', channel: 'Facebook', status: 'Scheduled', impressions: 0, clicks: 0, conversions: 0, spend: 0, revenue: 0 },
    { id: 'c5', name: 'Reseller Referral Drive', channel: 'Affiliate', status: 'Active', impressions: 0, clicks: 1400, conversions: 41, spend: 2050, revenue: 24600 },
    { id: 'c6', name: 'Black Friday VPS', channel: 'Google Ads', status: 'Ended', impressions: 650000, clicks: 15200, conversions: 320, spend: 11800, revenue: 86400 },
  ],
  coupons: [
    { code: 'YEAREND30', discount: '30% off first year', used: 412, limit: 1000, revenue: 38900, status: 'Active' },
    { code: 'VPS50', discount: 'MYR 50 off VPS', used: 188, limit: 500, revenue: 17600, status: 'Active' },
    { code: 'MOVE2SHINJIRU', discount: 'Free migration', used: 96, limit: 0, revenue: 12400, status: 'Active' },
    { code: 'BF2025', discount: '40% off', used: 540, limit: 540, revenue: 86400, status: 'Expired' },
  ],
};
