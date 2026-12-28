import { useEffect, useState } from 'react';
import { Server } from 'lucide-react';
import { api } from '../api.js';
import { StatusBadge, money } from '../components/kit-extras.jsx';
import { TermBar, TERM, perMonth } from '../components/renewal.jsx';
import { Card, CardContent } from '@/components/kit/card';
import { Skeleton } from '@/components/kit/skeleton';

const TINT = ['#e62025', '#0284c7', '#7c3aed', '#d97706', '#059669'];

export default function Services() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.services().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return (<><Skeleton className="h-32 rounded-2xl" /><Skeleton className="h-56 rounded-2xl" /></>);
  if (rows.length === 0) return <p className="py-16 text-center text-sm text-muted-foreground">Your hosting, VPS and email plans will appear here.</p>;

  const cost = rows.map((s, i) => ({ ...s, m: perMonth(s.amount, s.billingcycle), c: TINT[i % TINT.length] }));
  const total = cost.reduce((t, s) => t + s.m, 0) || 1;

  return (
    <>
      <Card><CardContent className="grid gap-3">
        <div className="flex items-baseline justify-between"><p className="text-sm text-muted-foreground">Monthly cost</p><p className="text-2xl font-semibold tabular-nums">{money(total)}</p></div>
        <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Monthly cost by service">{cost.map((s) => <span key={s.id} style={{ width: `${(s.m / total) * 100}%`, background: s.c }} />)}</div>
        {cost.map((s) => <div key={s.id} className="flex items-center gap-2 text-sm"><span className="size-2.5 shrink-0 rounded-[2px]" style={{ background: s.c }} /><span className="truncate text-muted-foreground">{s.name}</span><span className="ml-auto font-semibold whitespace-nowrap tabular-nums">{money(s.m)}</span></div>)}
        <p className="text-xs text-muted-foreground">Yearly plans are shown as their monthly equivalent.</p>
      </CardContent></Card>

      {cost.map((s) => (
        <Card key={s.id} className="gap-0 py-4"><CardContent className="grid gap-3 px-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: s.c }}><Server className="size-5" /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{s.name}</p><p className="truncate text-xs text-muted-foreground">{s.domain}</p></div>
            <StatusBadge>{s.status}</StatusBadge>
          </div>
          <TermBar due={s.nextduedate} term={TERM[s.billingcycle] || 30} />
          <p className="text-sm"><span className="font-semibold tabular-nums">{money(s.amount)}</span><span className="text-muted-foreground"> · billed {s.billingcycle.toLowerCase()}</span></p>
        </CardContent></Card>
      ))}
    </>
  );
}
