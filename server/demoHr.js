// Clearly-labelled SAMPLE data for the People (HRMS) and Company modules.
// All staff names are fictional. The office location is a placeholder point in
// Kuala Lumpur for the demo geofence, not Shinjiru's real address.

export const office = { name: 'Shinjiru HQ (demo location)', lat: 3.139, lng: 101.6869, radiusM: 200 };

export const employees = [
  { id: 'E001', name: 'Aisyah Rahman', title: 'Support Engineer', dept: 'Support', email: 'aisyah@example.com', phone: '+60 12-000 0001', joined: '2021-03-01', status: 'Active', manager: 'Chloe Wong', type: 'Full-time' },
  { id: 'E002', name: 'Daniel Tan', title: 'Support Engineer', dept: 'Support', email: 'daniel@example.com', phone: '+60 12-000 0002', joined: '2022-07-18', status: 'Active', manager: 'Chloe Wong', type: 'Full-time' },
  { id: 'E003', name: 'Chloe Wong', title: 'Support Team Lead', dept: 'Support', email: 'chloe@example.com', phone: '+60 12-000 0003', joined: '2019-01-07', status: 'Active', manager: 'Hana Lee', type: 'Full-time' },
  { id: 'E004', name: 'Priya Nair', title: 'Account Executive', dept: 'Sales', email: 'priya@example.com', phone: '+60 12-000 0004', joined: '2020-10-12', status: 'Active', manager: 'Marcus Lim', type: 'Full-time' },
  { id: 'E005', name: 'Faiz Musa', title: 'Billing Officer', dept: 'Finance', email: 'faiz@example.com', phone: '+60 12-000 0005', joined: '2021-11-22', status: 'Active', manager: 'Hana Lee', type: 'Full-time' },
  { id: 'E006', name: 'Arjun Singh', title: 'Marketing Executive', dept: 'Marketing', email: 'arjun@example.com', phone: '+60 12-000 0006', joined: '2023-02-13', status: 'Active', manager: 'Marcus Lim', type: 'Full-time' },
  { id: 'E007', name: 'Wei Jie Ong', title: 'Datacentre Technician', dept: 'Infrastructure', email: 'weijie@example.com', phone: '+60 12-000 0007', joined: '2018-06-04', status: 'Active', manager: 'Hana Lee', type: 'Shift' },
  { id: 'E008', name: 'Nur Izzati', title: 'HR Executive', dept: 'People', email: 'izzati@example.com', phone: '+60 12-000 0008', joined: '2022-01-10', status: 'On leave', manager: 'Hana Lee', type: 'Full-time' },
  { id: 'E009', name: 'Marcus Lim', title: 'Head of Growth', dept: 'Sales', email: 'marcus@example.com', phone: '+60 12-000 0009', joined: '2017-09-01', status: 'Active', manager: '—', type: 'Full-time' },
  { id: 'E010', name: 'Hana Lee', title: 'Operations Director', dept: 'Management', email: 'hana@example.com', phone: '+60 12-000 0010', joined: '2015-04-20', status: 'Active', manager: '—', type: 'Full-time' },
  { id: 'E011', name: 'Ravi Kumar', title: 'Network Engineer', dept: 'Infrastructure', email: 'ravi@example.com', phone: '+60 12-000 0011', joined: '2020-08-03', status: 'Probation', manager: 'Hana Lee', type: 'Shift' },
];

// Today's attendance log (in-memory; clock-ins made in the app are appended).
export const attendanceLog = [
  { lat: 3.13918, lng: 101.68712, name: 'Aisyah Rahman', dept: 'Support', in: '08:54', out: null, where: 'Office', distanceM: 32, status: 'On time' },
  { lat: 3.13889, lng: 101.68681, name: 'Daniel Tan', dept: 'Support', in: '09:12', out: null, where: 'Office', distanceM: 18, status: 'Late' },
  { lat: 3.1771, lng: 101.7402, name: 'Priya Nair', dept: 'Sales', in: '08:47', out: null, where: 'Remote', distanceM: 8400, status: 'On time' },
  { lat: 3.13941, lng: 101.68665, name: 'Faiz Musa', dept: 'Finance', in: '08:58', out: null, where: 'Office', distanceM: 51, status: 'On time' },
  { lat: 3.13904, lng: 101.68698, name: 'Wei Jie Ong', dept: 'Infrastructure', in: '06:01', out: '14:03', where: 'Office', distanceM: 12, status: 'On time' },
  { name: 'Nur Izzati', dept: 'People', in: null, out: null, where: '—', distanceM: null, status: 'On leave' },
  { name: 'Ravi Kumar', dept: 'Infrastructure', in: null, out: null, where: '—', distanceM: null, status: 'Absent' },
];

