// Clearly-labelled SAMPLE data for recruitment, performance, projects,
// knowledge base, datacentre, procurement, approvals and reports.
// All people and vendor names are fictional.

export const recruitment = {
  openings: [
    { id: 'J-31', title: 'Senior Support Engineer', dept: 'Support', type: 'Full-time', applicants: 24, posted: '2026-12-02' },
    { id: 'J-32', title: 'Network Engineer (Night shift)', dept: 'Infrastructure', type: 'Shift', applicants: 11, posted: '2026-12-09' },
    { id: 'J-33', title: 'Account Executive', dept: 'Sales', type: 'Full-time', applicants: 37, posted: '2026-12-15' },
  ],
  stages: [
    { key: 'applied', label: 'Applied', people: [{ name: 'Lina Aziz', role: 'Account Executive', days: 2 }, { name: 'Tom Yeo', role: 'Senior Support Engineer', days: 3 }, { name: 'Sara Goh', role: 'Account Executive', days: 4 }] },
    { key: 'screening', label: 'Screening', people: [{ name: 'Imran Shah', role: 'Network Engineer', days: 5 }, { name: 'Mei Chen', role: 'Senior Support Engineer', days: 6 }] },
    { key: 'interview', label: 'Interview', people: [{ name: 'Kavin Raj', role: 'Senior Support Engineer', days: 9 }, { name: 'Anis Zul', role: 'Account Executive', days: 8 }] },
    { key: 'offer', label: 'Offer', people: [{ name: 'Joel Lau', role: 'Network Engineer', days: 14 }] },
  ],
};

export const performance = {
  cycle: 'H2 2026 review', due: '2027-01-15', completed: 6, total: 11,
  people: [
    { name: 'Chloe Wong', dept: 'Support', goals: 5, progress: 92, rating: 'Exceeds', status: 'Completed' },
    { name: 'Aisyah Rahman', dept: 'Support', goals: 4, progress: 80, rating: 'Meets', status: 'Completed' },
    { name: 'Priya Nair', dept: 'Sales', goals: 4, progress: 110, rating: 'Exceeds', status: 'Completed' },
    { name: 'Wei Jie Ong', dept: 'Infrastructure', goals: 3, progress: 74, rating: 'Meets', status: 'Manager review' },
    { name: 'Daniel Tan', dept: 'Support', goals: 4, progress: 61, rating: '-', status: 'Self review' },
    { name: 'Ravi Kumar', dept: 'Infrastructure', goals: 3, progress: 45, rating: '-', status: 'Not started' },
  ],
};

export const projects = {
  projects: [
    { id: 'P-12', name: 'Client portal app rollout', owner: 'Hana Lee', due: '2027-02-28', progress: 68, status: 'On track', tasks: 42, done: 29 },
    { id: 'P-13', name: 'Colo KL-1 rack expansion', owner: 'Wei Jie Ong', due: '2027-01-31', progress: 40, status: 'At risk', tasks: 18, done: 7 },
    { id: 'P-14', name: 'Microsoft 365 migration service', owner: 'Marcus Lim', due: '2027-03-15', progress: 22, status: 'On track', tasks: 25, done: 5 },
    { id: 'P-15', name: 'Network core upgrade', owner: 'Ravi Kumar', due: '2026-12-31', progress: 90, status: 'On track', tasks: 30, done: 27 },
  ],
  tasks: [
    { id: 'T-401', title: 'Wire live WHMCS credentials', project: 'Client portal app rollout', assignee: 'Faiz Musa', due: '2027-01-05', status: 'To do', priority: 'High' },
    { id: 'T-402', title: 'Confirm ticket desk API access', project: 'Client portal app rollout', assignee: 'Chloe Wong', due: '2027-01-06', status: 'In progress', priority: 'High' },
    { id: 'T-388', title: 'Install PDUs in racks A13 to A16', project: 'Colo KL-1 rack expansion', assignee: 'Wei Jie Ong', due: '2026-12-30', status: 'In progress', priority: 'Urgent' },
    { id: 'T-390', title: 'Order 10G optics', project: 'Network core upgrade', assignee: 'Ravi Kumar', due: '2026-12-29', status: 'Done', priority: 'Standard' },
    { id: 'T-395', title: 'Draft migration price list', project: 'Microsoft 365 migration service', assignee: 'Priya Nair', due: '2027-01-10', status: 'To do', priority: 'Standard' },
    { id: 'T-380', title: 'Failover test on core routers', project: 'Network core upgrade', assignee: 'Ravi Kumar', due: '2026-12-28', status: 'Done', priority: 'High' },
  ],
};

export const knowledge = [
  { id: 1, title: 'Resetting a cPanel password for a client', category: 'Support', views: 1840, updated: '2026-12-18', summary: 'Steps to verify the account owner and reset access from WHMCS.' },
  { id: 2, title: 'Colocation power and bandwidth limits', category: 'Sales', views: 920, updated: '2026-12-26', summary: '1.5 kW included per rack, upgradable to 5 kW. Shared 1 Gbps has no transfer cap, subject to the AUP.' },
  { id: 3, title: 'Handling an overdue invoice suspension', category: 'Billing', views: 1310, updated: '2026-12-10', summary: 'When services suspend, how to reinstate after payment and what to tell the customer.' },
  { id: 4, title: 'Domain transfer to Shinjiru checklist', category: 'Support', views: 760, updated: '2026-11-29', summary: 'Unlock, auth code, registrant email and the usual five-day wait.' },
  { id: 5, title: 'Night shift incident escalation', category: 'Operations', views: 540, updated: '2026-12-21', summary: 'Who to call, in what order, for a node down or network degradation.' },
  { id: 6, title: 'Quoting Microsoft 365 seat add-ons', category: 'Sales', views: 610, updated: '2026-12-22', summary: 'Pro-rating rules and how to raise the order against an existing tenant.' },
  { id: 7, title: 'Submitting an expense claim', category: 'People', views: 430, updated: '2026-12-15', summary: 'Categories, receipt rules and the monthly cut-off date.' },
];

