import { useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { Wallet, TrendingUp } from 'lucide-react';
import { api } from '../../api.js';
import { BalanceCard, SectionTitle, ListCard, ListRow, StatusBadge, money } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';
import { Skeleton } from '@/components/kit/skeleton';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/kit/chart';

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Earnings() {
  const [e, setE] = useState(null);
  useEffect(() => { api.reseller.earnings().then(setE).catch(() => setE(null)); }, []);
  if (!e) return <Skeleton className="h-64 rounded-2xl" />;
  const delta = e.lastMonth ? Math.round(((e.thisMonth - e.lastMonth) / e.lastMonth) * 100) : 0;
  const series = e.series.map((v, i) => ({ month: MONTHS[i] || `${i + 1}`, margin: v }));

  return (
    <>
      <BalanceCard alt label="Pending payout" value={money(e.pendingPayout, e.currency)}>
        <Badge className="border-white/30 bg-white/15 text-white"><TrendingUp /> {delta >= 0 ? '+' : ''}{delta}% vs last month</Badge>
      </BalanceCard>
      <div className="grid grid-cols-2 gap-3">
        {[[Wallet, money(e.thisMonth, e.currency), 'This month'], [TrendingUp, money(e.lifetimeEarnings, e.currency), 'Lifetime earnings']].map(([I, v, l]) => (
          <Card key={l} className="gap-2 py-4"><CardHeader className="px-4">
            <span className="mb-1 flex size-9 items-center justify-center rounded-xl bg-muted text-foreground"><I className="size-4.5" /></span>
            <CardTitle className="text-lg font-semibold tabular-nums">{v}</CardTitle><CardDescription>{l}</CardDescription>
          </CardHeader></Card>
        ))}
      </div>
      <Card><CardContent className="grid gap-3">
        <p className="text-sm font-semibold">This month against last</p>
        {[['This month', e.thisMonth, 'bg-primary'], ['Last month', e.lastMonth, 'bg-neutral-400']].map(([l, v, c]) => (
          <div key={l} className="grid gap-1.5"><div className="flex justify-between text-sm"><span className="text-muted-foreground">{l}</span><span className="font-semibold tabular-nums">{money(v, e.currency)}</span></div><div className="h-2.5 rounded-full bg-muted"><div className={`h-full rounded-full ${c}`} style={{ width: `${(v / Math.max(e.thisMonth, e.lastMonth, 1)) * 100}%` }} /></div></div>
        ))}
        <p className="text-xs text-muted-foreground">Average over six months: {money(Math.round(e.series.reduce((t, v) => t + v, 0) / e.series.length), e.currency)}</p>
      </CardContent></Card>
      <Card>
        <CardHeader><CardTitle>Margin trend</CardTitle><CardDescription>Last 6 months · {e.commissionRate}% commission on referrals</CardDescription></CardHeader>
        <CardContent>
          <ChartContainer config={{ margin: { label: 'Margin', color: 'var(--chart-1)' } }} className="aspect-auto h-44 w-full">
            <AreaChart data={series} margin={{ left: 8, right: 8 }}>
              <defs><linearGradient id="erFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-margin)" stopOpacity={0.6} /><stop offset="95%" stopColor="var(--color-margin)" stopOpacity={0.05} /></linearGradient></defs>
              <CartesianGrid vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={6} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} /><Area dataKey="margin" type="natural" stroke="var(--color-margin)" strokeWidth={2} fill="url(#erFill)" /></AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <SectionTitle>Payouts</SectionTitle>
      <ListCard>
        {e.payouts.map((p) => (<ListRow key={p.id} icon={Wallet} title={money(p.amount, e.currency)} sub={`${p.date} · ${p.method}`} end={<StatusBadge>{p.status}</StatusBadge>} />))}
      </ListCard>
    </>
  );
}

