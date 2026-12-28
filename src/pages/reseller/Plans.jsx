import { useEffect, useState } from 'react';
import { Plus, Server } from 'lucide-react';
import { api } from '../../api.js';
import { useToast } from '../../components/toast.jsx';
import { money } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Skeleton } from '@/components/kit/skeleton';

export default function Plans() {
  const [rows, setRows] = useState(null);
  const { toast } = useToast();
  useEffect(() => { api.reseller.plans().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Skeleton className="h-64 rounded-2xl" />;

  const TINT = ['#e62025', '#0284c7', '#7c3aed', '#a3a3a3'];
  const live = rows.filter((p) => p.active).map((p, i) => ({ ...p, rev: p.price * p.accounts, keep: (p.price - p.cost) * p.accounts, c: TINT[i % TINT.length] }));
  const rev = live.reduce((t, p) => t + p.rev, 0) || 1, keep = live.reduce((t, p) => t + p.keep, 0);

  return (
    <>
      <Card><CardContent className="grid gap-3">
        <div className="flex items-end justify-between"><div><p className="text-sm text-muted-foreground">Monthly plan revenue</p><p className="text-2xl font-semibold tabular-nums">{money(rev)}</p></div><p className="text-right text-sm text-muted-foreground">You keep<br /><b className="text-base font-semibold text-emerald-600 tabular-nums">{money(keep)}</b></p></div>
        <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Revenue by plan">{live.map((p) => <span key={p.id} style={{ width: `${(p.rev / rev) * 100}%`, background: p.c }} />)}</div>
        {live.map((p) => <div key={p.id} className="flex items-center gap-2 text-sm"><span className="size-2.5 rounded-[2px]" style={{ background: p.c }} /><span className="text-muted-foreground">{p.name} · {p.accounts} accounts</span><span className="ml-auto font-semibold tabular-nums">{money(p.rev)}</span></div>)}
      </CardContent></Card>
      <Button size="lg" onClick={() => toast('New plan builder opened', { type: 'success' })}><Plus /> Create plan</Button>
      <p className="px-1 text-sm text-muted-foreground">White-label packages you sell under your own brand.</p>
      {rows.map((p) => {
        const margin = p.price - p.cost;
        return (
          <Card key={p.id} className={p.active ? '' : 'opacity-60'}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Server className="size-4 text-primary" />{p.name}<Badge variant={p.active ? 'default' : 'secondary'}>{p.active ? 'Active' : 'Disabled'}</Badge></CardTitle>
              <CardDescription>{p.disk} · {p.bandwidth}</CardDescription>
              <CardAction className="text-right"><p className="text-lg font-semibold tabular-nums">{money(p.price)}</p><p className="text-xs text-muted-foreground">per month</p></CardAction>
            </CardHeader>
            <CardContent className="grid gap-3">
              <div className="grid gap-1.5">
                <div className="flex h-7 overflow-hidden rounded-lg text-[11px] font-semibold text-white" role="img" aria-label="Cost and margin share of the price"><span className="grid place-content-center bg-neutral-500" style={{ width: `${(p.cost / p.price) * 100}%` }}>Cost</span><span className="grid flex-1 place-content-center bg-emerald-600">Margin</span></div>
                <p className="text-xs text-muted-foreground">Of every {money(p.price)}, you keep {money(margin)}.</p>
              </div>
              <div className="grid grid-cols-3 gap-3 rounded-xl border bg-muted/40 p-3 text-sm">
                <div><p className="text-xs text-muted-foreground">Your cost</p><p className="font-bold tabular-nums">{money(p.cost)}</p></div>
                <div><p className="text-xs text-muted-foreground">Margin</p><p className="font-bold text-emerald-600 tabular-nums">{Math.round((margin / p.price) * 100)}%</p></div>
                <div><p className="text-xs text-muted-foreground">Accounts</p><p className="font-bold tabular-nums">{p.accounts}</p></div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </>
  );
}

