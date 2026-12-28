import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, User, LayoutGrid } from 'lucide-react';
import { Input } from '@/components/kit/input';
import { api } from '../api.js';
import { CONSOLE_NAV } from '../roles.js';

// Global console search: jumps to workspaces and finds clients.
export default function SearchBox() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [clients, setClients] = useState([]);
  const nav = useNavigate();
  const ref = useRef(null);

  useEffect(() => { api.staff.clients().then(setClients).catch(() => {}); }, []);
  useEffect(() => {
    const onClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const ql = q.trim().toLowerCase();
  const pages = ql ? CONSOLE_NAV.filter((p) => p.label.toLowerCase().includes(ql)) : [];
  const people = ql ? clients.filter((c) => `${c.company} ${c.name} ${c.email}`.toLowerCase().includes(ql)).slice(0, 5) : [];
  const go = (to) => { setOpen(false); setQ(''); nav(to); };

  return (
    <div className="relative w-64" ref={ref}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
        placeholder="Search clients, workspaces…" aria-label="Search" className="bg-card pl-9" />
      {open && ql && (
        <div className="absolute top-11 right-0 z-50 w-80 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg">
          {pages.length === 0 && people.length === 0 && <p className="px-4 py-5 text-center text-sm text-muted-foreground">No matches for “{q}”.</p>}
          {pages.map((p) => (
            <button key={p.to} onClick={() => go(p.to)} className="flex w-full items-center gap-3 border-b px-4 py-2.5 text-left text-sm last:border-b-0 hover:bg-accent">
              <LayoutGrid className="size-4 text-primary" /><span className="font-medium">{p.label}</span><span className="ml-auto text-xs text-muted-foreground">Workspace</span>
            </button>
          ))}
          {people.map((c) => (
            <button key={c.id} onClick={() => go('/staff/clients')} className="flex w-full items-center gap-3 border-b px-4 py-2.5 text-left text-sm last:border-b-0 hover:bg-accent">
              <User className="size-4 text-muted-foreground" />
              <span className="min-w-0"><span className="block truncate font-medium">{c.company}</span><span className="block text-xs text-muted-foreground">{c.name}</span></span>
              <span className="ml-auto text-xs text-muted-foreground">Client</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


