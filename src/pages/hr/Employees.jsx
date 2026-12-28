import { useEffect, useState } from 'react';
import { Search, Users, UserCheck, UserMinus, Hourglass } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, initials } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { Input } from '@/components/kit/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Pie, PieChart, Label } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/kit/chart';
import { Progress } from '@/components/kit/progress';

const PALETTE = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', '#16a34a', '#0ea5e9'];

export default function Employees() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('All');
  useEffect(() => { api.hr.employees().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Spinner />;
  const depts = ['All', ...new Set(rows.map((r) => r.dept))];
  const list = rows.filter((r) => (dept === 'All' || r.dept === dept) && `${r.name} ${r.title} ${r.email}`.toLowerCase().includes(q.toLowerCase()));

  const byDept = [...new Set(rows.map((r) => r.dept))].map((dname, i) => ({ name: dname, value: rows.filter((r) => r.dept === dname).length, fill: PALETTE[i % PALETTE.length] })).sort((a, b) => b.value - a.value);
  const types = [...new Set(rows.map((r) => r.type))].map((tname) => ({ name: tname, value: rows.filter((r) => r.type === tname).length }));
  const thisYear = new Date().getFullYear();
  const tenure = [['Under 2 years', (y) => y < 2], ['2 to 5 years', (y) => y >= 2 && y < 5], ['5 years or more', (y) => y >= 5]].map(([label, test]) => ({ label, value: rows.filter((r) => test(thisYear - Number(r.joined.slice(0, 4)))).length }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Employees" description="Staff directory and employment records" action="Add employee" />
      <StatGrid>
        <StatCard tone="primary" icon={Users} label="Headcount" value={rows.length} />
        <StatCard icon={UserCheck} label="Active" value={rows.filter((r) => r.status === 'Active').length} />
        <StatCard icon={UserMinus} label="On leave" value={rows.filter((r) => r.status === 'On leave').length} />
        <StatCard icon={Hourglass} label="On probation" value={rows.filter((r) => r.status === 'Probation').length} />
      </StatGrid>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>Headcount by department</CardTitle><CardDescription>{rows.length} people across {byDept.length} departments</CardDescription></CardHeader>
          <CardContent className="flex flex-wrap items-center gap-8">
            <ChartContainer config={Object.fromEntries(byDept.map((x) => [x.name, { label: x.name, color: x.fill }]))} className="aspect-square h-[220px]">
              <PieChart>
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie data={byDept} dataKey="value" nameKey="name" innerRadius={62} strokeWidth={4}>
                  <Label content={({ viewBox }) => (viewBox && 'cx' in viewBox ? (<text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle"><tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-3xl font-semibold">{rows.length}</tspan><tspan x={viewBox.cx} y={(viewBox.cy || 0) + 22} className="fill-muted-foreground text-xs">people</tspan></text>) : null)} />
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="grid min-w-[200px] flex-1 gap-2.5 text-sm">
              {byDept.map((x) => (<div key={x.name} className="flex items-center gap-2"><span className="size-2.5 rounded-[2px]" style={{ background: x.fill }} /><span className="text-muted-foreground">{x.name}</span><span className="ml-auto font-medium tabular-nums">{x.value}</span></div>))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Workforce mix</CardTitle><CardDescription>Employment type and tenure</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            {[...types.map((x) => [x.name, x.value]), ...tenure.map((x) => [x.label, x.value])].map(([label, v]) => (
              <div key={label} className="grid gap-1.5"><div className="flex justify-between text-sm"><span className="text-muted-foreground">{label}</span><span className="font-semibold tabular-nums">{v}</span></div><Progress value={(v / rows.length) * 100} className="h-2" /></div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Directory</CardTitle><CardDescription>{list.length} of {rows.length} shown</CardDescription></CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, title, email…" className="pl-9" />
            </div>
            <Tabs value={dept} onValueChange={setDept}><TabsList className="flex-wrap">{depts.map((x) => <TabsTrigger key={x} value={x}>{x}</TabsTrigger>)}</TabsList></Tabs>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted"><TableRow><TableHead>Employee</TableHead><TableHead>ID</TableHead><TableHead>Department</TableHead><TableHead>Manager</TableHead><TableHead>Type</TableHead><TableHead>Joined</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {list.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell><div className="flex items-center gap-3"><Avatar className="size-9"><AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">{initials(r.name)}</AvatarFallback></Avatar><div><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.title}</div></div></div></TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">{r.id}</TableCell>
                    <TableCell>{r.dept}</TableCell>
                    <TableCell className="text-muted-foreground">{r.manager}</TableCell>
                    <TableCell>{r.type}</TableCell>
                    <TableCell className="tabular-nums">{r.joined}</TableCell>
                    <TableCell><StatusBadge>{r.status}</StatusBadge></TableCell>
                  </TableRow>
                ))}
                {list.length === 0 && <TableRow><TableCell colSpan={7} className="h-20 text-center text-muted-foreground">No employees match.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


