import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Banknote, Wallet, MinusCircle, Users, Play } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, money } from '../../components/kit-extras.jsx';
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
        <Card className="xl:col-span-2">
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
                      <TableCell><div className="font-medium">{l.name}</div><div className="text-xs text-muted-foreground">{l.dept}</div></TableCell>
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
        <Card>
          <CardHeader><CardTitle>Net payroll</CardTitle><CardDescription>Last 6 months, {cur} thousands</CardDescription></CardHeader>
          <CardContent>
            <ChartContainer config={{ net: { label: 'Net (k)', color: 'var(--chart-1)' } }} className="aspect-auto h-56 w-full">
              <BarChart data={series}><CartesianGrid vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={6} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} /><Bar dataKey="net" fill="var(--color-net)" radius={6} /></BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

