import { useEffect, useState } from 'react';
import { Check, X, HandCoins, Hourglass, CircleCheck } from 'lucide-react';
import { api } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, money } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Button } from '@/components/kit/button';

export default function Claims() {
  const { role } = useAuth();
  const canDecide = ['hr', 'admin', 'clevel', 'billing'].includes(role);
  const [rows, setRows] = useState(null);
  const { toast } = useToast();
  useEffect(() => { api.hr.claims().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Spinner />;
  const sum = (s) => rows.filter((r) => r.status === s).reduce((t, r) => t + r.amount, 0);
  const CAT = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)'];
  const cats = [...new Set(rows.map((r) => r.category))].map((name, i) => ({ name, v: rows.filter((r) => r.category === name).reduce((t, r) => t + r.amount, 0), n: rows.filter((r) => r.category === name).length, c: CAT[i % CAT.length] })).sort((x, y) => y.v - x.v);
  const total = rows.reduce((t, r) => t + r.amount, 0) || 1;
  const flow = [['Pending', '#d97706', 'Waiting for a decision'], ['Approved', '#0284c7', 'Approved, to be paid'], ['Paid', '#059669', 'Reimbursed']].map(([st, c, note]) => ({ st, c, note, v: sum(st), n: rows.filter((r) => r.status === st).length }));
  const decide = (id, status) => { setRows((xs) => xs.map((r) => (r.id === id ? { ...r, status } : r))); toast(`Claim ${id} ${status.toLowerCase()}`, { type: 'success' }); };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Claims" description="Expense claims and reimbursements" action="New claim" />
      <StatGrid>
        <StatCard tone="primary" icon={Hourglass} label="Pending approval" value={money(sum('Pending'))} />
        <StatCard icon={CircleCheck} label="Approved, unpaid" value={money(sum('Approved'))} />
        <StatCard icon={HandCoins} label="Paid this month" value={money(sum('Paid'))} />
        <StatCard icon={X} label="Rejected" value={rows.filter((r) => r.status === 'Rejected').length} />
      </StatGrid>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>Claim pipeline</CardTitle><CardDescription>Where this month's claims stand</CardDescription></CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            {flow.map((x, i) => (
              <div key={x.st} className="relative rounded-xl border p-4">
                <div className="flex items-center gap-2"><span className="grid size-6 place-content-center rounded-full text-xs font-semibold text-white" style={{ background: x.c }}>{i + 1}</span><p className="text-sm font-semibold">{x.st}</p></div>
                <p className="mt-3 text-2xl font-semibold tabular-nums">{money(x.v)}</p>
                <p className="text-xs text-muted-foreground">{x.n} claim{x.n === 1 ? '' : 's'} · {x.note}</p>
                <div className="mt-3 h-1.5 rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${(x.v / total) * 100}%`, background: x.c }} /></div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>By category</CardTitle><CardDescription>Share of {money(total)} claimed</CardDescription></CardHeader>
          <CardContent className="grid gap-3">
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Claim value by category">{cats.map((x) => <span key={x.name} style={{ width: `${(x.v / total) * 100}%`, background: x.c }} />)}</div>
            {cats.map((x) => <div key={x.name} className="flex items-center gap-2 text-sm"><span className="size-2.5 rounded-[2px]" style={{ background: x.c }} /><span className="truncate text-muted-foreground">{x.name}</span><span className="ml-auto text-xs text-muted-foreground tabular-nums">{Math.round((x.v / total) * 100)}%</span><span className="min-w-24 text-right font-semibold whitespace-nowrap tabular-nums">{money(x.v)}</span></div>)}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>All claims</CardTitle><CardDescription>{rows.length} claims this month</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted"><TableRow><TableHead>Claim</TableHead><TableHead>Staff</TableHead><TableHead>Category</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium tabular-nums">{r.id}</TableCell>
                    <TableCell><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.note}</div></TableCell>
                    <TableCell>{r.category}</TableCell>
                    <TableCell className="tabular-nums">{r.date}</TableCell>
                    <TableCell className="text-right tabular-nums">{money(r.amount)}</TableCell>
                    <TableCell><StatusBadge>{r.status}</StatusBadge></TableCell>
                    <TableCell className="text-right">
                      {canDecide && r.status === 'Pending' && (
                        <div className="flex justify-end gap-2"><Button size="sm" onClick={() => decide(r.id, 'Approved')}><Check /> Approve</Button><Button size="sm" variant="outline" onClick={() => decide(r.id, 'Rejected')}><X /> Reject</Button></div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

