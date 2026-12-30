import '../glass/console.css';
import { useEffect, useState } from 'react';
// Staff console frame, built from shadcn/ui's stock Sidebar block.
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, LayoutDashboard, LifeBuoy, Users, Server, TrendingUp, Receipt, Megaphone, Building2, LogOut, ChevronsUpDown, MapPin, CalendarDays, CalendarClock, HandCoins, IdCard, Banknote, Megaphone as Horn, Boxes, FolderKanban, BookOpen, HardDrive, ShoppingCart, UserSearch, Gauge, ClipboardCheck, FileBarChart, FileText } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import { Wordmark } from './ui.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import Notifications from './Notifications.jsx';
import SearchBox from './SearchBox.jsx';
import { navForRole, ROLE_LABEL, ROLE_HOME } from '../roles.js';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider,
  SidebarRail, SidebarTrigger, useSidebar,
} from '@/components/kit/sidebar';
import { Separator } from '@/components/kit/separator';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { Badge } from '@/components/kit/badge';
import { TooltipProvider } from '@/components/kit/tooltip';
import BottomBar from './BottomBar.jsx';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/kit/dropdown-menu';

const ICONS = {
  '/staff/ops': LayoutDashboard, '/staff/tickets': LifeBuoy, '/staff/clients': Users, '/staff/network': Server,
  '/staff/sales': TrendingUp, '/staff/billing': Receipt, '/staff/marketing': Megaphone, '/staff/web': Megaphone, '/staff/team': Building2,
  '/staff/projects': FolderKanban, '/staff/knowledge': BookOpen, '/staff/datacentre': HardDrive, '/staff/procurement': ShoppingCart,
  '/staff/hr/recruitment': UserSearch, '/staff/hr/performance': Gauge, '/staff/approvals': ClipboardCheck, '/staff/reports': FileBarChart,
  '/staff/hr/attendance': MapPin, '/staff/hr/leave': CalendarDays, '/staff/hr/shifts': CalendarClock, '/staff/hr/claims': HandCoins,
  '/staff/hr/employees': IdCard, '/staff/hr/payroll': Banknote, '/staff/announcements': Horn, '/staff/assets': Boxes, '/staff/templates': FileText,
};
const TITLES = {
  '/staff/ops': 'Overview', '/staff/tickets': 'Support desk', '/staff/sales': 'Sales',
  '/staff/clients': 'Clients', '/staff/billing': 'Billing operations', '/staff/marketing': 'Marketing', '/staff/web': 'Web projects',
  '/staff/network': 'Network status', '/staff/team': 'Team', '/staff/profile': 'Profile',
  '/staff/projects': 'Projects', '/staff/knowledge': 'Knowledge base', '/staff/datacentre': 'Datacentre', '/staff/procurement': 'Procurement',
  '/staff/hr/recruitment': 'Recruitment', '/staff/hr/performance': 'Performance', '/staff/approvals': 'Approvals', '/staff/reports': 'Reports',
  '/staff/hr/attendance': 'Attendance', '/staff/hr/leave': 'Leave', '/staff/hr/shifts': 'Shift roster', '/staff/hr/claims': 'Claims',
  '/staff/hr/employees': 'Employees', '/staff/hr/payroll': 'Payroll', '/staff/announcements': 'Announcements', '/staff/assets': 'Assets', '/staff/templates': 'Templates',
};
const GROUPS = ['Overview', 'Operations', 'Revenue', 'People', 'Company'];
const SWITCH_ROLES = ['client', 'employee', 'reseller', 'support', 'sales', 'marketing', 'billing', 'hr', 'admin', 'clevel'];

// On a phone the console keeps the four destinations a role uses most in a
// bottom bar; "More" opens the full menu as a side drawer.
const PRIMARY = {
  admin: ['/staff/ops', '/staff/tickets', '/staff/clients', '/staff/approvals'],
  clevel: ['/staff/ops', '/staff/sales', '/staff/reports', '/staff/approvals'],
  support: ['/staff/tickets', '/staff/clients', '/staff/network', '/staff/knowledge'],
  sales: ['/staff/sales', '/staff/clients', '/staff/projects', '/staff/knowledge'],
  marketing: ['/staff/marketing', '/staff/sales', '/staff/projects', '/staff/knowledge'],
  billing: ['/staff/billing', '/staff/clients', '/staff/approvals', '/staff/procurement'],
  hr: ['/staff/hr/attendance', '/staff/hr/leave', '/staff/hr/employees', '/staff/approvals'],
};
const SHORT = { '/staff/knowledge': 'Knowledge', '/staff/billing': 'Billing', '/staff/hr/attendance': 'Attendance' };

function PhoneNav({ items, pathname }) {
  const { isMobile, openMobile, setOpenMobile } = useSidebar();
  // The drawer closes itself when a destination is chosen.
  useEffect(() => { setOpenMobile(false); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [pathname]);
  if (!isMobile) return null;
  return <BottomBar items={items} more={{ label: 'More', icon: Menu, active: openMobile || !items.some((i) => i.to === pathname), onClick: () => setOpenMobile(true) }} />;
}

function MenuButton() {
  const { isMobile, setOpenMobile } = useSidebar();
  if (!isMobile) return (<><SidebarTrigger className="-ml-1" /><Separator orientation="vertical" className="mx-1 h-4" /></>);
  return <button onClick={() => setOpenMobile(true)} aria-label="Open menu" className="-ml-2 grid size-10 place-content-center rounded-full active:bg-muted"><Menu className="size-5" /></button>;
}

// The console's glass theme applies while this layout is on screen.
function useGlassTheme() { useEffect(() => { document.documentElement.classList.add('cg'); return () => document.documentElement.classList.remove('cg'); }, []); }

export default function ConsoleLayout({ children }) {
  useGlassTheme();
  const { client, role, mode, logout, login } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();
  const items = navForRole(role);
  const initials = `${client?.firstname?.[0] || ''}${client?.lastname?.[0] || ''}`.toUpperCase() || 'S';
  const want = (PRIMARY[role] || []).map((to) => items.find((n) => n.to === to)).filter(Boolean);
  const primary = [...want, ...items.filter((n) => !want.includes(n))].slice(0, 4).map((n) => ({ to: n.to, label: SHORT[n.to] || n.label, icon: ICONS[n.to] || LayoutDashboard }));
  const [raised, setRaised] = useState(false);
  useEffect(() => { const on = () => setRaised(window.scrollY > 4); on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on); }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);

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
          <header data-raised={raised} className="app-bar sticky top-0 z-30 shrink-0 bg-background/90 backdrop-blur md:border-b md:border-border">
            <div className="flex h-14 items-center gap-2 px-4">
            <MenuButton />
            <h1 className="truncate text-lg font-semibold tracking-tight">{TITLES[loc.pathname] || 'Shinjiru'}</h1>
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden md:block"><SearchBox /></div>
              <ThemeToggle />
              <Notifications />
            </div>
            </div>
          </header>
          <div className="c-body" key={loc.pathname}>{children}</div>
          <PhoneNav items={primary} pathname={loc.pathname} />
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}



