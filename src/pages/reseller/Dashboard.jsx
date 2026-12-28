import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { Plus, Server, Wallet, LifeBuoy, Users, ReceiptText, TrendingUp } from 'lucide-react';
import { api } from '../../api.js';
import { BalanceCard, QuickActions, SectionTitle, ListCard, ListRow, StatusBadge, PhotoCard, Ring, money } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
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
        <CardHeader><CardTitle>Where your revenue goes</CardTitle><CardDescription>Each month, of {money(o.mrr, o.currency)} billed to your clients</CardDescription></CardHeader>
        <CardContent className="grid gap-3">
          <div className="flex h-9 overflow-hidden rounded-xl text-xs font-semibold text-white" role="img" aria-label="Cost and margin share of monthly revenue">
            <span className="grid place-content-center bg-neutral-500" style={{ width: `${(o.cost / o.mrr) * 100}%` }}>{Math.round((o.cost / o.mrr) * 100)}%</span>
            <span className="grid flex-1 place-content-center bg-emerald-600">{Math.round((o.margin / o.mrr) * 100)}%</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><p className="flex items-center gap-2 text-xs text-muted-foreground"><i className="size-2.5 rounded-[2px] bg-neutral-500" />Shinjiru cost</p><p className="font-semibold whitespace-nowrap tabular-nums">{money(o.cost, o.currency)}</p></div>
            <div className="text-right"><p className="flex items-center justify-end gap-2 text-xs text-muted-foreground"><i className="size-2.5 rounded-[2px] bg-emerald-600" />You keep</p><p className="font-semibold whitespace-nowrap tabular-nums">{money(o.margin, o.currency)}</p></div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Resource usage</CardTitle><CardDescription>Against your {o.plan} limits</CardDescription></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          {usage.map(([l, used, total, unit]) => {
            const pct = Math.round((used / total) * 100), c = pct >= 85 ? '#dc2626' : pct >= 60 ? '#d97706' : '#059669';
            return (
              <div key={l} className="grid justify-items-center gap-2 rounded-xl border p-3 text-center">
                <Ring value={used} total={total} color={c} size={92} stroke={9}><p className="text-xl leading-none font-semibold tabular-nums">{pct}%</p></Ring>
                <div><p className="text-sm font-semibold">{l}</p><p className="text-xs text-muted-foreground tabular-nums">{used}{unit} of {total}{unit}</p></div>
              </div>
            );
          })}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Revenue</CardTitle><CardDescription>Last 14 days</CardDescription></CardHeader>
        <CardContent>
          <ChartContainer config={{ revenue: { label: 'Revenue', color: 'var(--chart-1)' } }} className="aspect-auto h-40 w-full">
            <AreaChart data={series} margin={{ left: 4, right: 4 }}>
              <defs><linearGradient id="rsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.6} /><stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.05} /></linearGradient></defs>
              <CartesianGrid vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={6} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} /><Area dataKey="revenue" type="natural" stroke="var(--color-revenue)" strokeWidth={2} fill="url(#rsFill)" />
            </AreaChart>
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

