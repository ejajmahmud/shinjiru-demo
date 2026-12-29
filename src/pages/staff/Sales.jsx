// Sales workspace. Everything is by calendar year. The Sales Team's own
// pipeline is separate from the other sales sources (website, WhatsApp,
// Telegram, live chat, phone, reseller referrals).
import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, Pie, PieChart, XAxis, Label } from 'recharts';
import { TrendingUp, TrendingDown, Users, Globe, MessageCircle, Send, Headset, Phone, Handshake, Target, Trophy } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader, StatusBadge, initials } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Badge } from '@/components/kit/badge';
import { Progress } from '@/components/kit/progress';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/kit/chart';

const SOURCES = [
  { key: 'team', label: 'Sales team', color: 'var(--chart-1)', icon: Users },
  { key: 'website', label: 'Website direct', color: 'var(--chart-2)', icon: Globe },
  { key: 'whatsapp', label: 'WhatsApp', color: '#16a34a', icon: MessageCircle },
  { key: 'telegram', label: 'Telegram', color: '#0ea5e9', icon: Send },
  { key: 'livechat', label: 'Live chat', color: 'var(--chart-3)', icon: Headset },
  { key: 'phone', label: 'Phone', color: 'var(--chart-4)', icon: Phone },
  { key: 'reseller', label: 'Reseller referrals', color: 'var(--chart-5)', icon: Handshake },
];
const SRC = Object.fromEntries(SOURCES.map((s) => [s.key, s]));
const chartConfig = Object.fromEntries(SOURCES.map((s) => [s.key, { label: s.label, color: s.color }]));

// Figures arrive in MYR thousands.
const rm = (k) => (k >= 1000 ? `MYR ${(k / 1000).toFixed(2)}M` : `MYR ${Math.round(k).toLocaleString('en-MY')}k`);
const STAGE_TONE = { Won: 'Paid', Lost: 'Closed', Negotiation: 'Pending', Proposal: 'Pending', Qualified: 'Open', Lead: 'New' };

function Growth({ value }) {
  if (value == null) return <span className="text-xs text-muted-foreground">No prior year</span>;
  const up = value >= 0, I = up ? TrendingUp : TrendingDown;
  return <Badge variant="outline" className={up ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}><I />{up ? '+' : ''}{value}% on last year</Badge>;
}

function Figure({ label, value, children, icon: I }) {
  return (
    <Card className="gap-2">
      <CardHeader>
        <CardDescription className="flex items-center justify-between">{label}{I && <I className="size-4 text-muted-foreground" />}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums whitespace-nowrap">{value}</CardTitle>
      </CardHeader>
      {children && <CardFooter className="text-sm text-muted-foreground">{children}</CardFooter>}
    </Card>
  );
}

