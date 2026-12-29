// Phone frame for client and reseller roles. The kit has no bottom tab bar
// component, so the bar is composed from kit tokens and its Avatar/Button.
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Globe, Server, ReceiptText, LifeBuoy, Users, Wallet, CalendarDays, History, UserRound, ArrowLeft } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import Notifications from './Notifications.jsx';
import { portalNav, PORTAL_TITLES } from '../roles.js';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { Badge } from '@/components/kit/badge';
import BottomBar from './BottomBar.jsx';

const ICONS = { home: Home, globe: Globe, server: Server, receipt: ReceiptText, support: LifeBuoy, user: Users, wallet: Wallet, calendar: CalendarDays, history: History, profile: UserRound };

export default function Layout({ children }) {
  const { client, mode, role } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();
  const tabs = portalNav(role);
  const title = PORTAL_TITLES[loc.pathname] || 'Shinjiru';
  const isHome = ['/', '/reseller', '/me'].includes(loc.pathname);
  // A screen that is not one of the tabs is a sub-screen: it gets a back arrow.
  const isTab = tabs.some((t) => t.to === loc.pathname);
  const [raised, setRaised] = useState(false);
  useEffect(() => { const on = () => setRaised(window.scrollY > 4); on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on); }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  const profilePath = role === 'employee' ? '/me/profile' : '/profile';
  const hr = new Date().getHours();
  const greeting = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const initials = `${client?.firstname?.[0] || ''}${client?.lastname?.[0] || ''}`.toUpperCase() || 'S';
  const me = (
    <Avatar className="size-10"><AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">{initials}</AvatarFallback></Avatar>
  );

  return (
    <div className="portal mx-auto flex min-h-dvh w-full max-w-[460px] flex-col bg-background">
      <header data-raised={raised} className="app-bar sticky top-0 z-40 bg-background/90 backdrop-blur-xl">
        <div className="flex h-14 items-center gap-3 px-4">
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
              {!isTab && <button onClick={() => (window.history.length > 1 ? nav(-1) : nav(tabs[0].to))} aria-label="Back" className="-ml-2 grid size-10 place-content-center rounded-full active:bg-muted"><ArrowLeft className="size-5" /></button>}
              <h1 className="truncate text-xl font-semibold tracking-tight">{title}</h1>
              {mode === 'demo' && <Badge variant="secondary">Demo</Badge>}
            </>
          )}
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <Notifications />
            {!isHome && isTab && profilePath !== loc.pathname && <button onClick={() => nav(profilePath)} aria-label="Profile">{me}</button>}
          </div>
        </div>
      </header>

      <main className="stagger flex flex-1 flex-col gap-4 px-4 pt-2 pb-[calc(96px+env(safe-area-inset-bottom,0px))]" key={loc.pathname}>{children}</main>

      {/* Sub-screens keep the bar too, so every destination stays one tap away. */}
      <BottomBar className="mx-auto max-w-[460px]" items={tabs.map((t) => ({ ...t, icon: ICONS[t.icon] || Home }))} />
    </div>
  );
}


