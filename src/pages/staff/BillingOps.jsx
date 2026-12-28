import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Wallet, ReceiptText, CircleAlert, RefreshCcw, Send } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, money } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Button } from '@/components/kit/button';
import { Progress } from '@/components/kit/progress';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/kit/chart';

const chartConfig = { collected: { label: 'Collected (k)', color: 'var(--chart-1)' } };

export default function BillingOps() {
  const [d, setD] = useState(null);
  const [filter, setFilter] = useState('all');
  const { toast } = useToast();
  useEffect(() => { api.staff.billing().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;

  const cur = d.currency;
  const agingMax = Math.max(...d.aging.map((a) => a.value), 1);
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
          <CardHeader><CardTitle>A/R aging</CardTitle><CardDescription>Outstanding by age</CardDescription></CardHeader>
          <CardContent className="grid gap-5">
            {d.aging.map((a) => (
              <div key={a.bucket} className="grid gap-2">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">{a.bucket}</span><span className="font-semibold tabular-nums">{money(a.value, cur)}</span></div>
                <Progress value={(a.value / agingMax) * 100} className="h-2" />
              </div>
            ))}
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
            <CardContent className="grid gap-5">
              {d.methods.map((m) => (
                <div key={m.label} className="grid gap-2">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">{m.label}</span><span className="font-semibold tabular-nums">{m.value}%</span></div>
                  <Progress value={m.value} className="h-2" />
                </div>
              ))}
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
                    <p className="text-xs text-muted-foreground">Attempt {x.attempts} · retry {x.nextRetry}</p>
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

