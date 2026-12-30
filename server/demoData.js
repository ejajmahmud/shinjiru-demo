// Clearly-labelled SAMPLE data used when WHMCS is not configured.
// This lets the whole app run and be demoed before live credentials exist.
// None of this is real customer data.

export const demoClient = {
  id: 1024,
  firstname: 'Demo',
  lastname: 'User',
  companyname: 'Demo Sdn. Bhd.',
  email: 'demo@example.com',
  phonenumber: '+60 3-1234 5678',
  address1: 'Level 10, Menara Demo',
  city: 'Kuala Lumpur',
  state: 'Wilayah Persekutuan',
  postcode: '50000',
  country: 'MY',
  credit: '15.00',
  currency_code: 'MYR',
  status: 'Active',
};

export const demoDomains = [
  { id: 501, domain: 'demo-store.my', status: 'Active', registrationdate: '2023-02-11', nextduedate: '2027-02-11', registrar: 'Shinjiru', autorenew: true },
  { id: 502, domain: 'demobrand.com', status: 'Active', registrationdate: '2021-08-03', nextduedate: '2027-08-03', registrar: 'Shinjiru', autorenew: true },
  { id: 503, domain: 'legacy-demo.net', status: 'Expired', registrationdate: '2019-05-20', nextduedate: '2026-05-20', registrar: 'Shinjiru', autorenew: false },
];

export const demoServices = [
  { id: 901, name: 'Business Web Hosting', domain: 'demo-store.my', status: 'Active', nextduedate: '2027-02-11', amount: '180.00', billingcycle: 'Annually' },
  { id: 902, name: 'Cloud VPS - 4GB', domain: 'app.demobrand.com', status: 'Active', nextduedate: '2027-01-15', amount: '95.00', billingcycle: 'Monthly' },
  { id: 903, name: 'Microsoft 365 Business', domain: 'demobrand.com', status: 'Suspended', nextduedate: '2026-12-01', amount: '32.00', billingcycle: 'Monthly' },
];

export const demoInvoices = [
  { id: 20451, date: '2026-12-01', duedate: '2026-12-15', total: '127.00', status: 'Unpaid', currency: 'MYR' },
  { id: 20390, date: '2026-11-01', duedate: '2026-11-15', total: '95.00', status: 'Paid', currency: 'MYR' },
  { id: 20288, date: '2026-10-11', duedate: '2026-10-25', total: '180.00', status: 'Paid', currency: 'MYR' },
  { id: 20150, date: '2026-09-01', duedate: '2026-09-15', total: '32.00', status: 'Cancelled', currency: 'MYR' },
];

export const demoInvoiceItems = {
  20451: [
    { description: 'Cloud VPS - 4GB (15/12/2026 - 14/01/2027)', amount: '95.00' },
    { description: 'Microsoft 365 Business (01/12/2026 - 31/12/2026)', amount: '32.00' },
  ],
};

export const demoTickets = [
  { id: 7781, tid: 'SJR-7781', subject: 'VPS reboot request', status: 'Answered', lastreply: '2026-12-20 14:32', department: 'Technical Support' },
  { id: 7760, tid: 'SJR-7760', subject: 'Invoice #20390 clarification', status: 'Closed', lastreply: '2026-11-18 09:05', department: 'Billing' },
  { id: 7742, tid: 'SJR-7742', subject: 'Domain transfer to Shinjiru', status: 'Open', lastreply: '2026-12-22 11:40', department: 'Domains' },
];
