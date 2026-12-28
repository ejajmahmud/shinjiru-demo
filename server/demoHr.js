// Clearly-labelled SAMPLE data for the People (HRMS) and Company modules.
// All staff names are fictional. The office location is a placeholder point in
// Kuala Lumpur for the demo geofence, not Shinjiru's real address.

export const office = { name: 'Shinjiru Technology HQ', lat: 3.139, lng: 101.6869, radiusM: 200 };

// Work locations staff can clock in at. Names follow Shinjiru's real list;
// the coordinates are APPROXIMATE placeholders and must be replaced with the
// surveyed position of each site before go-live.
export const locations = [
  { id: 'hq', name: 'Shinjiru Technology HQ', kind: 'Office', lat: 3.139, lng: 101.6869, radiusM: 200 },
  { id: 'aims', name: 'DC - AIMS', kind: 'Data centre', lat: 3.1489, lng: 101.7068, radiusM: 150 },
  { id: 'cx2', name: 'CX2 - Cyberjaya', kind: 'Data centre', lat: 2.9213, lng: 101.6559, radiusM: 250 },
  { id: 'k1', name: 'Menara K1', kind: 'Office', lat: 3.0836, lng: 101.669, radiusM: 150 },
  { id: 'wfh', name: 'Work from home', kind: 'Remote', lat: null, lng: null, radiusM: 0 },
];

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
  { lat: 3.13918, lng: 101.68712, site: 'hq', name: 'Aisyah Rahman', dept: 'Support', in: '08:54', out: null, where: 'Shinjiru Technology HQ', distanceM: 32, status: 'On time' },
  { lat: 3.13889, lng: 101.68681, site: 'hq', name: 'Daniel Tan', dept: 'Support', in: '09:12', out: null, where: 'Shinjiru Technology HQ', distanceM: 18, status: 'Late' },
  { lat: 3.1771, lng: 101.7402, site: 'wfh', name: 'Priya Nair', dept: 'Sales', in: '08:47', out: null, where: 'Work from home', distanceM: null, status: 'On time' },
  { lat: 3.08372, lng: 101.66921, site: 'k1', name: 'Faiz Musa', dept: 'Finance', in: '08:58', out: null, where: 'Menara K1', distanceM: 26, status: 'On time' },
  { lat: 3.14902, lng: 101.70671, site: 'aims', name: 'Wei Jie Ong', dept: 'Infrastructure', in: '06:01', out: '14:03', where: 'DC - AIMS', distanceM: 17, status: 'On time' },
  { name: 'Nur Izzati', dept: 'People', in: null, out: null, where: '—', distanceM: null, status: 'On leave' },
  { lat: 2.92141, lng: 101.65604, site: 'cx2', name: 'Ravi Kumar', dept: 'Infrastructure', in: '21:58', out: null, where: 'CX2 - Cyberjaya', distanceM: 19, status: 'On time' },
  { name: 'Arjun Singh', dept: 'Marketing', in: null, out: null, where: '—', distanceM: null, status: 'Absent' },
];

// 7-day attendance rate (%)
export const attendanceTrend = [96, 94, 97, 91, 95, 88, 93];

