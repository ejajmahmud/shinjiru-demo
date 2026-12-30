// Role model for the one-stop platform. `portal` roles use the mobile client
// shell; `console` roles use the desktop staff console. Nav is filtered per role
// from a single master list so every console stays consistent.

export const ROLE_KIND = {
  client: 'portal', reseller: 'portal', employee: 'portal',
  support: 'console', sales: 'console', marketing: 'console',
  billing: 'console', hr: 'console', admin: 'console', clevel: 'console',
};

export const ROLE_LABEL = {
  client: 'Client', reseller: 'Reseller', employee: 'Employee', support: 'Shift Support',
  sales: 'Sales', marketing: 'Marketing', billing: 'Billing Ops',
  hr: 'HR', admin: 'Admin', clevel: 'C-Level',
};

// Where each role lands after sign-in.
export const ROLE_HOME = {
  client: '/', reseller: '/reseller', employee: '/me',
  support: '/staff/tickets', sales: '/staff/sales', marketing: '/staff/marketing',
  billing: '/staff/billing', hr: '/staff/hr/employees', admin: '/staff/ops', clevel: '/staff/ops',
};

// Master console navigation. `roles` lists which roles see each item.
export const CONSOLE_NAV = [
  { to: '/staff/ops', group: 'Overview',       label: 'Overview',    icon: 'home',        roles: ['admin', 'clevel', 'hr', 'billing', 'sales', 'marketing', 'support'] },
  { to: '/staff/tickets', group: 'Operations',   label: 'Tickets',     icon: 'support',     roles: ['admin', 'clevel', 'support', 'sales', 'billing'] },
  { to: '/staff/sales', group: 'Revenue',     label: 'Sales',       icon: 'arrowUpRight',roles: ['admin', 'clevel', 'sales'] },
  { to: '/staff/clients', group: 'Operations',   label: 'Clients',     icon: 'user',        roles: ['admin', 'clevel', 'sales', 'billing'] },
  { to: '/staff/billing', group: 'Revenue',   label: 'Billing Ops', icon: 'receipt',     roles: ['admin', 'clevel', 'billing'] },
  { to: '/staff/web', group: 'Revenue',     label: 'Web projects', icon: 'megaphone', roles: ['admin', 'clevel', 'marketing'] },
  { to: '/staff/marketing', group: 'Revenue', label: 'Marketing',   icon: 'external',    roles: ['admin', 'clevel', 'marketing'] },
  { to: '/staff/network', group: 'Operations',   label: 'Network',     icon: 'server',      roles: ['admin', 'clevel', 'support'] },
  { to: '/staff/projects', group: 'Operations', label: 'Projects', icon: 'x', roles: ['admin', 'clevel', 'hr', 'support', 'sales', 'marketing', 'billing'] },
  { to: '/staff/knowledge', group: 'Operations', label: 'Knowledge base', icon: 'x', roles: ['admin', 'clevel', 'hr', 'support', 'sales', 'marketing', 'billing'] },
  { to: '/staff/datacentre', group: 'Operations', label: 'Datacentre', icon: 'x', roles: ['admin', 'clevel', 'support'] },
  { to: '/staff/procurement', group: 'Revenue', label: 'Procurement', icon: 'x', roles: ['admin', 'clevel', 'billing', 'hr'] },
  { to: '/staff/hr/recruitment', group: 'People', label: 'Recruitment', icon: 'x', roles: ['admin', 'clevel', 'hr'] },
  { to: '/staff/hr/performance', group: 'People', label: 'Performance', icon: 'x', roles: ['admin', 'clevel', 'hr'] },
  { to: '/staff/approvals', group: 'Company', label: 'Approvals', icon: 'x', roles: ['admin', 'clevel', 'hr', 'billing'] },
  { to: '/staff/reports', group: 'Company', label: 'Reports', icon: 'x', roles: ['admin', 'clevel'] },
  { to: '/staff/hr/attendance', group: 'People', label: 'Attendance', icon: 'clock', roles: ['admin', 'clevel', 'hr', 'support', 'sales', 'marketing', 'billing'] },
  { to: '/staff/hr/leave', group: 'People', label: 'Leave', icon: 'calendar', roles: ['admin', 'clevel', 'hr', 'support', 'sales', 'marketing', 'billing'] },
  { to: '/staff/hr/shifts', group: 'People', label: 'Shift roster', icon: 'calendar', roles: ['admin', 'clevel', 'hr', 'support'] },
  { to: '/staff/hr/claims', group: 'People', label: 'Claims', icon: 'receipt', roles: ['admin', 'clevel', 'hr', 'support', 'sales', 'marketing', 'billing'] },
  { to: '/staff/hr/employees', group: 'People', label: 'Employees', icon: 'user', roles: ['admin', 'clevel', 'hr'] },
  { to: '/staff/hr/payroll', group: 'People', label: 'Payroll', icon: 'wallet', roles: ['admin', 'clevel', 'hr'] },
  { to: '/staff/announcements', group: 'Company', label: 'Announcements', icon: 'bell', roles: ['admin', 'clevel', 'hr', 'support', 'sales', 'marketing', 'billing'] },
  { to: '/staff/assets', group: 'Company', label: 'Assets', icon: 'server', roles: ['admin', 'clevel', 'hr'] },
  { to: '/staff/templates', group: 'Company', label: 'Templates', icon: 'file', roles: ['admin', 'clevel', 'billing', 'marketing', 'hr'] },
  { to: '/staff/team', group: 'Company',      label: 'Team',        icon: 'building',    roles: ['admin', 'clevel', 'hr'] },
];

export const navForRole = (role) => CONSOLE_NAV.filter((n) => n.roles.includes(role));

// Portal (mobile shell) bottom-tab navigation, per role.
export const PORTAL_NAV = {
  client: [
    { to: '/', label: 'Home', icon: 'home', end: true },
    { to: '/domains', label: 'Domains', icon: 'globe' },
    { to: '/services', label: 'Services', icon: 'server' },
    { to: '/billing', label: 'Billing', icon: 'receipt' },
    { to: '/support', label: 'Support', icon: 'support' },
  ],
  employee: [
    { to: '/me', label: 'Home', icon: 'home', end: true },
    { to: '/me/leave', label: 'Leave', icon: 'calendar' },
    { to: '/me/history', label: 'History', icon: 'history' },
    { to: '/me/profile', label: 'Profile', icon: 'profile' },
  ],
  reseller: [
    { to: '/reseller', label: 'Home', icon: 'home', end: true },
    { to: '/reseller/clients', label: 'Clients', icon: 'user' },
    { to: '/reseller/plans', label: 'Plans', icon: 'server' },
    { to: '/reseller/earnings', label: 'Earnings', icon: 'wallet' },
    { to: '/support', label: 'Support', icon: 'support' },
  ],
};

export const PORTAL_TITLES = {
  '/': 'Overview', '/domains': 'Domains', '/services': 'Services',
  '/billing': 'Billing', '/support': 'Support', '/profile': 'Profile',
  '/me': 'Shinjiru HR', '/me/leave': 'My leave', '/me/history': 'History', '/me/profile': 'Profile',
  '/reseller': 'Reseller', '/reseller/clients': 'Sub-clients',
  '/reseller/plans': 'Plans', '/reseller/earnings': 'Earnings',
};

export const portalNav = (role) => PORTAL_NAV[role] || PORTAL_NAV.client;
