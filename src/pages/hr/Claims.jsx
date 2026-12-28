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

