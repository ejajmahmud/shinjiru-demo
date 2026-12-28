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

export default function Employees() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('All');
  useEffect(() => { api.hr.employees().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Spinner />;
  const depts = ['All', ...new Set(rows.map((r) => r.dept))];
  const list = rows.filter((r) => (dept === 'All' || r.dept === dept) && `${r.name} ${r.title} ${r.email}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Employees" description="Staff directory and employment records" action="Add employee" />
      <StatGrid>
        <StatCard tone="primary" icon={Users} label="Headcount" value={rows.length} />
        <StatCard icon={UserCheck} label="Active" value={rows.filter((r) => r.status === 'Active').length} />
        <StatCard icon={UserMinus} label="On leave" value={rows.filter((r) => r.status === 'On leave').length} />
        <StatCard icon={Hourglass} label="On probation" value={rows.filter((r) => r.status === 'Probation').length} />
      </StatGrid>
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

