import { useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { Banknote, Wallet, MinusCircle, Users, Play } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, Ring, money } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Button } from '@/components/kit/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/kit/chart';

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Payroll() {
  const [d, setD] = useState(null);
  const { toast } = useToast();
  useEffect(() => { api.hr.payroll().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;
  const cur = d.currency;
  const series = d.series.map((v, i) => ({ month: MONTHS[i], net: v }));
  const keep = Math.round((d.net / d.gross) * 100);
  const daysLeft = Math.max(0, Math.ceil((new Date(`${d.payDate}T00:00:00`) - new Date()) / 86400000));
  const depts = [...new Set(d.lines.map((l) => l.dept))].map((name) => ({ name, cost: d.lines.filter((l) => l.dept === name).reduce((t, l) => t + l.basic + l.allowance, 0), people: d.lines.filter((l) => l.dept === name).length })).sort((a, b) => b.cost - a.cost);
  const deptMax = Math.max(...depts.map((x) => x.cost), 1);
  const up = (((d.series[d.series.length - 1] - d.series[0]) / d.series[0]) * 100).toFixed(1);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Payroll" description={`${d.period} run · pays on ${d.payDate}`} />
      <StatGrid>
        <StatCard tone="primary" icon={Banknote} label="Net pay" value={money(d.net, cur)} />
        <StatCard icon={Wallet} label="Gross pay" value={money(d.gross, cur)} />
        <StatCard icon={MinusCircle} label="Statutory deductions" value={money(d.deductions, cur)} hint="EPF, SOCSO, EIS, PCB" />
        <StatCard icon={Users} label="Employees in run" value={d.headcount} />
      </StatGrid>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Where gross pay goes</CardTitle><CardDescription>{d.period}</CardDescription></CardHeader>
          <CardContent className="grid gap-5">
            <div className="flex items-center gap-4">
              <Ring value={keep} size={92} stroke={9}><p className="text-2xl leading-none font-semibold tabular-nums">{keep}%</p><p className="mt-0.5 text-[10px] text-muted-foreground">take-home</p></Ring>
              <dl className="grid min-w-0 flex-1 gap-1.5 text-[13px] [&_dd]:whitespace-nowrap">
                <div className="flex justify-between"><dt className="flex items-center gap-2 text-muted-foreground"><i className="size-2.5 rounded-[2px] bg-primary" />Net pay</dt><dd className="font-semibold tabular-nums">{money(d.net, cur)}</dd></div>
                <div className="flex justify-between"><dt className="flex items-center gap-2 text-muted-foreground"><i className="size-2.5 rounded-[2px] bg-neutral-400" />Deductions</dt><dd className="font-semibold tabular-nums">{money(d.deductions, cur)}</dd></div>
                <div className="flex justify-between border-t pt-1.5"><dt className="text-muted-foreground">Gross</dt><dd className="font-semibold tabular-nums">{money(d.gross, cur)}</dd></div>
              </dl>
            </div>
            <div className="rounded-xl bg-muted px-4 py-3"><p className="text-2xl font-semibold tabular-nums">{daysLeft} day{daysLeft === 1 ? '' : 's'}</p><p className="text-xs text-muted-foreground">until pay day on {d.payDate}</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Cost by department</CardTitle><CardDescription>Basic plus allowance, from the {d.lines.length} payslips shown</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            {depts.map((x) => (
              <div key={x.name} className="grid gap-1.5">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">{x.name} · {x.people}</span><span className="font-semibold tabular-nums">{money(x.cost, cur)}</span></div>
                <div className="h-2.5 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(x.cost / deptMax) * 100}%` }} /></div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Net payroll trend</CardTitle><CardDescription>Last 6 months, {cur} thousands · up {up}%</CardDescription></CardHeader>
          <CardContent>
            <ChartContainer config={{ net: { label: 'Net (k)', color: 'var(--chart-1)' } }} className="aspect-auto h-56 w-full">
              <AreaChart data={series} margin={{ left: 8, right: 8 }}>
                <defs><linearGradient id="payFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-net)" stopOpacity={0.6} /><stop offset="95%" stopColor="var(--color-net)" stopOpacity={0.05} /></linearGradient></defs>
                <CartesianGrid vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={6} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} /><Area dataKey="net" type="natural" stroke="var(--color-net)" strokeWidth={2} fill="url(#payFill)" />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">Payslips <StatusBadge>{d.status === 'Draft' ? 'Pending' : d.status}</StatusBadge></CardTitle>
            <CardDescription>Showing {d.lines.length} of {d.headcount} employees</CardDescription>
            <CardAction><Button size="sm" onClick={() => toast(`${d.period} payroll sent for approval`, { type: 'success' })}><Play /> Run payroll</Button></CardAction>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-lg border">
              <Table>
                <TableHeader className="bg-muted"><TableRow><TableHead>Employee</TableHead><TableHead className="text-right">Basic</TableHead><TableHead className="text-right">Allowance</TableHead><TableHead className="text-right">EPF</TableHead><TableHead className="text-right">SOCSO</TableHead><TableHead className="text-right">Net pay</TableHead></TableRow></TableHeader>
                <TableBody>
                  {d.lines.map((l) => (
                    <TableRow key={l.name}>
                      <TableCell><div className="font-medium">{l.name}</div><div className="text-xs text-muted-foreground">{l.dept}</div>
                        <div className="mt-1.5 flex h-1.5 w-40 gap-px overflow-hidden rounded-full" role="img" aria-label="Basic, allowance and deductions"><i className="bg-primary" style={{ width: `${(l.basic / (l.basic + l.allowance)) * 100}%` }} /><i className="bg-amber-500" style={{ width: `${((l.allowance - 0) / (l.basic + l.allowance)) * 100}%` }} /></div></TableCell>
                      <TableCell className="text-right tabular-nums">{money(l.basic, cur)}</TableCell>
                      <TableCell className="text-right tabular-nums">{money(l.allowance, cur)}</TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">−{money(l.epf, cur)}</TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">−{money(l.socso, cur)}</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">{money(l.net, cur)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