// 7-day attendance rate (%)
export const attendanceTrend = [96, 94, 97, 91, 95, 88, 93];

export const leave = {
  balances: [
    { type: 'Annual leave', used: 6, total: 16 },
    { type: 'Medical leave', used: 2, total: 14 },
    { type: 'Emergency leave', used: 1, total: 3 },
    { type: 'Replacement leave', used: 0, total: 2 },
  ],
  requests: [
    { id: 'L-1042', name: 'Nur Izzati', type: 'Annual leave', from: '2026-12-28', to: '2026-12-31', days: 4, status: 'Approved', reason: 'Family trip' },
    { id: 'L-1043', name: 'Daniel Tan', type: 'Medical leave', from: '2026-12-30', to: '2026-12-30', days: 1, status: 'Pending', reason: 'Clinic appointment' },
    { id: 'L-1044', name: 'Arjun Singh', type: 'Annual leave', from: '2027-01-04', to: '2027-01-06', days: 3, status: 'Pending', reason: 'Personal' },
    { id: 'L-1039', name: 'Priya Nair', type: 'Emergency leave', from: '2026-12-19', to: '2026-12-19', days: 1, status: 'Approved', reason: 'Family matter' },
    { id: 'L-1036', name: 'Ravi Kumar', type: 'Annual leave', from: '2026-12-24', to: '2026-12-26', days: 3, status: 'Rejected', reason: 'Insufficient shift cover' },
  ],
};

export const shifts = {
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  slots: [
    { key: 'M', label: 'Morning', time: '06:00 – 14:00' },
    { key: 'A', label: 'Afternoon', time: '14:00 – 22:00' },
    { key: 'N', label: 'Night', time: '22:00 – 06:00' },
    { key: 'O', label: 'Off', time: '' },
  ],
  roster: [
    { name: 'Aisyah Rahman', role: 'Support', week: ['M', 'M', 'M', 'M', 'M', 'O', 'O'] },
    { name: 'Daniel Tan', role: 'Support', week: ['A', 'A', 'A', 'A', 'A', 'O', 'O'] },
    { name: 'Chloe Wong', role: 'Support lead', week: ['M', 'M', 'A', 'A', 'M', 'O', 'O'] },
    { name: 'Wei Jie Ong', role: 'Datacentre', week: ['M', 'M', 'O', 'O', 'N', 'N', 'N'] },
    { name: 'Ravi Kumar', role: 'Network', week: ['N', 'N', 'N', 'O', 'O', 'A', 'A'] },
  ],
};

export const payroll = {
  currency: 'MYR', period: 'December 2026', status: 'Draft', payDate: '2026-12-31',
  gross: 68400, deductions: 9870, net: 58530, headcount: 11,
  // 6-month net payroll (MYR thousands)
  series: [54.2, 55.1, 55.1, 56.8, 57.9, 58.5],
  lines: [
    { name: 'Hana Lee', dept: 'Management', basic: 12000, allowance: 1500, epf: 1485, socso: 30, net: 11985 },
    { name: 'Marcus Lim', dept: 'Sales', basic: 9500, allowance: 1200, epf: 1177, socso: 30, net: 9493 },
    { name: 'Chloe Wong', dept: 'Support', basic: 6800, allowance: 600, epf: 814, socso: 30, net: 6556 },
    { name: 'Wei Jie Ong', dept: 'Infrastructure', basic: 5200, allowance: 900, epf: 671, socso: 30, net: 5399 },
    { name: 'Priya Nair', dept: 'Sales', basic: 5000, allowance: 800, epf: 638, socso: 30, net: 5132 },
    { name: 'Aisyah Rahman', dept: 'Support', basic: 4200, allowance: 400, epf: 506, socso: 30, net: 4064 },
    { name: 'Faiz Musa', dept: 'Finance', basic: 4000, allowance: 300, epf: 473, socso: 30, net: 3797 },
  ],
};

export const claims = [
  { id: 'C-2201', name: 'Priya Nair', category: 'Client entertainment', amount: 286.5, date: '2026-12-22', status: 'Pending', note: 'Lunch with Amano Malaysia' },
  { id: 'C-2200', name: 'Wei Jie Ong', category: 'Travel', amount: 64, date: '2026-12-21', status: 'Approved', note: 'Grab to colocation site' },
  { id: 'C-2198', name: 'Arjun Singh', category: 'Software', amount: 129, date: '2026-12-18', status: 'Paid', note: 'Design tool subscription' },
  { id: 'C-2195', name: 'Daniel Tan', category: 'Medical', amount: 85, date: '2026-12-15', status: 'Paid', note: 'Clinic visit' },
  { id: 'C-2190', name: 'Marcus Lim', category: 'Travel', amount: 412, date: '2026-12-10', status: 'Rejected', note: 'Missing receipt' },
];

