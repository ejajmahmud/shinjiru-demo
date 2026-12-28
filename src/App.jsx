import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import ConsoleLayout from './components/ConsoleLayout.jsx';
import { Spinner } from './components/ui.jsx';
import { ROLE_HOME, ROLE_KIND } from './roles.js';

import Login from './pages/Login.jsx';
// Client portal
import Dashboard from './pages/Dashboard.jsx';
import Domains from './pages/Domains.jsx';
import Services from './pages/Services.jsx';
import Billing from './pages/Billing.jsx';
import Support from './pages/Support.jsx';
import Profile from './pages/Profile.jsx';
// Staff consoles
import Ops from './pages/staff/Ops.jsx';
import Tickets from './pages/staff/Tickets.jsx';
import SalesBoard from './pages/staff/Sales.jsx';
import Network from './pages/staff/Network.jsx';
import Team from './pages/staff/Team.jsx';
import StaffProfile from './pages/staff/StaffProfile.jsx';
import Clients from './pages/staff/Clients.jsx';
import BillingOps from './pages/staff/BillingOps.jsx';
import Marketing from './pages/staff/Marketing.jsx';
import Placeholder from './pages/staff/Placeholder.jsx';
// People (HRMS) and Company
import Attendance from './pages/hr/Attendance.jsx';
import Leave from './pages/hr/Leave.jsx';
import Shifts from './pages/hr/Shifts.jsx';
import Claims from './pages/hr/Claims.jsx';
import Employees from './pages/hr/Employees.jsx';
import Payroll from './pages/hr/Payroll.jsx';
import Announcements from './pages/hr/Announcements.jsx';
import Assets from './pages/hr/Assets.jsx';
import Recruitment from './pages/biz/Recruitment.jsx';
import Performance from './pages/biz/Performance.jsx';
import Projects from './pages/biz/Projects.jsx';
import Knowledge from './pages/biz/Knowledge.jsx';
import Datacentre from './pages/biz/Datacentre.jsx';
import Procurement from './pages/biz/Procurement.jsx';
import Approvals from './pages/biz/Approvals.jsx';
import Reports from './pages/biz/Reports.jsx';
// Reseller portal
import ResellerHome from './pages/reseller/Dashboard.jsx';
import ResellerClients from './pages/reseller/SubClients.jsx';
import ResellerPlans from './pages/reseller/Plans.jsx';
import ResellerEarnings from './pages/reseller/Earnings.jsx';

// Route gate: requires auth, enforces the shell matching the role's kind, and
// optionally restricts to specific roles (redirecting others to their home).
function Gate({ children, kind, roles }) {
  const { client, ready, role } = useAuth();
  const loc = useLocation();
  if (!ready) return <Spinner />;
  if (!client) return <Navigate to="/login" state={{ from: loc }} replace />;
  const myKind = ROLE_KIND[role] || 'portal';
  if (myKind !== kind || (roles && !roles.includes(role))) {
    return <Navigate to={ROLE_HOME[role] || '/'} replace />;
  }
  const Shell = kind === 'console' ? ConsoleLayout : Layout;
  return <Shell>{children}</Shell>;
}

export default function App() {
  const { ready, client, role } = useAuth();
  const home = ready && client ? (ROLE_HOME[role] || '/') : null;

  return (
    <Routes>
      <Route path="/login" element={client && ready ? <Navigate to={home} replace /> : <Login />} />

      {/* Client portal (mobile shell) */}
      <Route path="/" element={<Gate kind="portal" roles={['client']}><Dashboard /></Gate>} />
      <Route path="/domains" element={<Gate kind="portal" roles={['client']}><Domains /></Gate>} />
      <Route path="/services" element={<Gate kind="portal" roles={['client']}><Services /></Gate>} />
      <Route path="/billing" element={<Gate kind="portal" roles={['client']}><Billing /></Gate>} />
      {/* Shared across portal roles */}
      <Route path="/support" element={<Gate kind="portal"><Support /></Gate>} />
      <Route path="/profile" element={<Gate kind="portal"><Profile /></Gate>} />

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
      <Route path="/staff/hr/attendance" element={<Gate kind="console"><Attendance /></Gate>} />
      <Route path="/staff/hr/leave" element={<Gate kind="console"><Leave /></Gate>} />
      <Route path="/staff/hr/shifts" element={<Gate kind="console"><Shifts /></Gate>} />
      <Route path="/staff/hr/claims" element={<Gate kind="console"><Claims /></Gate>} />
      <Route path="/staff/hr/employees" element={<Gate kind="console" roles={['hr', 'admin', 'clevel']}><Employees /></Gate>} />
      <Route path="/staff/hr/payroll" element={<Gate kind="console" roles={['hr', 'admin', 'clevel']}><Payroll /></Gate>} />
      <Route path="/staff/announcements" element={<Gate kind="console"><Announcements /></Gate>} />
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


