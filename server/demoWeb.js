// Marketing department: web services work, and the daily sales report.
// Figures as supplied by the team on 28 Dec 2026. Client website names are
// replaced with stand-ins; counts, amounts, dates and statuses are unchanged.

// Q4 revenue collected by web-services product (MYR).
export const webRevenue = {
  period: 'Q4 2026', currency: 'MYR', collected: 188501, aboveTarget: 12850.09,
  products: [
    { name: 'Web Design', value: 84462 }, { name: 'Web Programming', value: 42206 }, { name: 'SEO', value: 28718 }, { name: 'SMM', value: 19630 },
    { name: 'Graphic Design', value: 9300 }, { name: 'Google Ads', value: 2960 }, { name: 'Web Maintenance', value: 1225 }, { name: 'Copywriting', value: 0 }, { name: 'Photoshoot', value: 0 },
  ],
};

// New web design projects signed this month.
export const webNew = {
  month: 'December 2026', target: 15, total: 4, change: 1, week: 'Week 4 (21 Dec to 27 Dec)',
  projects: [
    { date: '2026-12-08', domain: 'client-001.com.my', designer: 'Azhar', manager: 'Darshan' },
    { date: '2026-12-18', domain: 'client-002.com.my', designer: 'Azhar', manager: 'Jean' },
    { date: '2026-12-24', domain: 'client-003.com', designer: 'Faiz', manager: 'Jean' },
    { date: '2026-12-29', domain: 'client-004.com.my', designer: 'Eunice', manager: 'Jean' },
  ],
};

