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

// Floating glass menu: icons only, the current page as a red pill with its label.
export default function BottomBar({ items, more, className }) {
  const loc = useLocation();
  const hidden = useKeyboardOpen();
  const tap = (to) => { haptic(); if (loc.pathname === to) window.scrollTo({ top: 0, behavior: 'smooth' }); };
  return (
    <nav aria-label="Main" className={cn('bottom-bar fixed z-40 transition-transform duration-200', hidden && 'translate-y-[160%]', className)}>
      {items.map(({ to, label, icon: I, end }) => (
        <NavLink key={to} to={to} end={end} aria-label={label} onClick={() => tap(to)} className={({ isActive }) => cn('bb', isActive && 'on')}>
          {({ isActive }) => (<><I />{isActive && <b>{label}</b>}</>)}
        </NavLink>
      ))}
      {more && (
        <button type="button" aria-label={more.label} onClick={() => { haptic(); more.onClick(); }} className={cn('bb', more.active && 'on')}><more.icon />{more.active && <b>{more.label}</b>}</button>
      )}
    </nav>
  );
}
