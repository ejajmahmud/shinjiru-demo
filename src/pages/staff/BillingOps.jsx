import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, Pie, PieChart, Label } from 'recharts';
import { Wallet, ReceiptText, CircleAlert, RefreshCcw, Send } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, Ring, money } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Button } from '@/components/kit/button';
import { Progress } from '@/components/kit/progress';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/kit/chart';

const chartConfig = { collected: { label: 'Collected (k)', color: 'var(--chart-1)' } };
const AGE = ['#059669', '#d97706', '#ea580c', '#dc2626'];
const PAY = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)'];
const MIX = { Paid: '#059669', Unpaid: '#d97706', Overdue: '#dc2626', Cancelled: '#a3a3a3' };

export default function BillingOps() {
  const [d, setD] = useState(null);
  const [filter, setFilter] = useState('all');
  const { toast } = useToast();
  useEffect(() => { api.staff.billing().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;

  const cur = d.currency;
  const agingSum = d.aging.reduce((t, a) => t + a.value, 0) || 1;
  const rate = Math.round((d.collectedThisMonth / (d.collectedThisMonth + d.outstanding)) * 100);
  const mix = Object.keys(MIX).map((st) => ({ st, n: d.invoices.filter((i) => i.status === st).length, v: d.invoices.filter((i) => i.status === st).reduce((t, i) => t + i.total, 0) })).filter((x) => x.n);
  const mixSum = mix.reduce((t, x) => t + x.v, 0) || 1;
  const pay = d.methods.map((m, i) => ({ ...m, fill: PAY[i % PAY.length] }));
  const invoices = d.invoices.filter((i) => filter === 'all' || i.status.toLowerCase() === filter);
  const series = d.collectionsSeries.map((v, i) => {
    const dt = new Date(); dt.setDate(dt.getDate() - (d.collectionsSeries.length - 1 - i));
    return { date: dt.toLocaleDateString('en-MY', { day: 'numeric', month: 'short' }), collected: v };
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Billing operations" description="Collections, outstanding invoices and failed payments" action="New invoice" />
      <StatGrid>
        <StatCard tone="primary" icon={Wallet} label="Collected this month" value={money(d.collectedThisMonth, cur)} />
        <StatCard icon={ReceiptText} label="Outstanding" value={money(d.outstanding, cur)} />
        <StatCard icon={CircleAlert} label="Overdue invoices" value={d.overdueCount} />
        <StatCard icon={RefreshCcw} label="Failed payments" value={d.failedPayments} />
      </StatGrid>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>Collections</CardTitle><CardDescription>Last 14 days, {cur} thousands</CardDescription></CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="aspect-auto h-[240px] w-full">
              <BarChart data={series}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey="collected" fill="var(--color-collected)" radius={6} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Collection health</CardTitle><CardDescription>This month's billing, and how old the unpaid part is</CardDescription></CardHeader>
          <CardContent className="grid gap-5">
            <div className="flex items-center gap-4">
              <Ring value={rate} color="#059669" size={104} stroke={10}><p className="text-2xl leading-none font-semibold tabular-nums">{rate}%</p><p className="mt-0.5 text-[10px] text-muted-foreground">collected</p></Ring>
              <dl className="grid flex-1 gap-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Collected</dt><dd className="font-semibold tabular-nums">{money(d.collectedThisMonth, cur)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Outstanding</dt><dd className="font-semibold tabular-nums">{money(d.outstanding, cur)}</dd></div>
              </dl>
            </div>
            <div className="grid gap-2.5">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Outstanding by age</p>
              <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Outstanding amount by age">
                {d.aging.map((a, i) => <span key={a.bucket} style={{ width: `${(a.value / agingSum) * 100}%`, background: AGE[i] }} title={`${a.bucket}: ${money(a.value, cur)}`} />)}
              </div>
              {d.aging.map((a, i) => (
                <div key={a.bucket} className="flex items-center gap-2 text-sm"><span className="size-2.5 rounded-[2px]" style={{ background: AGE[i] }} /><span className="text-muted-foreground">{a.bucket}</span><span className="ml-auto text-xs text-muted-foreground tabular-nums">{Math.round((a.value / agingSum) * 100)}%</span><span className="min-w-28 text-right font-semibold whitespace-nowrap tabular-nums">{money(a.value, cur)}</span></div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Invoices</CardTitle>
            <CardDescription>{invoices.length} of {d.invoices.length} shown</CardDescription>
            <CardAction>
              <Tabs value={filter} onValueChange={setFilter}>
                <TabsList><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="unpaid">Unpaid</TabsTrigger><TabsTrigger value="overdue">Overdue</TabsTrigger><TabsTrigger value="paid">Paid</TabsTrigger></TabsList>
              </Tabs>
            </CardAction>
          </CardHeader>
          <CardContent>
            <div className="mb-4 grid gap-2">
              <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Invoice value by status">{mix.map((x) => <span key={x.st} style={{ width: `${(x.v / mixSum) * 100}%`, background: MIX[x.st] }} />)}</div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">{mix.map((x) => <span key={x.st} className="flex items-center gap-1.5"><i className="size-2 rounded-full" style={{ background: MIX[x.st] }} />{x.st} · {x.n} · <b className="font-semibold text-foreground tabular-nums">{money(x.v, cur)}</b></span>)}</div>
            </div>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader className="bg-muted"><TableRow><TableHead>Invoice</TableHead><TableHead>Client</TableHead><TableHead>Due</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
                <TableBody>
                  {invoices.map((i) => (
                    <TableRow key={i.id}>
                      <TableCell className="font-medium tabular-nums">#{i.id}</TableCell>
                      <TableCell><div className="font-medium">{i.company}</div><div className="text-xs text-muted-foreground">{i.client}</div></TableCell>
                      <TableCell className="tabular-nums">{i.duedate}</TableCell>
                      <TableCell className="text-right tabular-nums">{money(i.total, cur)}</TableCell>
                      <TableCell><StatusBadge>{i.status}</StatusBadge></TableCell>
                      <TableCell className="text-right">
                        {(i.status === 'Unpaid' || i.status === 'Overdue')
                          ? <Button variant="outline" size="sm" onClick={() => toast(`Payment reminder sent to ${i.company}`, { type: 'success' })}><Send /> Remind</Button>
                          : <span className="text-xs text-muted-foreground">{i.method}</span>}
                      </TableCell>
                    </TableRow>
                  ))}
                  {invoices.length === 0 && <TableRow><TableCell colSpan={6} className="h-20 text-center text-muted-foreground">No invoices match this filter.</TableCell></TableRow>}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader><CardTitle>Payment methods</CardTitle><CardDescription>Share of collected value</CardDescription></CardHeader>
            <CardContent className="flex items-center gap-4">
              <ChartContainer config={Object.fromEntries(pay.map((m) => [m.label, { label: m.label, color: m.fill }]))} className="aspect-square h-[150px] shrink-0">
                <PieChart>
                  <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                  <Pie data={pay} dataKey="value" nameKey="label" innerRadius={44} strokeWidth={3}>
                    <Label content={({ viewBox }) => (viewBox && 'cx' in viewBox ? (<text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle"><tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-xl font-semibold">{pay[0].value}%</tspan><tspan x={viewBox.cx} y={(viewBox.cy || 0) + 17} className="fill-muted-foreground text-[10px]">FPX</tspan></text>) : null)} />
                  </Pie>
                </PieChart>
              </ChartContainer>
              <div className="grid min-w-0 flex-1 gap-2 text-sm">{pay.map((m) => <div key={m.label} className="flex items-center gap-2"><span className="size-2.5 shrink-0 rounded-[2px]" style={{ background: m.fill }} /><span className="truncate text-muted-foreground">{m.label}</span><span className="ml-auto font-semibold tabular-nums">{m.value}%</span></div>)}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Dunning queue</CardTitle><CardDescription>{d.dunning.length} failed payments on auto-retry</CardDescription></CardHeader>
            <CardContent className="grid gap-4">
              {d.dunning.map((x, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive"><CircleAlert className="size-4" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{x.client}</p>
                    <p className="text-xs text-muted-foreground">#{x.invoice} · {x.lastError}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><span className="flex gap-0.5" role="img" aria-label={`${x.attempts} of 4 attempts used`}>{[1, 2, 3, 4].map((n) => <i key={n} className={`h-1.5 w-4 rounded-full ${n <= x.attempts ? 'bg-destructive' : 'bg-muted'}`} />)}</span>{x.attempts} of 4 tries · retry {x.nextRetry}</p>
                  </div>
                  <span className="text-sm font-bold tabular-nums">{money(x.amount, cur)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

