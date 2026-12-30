// Overview, built from shadcn/ui's dashboard block: section cards, an
// interactive area chart, and a data table.
import { ROLE_LABEL } from '../../roles.js';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, XAxis, Pie, PieChart, Label } from 'recharts';
import { TrendingUp, TrendingDown, Wallet, Users, ShoppingCart, LifeBuoy, Download } from 'lucide-react';
import { useAuth } from '../../auth.jsx';
import { useToast } from '../../components/toast.jsx';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { Ring } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/kit/chart';

const money = (n, cur = 'MYR') => `${cur} ${Number(n || 0).toLocaleString('en-MY')}`;
const pct = (s) => (s && s.length > 1 && s[s.length - 2] ? Math.round(((s[s.length - 1] - s[s.length - 2]) / s[s.length - 2]) * 100) : 0);

function SectionCard({ icon: I, label, value, delta, sub, series, tone }) {
  const up = delta >= 0;
  const T = up ? TrendingUp : TrendingDown;
  const filled = tone === 'primary';
  const data = (series || []).map((v, i) => ({ i, v }));
  return (
    <Card className={'relative ' + (filled ? 'border-transparent bg-primary text-primary-foreground' : '')}>
      <CardHeader>
        <CardDescription className={filled ? 'text-white/80' : ''}>{label}</CardDescription>
        <CardTitle className="text-3xl font-semibold tabular-nums whitespace-nowrap">{value}</CardTitle>
        {delta !== undefined && (
          <div className="absolute top-6 right-6"><Badge variant="outline" className={filled ? 'border-white/40 text-white' : up ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}><T />{up ? '+' : ''}{delta}%</Badge></div>
        )}
      </CardHeader>
      <CardFooter className="flex-col items-stretch gap-2 text-sm">
        {data.length > 0 && (
          <ChartContainer config={{ v: { color: filled ? '#ffffff' : 'var(--chart-1)' } }} className="aspect-auto h-10 w-full">
            <AreaChart data={data} margin={{ top: 2, bottom: 0, left: 0, right: 0 }}>
              <Area dataKey="v" type="natural" stroke="var(--color-v)" strokeWidth={2} fill="var(--color-v)" fillOpacity={0.15} />
            </AreaChart>
          </ChartContainer>
        )}
        <div className={filled ? 'text-white/80' : 'text-muted-foreground'}>{sub}</div>
      </CardFooter>
    </Card>
  );
}

const areaConfig = { revenue: { label: 'Revenue (k)', color: 'var(--chart-1)' }, signups: { label: 'Signups', color: 'var(--chart-2)' } };