// Existing project tracking, by designer, as of 28 Dec 2026.
export const webDesigners = [
  {"name":"Faiz","projects":[{"domain":"client-005.com","started":"3/2026","amount":4320,"status":"Completed"},{"domain":"client-003.com","started":"12/2026","amount":1890,"status":"Active"}]},
  {"name":"Eunice","projects":[{"domain":"client-006.com","started":"5/2024","amount":2880,"status":"Active"},{"domain":"client-007.com","started":"1/2026","amount":2610,"status":"Active"},{"domain":"client-008.com.my","started":"10/2026","amount":2080,"status":"Active"},{"domain":"client-009.com","started":"10/2026","amount":2880,"status":"Active"},{"domain":"client-010.com.my","started":"11/2026","amount":533,"status":"Active"},{"domain":"client-011.com.my","started":"11/2026","amount":2880,"status":"Active"},{"domain":"client-012.com","started":"11/2026","amount":3360,"status":"Active"},{"domain":"client-013.com.my","started":"11/2026","amount":1980,"status":"Active"},{"domain":"client-014.com.my","started":"10/2026","amount":300,"status":"Completed"},{"domain":"client-015.com.my","started":"4/2026","amount":null,"status":"Completed"},{"domain":"client-016.com.my","started":"3/2026","amount":null,"status":"Completed"},{"domain":"client-017.my","started":"7/2026","amount":null,"status":"Completed"},{"domain":"client-018.com.my","started":"5/2026","amount":null,"status":"Completed"},{"domain":"client-019.com","started":"2/2024","amount":null,"status":"Completed"},{"domain":"client-020.com","started":"7/2026","amount":null,"status":"Completed"},{"domain":"client-021.com.my","started":"1/2026","amount":null,"status":"Completed"},{"domain":"client-022.com.my","started":"9/2026","amount":null,"status":"Completed"},{"domain":"client-023.com.my","started":"8/2026","amount":2880,"status":"Completed"},{"domain":"client-024.com.my","started":"10/2026","amount":500,"status":"Completed"},{"domain":"client-025.com.my","started":"9/2026","amount":1980,"status":"Completed"},{"domain":"client-026.com.my","started":"6/2026","amount":2280,"status":"Completed"},{"domain":"client-027.com.my","started":"9/2026","amount":2880,"status":"Completed"},{"domain":"client-028.com","started":"11/2026","amount":479.7,"status":"Completed"}]},
  {"name":"Azhar","projects":[{"domain":"client-029.com.my","started":"1/2026","amount":750,"status":"On hold","note":"On Hold till 31/8"},{"domain":"client-030.com.my","started":"7/2026","amount":500,"status":"Active"},{"domain":"client-031.com.my","started":"10/2026","amount":1980,"status":"Active"},{"domain":"client-001.com.my","started":"12/2026","amount":1540,"status":"Active"},{"domain":"client-002.com.my","started":"12/2026","amount":479.7,"status":"Active"},{"domain":"client-032.com.my","started":"8/2026","amount":null,"status":"Completed"},{"domain":"client-033.com","started":"6/2026","amount":null,"status":"Completed"},{"domain":"client-034.com","started":"7/2026","amount":null,"status":"Completed"},{"domain":"client-035.com.my","started":"6/2026","amount":null,"status":"Completed"},{"domain":"client-036.my","started":"7/2026","amount":2880,"status":"Completed"},{"domain":"client-037.co","started":"7/2026","amount":null,"status":"Completed"},{"domain":"client-038.my","started":"2/2026","amount":1980,"status":"Completed"},{"domain":"client-039.com","started":"7/2026","amount":1980,"status":"Completed"},{"domain":"client-040.com.my","started":"10/2026","amount":2400,"status":"Completed"},{"domain":"client-041.com.my","started":"11/2026","amount":2400,"status":"Completed"},{"domain":"client-042.com.my","started":"9/2026","amount":1980,"status":"Completed"},{"domain":"client-043.com","started":"10/2026","amount":879.7,"status":"Completed"}]},
  {"name":"Diyana","projects":[{"domain":"client-044.com.my","started":"2/2025","amount":9680,"status":"Active"},{"domain":"client-045.org","started":"7/2026","amount":2610,"status":"Active"},{"domain":"client-046.com","started":"10/2026","amount":545.6,"status":"Active"},{"domain":"client-047.com.my","started":"10/2026","amount":5850,"status":"Active"},{"domain":"client-048.com","started":"11/2026","amount":2880,"status":"Active"},{"domain":"client-049.my","started":"11/2026","amount":1980,"status":"Active"},{"domain":"client-050.com.my","started":"12/2026","amount":3000,"status":"Active"},{"domain":"client-051.com","started":"7/2026","amount":null,"status":"Completed"},{"domain":"client-052.com.my","started":"3/2026","amount":null,"status":"Completed"},{"domain":"client-053.com","started":"2024","amount":null,"status":"Completed"},{"domain":"client-054.com","started":"6/2026","amount":null,"status":"Completed"},{"domain":"client-055.com.my","started":"7/2026","amount":null,"status":"Completed"},{"domain":"client-056.com.my","started":"7/2026","amount":null,"status":"Completed"},{"domain":"client-057.com","started":"5/2025","amount":null,"status":"Completed"},{"domain":"client-058.com.my","started":"8/2026","amount":null,"status":"Completed"},{"domain":"client-059.com.my","started":"9/2026","amount":500,"status":"Completed"},{"domain":"client-060.com","started":"5/2026","amount":2610,"status":"Completed"},{"domain":"client-061.com.my","started":"10/2026","amount":null,"status":"Completed"},{"domain":"client-062.com.my","started":"10/2026","amount":2580,"status":"Completed"},{"domain":"client-063.com.my","started":"10/2025","amount":1980,"status":"Dead"},{"domain":"client-064.com.my","started":"9/2026","amount":2200,"status":"Completed"},{"domain":"client-065.com","started":"10/2024","amount":900,"status":"Dead"},{"domain":"client-066.com","started":"2025","amount":1500,"status":"Completed"}]},
  {"name":"Danial","projects":[{"domain":"client-067.com.my","started":"9/2026","amount":500,"status":"Active"},{"domain":"client-068.my","started":"10/2026","amount":2880,"status":"Active"},{"domain":"client-069.com.my","started":"11/2026","amount":2400,"status":"Active"},{"domain":"client-070.my","started":"11/2026","amount":2880,"status":"Active"},{"domain":"client-071.com","started":"2/2026","amount":null,"status":"Completed"},{"domain":"client-072.com.my","started":"8/2026","amount":2580,"status":"Completed"},{"domain":"client-073.com","started":"8/2026","amount":1200,"status":"Completed"},{"domain":"client-074.com","started":"5/2026","amount":1980,"status":"Completed"},{"domain":"client-075.com","started":"6/2025","amount":3600,"status":"Completed"},{"domain":"client-076.com","started":"6/2026","amount":4760,"status":"Completed"},{"domain":"client-077.com.my","started":"9/2026","amount":6480,"status":"Completed"}]},
  {"name":"Ejaj","projects":[{"domain":"client-078.com","started":"7/2026","amount":4160,"status":"Active"},{"domain":"client-079.com.my","started":"9/2026","amount":3900,"status":"Active"},{"domain":"client-080.com.my","started":"11/2026","amount":18000,"status":"Active","kind":"Web programming"},{"domain":"client-081.com.my","started":"12/2026","amount":1500,"status":"Completed"},{"domain":"client-082.com.my","started":"7/2026","amount":1440,"status":"Completed"},{"domain":"client-083.com","started":"4/2026","amount":null,"status":"Completed"},{"domain":"client-084.com.my","started":"8/2026","amount":1980,"status":"Completed"},{"domain":"client-084.com.my","started":"8/2026","amount":3500,"status":"Completed","kind":"Web programming"},{"domain":"client-085.com","started":"6/2026","amount":2769.6,"status":"Completed"},{"domain":"client-086.com","started":"5/2026","amount":1980,"status":"Completed"},{"domain":"client-087.com.my","started":"5/2026","amount":2880,"status":"Completed"},{"domain":"client-088.co","started":"6/2026","amount":1980,"status":"Completed"},{"domain":"client-089.com","started":"4/2026","amount":1980,"status":"Completed"},{"domain":"client-090.com","started":"10/2026","amount":1500,"status":"Completed"},{"domain":"client-091.my","started":"10/2026","amount":1980,"status":"Completed"},{"domain":"client-092.com","started":"11/2026","amount":1980,"status":"Completed"}]}
];

