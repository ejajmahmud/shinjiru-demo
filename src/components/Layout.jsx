// Phone frame for client and reseller roles. The kit has no bottom tab bar
// component, so the bar is composed from kit tokens and its Avatar/Button.
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Home, Globe, Server, ReceiptText, LifeBuoy, Users, Wallet, CalendarDays, History, UserRound } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import Notifications from './Notifications.jsx';
import { portalNav, PORTAL_TITLES } from '../roles.js';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { Badge } from '@/components/kit/badge';
import { cn } from '@/lib/utils';

const ICONS = { home: Home, globe: Globe, server: Server, receipt: ReceiptText, support: LifeBuoy, user: Users, wallet: Wallet, calendar: CalendarDays, history: History, profile: UserRound };

export default function Layout({ children }) {
  const { client, mode, role } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();
  const tabs = portalNav(role);
  const title = PORTAL_TITLES[loc.pathname] || 'Shinjiru';
  const isHome = ['/', '/reseller', '/me'].includes(loc.pathname);
  const profilePath = role === 'employee' ? '/me/profile' : '/profile';
  const hr = new Date().getHours();
  const greeting = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const initials = `${client?.firstname?.[0] || ''}${client?.lastname?.[0] || ''}`.toUpperCase() || 'S';
  const me = (
    <Avatar className="size-10"><AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">{initials}</AvatarFallback></Avatar>
  );

  return (
    <div className="portal mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-background">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-3 bg-background/60 px-4 backdrop-blur-xl">
        {isHome ? (
          <button className="flex min-w-0 items-center gap-3 text-left" onClick={() => nav(profilePath)} aria-label="Profile">
            {me}
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">{greeting},</span>
              <span className="block truncate text-base font-semibold tracking-tight">{client?.firstname} {client?.lastname}</span>
            </span>
          </button>
        ) : (
          <>
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
            {mode === 'demo' && <Badge variant="secondary">Demo</Badge>}
          </>
        )}
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <Notifications />
          {!isHome && <button onClick={() => nav(profilePath)} aria-label="Profile">{me}</button>}
        </div>
      </header>

      <main className="stagger flex flex-1 flex-col gap-4 px-4 pt-2 pb-28" key={loc.pathname}>{children}</main>

      <nav style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }} className="fixed bottom-3 left-1/2 z-50 grid w-[calc(100%-24px)] max-w-[436px] -translate-x-1/2 rounded-3xl border bg-card/80 p-1.5 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.25)] backdrop-blur-xl">
        {tabs.map((t) => {
          const I = ICONS[t.icon] || Home;
          return (
            <NavLink key={t.to} to={t.to} end={t.end}
              className={({ isActive }) => cn('pressable flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-medium text-muted-foreground transition-all duration-300', isActive && 'text-primary bg-primary/10')}>
              <I className="size-5" /><span>{t.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}