export default function Ops() {
  const nav = useNavigate();
  const { role } = useAuth();
  const { toast } = useToast();
  const [o, setO] = useState(null);
  const [net, setNet] = useState([]);
  const [team, setTeam] = useState([]);
  const [range, setRange] = useState('14d');

  useEffect(() => {
    Promise.all([api.staff.overview(), api.staff.network().catch(() => []), api.staff.team().catch(() => [])])
      .then(([ov, n, t]) => { setO(ov); setNet(n); setTeam(t); })
      .catch(() => {});
  }, []);

  if (!o) return <Spinner />;

  const days = range === '7d' ? 7 : 14;
  const series = o.revenueSeries.map((v, i) => {
    const d = new Date(); d.setDate(d.getDate() - (o.revenueSeries.length - 1 - i));
    return { date: d.toLocaleDateString('en-MY', { day: 'numeric', month: 'short' }), revenue: v, signups: o.signupSeries[i] };
  }).slice(-days);

  const lines = o.revenueByLine.map((r, i) => ({ name: r.label, value: r.value, fill: `var(--chart-${(i % 5) + 1})` }));
  const pieConfig = Object.fromEntries(lines.map((l) => [l.name, { label: l.name, color: l.fill }]));
  const total = lines.reduce((t, l) => t + l.value, 0);
  const queue = [['Pending orders', o.pendingOrders, '#e62025', '/staff/sales'], ['Cancellations queued', o.pendingCancellations, '#d97706', '/staff/clients'], ['Tickets waiting', o.ticketsWaiting, '#0284c7', '/staff/tickets'], ['Module actions', o.pendingModuleActions, '#7c3aed', '/staff/network']];
  const queueMax = Math.max(1, ...queue.map((q) => q[1]));
  const joined = o.signupSeries.reduce((t, v) => t + v, 0), leaving = o.pendingCancellations, flowMax = Math.max(joined, leaving, 1);
  const up = net.filter((n) => n.status === 'Operational').length;
  const loadMax = Math.max(1, ...net.map((n) => n.load));
  const busiest = net.slice().sort((a, b) => b.load - a.load)[0];
  const ticketMax = Math.max(1, ...team.map((m) => m.tickets));

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="kit-hero flex flex-wrap items-end gap-6 p-7 md:p-9">
        <div>
          <p className="text-sm font-semibold text-white/80">{new Date().toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <h2 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">Welcome back, {ROLE_LABEL[role] || 'there'}</h2>
          <p className="mt-2 max-w-md text-sm text-white/85">{o.pendingOrders} orders and {o.ticketsWaiting} tickets are waiting. Revenue is {pct(o.revenueSeries) >= 0 ? 'up' : 'down'} {Math.abs(pct(o.revenueSeries))}% on yesterday.</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" className="bg-white font-bold text-primary hover:bg-white/90" onClick={() => toast('Overview report exported', { type: 'success' })}><Download /> Export</Button>
          <Button className="border border-white/40 bg-white/15 font-bold text-white hover:bg-white/25" onClick={() => nav('/staff/tickets')}>Open support desk</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SectionCard icon={Wallet} label="Monthly recurring revenue" value={money(o.mrr, o.currency)} delta={pct(o.revenueSeries)} series={o.revenueSeries} sub="Recurring revenue across all products" />
        <SectionCard icon={Users} label="Active clients" value={o.activeClients.toLocaleString('en-MY')} delta={pct(o.signupSeries)} series={o.signupSeries} sub={`${o.usersOnlineLastHour} online in the last hour`} />
        <SectionCard icon={ShoppingCart} label="Pending orders" value={o.pendingOrders} sub={`${o.pendingCancellations} cancellations queued`} />
        <SectionCard icon={LifeBuoy} label="Tickets waiting" value={o.ticketsWaiting} sub="From the 247LiveSupport desk" />
      </div>

      <div className="grid gap-4 md:gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Needs attention</CardTitle><CardDescription>Open work across billing and support. Select a row to go there.</CardDescription></CardHeader>
          <CardContent className="grid gap-3.5">
            {queue.map(([label, v, c, to]) => (
              <button key={label} onClick={() => nav(to)} className="grid gap-1.5 rounded-lg text-left hover:bg-accent">
                <span className="flex justify-between text-sm"><span className="text-muted-foreground">{label}</span><span className="font-semibold tabular-nums">{v}</span></span>
                <span className="h-2.5 rounded-full bg-muted"><i className="block h-full rounded-full" style={{ width: `${Math.max(2, (v / queueMax) * 100)}%`, background: c }} /></span>
              </button>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Clients in and out</CardTitle><CardDescription>Signups over 14 days against cancellations queued now</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            {[['Signed up', joined, '#059669'], ['Asked to cancel', leaving, '#dc2626']].map(([label, v, c]) => (
              <div key={label} className="grid gap-1.5">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">{label}</span><span className="font-semibold tabular-nums">{v}</span></div>
                <div className="h-3 rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${(v / flowMax) * 100}%`, background: c }} /></div>
              </div>
            ))}
            <div className="rounded-xl bg-muted px-4 py-3"><p className={`text-2xl font-semibold tabular-nums ${joined - leaving >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{joined - leaving >= 0 ? '+' : ''}{joined - leaving}</p><p className="text-xs text-muted-foreground">net, if every queued cancellation goes through</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Network health</CardTitle><CardDescription>Load per node right now</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex items-center gap-4">
              <Ring value={up} total={net.length || 1} color={up === net.length ? '#059669' : '#d97706'} size={88} stroke={9}><p className="text-xl leading-none font-semibold tabular-nums">{up}<span className="text-xs text-muted-foreground">/{net.length}</span></p><p className="mt-0.5 text-[10px] text-muted-foreground">up</p></Ring>
              <p className="text-sm text-muted-foreground">{!net.length ? 'Node detail is shown to Support, Admin and C-Level.' : up === net.length ? 'Every node is operational.' : `${net.length - up} node${net.length - up === 1 ? ' is' : 's are'} degraded.`}{busiest && <><br />Busiest: <b className="font-semibold text-foreground">{busiest.node}</b></>}</p>
            </div>
            <div className="flex h-16 items-end gap-1.5" role="img" aria-label="Load per node">
              {net.map((n) => <span key={n.id} title={`${n.node}: load ${n.load.toFixed(2)}`} className="flex-1 rounded-t-md" style={{ height: `${Math.max(6, (n.load / loadMax) * 100)}%`, background: n.status === 'Operational' ? '#059669' : '#d97706' }} />)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Revenue &amp; signups</CardTitle>
            <CardDescription>Daily totals for the selected period</CardDescription>
            <CardAction>
              <Tabs value={range} onValueChange={setRange}>
                <TabsList><TabsTrigger value="14d">Last 14 days</TabsTrigger><TabsTrigger value="7d">Last 7 days</TabsTrigger></TabsList>
              </Tabs>
            </CardAction>
          </CardHeader>
          <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
            <ChartContainer config={areaConfig} className="aspect-auto h-[260px] w-full">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="fillRevenue" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.8} /><stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.1} /></linearGradient>
                  <linearGradient id="fillSignups" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-signups)" stopOpacity={0.6} /><stop offset="95%" stopColor="var(--color-signups)" stopOpacity={0.05} /></linearGradient>
                </defs>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                <Area dataKey="signups" type="natural" fill="url(#fillSignups)" stroke="var(--color-signups)" />
                <Area dataKey="revenue" type="natural" fill="url(#fillRevenue)" stroke="var(--color-revenue)" />
                <ChartLegend content={<ChartLegendContent />} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="items-center pb-0">
            <CardTitle>Revenue by product line</CardTitle>
            <CardDescription>Share of monthly revenue</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 pb-0">
            <ChartContainer config={pieConfig} className="mx-auto aspect-square max-h-[250px]">
              <PieChart>
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie data={lines} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5}>
                  <Label content={({ viewBox }) => (viewBox && 'cx' in viewBox ? (
                    <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                      <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-2xl font-bold">{Math.round(total / 1000)}k</tspan>
                      <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 22} className="fill-muted-foreground text-xs">{o.currency} / month</tspan>
                    </text>
                  ) : null)} />
                </Pie>
              </PieChart>
            </ChartContainer>
          </CardContent>
          <CardFooter className="flex-col gap-2 text-sm">
            {lines.map((l) => (
              <div key={l.name} className="flex w-full items-center gap-2">
                <span className="size-2.5 shrink-0 rounded-[2px]" style={{ background: l.fill }} />
                <span className="text-muted-foreground">{l.name}</span>
                <span className="ml-auto font-medium tabular-nums">{Math.round((l.value / total) * 100)}%</span>
              </div>
            ))}
          </CardFooter>
        </Card>
      </div>

      <div className="grid gap-4 md:gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Network status</CardTitle>
            <CardDescription>{net.filter((n) => n.status === 'Operational').length} of {net.length} nodes operational</CardDescription>
            <CardAction><Button variant="outline" size="sm" onClick={() => nav('/staff/network')}>View all</Button></CardAction>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader className="bg-muted"><TableRow><TableHead>Node</TableHead><TableHead>Host</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Uptime</TableHead><TableHead className="text-right">Load</TableHead></TableRow></TableHeader>
                <TableBody>
                  {net.map((n) => (
                    <TableRow key={n.id}>
                      <TableCell className="font-medium">{n.node}</TableCell>
                      <TableCell className="text-muted-foreground">{n.host}</TableCell>
                      <TableCell><Badge variant="outline" className="gap-1.5 text-muted-foreground"><span className={`size-1.5 rounded-full ${n.status === 'Operational' ? 'bg-emerald-500' : 'bg-amber-500'}`} />{n.status}</Badge></TableCell>
                      <TableCell className="text-right tabular-nums">{n.uptime.toFixed(2)}%</TableCell>
                      <TableCell className="text-right"><span className="mr-2 inline-block h-1.5 w-14 rounded-full bg-muted align-middle"><i className="block h-full rounded-full" style={{ width: `${(n.load / loadMax) * 100}%`, background: n.status === 'Operational' ? '#059669' : '#d97706' }} /></span><span className="tabular-nums">{n.load.toFixed(2)}</span></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Team online</CardTitle><CardDescription>{team.length} staff active now</CardDescription></CardHeader>
          <CardContent className="grid gap-5">
            {team.map((m) => (
              <div key={m.id} className="flex items-center gap-3">
                <Avatar className="size-9"><AvatarFallback>{m.name.split(' ').map((x) => x[0]).join('')}</AvatarFallback></Avatar>
                <div className="grid min-w-0 flex-1 gap-1">
                  <p className="text-sm leading-none font-medium">{m.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{m.role}</p>
                  <span className="h-1.5 rounded-full bg-muted"><i className="block h-full rounded-full bg-primary" style={{ width: `${(m.tickets / ticketMax) * 100}%` }} /></span>
                </div>
                <div className="ml-auto text-sm font-medium tabular-nums">{m.tickets} open</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

