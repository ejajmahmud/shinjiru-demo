// Clearly-labelled SAMPLE data for the Reseller portal. A reseller runs their
// own white-label hosting business on top of Shinjiru: sub-clients, plans,
// provisioning and commission payouts. None of this is real customer data.

export const resellerOverview = {
  company: 'Zeta Digital',
  plan: 'Reseller Pro',
  currency: 'MYR',
  subClients: 42,
  activeAccounts: 58,
  mrr: 8740,          // what the reseller bills their own clients
  cost: 6130,         // what Shinjiru bills the reseller
  margin: 2610,       // mrr - cost
  walletBalance: 1240,
  pendingPayout: 2610,
  commissionRate: 20, // % on referred Shinjiru products
  diskUsedGB: 318,
  diskTotalGB: 500,
  acctUsed: 58,
  acctTotal: 100,
  // 14-day reseller revenue (MYR, hundreds)
  revenueSeries: [62, 58, 65, 71, 68, 74, 80, 77, 84, 81, 88, 90, 86, 94],
};

export const resellerClients = [
  { id: 5001, name: 'Hafiz A.', company: 'Kopi Haus', email: 'hafiz@kopihaus.my', status: 'Active', plan: 'Starter', since: '2024-04-12', mrr: 45,
    services: [{ name: 'Starter Hosting', status: 'Active', nextdue: '2027-01-12', amount: 45, cycle: 'Monthly' }],
    invoices: [{ id: 'R-3012', date: '2026-12-01', total: 45, status: 'Paid' }] },
  { id: 5002, name: 'Mei Ling', company: 'Bloom Florist', email: 'mei@bloom.my', status: 'Active', plan: 'Business', since: '2023-11-02', mrr: 120,
    services: [{ name: 'Business Hosting', status: 'Active', nextdue: '2027-02-02', amount: 90, cycle: 'Monthly' }, { name: 'SSL Wildcard', status: 'Active', nextdue: '2027-02-02', amount: 30, cycle: 'Monthly' }],
    invoices: [{ id: 'R-3009', date: '2026-12-01', total: 120, status: 'Paid' }, { id: 'R-2990', date: '2026-11-01', total: 120, status: 'Paid' }] },
  { id: 5003, name: 'Arun K.', company: 'Spice Route', email: 'arun@spiceroute.my', status: 'Suspended', plan: 'Starter', since: '2024-07-21', mrr: 0,
    services: [{ name: 'Starter Hosting', status: 'Suspended', nextdue: '2026-12-01', amount: 45, cycle: 'Monthly' }],
    invoices: [{ id: 'R-3001', date: '2026-11-28', total: 45, status: 'Overdue' }] },
  { id: 5004, name: 'Sofia R.', company: 'Studio Lumen', email: 'sofia@lumen.studio', status: 'Active', plan: 'Business', since: '2022-09-15', mrr: 160,
    services: [{ name: 'Business Hosting', status: 'Active', nextdue: '2027-01-15', amount: 90, cycle: 'Monthly' }, { name: 'Cloud VPS - 2GB', status: 'Active', nextdue: '2027-01-15', amount: 70, cycle: 'Monthly' }],
    invoices: [{ id: 'R-3015', date: '2026-12-01', total: 160, status: 'Unpaid' }] },
  { id: 5005, name: 'Daniel W.', company: 'Trek Gear', email: 'dan@trekgear.my', status: 'Active', plan: 'Pro', since: '2023-02-08', mrr: 240,
    services: [{ name: 'Pro Hosting', status: 'Active', nextdue: '2027-03-08', amount: 180, cycle: 'Monthly' }, { name: 'Daily Backup', status: 'Active', nextdue: '2027-03-08', amount: 60, cycle: 'Monthly' }],
    invoices: [{ id: 'R-3018', date: '2026-12-01', total: 240, status: 'Paid' }] },
  { id: 5006, name: 'Priya M.', company: 'Little Readers', email: 'priya@littlereaders.my', status: 'Active', plan: 'Starter', since: '2025-01-30', mrr: 45,
    services: [{ name: 'Starter Hosting', status: 'Active', nextdue: '2027-01-30', amount: 45, cycle: 'Monthly' }],
    invoices: [{ id: 'R-3020', date: '2026-12-01', total: 45, status: 'Paid' }] },
];

export const resellerPlans = [
  { id: 'p1', name: 'Starter', disk: '10 GB SSD', bandwidth: '100 GB', price: 45, cost: 28, accounts: 21, active: true },
  { id: 'p2', name: 'Business', disk: '50 GB SSD', bandwidth: 'Unmetered', price: 90, cost: 55, accounts: 18, active: true },
  { id: 'p3', name: 'Pro', disk: '150 GB NVMe', bandwidth: 'Unmetered', price: 180, cost: 110, accounts: 11, active: true },
  { id: 'p4', name: 'Starter (legacy)', disk: '5 GB SSD', bandwidth: '50 GB', price: 35, cost: 22, accounts: 8, active: false },
];

export const resellerEarnings = {
  currency: 'MYR',
  commissionRate: 20,
  pendingPayout: 2610,
  lifetimeEarnings: 41880,
  thisMonth: 2610,
  lastMonth: 2480,
  // 6-month margin trend (MYR)
  series: [2120, 2250, 2190, 2380, 2480, 2610],
  payouts: [
    { id: 'PO-241', date: '2026-12-01', amount: 2480, status: 'Paid', method: 'Bank transfer' },
    { id: 'PO-233', date: '2026-11-01', amount: 2380, status: 'Paid', method: 'Bank transfer' },
    { id: 'PO-225', date: '2026-10-01', amount: 2190, status: 'Paid', method: 'Bank transfer' },
    { id: 'PO-250', date: '2026-01-01', amount: 2610, status: 'Pending', method: 'Bank transfer' },
  ],
};