export const datacentre = {
  site: 'Colo KL-1', powerKw: 86, powerCapKw: 120, coolingC: 22.4,
  racks: [
    { id: 'A09', usedU: 38, totalU: 42, powerKw: 4.2, capKw: 5, customer: 'Shared hosting', status: 'Operational' },
    { id: 'A10', usedU: 40, totalU: 42, powerKw: 4.7, capKw: 5, customer: 'Shared hosting', status: 'Operational' },
    { id: 'A11', usedU: 22, totalU: 42, powerKw: 2.1, capKw: 5, customer: 'Cloud VPS', status: 'Operational' },
    { id: 'A12', usedU: 30, totalU: 42, powerKw: 1.4, capKw: 1.5, customer: 'Amano Malaysia', status: 'Degraded' },
    { id: 'A13', usedU: 0, totalU: 42, powerKw: 0, capKw: 5, customer: 'Unallocated', status: 'Operational' },
    { id: 'A14', usedU: 0, totalU: 42, powerKw: 0, capKw: 5, customer: 'Unallocated', status: 'Operational' },
    { id: 'B01', usedU: 36, totalU: 42, powerKw: 3.9, capKw: 5, customer: 'Dedicated servers', status: 'Operational' },
    { id: 'B02', usedU: 18, totalU: 42, powerKw: 1.8, capKw: 5, customer: 'Nexcode Sdn Bhd', status: 'Operational' },
  ],
};

export const procurement = {
  currency: 'MYR',
  vendors: [
    { name: 'Vertex Systems', category: 'Servers', spendYtd: 482000, rating: 'Preferred', contact: 'sales@vertex.example' },
    { name: 'Northlink Networks', category: 'Network gear', spendYtd: 211000, rating: 'Preferred', contact: 'orders@northlink.example' },
    { name: 'PowerGrid Supplies', category: 'Power and cooling', spendYtd: 96000, rating: 'Approved', contact: 'hello@powergrid.example' },
    { name: 'OfficeNest', category: 'Office and IT', spendYtd: 38000, rating: 'Approved', contact: 'care@officenest.example' },
  ],
  orders: [
    { id: 'PO-2071', vendor: 'Vertex Systems', item: '4 × rack servers for A13', amount: 96000, requested: 'Wei Jie Ong', date: '2026-12-22', status: 'Pending' },
    { id: 'PO-2070', vendor: 'Northlink Networks', item: '10G optics, 24 units', amount: 14400, requested: 'Ravi Kumar', date: '2026-12-19', status: 'Approved' },
    { id: 'PO-2068', vendor: 'PowerGrid Supplies', item: 'PDUs for racks A13 to A16', amount: 21800, requested: 'Wei Jie Ong', date: '2026-12-15', status: 'Approved' },
    { id: 'PO-2065', vendor: 'OfficeNest', item: '5 × staff laptops', amount: 19500, requested: 'Nur Izzati', date: '2026-12-08', status: 'Paid' },
  ],
};

export const approvals = [
  { id: 'L-1043', kind: 'Leave', who: 'Daniel Tan', what: 'Medical leave, 30 Dec (1 day)', when: '2h' },
  { id: 'L-1044', kind: 'Leave', who: 'Arjun Singh', what: 'Annual leave, 4 to 6 Jan (3 days)', when: '5h' },
  { id: 'C-2201', kind: 'Claim', who: 'Priya Nair', what: 'Client entertainment, MYR 286.50', when: '1d' },
  { id: 'PO-2071', kind: 'Purchase', who: 'Wei Jie Ong', what: '4 × rack servers, MYR 96,000.00', when: '6d' },
  { id: 'PAY-1226', kind: 'Payroll', who: 'Nur Izzati', what: 'December 2026 payroll run, MYR 58,530.00 net', when: '1d' },
];

export const reports = {
  // Quarterly revenue (MYR thousands) and headcount, for the summary chart
  quarters: [{ q: 'Q1', revenue: 1280, cost: 910 }, { q: 'Q2', revenue: 1340, cost: 935 }, { q: 'Q3', revenue: 1415, cost: 960 }, { q: 'Q4', revenue: 1460, cost: 985 }],
  catalogue: [
    { id: 'r1', name: 'Monthly revenue by product line', area: 'Finance', last: '2026-12-01' },
    { id: 'r2', name: 'Accounts receivable aging', area: 'Finance', last: '2026-12-27' },
    { id: 'r3', name: 'Support SLA and first response', area: 'Support', last: '2026-12-22' },
    { id: 'r4', name: 'Churn and at-risk clients', area: 'Sales', last: '2026-12-15' },
    { id: 'r5', name: 'Attendance and lateness', area: 'People', last: '2026-12-26' },
    { id: 'r6', name: 'Payroll cost by department', area: 'People', last: '2026-11-30' },
    { id: 'r7', name: 'Rack and power utilisation', area: 'Infrastructure', last: '2026-12-20' },
    { id: 'r8', name: 'Campaign return on ad spend', area: 'Marketing', last: '2026-12-18' },
  ],
};
