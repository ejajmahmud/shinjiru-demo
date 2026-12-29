// Console overview, flat and dense: one sheet, hairline dividers, numbers first.
// Colour is kept for status and for the single revenue series.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ArrowUpRight, ArrowDownRight, ChevronRight, Download } from 'lucide-react';
import { useAuth } from '../../auth.jsx';
import { useToast } from '../../components/toast.jsx';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { Button } from '@/components/kit/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/kit/chart';

const num = (n) => Number(n).toLocaleString('en-MY');
const Eyebrow = ({ children, className = '' }) => <p className={`text-[11px] font-bold tracking-[0.09em] text-muted-foreground uppercase ${className}`}>{children}</p>;

function Delta({ v, suffix = '%' }) {
  const up = v >= 0; const I = up ? ArrowUpRight : ArrowDownRight;
  return <span className={`inline-flex items-center gap-0.5 text-xs font-bold tabular-nums ${up ? 'text-emerald-600' : 'text-red-600'}`}><I className="size-3.5" />{Math.abs(v)}{suffix}</span>;
}

function Spark({ data, className = '' }) {
  const max = Math.max(...data), min = Math.min(...data), w = 100 / (data.length - 1);
  const pts = data.map((v, i) => `${(i * w).toFixed(2)},${(30 - ((v - min) / (max - min || 1)) * 28 - 1).toFixed(2)}`).join(' ');
  return <svg viewBox="0 0 100 30" preserveAspectRatio="none" className={className} aria-hidden="true"><polyline points={pts} fill="none" stroke="var(--chart-1)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>;
}

