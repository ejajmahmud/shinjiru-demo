import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Plus, Server, Wallet, LifeBuoy, Users, ReceiptText, TrendingUp } from 'lucide-react';
import { api } from '../../api.js';
import { BalanceCard, QuickActions, SectionTitle, ListCard, ListRow, StatusBadge, PhotoCard, money } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Progress } from '@/components/kit/progress';
import { Skeleton } from '@/components/kit/skeleton';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/kit/chart';

export default function ResellerDashboard() {
  const nav = useNavigate();
  const [o, setO] = useState(null);
  const [clients, setClients] = useState([]);
  useEffect(() => {
    Promise.all([api.reseller.overview(), api.reseller.clients()]).then(([ov, cl]) => { setO(ov); setClients(cl.slice(0, 4)); }).catch(() => {});
  }, []);
  if (!o) return (<><Skeleton className="h-36 rounded-2xl" /><Skeleton className="h-20 rounded-2xl" /><Skeleton className="h-48 rounded-2xl" /></>);

  const stats = [[Users, o.subClients, 'Sub-clients'], [Server, o.activeAccounts, 'Active accounts'], [ReceiptText, money(o.mrr, o.currency), 'Monthly revenue'], [TrendingUp, money(o.margin, o.currency), 'Your margin']];
  const usage = [['Disk', o.diskUsedGB, o.diskTotalGB, ' GB'], ['Accounts', o.acctUsed, o.acctTotal, '']];
  const series = o.revenueSeries.map((v, i) => ({ day: `${i + 1}`, revenue: v }));

  return (
    <>
      <BalanceCard label="Wallet balance" value={money(o.walletBalance, o.currency)} meta={`${o.company} · ${o.plan}`} />
      <QuickActions items={[
        { icon: Plus, label: 'Add client', onClick: () => nav('/reseller/clients') },
        { icon: Server, label: 'Plans', onClick: () => nav('/reseller/plans') },
        { icon: Wallet, label: 'Payouts', onClick: () => nav('/reseller/earnings') },
        { icon: LifeBuoy, label: 'Support', onClick: () => nav('/support') },
      ]} />
      <div className="grid grid-cols-2 gap-3">
        {stats.map(([I, v, l]) => (
          <Card key={l} className="gap-2 py-4"><CardHeader className="px-4">
            <span className="mb-1 flex size-9 items-center justify-center rounded-xl bg-muted text-foreground"><I className="size-4.5" /></span>
            <CardTitle className="text-xl font-semibold tabular-nums">{v}</CardTitle><CardDescription>{l}</CardDescription>
          </CardHeader></Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>Resource usage</CardTitle></CardHeader>
        <CardContent className="grid gap-5">
          {usage.map(([l, used, total, unit]) => (
            <div key={l} className="grid gap-2">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">{l}</span><span className="font-semibold tabular-nums">{used}{unit} / {total}{unit}</span></div>
              <Progress value={Math.min(100, (used / total) * 100)} className="h-2" />
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Revenue</CardTitle><CardDescription>Last 14 days</CardDescription></CardHeader>
        <CardContent>
          <ChartContainer config={{ revenue: { label: 'Revenue', color: 'var(--chart-1)' } }} className="aspect-auto h-40 w-full">
            <BarChart data={series}><CartesianGrid vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={6} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} /><Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} /></BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <PhotoCard image="bg-dc.jpg" eyebrow="Your platform" title="Hosted on Shinjiru infrastructure" text="White-labelled under your brand" />
      <SectionTitle action="View all" onAction={() => nav('/reseller/clients')}>Recent sub-clients</SectionTitle>
      <ListCard>
        {clients.map((c) => (
          <ListRow key={c.id} icon={Users} title={c.company} sub={<><StatusBadge>{c.status}</StatusBadge><span>{c.plan}</span></>} onClick={() => nav('/reseller/clients')}
            end={<span className="font-bold tabular-nums">{money(c.mrr, o.currency)}</span>} />
        ))}
      </ListCard>
    </>
  );
}

