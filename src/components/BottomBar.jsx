// Bottom navigation bar, docked to the screen edge the way a native app's is:
// always present on top-level screens, above the system gesture area, hidden
// only while the keyboard is open. Tapping the current tab scrolls to the top.
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { haptic } from '../native.js';
import { cn } from '@/lib/utils';

function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const vv = window.visualViewport; if (!vv) return undefined;
    const check = () => setOpen(window.innerHeight - vv.height > 140);
    vv.addEventListener('resize', check);
    return () => vv.removeEventListener('resize', check);
  }, []);
  return open;
}

const ITEM = 'group flex min-w-0 flex-col items-center gap-1 pt-2 pb-1.5 text-[11px] font-medium text-muted-foreground outline-none';
const PILL = 'grid h-8 w-16 place-content-center rounded-full transition-[background-color,transform] duration-200 group-active:scale-90';

export default function BottomBar({ items, more, className }) {
  const loc = useLocation();
  const hidden = useKeyboardOpen();
  const cols = items.length + (more ? 1 : 0);
  const tap = (to) => { haptic(); if (loc.pathname === to) window.scrollTo({ top: 0, behavior: 'smooth' }); };
  return (
    <nav aria-label="Main" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      className={cn('bottom-bar fixed inset-x-0 bottom-0 z-40 grid border-t bg-card px-1 transition-transform duration-200', hidden && 'translate-y-full', className)}>
      {items.map(({ to, label, icon: I, end }) => (
        <NavLink key={to} to={to} end={end} onClick={() => tap(to)} className={({ isActive }) => cn(ITEM, isActive && 'font-semibold text-foreground')}>
          {({ isActive }) => (<><span className={cn(PILL, isActive && 'bg-primary/12 text-primary')}><I className="size-[22px]" strokeWidth={isActive ? 2.4 : 2} /></span><span className="max-w-full truncate px-1">{label}</span></>)}
        </NavLink>
      ))}
      {more && (
        <button type="button" onClick={() => { haptic(); more.onClick(); }} className={cn(ITEM, more.active && 'font-semibold text-foreground')}>
          <span className={cn(PILL, more.active && 'bg-primary/12 text-primary')}><more.icon className="size-[22px]" /></span><span>{more.label}</span>
        </button>
      )}
    </nav>
  );
}