export default function Ops() {
  const nav = useNavigate();
  const { client } = useAuth();
  const { toast } = useToast();
  const [o, setO] = useState(null);
  const [net, setNet] = useState([]);
  const [team, setTeam] = useState([]);
  const [range, setRange] = useState('14d');

  useEffect(() => {
    Promise.all([api.staff.overview(), api.staff.network(), api.staff.team()])
      .then(([ov, n, t]) => { setO(ov); setNet(n); setTeam(t); })
      .catch(() => {});
  }, []);
  if (!o) return <Spinner />;

  const days = range === '7d' ? 7 : 14;
  const rev = o.revenueSeries.slice(-days), sign = o.signupSeries.slice(-days);
  const series = rev.map((v, i) => { const t = new Date(); t.setDate(t.getDate() - (rev.length - 1 - i)); return { date: t.toLocaleDateString('en-MY', { day: 'numeric', month: 'short' }), revenue: v, signups: sign[i] }; });
  const revTotal = rev.reduce((a, b) => a + b, 0), signTotal = sign.reduce((a, b) => a + b, 0), signMax = Math.max(...sign);
  const dayDelta = Math.round(((rev.at(-1) - rev.at(-2)) / rev.at(-2)) * 100);
  const half = Math.floor(days / 2);
  const periodDelta = Math.round(((rev.slice(half).reduce((a, b) => a + b, 0) - rev.slice(0, half).reduce((a, b) => a + b, 0)) / rev.slice(0, half).reduce((a, b) => a + b, 0)) * 100);
  const lineTotal = o.revenueByLine.reduce((t, l) => t + l.value, 0);
  const lines = o.revenueByLine.slice().sort((a, b) => b.value - a.value);
  const queue = [['Pending orders', o.pendingOrders, '/staff/sales', 'Sales'], ['Cancellations queued', o.pendingCancellations, '/staff/clients', 'Clients'], ['Tickets waiting', o.ticketsWaiting, '/staff/tickets', 'Support desk'], ['Module actions', o.pendingModuleActions, '/staff/network', 'Network']];
  const queueMax = Math.max(...queue.map((q) => q[1]));
  const up = net.filter((n) => n.status === 'Operational').length;
  const hello = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="v2 overflow-hidden rounded-xl border bg-card text-[13px]">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-4">
        <div className="mr-auto">
          <h2 className="text-lg leading-tight font-extrabold tracking-tight">{hello}, {client?.firstname || 'there'}</h2>
          <p className="text-muted-foreground">{new Date().toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · {o.usersOnlineLastHour} clients online in the last hour</p>
        </div>
        <div className="flex rounded-md border p-0.5 text-xs font-bold" role="group" aria-label="Period">
          {['7d', '14d'].map((k) => <button key={k} aria-pressed={range === k} onClick={() => setRange(k)} className={`rounded px-2.5 py-1 transition-colors ${range === k ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}>{k === '7d' ? '7 days' : '14 days'}</button>)}
        </div>
        <Button variant="outline" size="sm" onClick={() => toast('Overview exported for the selected period.', { type: 'success', title: 'Export ready' })}><Download /> Export</Button>
      </header>

      {/* Headline figures: one strip, divided by hairlines */}
      <div className="grid grid-cols-2 gap-px border-y bg-border lg:grid-cols-6">
        <div className="col-span-2 flex items-end gap-6 bg-card px-6 py-5">
          <div>
            <Eyebrow>Monthly recurring revenue</Eyebrow>
            <p className="mt-1.5 text-[40px] leading-none font-extrabold tracking-tight tabular-nums"><span className="mr-1.5 align-top text-sm font-bold text-muted-foreground">{o.currency}</span>{num(o.mrr)}</p>
            <p className="mt-2 flex items-center gap-1.5 text-muted-foreground"><Delta v={dayDelta} /> on yesterday</p>
          </div>
          <Spark data={rev} className="mb-1 h-12 min-w-0 flex-1" />
        </div>
        {[
          ['Active clients', num(o.activeClients), `${num(signTotal)} joined in ${days} days`],
          ['Pending orders', num(o.pendingOrders), 'Waiting for provisioning'],
          ['Tickets waiting', num(o.ticketsWaiting), 'From the support desk'],
          ['Network', `${up}/${net.length}`, up === net.length ? 'All nodes operational' : `${net.length - up} node degraded`],
        ].map(([l, v, sub]) => (
          <div key={l} className="bg-card px-6 py-5">
            <Eyebrow>{l}</Eyebrow>
            <p className="mt-1.5 text-2xl leading-none font-extrabold tracking-tight tabular-nums">{v}</p>
            <p className="mt-2 text-muted-foreground">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-px bg-border lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="bg-card">
          <section className="bg-card px-6 py-5">
            <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
              <div><Eyebrow>Revenue, last {days} days</Eyebrow><p className="mt-1 text-2xl leading-none font-extrabold tabular-nums">{o.currency} {num(revTotal)}k</p></div>
              <p className="flex items-center gap-1.5 text-muted-foreground"><Delta v={periodDelta} /> second half against first</p>
            </div>
            <ChartContainer config={{ revenue: { label: 'Revenue (k)', color: 'var(--chart-1)' } }} className="mt-4 aspect-auto h-56 w-full">
              <AreaChart data={series} margin={{ left: -18, right: 6, top: 6 }}>
                <CartesianGrid vertical={false} strokeDasharray="0" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} />
                <YAxis tickLine={false} axisLine={false} tickCount={4} width={46} />
                <ChartTooltip cursor={{ stroke: 'var(--foreground)', strokeWidth: 1 }} content={<ChartTooltipContent />} />
                <Area dataKey="revenue" type="linear" stroke="var(--color-revenue)" strokeWidth={1.75} fill="var(--color-revenue)" fillOpacity={0.06} dot={false} activeDot={{ r: 3 }} />
              </AreaChart>
            </ChartContainer>
            <div className="mt-4 flex items-end gap-4 border-t pt-4">
              <div className="w-40 shrink-0"><Eyebrow>New signups</Eyebrow><p className="mt-1 text-lg leading-none font-extrabold tabular-nums">{num(signTotal)}</p></div>
              <div className="flex h-10 flex-1 items-end gap-1" role="img" aria-label="Signups per day">{sign.map((v, i) => <i key={i} title={`${series[i].date}: ${v}`} className="flex-1 rounded-[2px] bg-foreground/80" style={{ height: `${(v / signMax) * 100}%`, opacity: i === sign.length - 1 ? 1 : 0.28 }} />)}</div>
            </div>
          </section>

          <section className="border-t">
            <div className="flex items-baseline justify-between px-6 pt-5 pb-2"><Eyebrow>Needs attention</Eyebrow><p className="text-muted-foreground tabular-nums">{num(queue.reduce((t, q) => t + q[1], 0))} items</p></div>
            {queue.map(([label, v, to, where]) => (
              <button key={label} onClick={() => nav(to)} className="group grid w-full grid-cols-[minmax(0,200px)_minmax(0,1fr)_64px_auto] items-center gap-4 border-t px-6 py-2.5 text-left transition-colors hover:bg-muted/60">
                <span className="truncate font-semibold">{label}</span>
                <span className="h-1 overflow-hidden rounded-full bg-muted"><i className="block h-full rounded-full bg-foreground" style={{ width: `${Math.max(1.5, (v / queueMax) * 100)}%` }} /></span>
                <span className="text-right text-base font-extrabold tabular-nums">{num(v)}</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground">{where}<ChevronRight className="size-3.5" /></span>
              </button>
            ))}
          </section>
        </div>

        <aside className="bg-card">
          <section className="bg-card px-6 py-5">
            <div className="flex items-baseline justify-between"><Eyebrow>Revenue by line</Eyebrow><p className="text-muted-foreground tabular-nums">{o.currency} {num(lineTotal)}</p></div>
            <div className="mt-3 flex h-2 gap-px overflow-hidden rounded-full" role="img" aria-label="Share of revenue by product line">{lines.map((l, i) => <i key={l.label} style={{ width: `${(l.value / lineTotal) * 100}%`, background: 'var(--chart-1)', opacity: 1 - i * 0.18 }} />)}</div>
            <div className="mt-3">
              {lines.map((l, i) => (
                <div key={l.label} className="flex items-center gap-3 border-t py-2 first:border-t-0">
                  <i className="size-2 shrink-0 rounded-[2px]" style={{ background: 'var(--chart-1)', opacity: 1 - i * 0.18 }} />
                  <span className="min-w-0 flex-1 truncate font-semibold">{l.label}</span>
                  <span className="w-9 text-right text-muted-foreground tabular-nums">{Math.round((l.value / lineTotal) * 100)}%</span>
                  <span className="w-20 text-right font-bold tabular-nums">{num(l.value)}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t px-6 py-5">
            <div className="flex items-baseline justify-between"><Eyebrow>Network</Eyebrow><button className="text-xs font-bold text-primary" onClick={() => nav('/staff/network')}>View all</button></div>
            <div className="mt-2">
              {net.map((n) => (
                <div key={n.id} className="flex items-center gap-3 border-t py-2 first:border-t-0">
                  <i className={`size-2 shrink-0 rounded-full ${n.status === 'Operational' ? 'bg-emerald-500' : 'bg-amber-500'}`} title={n.status} />
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{n.node}</span><span className="block truncate text-xs text-muted-foreground">{n.host}</span></span>
                  <span className="h-1 w-14 overflow-hidden rounded-full bg-muted" title={`Load ${n.load}`}><i className={`block h-full rounded-full ${n.load > 0.75 ? 'bg-amber-500' : 'bg-foreground'}`} style={{ width: `${Math.min(100, n.load * 100)}%` }} /></span>
                  <span className="w-14 text-right font-bold tabular-nums">{n.uptime}%</span>
                </div>
              ))}
            </div>
          </section>

          <section className="border-t px-6 py-5">
            <div className="flex items-baseline justify-between"><Eyebrow>On shift now</Eyebrow><p className="text-muted-foreground tabular-nums">{team.length} people · {team.reduce((t, m) => t + m.tickets, 0)} open tickets</p></div>
            <div className="mt-2">
              {team.map((m) => (
                <div key={m.id} className="flex items-center gap-3 border-t py-2 first:border-t-0">
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{m.name}</span><span className="block truncate text-xs text-muted-foreground">{m.role} · online {m.since}</span></span>
                  <span className="font-bold tabular-nums">{m.tickets}</span><span className="w-12 text-xs text-muted-foreground">tickets</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
