import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import ConsoleLayout from './components/ConsoleLayout.jsx';
import { Spinner } from './components/ui.jsx';
import { ROLE_HOME, ROLE_KIND } from './roles.js';

import SignIn from './glass/SignIn.jsx';
import Splash from './glass/Splash.jsx';
import Welcome, { WELCOME_KEY, Register } from './glass/Welcome.jsx';

// First-time visitors see the welcome slides before sign-in.
const entry = () => { try { return localStorage.getItem(WELCOME_KEY) ? '/login' : '/welcome'; } catch { return '/login'; } };
// Client app, built from the Shinjiru app concept
const ClientApp = lazy(() => import('./glass/Client.jsx'));
const EmployeeApp = lazy(() => import('./glass/Employee.jsx'));
const ResellerApp = lazy(() => import('./glass/Reseller.jsx'));
const GLASS = { client: ClientApp, employee: EmployeeApp, reseller: ResellerApp };
const StaffApp = lazy(() => import('./glass/Staff.jsx'));
const InvoiceView = lazy(() => import('./pages/InvoiceView.jsx'));
// Staff roles get the phone app on phones and the console on wider screens.
function usePhone() {
  const q = '(max-width: 767px)'; const [on, set] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const f = () => set(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return on;
}
// Client portal (earlier screens, still used by other portal roles)
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Domains = lazy(() => import('./pages/Domains.jsx'));
const Services = lazy(() => import('./pages/Services.jsx'));
const Billing = lazy(() => import('./pages/Billing.jsx'));
const Support = lazy(() => import('./pages/Support.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
// Staff consoles
const Ops = lazy(() => import('./pages/staff/Ops.jsx'));
const Tickets = lazy(() => import('./pages/staff/Tickets.jsx'));
const SalesBoard = lazy(() => import('./pages/staff/Sales.jsx'));
const Network = lazy(() => import('./pages/staff/Network.jsx'));
const Team = lazy(() => import('./pages/staff/Team.jsx'));
const StaffProfile = lazy(() => import('./pages/staff/StaffProfile.jsx'));
const Clients = lazy(() => import('./pages/staff/Clients.jsx'));
const BillingOps = lazy(() => import('./pages/staff/BillingOps.jsx'));
const Marketing = lazy(() => import('./pages/staff/Marketing.jsx'));
const WebProjects = lazy(() => import('./pages/staff/WebProjects.jsx'));
const Placeholder = lazy(() => import('./pages/staff/Placeholder.jsx'));
// People (HRMS) and Company
const Attendance = lazy(() => import('./pages/hr/Attendance.jsx'));
const Leave = lazy(() => import('./pages/hr/Leave.jsx'));
const Shifts = lazy(() => import('./pages/hr/Shifts.jsx'));
const Claims = lazy(() => import('./pages/hr/Claims.jsx'));
const Employees = lazy(() => import('./pages/hr/Employees.jsx'));
const Payroll = lazy(() => import('./pages/hr/Payroll.jsx'));
const Announcements = lazy(() => import('./pages/hr/Announcements.jsx'));
const Assets = lazy(() => import('./pages/hr/Assets.jsx'));
const Templates = lazy(() => import('./pages/biz/Templates.jsx'));
const Recruitment = lazy(() => import('./pages/biz/Recruitment.jsx'));
const Performance = lazy(() => import('./pages/biz/Performance.jsx'));
const Projects = lazy(() => import('./pages/biz/Projects.jsx'));
const Knowledge = lazy(() => import('./pages/biz/Knowledge.jsx'));
const Datacentre = lazy(() => import('./pages/biz/Datacentre.jsx'));
const Procurement = lazy(() => import('./pages/biz/Procurement.jsx'));
const Approvals = lazy(() => import('./pages/biz/Approvals.jsx'));
const Reports = lazy(() => import('./pages/biz/Reports.jsx'));
// Employee self-service
const MeHome = lazy(() => import('./pages/me/Home.jsx'));
const MeLeave = lazy(() => import('./pages/me/Leave.jsx'));
const MeHistory = lazy(() => import('./pages/me/History.jsx'));
const MeProfile = lazy(() => import('./pages/me/Profile.jsx'));
// Reseller portal
const ResellerHome = lazy(() => import('./pages/reseller/Dashboard.jsx'));
const ResellerClients = lazy(() => import('./pages/reseller/SubClients.jsx'));
const ResellerPlans = lazy(() => import('./pages/reseller/Plans.jsx'));
const ResellerEarnings = lazy(() => import('./pages/reseller/Earnings.jsx'));

// Route gate: requires auth, enforces the shell matching the role's kind, and
// optionally restricts to specific roles (redirecting others to their home).
function Gate({ children, kind, roles }) {
  const { client, ready, role } = useAuth();
  const loc = useLocation();
  if (!ready) return <Spinner />;
  if (!client) return <Navigate to={entry()} state={{ from: loc }} replace />;
  const myKind = ROLE_KIND[role] || 'portal';
  if (myKind !== kind || (roles && !roles.includes(role))) {
    return <Navigate to={ROLE_HOME[role] || '/'} replace />;
  }
  const Shell = kind === 'console' ? ConsoleLayout : Layout;
  return <Shell><Suspense fallback={<Spinner />}>{children}</Suspense></Shell>;
}

export default function App() {
  const { ready, client, role } = useAuth();
  const home = ready && client ? (ROLE_HOME[role] || '/') : null;
  const { pathname } = useLocation();
  // Clients, employees and resellers get the concept app for every screen after sign-in.
  const phone = usePhone();
  if (!ready) return <Splash />;
  if (client && pathname.startsWith('/invoice/')) return <Suspense fallback={<Splash />}><Routes><Route path="/invoice/:id" element={<InvoiceView />} /></Routes></Suspense>;
  if (client && ROLE_KIND[role] === 'console') {
    const inApp = pathname === '/m' || pathname.startsWith('/m/');
    if (phone && inApp) return <Suspense fallback={<Splash />}><StaffApp /></Suspense>;
    if (phone && pathname === ROLE_HOME[role]) return <Navigate to="/m" replace />;
    if (!phone && inApp) return <Navigate to={ROLE_HOME[role]} replace />;
  }
  const Glass = GLASS[role];
  if (ready && client && Glass && !['/login', '/welcome', '/register'].includes(pathname)) {
    return <Suspense fallback={<Splash />}><Glass /></Suspense>;
  }

  return (
    <Routes>
      <Route path="/login" element={client && ready ? <Navigate to={home} replace /> : <SignIn />} />
      <Route path="/welcome" element={client && ready ? <Navigate to={home} replace /> : <Welcome />} />
      <Route path="/register" element={client && ready ? <Navigate to={home} replace /> : <Register />} />

      {/* Client portal (mobile shell) */}
      <Route path="/" element={<Gate kind="portal" roles={['client']}><Dashboard /></Gate>} />
      <Route path="/domains" element={<Gate kind="portal" roles={['client']}><Domains /></Gate>} />
      <Route path="/services" element={<Gate kind="portal" roles={['client']}><Services /></Gate>} />
      <Route path="/billing" element={<Gate kind="portal" roles={['client']}><Billing /></Gate>} />
      {/* Shared across portal roles */}
      <Route path="/support" element={<Gate kind="portal"><Support /></Gate>} />
      <Route path="/profile" element={<Gate kind="portal"><Profile /></Gate>} />

      {/* Employee self-service (mobile shell) */}
      <Route path="/me" element={<Gate kind="portal" roles={['employee']}><MeHome /></Gate>} />
      <Route path="/me/leave" element={<Gate kind="portal" roles={['employee']}><MeLeave /></Gate>} />
      <Route path="/me/history" element={<Gate kind="portal" roles={['employee']}><MeHistory /></Gate>} />
      <Route path="/me/profile" element={<Gate kind="portal" roles={['employee']}><MeProfile /></Gate>} />

      {/* Reseller portal (mobile shell) */}
      <Route path="/reseller" element={<Gate kind="portal" roles={['reseller']}><ResellerHome /></Gate>} />
      <Route path="/reseller/clients" element={<Gate kind="portal" roles={['reseller']}><ResellerClients /></Gate>} />
      <Route path="/reseller/plans" element={<Gate kind="portal" roles={['reseller']}><ResellerPlans /></Gate>} />
      <Route path="/reseller/earnings" element={<Gate kind="portal" roles={['reseller']}><ResellerEarnings /></Gate>} />

      {/* Staff consoles (desktop shell) */}
      <Route path="/staff/ops" element={<Gate kind="console"><Ops /></Gate>} />
      <Route path="/staff/tickets" element={<Gate kind="console"><Tickets /></Gate>} />
      <Route path="/staff/sales" element={<Gate kind="console"><SalesBoard /></Gate>} />
      <Route path="/staff/network" element={<Gate kind="console"><Network /></Gate>} />
      <Route path="/staff/team" element={<Gate kind="console"><Team /></Gate>} />
      <Route path="/staff/clients" element={<Gate kind="console"><Clients /></Gate>} />
      <Route path="/staff/billing" element={<Gate kind="console"><BillingOps /></Gate>} />
      <Route path="/staff/marketing" element={<Gate kind="console"><Marketing /></Gate>} />
      <Route path="/staff/web" element={<Gate kind="console" roles={['admin', 'clevel', 'marketing']}><WebProjects /></Gate>} />
      <Route path="/staff/hr/attendance" element={<Gate kind="console"><Attendance /></Gate>} />
      <Route path="/staff/hr/leave" element={<Gate kind="console"><Leave /></Gate>} />
      <Route path="/staff/hr/shifts" element={<Gate kind="console"><Shifts /></Gate>} />
      <Route path="/staff/hr/claims" element={<Gate kind="console"><Claims /></Gate>} />
      <Route path="/staff/hr/employees" element={<Gate kind="console" roles={['hr', 'admin', 'clevel']}><Employees /></Gate>} />
      <Route path="/staff/hr/payroll" element={<Gate kind="console" roles={['hr', 'admin', 'clevel']}><Payroll /></Gate>} />
      <Route path="/staff/announcements" element={<Gate kind="console"><Announcements /></Gate>} />
      <Route path="/staff/templates" element={<Gate kind="console" roles={['admin', 'clevel', 'billing', 'marketing', 'hr']}><Templates /></Gate>} />
      <Route path="/staff/assets" element={<Gate kind="console" roles={['hr', 'admin', 'clevel']}><Assets /></Gate>} />
      <Route path="/staff/hr/recruitment" element={<Gate kind="console" roles={['hr', 'admin', 'clevel']}><Recruitment /></Gate>} />
      <Route path="/staff/hr/performance" element={<Gate kind="console" roles={['hr', 'admin', 'clevel']}><Performance /></Gate>} />
      <Route path="/staff/projects" element={<Gate kind="console"><Projects /></Gate>} />
      <Route path="/staff/knowledge" element={<Gate kind="console"><Knowledge /></Gate>} />
      <Route path="/staff/datacentre" element={<Gate kind="console" roles={['admin', 'clevel', 'support']}><Datacentre /></Gate>} />
      <Route path="/staff/procurement" element={<Gate kind="console" roles={['admin', 'clevel', 'billing', 'hr']}><Procurement /></Gate>} />
      <Route path="/staff/approvals" element={<Gate kind="console" roles={['admin', 'clevel', 'hr', 'billing']}><Approvals /></Gate>} />
      <Route path="/staff/reports" element={<Gate kind="console" roles={['admin', 'clevel']}><Reports /></Gate>} />
      <Route path="/staff/profile" element={<Gate kind="console"><StaffProfile /></Gate>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}




