// Clearly-labelled SAMPLE sales data. Shinjiru sells through several sources;
// the Sales Team's own pipeline is kept separate from the self-serve and
// messaging channels. Everything is organised by calendar year.
// All names and figures are fictional.

const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Monthly revenue per source (MYR thousands), by year.
const MONTHLY = {
  2026: {
    team:     [118, 126, 141, 133, 152, 160, 149, 171, 166, 182, 190, 204],
    website:  [212, 208, 221, 230, 226, 241, 248, 252, 259, 266, 281, 302],
    whatsapp: [64, 69, 72, 78, 81, 86, 92, 95, 101, 108, 114, 126],
    telegram: [18, 19, 22, 24, 23, 27, 29, 31, 30, 34, 37, 41],
    livechat: [41, 44, 43, 47, 52, 50, 55, 58, 57, 61, 66, 70],
    phone:    [29, 27, 31, 30, 33, 32, 35, 34, 37, 36, 39, 42],
    reseller: [52, 55, 58, 61, 63, 67, 70, 74, 77, 81, 86, 92],
  },
  2025: {
    team:     [96, 101, 109, 112, 118, 121, 126, 131, 129, 138, 144, 151],
    website:  [171, 176, 182, 188, 185, 193, 199, 204, 208, 214, 226, 240],
    whatsapp: [38, 41, 43, 46, 49, 52, 55, 58, 61, 64, 68, 74],
    telegram: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 19],
    livechat: [33, 35, 34, 37, 39, 40, 42, 44, 45, 47, 50, 53],
    phone:    [31, 30, 32, 31, 33, 32, 34, 33, 35, 34, 36, 38],
    reseller: [39, 41, 43, 45, 47, 49, 52, 54, 57, 60, 63, 68],
  },
};

const CHANNELS = [
  { key: 'website', label: 'Website direct', note: 'Self-serve checkout on shinjiru.com.my', orders: { 2026: 9840, 2025: 8120 }, conv: { 2026: 3.4, 2025: 3.1 } },
  { key: 'whatsapp', label: 'WhatsApp', note: 'Chat-to-order via the business line', orders: { 2026: 2310, 2025: 1480 }, conv: { 2026: 21.6, 2025: 18.9 } },
  { key: 'telegram', label: 'Telegram', note: 'Privacy-focused and offshore buyers', orders: { 2026: 640, 2025: 230 }, conv: { 2026: 17.2, 2025: 14.0 } },
  { key: 'livechat', label: 'Live chat', note: 'On-site chat handled by support', orders: { 2026: 1420, 2025: 1190 }, conv: { 2026: 12.8, 2025: 11.9 } },
  { key: 'phone', label: 'Phone', note: 'Inbound calls', orders: { 2026: 510, 2025: 540 }, conv: { 2026: 26.0, 2025: 25.1 } },
  { key: 'reseller', label: 'Reseller referrals', note: 'Orders placed through partners', orders: { 2026: 1260, 2025: 980 }, conv: { 2026: 31.5, 2025: 29.8 } },
];