// Daily sales report, by end of 28 Dec 2026.
export const salesDaily = {
  asOf: '2026-12-28',
  local: {
    label: 'Local', activeStart: 15192, active: 17372, activeChange: 5, gained: 2178, signups: 482, signupsChange: 18,
    hosting: { paid: 221, target: 200, change: 5 },
    products: [
      { name: 'ECO', group: 'Hosting', paid: 120, target: 80, change: 2 }, { name: 'SSD', group: 'Hosting', paid: 33, target: 20, change: 1 },
      { name: 'WP', group: 'Hosting', paid: 44, target: 75, change: 1 }, { name: 'Gold', group: 'Hosting', paid: 24, target: 25, change: 1 },
      { name: 'O365', group: 'Other', paid: 62, target: 35, change: 0 }, { name: 'SSL', group: 'Other', paid: 39, target: 35, change: 12 },
      { name: 'VPS', group: 'Other', paid: 77, target: 90, change: 6 }, { name: 'Dedicated servers', group: 'Other', paid: 5, target: 10, change: 0 },
      { name: 'Web Design', group: 'Web services', paid: 4, target: 20, change: 1 }, { name: 'Web Programming', group: 'Web services', paid: 2, target: 2, change: 0 },
      { name: 'SEO', group: 'Web services', paid: 2, target: 2, change: 0 }, { name: 'SMM', group: 'Web services', paid: 0, target: 2, change: 0 },
    ],
  },
  offshore: {
    label: 'Offshore', activeStart: 8592, active: 7570, activeChange: -26, gained: -1022, signups: 653, signupsChange: 18,
    total: { currency: 'USD', amount: 197582.55, dailyAverage: 7056.52 },
    products: [
      { name: 'Offshore dedicated', group: 'Offshore', paid: 35, target: 60, change: 0 }, { name: 'Budget', group: 'Offshore', paid: 91, target: 250, change: 3 },
      { name: 'SB Host', group: 'Offshore', paid: 39, target: 100, change: 0 }, { name: 'WP Host', group: 'Offshore', paid: 14, target: 40, change: 0 },
      { name: 'VPS', group: 'Offshore', paid: 351, target: 370, change: 8 }, { name: 'SB Domain', group: 'Offshore', paid: 0, target: 250, change: 0 },
    ],
  },
};