export const leave = {
  balances: [
    { type: 'Annual leave', used: 6, total: 9 },
    { type: 'Medical leave', used: 3, total: 14 },
    { type: 'Hospitalization leave', used: 0, total: 60 },
    { type: 'Work from home', used: 8, total: 100 },
    { type: 'Unpaid leave', used: 1, total: 14 },
  ],
  requests: [
    { id: 'L-1042', name: 'Nur Izzati', type: 'Annual leave', from: '2026-12-28', to: '2026-12-31', days: 4, status: 'Approved', reason: 'Family trip' },
    { id: 'L-1043', name: 'Daniel Tan', type: 'Medical leave', from: '2026-12-30', to: '2026-12-30', days: 1, status: 'Applied', reason: 'Clinic appointment' },
    { id: 'L-1044', name: 'Arjun Singh', type: 'Annual leave', from: '2027-01-04', to: '2027-01-06', days: 3, status: 'Applied', reason: 'Personal' },
    { id: 'L-1039', name: 'Priya Nair', type: 'Unpaid leave', from: '2026-12-19', to: '2026-12-19', days: 1, status: 'Approved', reason: 'Family matter' },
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

  device: { linked: 'This phone', since: '2026-04-20' },
  contract: { from: '2026-04-20', to: '2027-04-19' },
  // Leave types follow Shinjiru's list. Entitlements and entries are SAMPLE figures.
  leave: [
    { key: 'annual', type: 'Annual leave', eligible: 9, paid: true },
    { key: 'medical', type: 'Medical leave', eligible: 14, paid: true },
    { key: 'hospital', type: 'Hospitalization leave', eligible: 60, paid: true },
    { key: 'wfh', type: 'Work from home', eligible: 100, paid: true },
    { key: 'unpaid', type: 'Unpaid leave', eligible: 14, paid: false },
  ],
  leaveLog: [
    { id: 'L-0911', key: 'wfh', from: '2026-01-14', to: '2026-01-14', days: 1, status: 'Approved', reason: 'Focus day' },
    { id: 'L-0924', key: 'annual', from: '2026-02-16', to: '2026-02-17', days: 2, status: 'Approved', reason: 'Family trip' },
    { id: 'L-0931', key: 'wfh', from: '2026-03-03', to: '2026-03-03', days: 1, status: 'Approved', reason: '' },
    { id: 'L-0938', key: 'medical', from: '2026-03-12', to: '2026-03-12', days: 1, status: 'Approved', reason: 'Clinic visit' },
    { id: 'L-0946', key: 'wfh', from: '2026-04-09', to: '2026-04-09', days: 1, status: 'Approved', reason: '' },
    { id: 'L-0958', key: 'annual', from: '2026-05-04', to: '2026-05-05', days: 2, status: 'Approved', reason: 'Personal' },
    { id: 'L-0967', key: 'wfh', from: '2026-06-18', to: '2026-06-18', days: 1, status: 'Approved', reason: '' },
    { id: 'L-0975', key: 'medical', from: '2026-07-21', to: '2026-07-22', days: 2, status: 'Approved', reason: 'Fever' },
    { id: 'L-0983', key: 'annual', from: '2026-08-10', to: '2026-08-11', days: 2, status: 'Approved', reason: 'Hometown' },
    { id: 'L-0990', key: 'wfh', from: '2026-09-08', to: '2026-09-08', days: 1, status: 'Approved', reason: '' },
    { id: 'L-0998', key: 'unpaid', from: '2026-10-02', to: '2026-10-02', days: 1, status: 'Approved', reason: 'Personal matter' },
    { id: 'L-1004', key: 'wfh', from: '2026-10-15', to: '2026-10-15', days: 1, status: 'Approved', reason: '' },
    { id: 'L-1017', key: 'wfh', from: '2026-11-12', to: '2026-11-12', days: 1, status: 'Approved', reason: '' },
    { id: 'L-1031', key: 'wfh', from: '2026-12-10', to: '2026-12-10', days: 1, status: 'Approved', reason: '' },
    { id: 'L-1022', key: 'annual', from: '2026-11-26', to: '2026-11-27', days: 2, status: 'Rejected', reason: 'Short trip', note: 'Two others on the shift are already off' },
    { id: 'L-1027', key: 'annual', from: '2026-12-04', to: '2026-12-04', days: 1, status: 'Cancelled', reason: 'Plans changed' },
    { id: 'L-1041', key: 'annual', from: '2026-12-31', to: '2026-12-31', days: 1, status: 'Applied', reason: 'Year-end break' },
  ],
  team: 'Support',
  // Teammates' leave, shown on the team calendar. Fictional people.
  teamLeave: [
    { name: 'Aisyah Rahman', type: 'Annual leave', from: '2026-12-22', to: '2026-12-24', status: 'Approved' },
    { name: 'Daniel Tan', type: 'Medical leave', from: '2026-12-30', to: '2026-12-30', status: 'Applied' },
    { name: 'Nur Izzati', type: 'Annual leave', from: '2026-12-28', to: '2026-12-31', status: 'Approved' },
    { name: 'Hafiz Osman', type: 'Work from home', from: '2026-12-29', to: '2026-12-29', status: 'Approved' },
    { name: 'Hafiz Osman', type: 'Annual leave', from: '2027-01-05', to: '2027-01-07', status: 'Applied' },
    { name: 'Mei Ling Chua', type: 'Unpaid leave', from: '2026-12-15', to: '2026-12-16', status: 'Approved' },
    { name: 'Mei Ling Chua', type: 'Annual leave', from: '2027-01-12', to: '2027-01-13', status: 'Approved' },
    { name: 'Daniel Tan', type: 'Annual leave', from: '2026-11-18', to: '2026-11-20', status: 'Approved' },
  ],
  // SAMPLE public holidays for the demo. Load the gazetted list before go-live.
  holidays: { '2026-05-01': 'Labour Day', '2026-08-31': 'National Day', '2026-09-16': 'Malaysia Day', '2026-12-25': 'Christmas Day', '2027-01-01': "New Year's Day" },
};

// Sample attendance for any month since the contract began, newest day first.
const pad2 = (n) => String(n).padStart(2, '0');
function leaveOn(key) {
  return myHr.leaveLog.find((l) => l.status === 'Approved' && l.from <= key && key <= l.to);
}
function monthDays(y, m, now) {
  const isNow = y === now.getFullYear() && m === now.getMonth();
  const last = isNow ? now.getDate() : new Date(y, m + 1, 0).getDate();
  const days = [];
  for (let d = last; d >= 1; d -= 1) {
    const dow = new Date(y, m, d).getDay();
    if (dow === 0 || dow === 6) continue;
    const key = `${y}-${pad2(m + 1)}-${pad2(d)}`;
    if (key < myHr.contract.from) continue;
    const base = { day: d, dow: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][dow], date: key };
    const lv = leaveOn(key), n = d + m * 3;
    if (myHr.holidays[key]) days.push({ ...base, status: 'Holiday', label: myHr.holidays[key] });
    else if (isNow && d === last) days.push({ ...base, status: 'Today', label: 'Not clocked in yet' });
    else if (lv && lv.key === 'wfh') days.push({ ...base, status: 'On time', in: `08:${pad2(46 + (n % 12))}`, out: `18:${pad2(n % 20)}`, place: 'Work from home', hours: 9 });
    else if (lv) days.push({ ...base, status: 'Leave', label: myHr.leave.find((t) => t.key === lv.key).type });
    else if (n % 9 === 4) days.push({ ...base, status: 'Late', in: `09:${pad2(6 + (n % 22))}`, out: '18:05', place: 'Shinjiru Technology HQ', hours: 8.6 });
    else days.push({ ...base, status: 'On time', in: `08:${pad2(44 + (n % 14))}`, out: `18:${pad2(n % 20)}`, place: n % 13 === 6 ? 'DC - AIMS' : n % 17 === 9 ? 'Menara K1' : 'Shinjiru Technology HQ', hours: 9 + (n % 4) / 10 });
  }
  return days;
}
export function buildHistory(month, now = new Date()) {
  const start = new Date(`${myHr.contract.from.slice(0, 7)}-01T00:00:00`);
  const months = [];
  for (let c = new Date(now.getFullYear(), now.getMonth(), 1); c >= start; c = new Date(c.getFullYear(), c.getMonth() - 1, 1)) {
    const days = monthDays(c.getFullYear(), c.getMonth(), now);
    const count = (st) => days.filter((x) => x.status === st).length;
    months.push({
      key: `${c.getFullYear()}-${pad2(c.getMonth() + 1)}`,
      label: c.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' }), short: c.toLocaleDateString('en-MY', { month: 'short' }),
      onTime: count('On time'), late: count('Late'), leave: count('Leave'), holiday: count('Holiday'),
      hours: Math.round(days.reduce((t, x) => t + (x.hours || 0), 0)), days,
    });
  }
  const pick = months.find((x) => x.key === month) || months[0];
  return { ...pick, month: pick.label, months: months.map(({ days, ...rest }) => rest) };
}

// Record a clock-in/out against the chosen work location.
export function clockRecord(body) {
  const loc = locations.find((l) => l.name === body.place || l.id === body.place) || locations[0];
  const remote = loc.lat == null;
  const d = remote ? null : distanceBetween(body.lat, body.lng, loc.lat, loc.lng);
  return {
    time: new Date().toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit', hour12: false }),
    lat: body.lat, lng: body.lng, accuracy: Math.round(body.accuracy || 0),
    place: loc.name, site: loc.id, distanceM: d, inside: remote ? null : d <= loc.radiusM,
  };
}
export function distanceBetween(lat1, lng1, lat2, lng2) {
  const R = 6371000, rad = (x) => (x * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}
