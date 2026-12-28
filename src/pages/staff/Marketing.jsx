import { useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { Globe, UserPlus, Target, Megaphone } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, money, num } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Progress } from '@/components/kit/progress';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/kit/chart';

const METRICS = { visitors: { label: 'Visitors', color: 'var(--chart-1)' }, signups: { label: 'Signups', color: 'var(--chart-2)' } };

export default function Marketing() {
  const [d, setD] = useState(null);
  const [metric, setMetric] = useState('visitors');
  useEffect(() => { api.staff.marketing().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;

  const cur = d.currency;
  const funnelMax = d.funnel[0].value;
  const series = d.visitorSeries.map((v, i) => {
    const dt = new Date(); dt.setDate(dt.getDate() - (d.visitorSeries.length - 1 - i));
    return { date: dt.toLocaleDateString('en-MY', { day: 'numeric', month: 'short' }), visitors: v, signups: d.signupSeries[i] };
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Marketing" description="Traffic, funnel and campaign performance" action="New campaign" />
      <StatGrid>
        <StatCard tone="primary" icon={Globe} label="Visitors (14 days)" value={num(d.visitors)} />
        <StatCard icon={UserPlus} label="Signups (14 days)" value={num(d.signups)} hint={`${d.conversionRate}% conversion`} />
        <StatCard icon={Target} label="Lead to paid" value={`${d.mqlToPaid}%`} />
        <StatCard icon={Megaphone} label="Active campaigns" value={d.activeCampaigns} />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Traffic and signups</CardTitle><CardDescription>Daily totals, last 14 days</CardDescription>
            <CardAction><Tabs value={metric} onValueChange={setMetric}><TabsList><TabsTrigger value="visitors">Visitors</TabsTrigger><TabsTrigger value="signups">Signups</TabsTrigger></TabsList></Tabs></CardAction>
          </CardHeader>
          <CardContent>
            <ChartContainer config={METRICS} className="aspect-auto h-[240px] w-full">
              <AreaChart data={series}>
                <defs><linearGradient id="mkFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={`var(--color-${metric})`} stopOpacity={0.7} /><stop offset="95%" stopColor={`var(--color-${metric})`} stopOpacity={0.05} /></linearGradient></defs>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                <Area dataKey={metric} type="natural" fill="url(#mkFill)" stroke={`var(--color-${metric})`} strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Acquisition funnel</CardTitle><CardDescription>Conversion between stages</CardDescription></CardHeader>
          <CardContent className="grid gap-5">
            {d.funnel.map((f, i) => (
              <div key={f.stage} className="grid gap-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{f.stage}{i > 0 && ` · ${Math.round((f.value / d.funnel[i - 1].value) * 100)}%`}</span>
                  <span className="font-semibold tabular-nums">{num(f.value)}</span>
                </div>
                <Progress value={(f.value / funnelMax) * 100} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>Campaigns</CardTitle><CardDescription>{d.campaigns.length} campaigns</CardDescription></CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader className="bg-muted"><TableRow><TableHead>Campaign</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Clicks</TableHead><TableHead className="text-right">Conv.</TableHead><TableHead className="text-right">Spend</TableHead><TableHead className="text-right">Revenue</TableHead><TableHead className="text-right">ROAS</TableHead></TableRow></TableHeader>
                <TableBody>
                  {d.campaigns.map((c) => {
                    const roas = c.spend ? c.revenue / c.spend : 0;
                    return (
                      <TableRow key={c.id}>
                        <TableCell><div className="font-medium">{c.name}</div><div className="text-xs text-muted-foreground">{c.channel}</div></TableCell>
                        <TableCell><StatusBadge>{c.status}</StatusBadge></TableCell>
                        <TableCell className="text-right tabular-nums">{num(c.clicks)}</TableCell>
                        <TableCell className="text-right tabular-nums">{c.conversions}</TableCell>
                        <TableCell className="text-right tabular-nums">{money(c.spend, cur)}</TableCell>
                        <TableCell className="text-right tabular-nums">{money(c.revenue, cur)}</TableCell>
                        <TableCell className={`text-right font-semibold tabular-nums ${roas >= 3 ? 'text-emerald-600' : ''}`}>{roas ? `${roas.toFixed(1)}×` : '—'}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader><CardTitle>Traffic by channel</CardTitle></CardHeader>
            <CardContent className="grid gap-5">
              {d.channels.map((ch) => (
                <div key={ch.label} className="grid gap-2">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">{ch.label}</span><span className="font-semibold tabular-nums">{ch.share}%</span></div>
                  <Progress value={ch.share} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Coupons</CardTitle></CardHeader>
            <CardContent className="grid gap-4">
              {d.coupons.map((c) => (
                <div key={c.code} className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-semibold">{c.code}</p>
                    <p className="text-xs text-muted-foreground">{c.discount} · used {c.used}{c.limit ? ` of ${c.limit}` : ''}</p>
                  </div>
                  <StatusBadge>{c.status}</StatusBadge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