const TEAM = {
  2026: {
    target: 2000,
    reps: [
      { name: 'Priya Nair', target: 520, won: 548, deals: 31, winRate: 38 },
      { name: 'Marcus Lim', target: 600, won: 571, deals: 24, winRate: 35 },
      { name: 'Aiman Zaki', target: 460, won: 402, deals: 27, winRate: 29 },
      { name: 'Grace Tan', target: 420, won: 371, deals: 22, winRate: 31 },
    ],
    stages: [
      { key: 'lead', label: 'Lead', count: 142, value: 1840 },
      { key: 'qualified', label: 'Qualified', count: 86, value: 1320 },
      { key: 'proposal', label: 'Proposal', count: 47, value: 980 },
      { key: 'negotiation', label: 'Negotiation', count: 21, value: 610 },
      { key: 'won', label: 'Won', count: 104, value: 1892 },
      { key: 'lost', label: 'Lost', count: 173, value: 1410 },
    ],
    deals: [
      { company: 'Amano Malaysia', product: 'Colocation, 2 racks', value: 96, stage: 'Negotiation', owner: 'Priya Nair', close: 'Jan 2027' },
      { company: 'Nexcode Sdn Bhd', product: 'Dedicated servers + DDoS', value: 72, stage: 'Proposal', owner: 'Marcus Lim', close: 'Jan 2027' },
      { company: 'GUSSMANN Integrated', product: 'Microsoft 365, 120 seats', value: 54, stage: 'Won', owner: 'Aiman Zaki', close: 'Dec 2026' },
      { company: 'Orbit Media', product: 'Cloud VPS cluster', value: 41, stage: 'Won', owner: 'Grace Tan', close: 'Dec 2026' },
      { company: 'Zeta Digital', product: 'Reseller Pro, 3 years', value: 38, stage: 'Qualified', owner: 'Priya Nair', close: 'Feb 2027' },
      { company: 'Kopi Haus Group', product: 'Managed hosting', value: 22, stage: 'Lead', owner: 'Aiman Zaki', close: 'Mar 2027' },
      { company: 'Trek Gear', product: 'Dedicated server', value: 19, stage: 'Lost', owner: 'Grace Tan', close: 'Nov 2026' },
    ],
  },
  2025: {
    target: 1500,
    reps: [
      { name: 'Priya Nair', target: 420, won: 431, deals: 26, winRate: 36 },
      { name: 'Marcus Lim', target: 480, won: 462, deals: 21, winRate: 33 },
      { name: 'Aiman Zaki', target: 320, won: 301, deals: 20, winRate: 27 },
      { name: 'Grace Tan', target: 280, won: 282, deals: 18, winRate: 30 },
    ],
    stages: [
      { key: 'lead', label: 'Lead', count: 0, value: 0 },
      { key: 'qualified', label: 'Qualified', count: 0, value: 0 },
      { key: 'proposal', label: 'Proposal', count: 0, value: 0 },
      { key: 'negotiation', label: 'Negotiation', count: 0, value: 0 },
      { key: 'won', label: 'Won', count: 85, value: 1476 },
      { key: 'lost', label: 'Lost', count: 151, value: 1180 },
    ],
    deals: [
      { company: 'Amano IT Support', product: 'Dedicated server', value: 54, stage: 'Won', owner: 'Marcus Lim', close: 'Nov 2025' },
      { company: 'Studio Lumen', product: 'Cloud VPS + backup', value: 28, stage: 'Won', owner: 'Priya Nair', close: 'Oct 2025' },
      { company: 'Spice Route', product: 'Managed hosting', value: 16, stage: 'Lost', owner: 'Grace Tan', close: 'Sep 2025' },
    ],
  },
};

const sum = (a) => a.reduce((t, v) => t + v, 0);

export const salesYears = [2026, 2025];

// One year's sales: totals, the Sales Team on its own, and every other channel.
export function salesFor(yearIn) {
  const year = salesYears.includes(Number(yearIn)) ? Number(yearIn) : salesYears[0];
  const mo = MONTHLY[year], prev = MONTHLY[year - 1];
  const team = TEAM[year];
  const teamRevenue = sum(mo.team);
  const channels = CHANNELS.map((c) => {
    const revenue = sum(mo[c.key]);
    const last = prev ? sum(prev[c.key]) : null;
    return { key: c.key, label: c.label, note: c.note, revenue, orders: c.orders[year], conversion: c.conv[year], avgOrder: Math.round((revenue * 1000) / c.orders[year]), growth: last ? Math.round(((revenue - last) / last) * 100) : null, monthly: mo[c.key] };
  });
  const otherRevenue = sum(channels.map((c) => c.revenue));
  const lastTeam = prev ? sum(prev.team) : null;
  return {
    year, years: salesYears, currency: 'MYR', unit: 'thousands',
    months: M,
    totals: {
      revenue: teamRevenue + otherRevenue, team: teamRevenue, other: otherRevenue,
      orders: sum(channels.map((c) => c.orders)) + team.stages.find((s) => s.key === 'won').count,
      growth: prev ? Math.round(((teamRevenue + otherRevenue - sum(Object.values(prev).map(sum))) / sum(Object.values(prev).map(sum))) * 100) : null,
    },
    monthly: M.map((m, i) => ({ month: m, team: mo.team[i], ...Object.fromEntries(CHANNELS.map((c) => [c.key, mo[c.key][i]])) })),
    team: { ...team, revenue: teamRevenue, growth: lastTeam ? Math.round(((teamRevenue - lastTeam) / lastTeam) * 100) : null, monthly: mo.team },
    channels,
  };
}
