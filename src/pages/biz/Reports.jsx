import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, Ring, money, initials } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Progress } from '@/components/kit/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, ComposedChart } from 'recharts';
import { FileBarChart, Download } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/kit/chart';

const cfg = { revenue: { label: 'Revenue (k)', color: 'var(--chart-1)' }, cost: { label: 'Cost (k)', color: 'var(--chart-5)' } };

export default function Reports() {
  const [d, setD] = useState(null);
  const [area, setArea] = useState('All');
  const { toast } = useToast();
  useEffect(() => { api.biz.reports().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;
  const areas = ['All', ...new Set(d.catalogue.map((r) => r.area))];
  const list = d.catalogue.filter((r) => area === 'All' || r.area === area);
  const qs = d.quarters.map((q) => ({ ...q, profit: q.revenue - q.cost, margin: Math.round(((q.revenue - q.cost) / q.revenue) * 100) }));
  const rev = qs.reduce((t, q) => t + q.revenue, 0), cost = qs.reduce((t, q) => t + q.cost, 0), margin = Math.round(((rev - cost) / rev) * 100);
  const growth = (((qs[qs.length - 1].revenue - qs[0].revenue) / qs[0].revenue) * 100).toFixed(1);
  const k = (v) => `MYR ${(v / 1000).toFixed(2)}M`;
  const age = (date) => Math.max(0, Math.round((new Date(new Date().toDateString()) - new Date(`${date}T00:00:00`)) / 86400000));
  const fresh = (n) => (n <= 7 ? ['#059669', 'Fresh'] : n <= 21 ? ['#d97706', 'Ageing'] : ['#dc2626', 'Stale']);
  const byArea = areas.slice(1).map((a) => ({ a, n: d.catalogue.filter((r) => r.area === a).length, oldest: Math.max(...d.catalogue.filter((r) => r.area === a).map((r) => age(r.last))) }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Reports" description="Company reports across every department" />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>2026 at a glance</CardTitle><CardDescription>All four quarters</CardDescription></CardHeader>
          <CardContent className="grid gap-5">
            <div className="flex items-center gap-4">
              <Ring value={margin} color="#059669" size={104} stroke={10}><p className="text-2xl leading-none font-semibold tabular-nums">{margin}%</p><p className="mt-0.5 text-[10px] text-muted-foreground">margin</p></Ring>
              <dl className="grid min-w-0 flex-1 gap-1.5 text-[13px] [&_dd]:whitespace-nowrap">
                <div className="flex justify-between"><dt className="text-muted-foreground">Revenue</dt><dd className="font-semibold tabular-nums">{k(rev)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Cost</dt><dd className="font-semibold tabular-nums">{k(cost)}</dd></div>
                <div className="flex justify-between border-t pt-1.5"><dt className="text-muted-foreground">Kept</dt><dd className="font-semibold text-emerald-600 tabular-nums">{k(rev - cost)}</dd></div>
              </dl>
            </div>
            <div className="rounded-xl bg-muted px-4 py-3"><p className="text-2xl font-semibold tabular-nums">+{growth}%</p><p className="text-xs text-muted-foreground">revenue growth from Q1 to Q4</p></div>
          </CardContent>
        </Card>
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>Revenue, cost and margin by quarter</CardTitle><CardDescription>2026. Bars in MYR thousands; the line is margin in percent.</CardDescription></CardHeader>
          <CardContent>
            <ChartContainer config={{ ...cfg, margin: { label: 'Margin %', color: '#059669' } }} className="aspect-auto h-64 w-full">
              <ComposedChart data={qs}><CartesianGrid vertical={false} /><XAxis dataKey="q" tickLine={false} axisLine={false} tickMargin={8} /><YAxis yAxisId={0} hide /><YAxis yAxisId="m" orientation="right" hide domain={[0, 60]} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} /><ChartLegend content={<ChartLegendContent />} />
                <Bar yAxisId={0} dataKey="revenue" fill="var(--color-revenue)" radius={6} /><Bar yAxisId={0} dataKey="cost" fill="var(--color-cost)" radius={6} />
                <Line yAxisId="m" dataKey="margin" type="monotone" stroke="var(--color-margin)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--color-margin)' }} />
              </ComposedChart>
            </ChartContainer>
            <div className="mt-3 grid grid-cols-4 gap-2">{qs.map((q) => <div key={q.q} className="rounded-lg border px-3 py-2 text-center"><p className="text-xs text-muted-foreground">{q.q} margin</p><p className="font-semibold tabular-nums">{q.margin}%</p></div>)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Report freshness</CardTitle><CardDescription>Days since each area's oldest report was last run. Green is within a week, amber within three weeks, red older.</CardDescription></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {byArea.map((x) => { const [c, word] = fresh(x.oldest); return (
            <button key={x.a} onClick={() => setArea(x.a)} className="flex items-center gap-3 rounded-xl border p-3 text-left hover:bg-accent">
              <span className="grid size-10 shrink-0 place-content-center rounded-full text-sm font-semibold text-white tabular-nums" style={{ background: c }}>{x.oldest}</span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{x.a}</span><span className="block text-xs text-muted-foreground">{x.n} report{x.n === 1 ? '' : 's'} · oldest {x.oldest} days</span></span>
              <span className="text-xs font-semibold" style={{ color: c }}>{word}</span>
            </button>
          ); })}
        </CardContent>
      </Card>
      <Tabs value={area} onValueChange={setArea}><TabsList className="flex-wrap">{areas.map((a) => <TabsTrigger key={a} value={a}>{a}</TabsTrigger>)}</TabsList></Tabs>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {list.map((r) => (
          <Card key={r.id}>
            <CardHeader><div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-muted text-foreground"><FileBarChart className="size-5" /></div><CardTitle className="text-base leading-snug">{r.name}</CardTitle><CardDescription>{r.area} · last run {r.last}</CardDescription><p className="mt-1 flex items-center gap-1.5 text-xs font-semibold" style={{ color: fresh(age(r.last))[0] }}><i className="size-2 rounded-full" style={{ background: fresh(age(r.last))[0] }} />{age(r.last)} days ago</p></CardHeader>
            <CardFooter><Button variant="outline" size="sm" onClick={() => toast(`"${r.name}" is being generated`, { type: 'success' })}><Download /> Generate</Button></CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