export const announcements = [
  { id: 1, title: 'Year-end maintenance window', tag: 'Operations', date: '2026-12-27', by: 'Hana Lee', body: 'Core network maintenance on 31 Dec, 01:00 to 03:00. Support shifts please brief customers who ask.', pinned: true },
  { id: 2, title: 'Public holiday: New Year', tag: 'People', date: '2026-12-26', by: 'Nur Izzati', body: 'The office is closed on 1 Jan. Shift staff follow the published roster.' },
  { id: 3, title: 'Year-End Hosting Sale is live', tag: 'Sales', date: '2026-12-20', by: 'Marcus Lim', body: 'Coupon YEAREND30 gives 30% off the first year. Details are in the Marketing workspace.' },
  { id: 4, title: 'New claim limits for 2027', tag: 'Finance', date: '2026-12-15', by: 'Faiz Musa', body: 'Travel and entertainment limits are updated from January. Submit December claims before the 5th.' },
];

export const assets = [
  { tag: 'SRV-0412', name: 'Dell PowerEdge R650', category: 'Server', location: 'Colo KL-1 · Rack A12', assignee: 'Infrastructure', status: 'In use', warranty: '2028-03-14' },
  { tag: 'SRV-0398', name: 'HPE ProLiant DL360', category: 'Server', location: 'Colo KL-1 · Rack A09', assignee: 'Infrastructure', status: 'In use', warranty: '2027-08-01' },
  { tag: 'NET-0077', name: 'Juniper MX204', category: 'Network', location: 'Colo KL-1 · Core', assignee: 'Infrastructure', status: 'In use', warranty: '2027-11-30' },
  { tag: 'LAP-0231', name: 'Huawei MateBook D16', category: 'Laptop', location: 'HQ', assignee: 'Priya Nair', status: 'In use', warranty: '2027-05-20' },
  { tag: 'LAP-0232', name: 'Dell Latitude 5540', category: 'Laptop', location: 'HQ', assignee: 'Unassigned', status: 'In stock', warranty: '2028-01-09' },
  { tag: 'SRV-0301', name: 'Dell PowerEdge R640', category: 'Server', location: 'Store room', assignee: 'Infrastructure', status: 'Repair', warranty: '2026-06-30' },
];

// ---- Employee self-service (mirrors the features of hr.shinjiru.com.my) -----
export const myHr = {
  hours: '09:00–18:00',
  workplace: 'Shinjiru Technology HQ',
  places: ['Office', 'Work from home', 'Client site'],
  device: { linked: 'This phone', since: '2026-04-20' },
  contract: { from: '2026-04-20', to: '2027-04-19' },
  leave: [
    { type: 'Annual', left: 5.5, total: 14, note: 'Emergency leave comes out of this' },
    { type: 'Medical', left: 8, total: 14 },
    { type: 'Hospitalisation', left: 60, total: 60 },
    { type: 'Study', left: 0, total: 0 },
  ],
  holidays: { '2026-12-25': 'Christmas Day', '2027-01-01': "New Year's Day" },
};

// Sample attendance for the current month, newest day first.
export function buildHistory(now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth(), today = now.getDate();
  const pad = (n) => String(n).padStart(2, '0');
  const days = [];
  for (let d = today; d >= 1; d -= 1) {
    const date = new Date(y, m, d), dow = date.getDay();
    if (dow === 0 || dow === 6) continue;
    const key = `${y}-${pad(m + 1)}-${pad(d)}`;
    const base = { day: d, dow: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][dow], date: key };
    if (myHr.holidays[key]) days.push({ ...base, status: 'Holiday', label: myHr.holidays[key] });
    else if (d === today) days.push({ ...base, status: 'Today', label: 'Not clocked in yet' });
    else if (d % 11 === 0) days.push({ ...base, status: 'Leave', label: 'Annual leave' });
    else if (d % 7 === 3) days.push({ ...base, status: 'Late', in: `09:${pad(8 + (d % 20))}`, out: '18:05', place: 'Office' });
    else days.push({ ...base, status: 'On time', in: `08:${pad(44 + (d % 14))}`, out: `18:${pad(d % 20)}`, place: d % 5 === 0 ? 'Work from home' : 'Office' });
  }
  const count = (s) => days.filter((x) => x.status === s).length;
  return { month: now.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' }), onTime: count('On time'), late: count('Late'), leave: count('Leave'), days };
}
