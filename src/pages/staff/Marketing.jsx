import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis, Pie, PieChart, Label } from 'recharts';
import { Globe, UserPlus, Target, Megaphone } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, money, num } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Progress } from '@/components/kit/progress';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/kit/chart';

const CH = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];
const STEP = ['#404040', '#7f1d1d', '#b91c1c', '#e62025'];
const METRICS = { visitors: { label: 'Visitors', color: 'var(--chart-1)' }, signups: { label: 'Signups', color: 'var(--chart-2)' } };

export default function Marketing() {
  const [d, setD] = useState(null);
  const [metric, setMetric] = useState('visitors');
  useEffect(() => { api.staff.marketing().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;

  const cur = d.currency;
  const narrow = typeof window !== 'undefined' && window.innerWidth < 640;
  const logMax = Math.log(d.funnel[0].value);
  const chan = d.channels.map((c, i) => ({ ...c, fill: CH[i % CH.length] }));
  const camp = d.campaigns.filter((c) => c.spend > 0).map((c) => ({ name: c.name, spend: c.spend / 1000, revenue: c.revenue / 1000, roas: c.revenue / c.spend })).sort((a, b) => b.roas - a.roas);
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
          <CardHeader><CardTitle>Acquisition funnel</CardTitle><CardDescription>Bar widths are on a log scale. The rate is the share that moved on.</CardDescription></CardHeader>
          <CardContent className="grid gap-1">
            {d.funnel.map((fn, i) => (
              <div key={fn.stage} className="grid gap-1">
                {i > 0 && <p className="text-center text-[11px] font-medium text-muted-foreground">↓ {((fn.value / d.funnel[i - 1].value) * 100).toFixed(1)}%</p>}
                <div className="mx-auto flex h-12 items-center justify-between gap-3 rounded-xl px-4 text-white" style={{ width: `${Math.max(46, (Math.log(fn.value) / logMax) * 100)}%`, background: STEP[i % STEP.length] }}>
                  <span className="truncate text-sm font-medium">{fn.stage}</span><span className="text-sm font-semibold tabular-nums">{num(fn.value)}</span>
                </div>
              </div>
            ))}
            <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-center text-xs text-muted-foreground">{((d.funnel[d.funnel.length - 1].value / d.funnel[0].value) * 100).toFixed(2)}% of visitors became paying customers</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>Spend against revenue</CardTitle><CardDescription>Campaigns with spend, best return first. {cur} thousands.</CardDescription></CardHeader>
          <CardContent>
            <ChartContainer config={{ spend: { label: 'Spend', color: 'var(--chart-3)' }, revenue: { label: 'Revenue', color: 'var(--chart-1)' } }} className="aspect-auto w-full" style={{ height: camp.length * 58 + 50 }}>
              <BarChart data={camp} layout="vertical" margin={{ left: 0, right: 16 }} barGap={2}>
                <CartesianGrid horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" width={narrow ? 92 : 170} tickLine={false} axisLine={false} tick={{ fontSize: narrow ? 11 : 12 }} tickFormatter={(v) => (narrow && v.length > 14 ? `${v.slice(0, 13)}…` : v)} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="spend" fill="var(--color-spend)" radius={4} barSize={12} />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} barSize={12} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Traffic by channel</CardTitle><CardDescription>Visitors, last 14 days</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            <ChartContainer config={Object.fromEntries(chan.map((c) => [c.label, { label: c.label, color: c.fill }]))} className="mx-auto aspect-square h-[180px]">
              <PieChart>
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie data={chan} dataKey="visitors" nameKey="label" innerRadius={54} strokeWidth={3}>
                  <Label content={({ viewBox }) => (viewBox && 'cx' in viewBox ? (<text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle"><tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-xl font-semibold">{(d.visitors / 1000).toFixed(1)}k</tspan><tspan x={viewBox.cx} y={(viewBox.cy || 0) + 18} className="fill-muted-foreground text-[10px]">visitors</tspan></text>) : null)} />
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="grid gap-2 text-sm">{chan.map((c) => <div key={c.label} className="flex items-center gap-2"><span className="size-2.5 shrink-0 rounded-[2px]" style={{ background: c.fill }} /><span className="truncate text-muted-foreground">{c.label}</span><span className="ml-auto text-xs text-muted-foreground tabular-nums">{num(c.visitors)}</span><span className="w-9 text-right font-semibold tabular-nums">{c.share}%</span></div>)}</div>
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
            <CardHeader><CardTitle>Coupons</CardTitle></CardHeader>
            <CardContent className="grid gap-5">
              {d.coupons.map((c) => (
                <div key={c.code} className="grid gap-2">
                  <div className="flex items-center gap-2"><p className="rounded-md border border-dashed px-2 py-0.5 font-mono text-xs font-semibold">{c.code}</p><span className="ml-auto"><StatusBadge>{c.status}</StatusBadge></span></div>
                  <Progress value={c.limit ? (c.used / c.limit) * 100 : 100} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground"><span>{c.discount}</span><span className="tabular-nums">{c.used}{c.limit ? ` of ${c.limit}` : ' used, no limit'}</span></div>
                  <p className="text-xs text-muted-foreground">Brought in <b className="font-semibold text-foreground tabular-nums">{money(c.revenue, cur)}</b></p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