export default function Sales() {
  const [year, setYear] = useState(null);
  const [d, setD] = useState(null);
  useEffect(() => { setD(null); api.staff.sales(year).then((x) => { setD(x); if (!year) setYear(x.year); }).catch(() => setD(null)); }, [year]);
  if (!d) return <Spinner />;

  const t = d.team;
  const share = [{ key: 'team', value: d.totals.team }, ...d.channels.map((c) => ({ key: c.key, value: c.revenue }))]
    .map((x) => ({ ...x, name: SRC[x.key].label, fill: SRC[x.key].color }));
  const open = t.stages.filter((s) => !['won', 'lost'].includes(s.key));
  const won = t.stages.find((s) => s.key === 'won'), lost = t.stages.find((s) => s.key === 'lost');
  const winRate = won.count + lost.count ? Math.round((won.count / (won.count + lost.count)) * 100) : 0;
  const maxStage = Math.max(...open.map((s) => s.value), 1);
  const teamSeries = d.months.map((m, i) => ({ month: m, won: t.monthly[i] }));
  const biggest = share.slice().sort((a, b) => b.value - a.value)[0];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Sales" description={`Calendar year ${d.year}. Figures in MYR.`} action="New deal" />

      <div className="flex flex-wrap items-center gap-3">
        <Tabs value={String(d.year)} onValueChange={(v) => setYear(Number(v))}>
          <TabsList>{d.years.map((y) => <TabsTrigger key={y} value={String(y)}>{y}</TabsTrigger>)}</TabsList>
        </Tabs>
        <Growth value={d.totals.growth} />
      </div>

      <Tabs defaultValue="overview" className="gap-6">
        <TabsList>
          <TabsTrigger value="overview">All sources</TabsTrigger>
          <TabsTrigger value="team">Sales team</TabsTrigger>
          <TabsTrigger value="channels">Other channels</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Figure label={`Total sales ${d.year}`} value={rm(d.totals.revenue)}>{d.totals.orders.toLocaleString('en-MY')} orders and deals</Figure>
            <Figure label="Sales team" value={rm(d.totals.team)} icon={Users}>{Math.round((d.totals.team / d.totals.revenue) * 100)}% of all sales</Figure>
            <Figure label="Other channels" value={rm(d.totals.other)} icon={Globe}>{Math.round((d.totals.other / d.totals.revenue) * 100)}% of all sales</Figure>
            <Figure label="Largest source" value={biggest.name}>{rm(biggest.value)}</Figure>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader><CardTitle>Sales by source, month by month</CardTitle><CardDescription>{d.year}, MYR thousands</CardDescription></CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="aspect-auto h-[320px] w-full">
                  <BarChart data={d.monthly}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    {SOURCES.map((s, i) => <Bar key={s.key} dataKey={s.key} stackId="a" fill={`var(--color-${s.key})`} radius={i === SOURCES.length - 1 ? [4, 4, 0, 0] : 0} />)}
                  </BarChart>
                </ChartContainer>
                <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">{SOURCES.map((x) => <span key={x.key} className="flex items-center gap-1.5"><i className="size-2.5 rounded-[2px]" style={{ background: SRC[x.key].color }} />{SRC[x.key].label}</span>)}</div>
              </CardContent>
            </Card>
            <Card className="flex flex-col">
              <CardHeader><CardTitle>Share of sales</CardTitle><CardDescription>By source, {d.year}</CardDescription></CardHeader>
              <CardContent className="flex-1">
                <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[230px]">
                  <PieChart>
                    <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel nameKey="key" />} />
                    <Pie data={share} dataKey="value" nameKey="key" innerRadius={62} strokeWidth={4}>
                      <Label content={({ viewBox }) => (viewBox && 'cx' in viewBox ? (
                        <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                          <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-xl font-semibold">{(d.totals.revenue / 1000).toFixed(2)}M</tspan>
                          <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 20} className="fill-muted-foreground text-xs">MYR</tspan>
                        </text>
                      ) : null)} />
                    </Pie>
                  </PieChart>
                </ChartContainer>
              </CardContent>
              <CardFooter className="flex-col gap-2 text-sm">
                {share.map((s) => (
                  <div key={s.key} className="flex w-full items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-[2px]" style={{ background: s.fill }} />
                    <span className="text-muted-foreground">{s.name}</span>
                    <span className="ml-auto font-medium tabular-nums">{Math.round((s.value / d.totals.revenue) * 100)}%</span>
                  </div>
                ))}
              </CardFooter>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="team" className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="gap-3">
              <CardHeader><CardDescription className="flex items-center justify-between">Won against {d.year} target<Target className="size-4 text-muted-foreground" /></CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums">{rm(t.revenue)} <span className="text-sm font-normal text-muted-foreground">of {rm(t.target)}</span></CardTitle></CardHeader>
              <CardContent><Progress value={Math.min(100, (t.revenue / t.target) * 100)} className="h-2" /><p className="mt-2 text-xs text-muted-foreground">{Math.round((t.revenue / t.target) * 100)}% of target</p></CardContent>
            </Card>
            <Figure label="Open pipeline" value={rm(open.reduce((s, x) => s + x.value, 0))}>{open.reduce((s, x) => s + x.count, 0)} open deals</Figure>
            <Figure label="Win rate" value={`${winRate}%`}>{won.count} won, {lost.count} lost</Figure>
            <Figure label="Average deal" value={rm(won.count ? won.value / won.count : 0)}><Growth value={t.growth} /></Figure>
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <CardHeader><CardTitle>{d.year} pipeline</CardTitle><CardDescription>Open deals by stage, with what closed this year</CardDescription></CardHeader>
              <CardContent className="grid gap-4">
                {open.every((s) => s.count === 0) ? (
                  <p className="rounded-lg bg-muted/50 px-4 py-6 text-center text-sm text-muted-foreground">The {d.year} pipeline is closed. Every deal ended as won or lost.</p>
                ) : open.map((s) => (
                  <div key={s.key} className="grid gap-2">
                    <div className="flex items-baseline justify-between text-sm"><span className="font-medium">{s.label} <span className="font-normal text-muted-foreground">· {s.count} deals</span></span><span className="font-semibold tabular-nums">{rm(s.value)}</span></div>
                    <Progress value={(s.value / maxStage) * 100} className="h-2.5" />
                  </div>
                ))}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="text-xs text-emerald-700">Won in {d.year}</p><p className="text-xl font-semibold text-emerald-900 tabular-nums">{rm(won.value)}</p><p className="text-xs text-emerald-700">{won.count} deals</p></div>
                  <div className="rounded-xl border bg-muted/50 p-4"><p className="text-xs text-muted-foreground">Lost in {d.year}</p><p className="text-xl font-semibold tabular-nums">{rm(lost.value)}</p><p className="text-xs text-muted-foreground">{lost.count} deals</p></div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Won by month</CardTitle><CardDescription>{d.year}, MYR thousands</CardDescription></CardHeader>
              <CardContent>
                <ChartContainer config={{ won: { label: 'Won', color: 'var(--chart-1)' } }} className="aspect-auto h-[260px] w-full">
                  <AreaChart data={teamSeries}>
                    <defs><linearGradient id="wonFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-won)" stopOpacity={0.6} /><stop offset="95%" stopColor="var(--color-won)" stopOpacity={0.05} /></linearGradient></defs>
                    <CartesianGrid vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                    <Area dataKey="won" type="natural" stroke="var(--color-won)" strokeWidth={2} fill="url(#wonFill)" />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Trophy className="size-4 text-amber-500" /> Rep leaderboard</CardTitle><CardDescription>Won against each rep's {d.year} target</CardDescription></CardHeader>
              <CardContent className="grid gap-5">
                {t.reps.slice().sort((a, b) => b.won / b.target - a.won / a.target).map((r, i) => (
                  <div key={r.name} className="flex items-center gap-3">
                    <span className="w-4 text-sm font-semibold text-muted-foreground tabular-nums">{i + 1}</span>
                    <Avatar className="size-9"><AvatarFallback className="bg-muted text-xs font-semibold">{initials(r.name)}</AvatarFallback></Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2"><p className="truncate text-sm font-medium">{r.name}</p><p className="text-sm font-semibold tabular-nums">{Math.round((r.won / r.target) * 100)}%</p></div>
                      <Progress value={Math.min(100, (r.won / r.target) * 100)} className="mt-1.5 h-2" />
                      <p className="mt-1 text-xs text-muted-foreground">{rm(r.won)} of {rm(r.target)} · {r.deals} deals · {r.winRate}% win rate</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Key deals</CardTitle><CardDescription>Largest deals in the {d.year} pipeline</CardDescription></CardHeader>
              <CardContent>
                <div className="overflow-hidden rounded-lg border"><Table>
                  <TableHeader className="bg-muted"><TableRow><TableHead>Deal</TableHead><TableHead>Owner</TableHead><TableHead>Close</TableHead><TableHead className="text-right">Value</TableHead><TableHead>Stage</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {t.deals.map((x) => (
                      <TableRow key={x.company}>
                        <TableCell><div className="font-medium">{x.company}</div><div className="text-xs text-muted-foreground">{x.product}</div></TableCell>
                        <TableCell className="text-muted-foreground">{x.owner}</TableCell>
                        <TableCell className="tabular-nums">{x.close}</TableCell>
                        <TableCell className="text-right font-medium tabular-nums">{rm(x.value)}</TableCell>
                        <TableCell><StatusBadge>{STAGE_TONE[x.stage]}</StatusBadge> <span className="text-xs text-muted-foreground">{x.stage}</span></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table></div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="channels" className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {d.channels.map((c) => {
              const S = SRC[c.key], I = S.icon;
              const spark = c.monthly.map((v, i) => ({ i, v }));
              return (
                <Card key={c.key}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><span className="flex size-8 items-center justify-center rounded-lg text-white" style={{ background: S.color }}><I className="size-4" /></span>{c.label}</CardTitle>
                    <CardDescription>{c.note}</CardDescription>
                    {c.growth != null && <CardAction><Badge variant="outline" className={c.growth >= 0 ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}>{c.growth >= 0 ? '+' : ''}{c.growth}%</Badge></CardAction>}
                  </CardHeader>
                  <CardContent className="grid gap-3">
                    <p className="text-2xl font-semibold tabular-nums">{rm(c.revenue)}</p>
                    <ChartContainer config={{ v: { color: S.color } }} className="aspect-auto h-12 w-full">
                      <AreaChart data={spark} margin={{ top: 2, bottom: 0, left: 0, right: 0 }}><Area dataKey="v" type="natural" stroke="var(--color-v)" strokeWidth={2} fill="var(--color-v)" fillOpacity={0.12} /></AreaChart>
                    </ChartContainer>
                    <div className="grid grid-cols-3 gap-2 rounded-xl border bg-muted/40 p-3 text-sm">
                      <div><p className="text-xs text-muted-foreground">Orders</p><p className="font-semibold tabular-nums">{c.orders.toLocaleString('en-MY')}</p></div>
                      <div><p className="text-xs text-muted-foreground">Conversion</p><p className="font-semibold tabular-nums">{c.conversion}%</p></div>
                      <div><p className="text-xs text-muted-foreground">Avg order</p><p className="font-semibold tabular-nums">MYR {c.avgOrder.toLocaleString('en-MY')}</p></div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <Card>
            <CardHeader><CardTitle>Channels compared</CardTitle><CardDescription>Monthly sales per channel, {d.year}, MYR thousands. The Sales Team is not included here.</CardDescription></CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
                <LineChart data={d.monthly}>
                  <CartesianGrid vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  {d.channels.map((c) => <Line key={c.key} dataKey={c.key} type="natural" stroke={`var(--color-${c.key})`} strokeWidth={2} dot={false} />)}
                </LineChart>
              </ChartContainer>
                <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">{d.channels.map((x) => <span key={x.key} className="flex items-center gap-1.5"><i className="size-2.5 rounded-[2px]" style={{ background: SRC[x.key].color }} />{SRC[x.key].label}</span>)}</div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

