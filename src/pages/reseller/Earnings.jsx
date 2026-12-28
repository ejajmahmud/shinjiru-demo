import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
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
      <Card>
        <CardHeader><CardTitle>Margin trend</CardTitle><CardDescription>Last 6 months · {e.commissionRate}% commission on referrals</CardDescription></CardHeader>
        <CardContent>
          <ChartContainer config={{ margin: { label: 'Margin', color: 'var(--chart-1)' } }} className="aspect-auto h-44 w-full">
            <BarChart data={series}><CartesianGrid vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={6} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} /><Bar dataKey="margin" fill="var(--color-margin)" radius={6} /></BarChart>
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

