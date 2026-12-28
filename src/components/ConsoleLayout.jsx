// Staff console frame, built from shadcn/ui's stock Sidebar block.
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LifeBuoy, Users, Server, TrendingUp, Receipt, Megaphone, Building2, LogOut, ChevronsUpDown, MapPin, CalendarDays, CalendarClock, HandCoins, IdCard, Banknote, Megaphone as Horn, Boxes, FolderKanban, BookOpen, HardDrive, ShoppingCart, UserSearch, Gauge, ClipboardCheck, FileBarChart, FileText } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import { Wordmark } from './ui.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import Notifications from './Notifications.jsx';
import SearchBox from './SearchBox.jsx';
import { navForRole, ROLE_LABEL, ROLE_HOME } from '../roles.js';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
  SidebarRail, SidebarTrigger,
} from '@/components/kit/sidebar';
import { Separator } from '@/components/kit/separator';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { Badge } from '@/components/kit/badge';
import { TooltipProvider } from '@/components/kit/tooltip';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/kit/dropdown-menu';

const ICONS = {
  '/staff/ops': LayoutDashboard, '/staff/tickets': LifeBuoy, '/staff/clients': Users, '/staff/network': Server,
  '/staff/sales': TrendingUp, '/staff/billing': Receipt, '/staff/marketing': Megaphone, '/staff/team': Building2,
  '/staff/projects': FolderKanban, '/staff/knowledge': BookOpen, '/staff/datacentre': HardDrive, '/staff/procurement': ShoppingCart,
  '/staff/hr/recruitment': UserSearch, '/staff/hr/performance': Gauge, '/staff/approvals': ClipboardCheck, '/staff/reports': FileBarChart,
  '/staff/hr/attendance': MapPin, '/staff/hr/leave': CalendarDays, '/staff/hr/shifts': CalendarClock, '/staff/hr/claims': HandCoins,
  '/staff/hr/employees': IdCard, '/staff/hr/payroll': Banknote, '/staff/announcements': Horn, '/staff/assets': Boxes, '/staff/templates': FileText,
};
const TITLES = {
  '/staff/ops': 'Overview', '/staff/tickets': 'Support desk', '/staff/sales': 'Sales',
  '/staff/clients': 'Clients', '/staff/billing': 'Billing operations', '/staff/marketing': 'Marketing',
  '/staff/network': 'Network status', '/staff/team': 'Team', '/staff/profile': 'Profile',
  '/staff/projects': 'Projects', '/staff/knowledge': 'Knowledge base', '/staff/datacentre': 'Datacentre', '/staff/procurement': 'Procurement',
  '/staff/hr/recruitment': 'Recruitment', '/staff/hr/performance': 'Performance', '/staff/approvals': 'Approvals', '/staff/reports': 'Reports',
  '/staff/hr/attendance': 'Attendance', '/staff/hr/leave': 'Leave', '/staff/hr/shifts': 'Shift roster', '/staff/hr/claims': 'Claims',
  '/staff/hr/employees': 'Employees', '/staff/hr/payroll': 'Payroll', '/staff/announcements': 'Announcements', '/staff/assets': 'Assets', '/staff/templates': 'Templates',
};
const GROUPS = ['Overview', 'Operations', 'Revenue', 'People', 'Company'];
const SWITCH_ROLES = ['client', 'employee', 'reseller', 'support', 'sales', 'marketing', 'billing', 'hr', 'admin', 'clevel'];

export default function ConsoleLayout({ children }) {
  const { client, role, mode, logout, login } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();
  const items = navForRole(role);
  const initials = `${client?.firstname?.[0] || ''}${client?.lastname?.[0] || ''}`.toUpperCase() || 'S';

  async function switchRole(r) {
    await login(client?.email || 'demo@shinjiru.my', 'demo', r);
    nav(ROLE_HOME[r] || '/', { replace: true });
  }

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarHeader>
            <div className="flex items-center gap-2 px-2 py-1.5 group-data-[collapsible=icon]:hidden">
              <Wordmark height={20} />
              <Badge className="ml-auto border-white/30 bg-white/15 text-[10px] font-bold uppercase tracking-wide text-white">{ROLE_LABEL[role]}</Badge>
            </div>
          </SidebarHeader>

          <SidebarContent>
            {GROUPS.map((grp) => {
              const list = items.filter((n) => n.group === grp);
              if (!list.length) return null;
              return (
                <SidebarGroup key={grp}>
                  <SidebarGroupLabel>{grp}</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {list.map((n) => {
                        const I = ICONS[n.to] || LayoutDashboard;
                        return (
                          <SidebarMenuItem key={n.to}>
                            <SidebarMenuButton asChild isActive={loc.pathname === n.to} tooltip={n.label}>
                              <NavLink to={n.to}><I /><span>{n.label}</span></NavLink>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              );
            })}
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <SidebarMenuButton size="lg">
                      <Avatar className="size-8 rounded-lg"><AvatarFallback className="rounded-lg bg-white text-primary text-xs font-semibold">{initials}</AvatarFallback></Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold">{client?.firstname} {client?.lastname}</span>
                        <span className="truncate text-xs text-white/70">{client?.email}</span>
                      </div>
                      <ChevronsUpDown className="ml-auto size-4" />
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="top" align="start" className="w-56">
                    <DropdownMenuLabel>{ROLE_LABEL[role]}</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => nav('/staff/profile')}>Profile</DropdownMenuItem>
                    {mode === 'demo' && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-xs text-muted-foreground">View as (demo)</DropdownMenuLabel>
                        {SWITCH_ROLES.filter((r) => r !== role).map((r) => (
                          <DropdownMenuItem key={r} onClick={() => switchRole(r)}>{ROLE_LABEL[r]}</DropdownMenuItem>
                        ))}
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout}><LogOut /> Sign out</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>

        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mx-1 h-4" />
            <h1 className="text-lg font-semibold tracking-tight">{TITLES[loc.pathname] || 'Shinjiru'}</h1>
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden md:block"><SearchBox /></div>
              <ThemeToggle />
              <Notifications />
            </div>
          </header>
          <div className="c-body" key={loc.pathname}>{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}



