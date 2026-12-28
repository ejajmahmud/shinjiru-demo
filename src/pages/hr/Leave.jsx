import { useEffect, useState } from 'react';
import { Check, X, Plus } from 'lucide-react';
import { api } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatusBadge } from '../../components/kit-extras.jsx';
import TeamLeave from '../../components/TeamLeave.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { Label } from '@/components/kit/label';
import { Textarea } from '@/components/kit/textarea';
import { Progress } from '@/components/kit/progress';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/kit/drawer';

export default function Leave() {
  const { role } = useAuth();
  const canDecide = ['hr', 'admin', 'clevel'].includes(role);
  const [d, setD] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: 'Annual leave', from: '', to: '', reason: '' });
  const { toast } = useToast();
  useEffect(() => { api.hr.leave().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;

  async function submit() {
    if (!form.from || !form.to) { toast('Choose the start and end dates', { type: 'error' }); return; }
    try {
      const row = await api.hr.requestLeave(form);
      setD((x) => ({ ...x, requests: [row, ...x.requests] }));
      setOpen(false); setForm({ type: 'Annual leave', from: '', to: '', reason: '' });
      toast(`${row.days} day${row.days > 1 ? 's' : ''} requested`, { type: 'success', title: `Leave request ${row.id} submitted` });
    } catch (e) { toast(e.message, { type: 'error' }); }
  }
  async function decide(id, status) {
    try {
      const row = await api.hr.decideLeave(id, status);
      setD((x) => ({ ...x, requests: x.requests.map((r) => (r.id === id ? row : r)) }));
      toast(`Request ${id} ${status.toLowerCase()}`, { type: 'success' });
    } catch (e) { toast(e.message, { type: 'error' }); }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Leave" description="Balances, requests and approvals" action="Request leave" onAction={() => setOpen(true)} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {d.balances.map((b) => (
          <Card key={b.type}>
            <CardHeader><CardDescription>{b.type}</CardDescription><CardTitle className="text-3xl font-semibold tabular-nums">{b.total - b.used}<span className="text-base font-medium text-muted-foreground"> / {b.total} days left</span></CardTitle></CardHeader>
            <CardContent><Progress value={(b.used / b.total) * 100} className="h-2" /><p className="mt-2 text-xs text-muted-foreground">{b.used} used</p></CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle>Team leave calendar</CardTitle><CardDescription>Who is off, day by day. Check it before approving a request.</CardDescription></CardHeader>
        <CardContent><TeamLeave rows={d.requests} /></CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Leave requests</CardTitle><CardDescription>{d.requests.filter((r) => r.status === 'Applied').length} awaiting a decision</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted"><TableRow><TableHead>Request</TableHead><TableHead>Staff</TableHead><TableHead>Type</TableHead><TableHead>Dates</TableHead><TableHead className="text-right">Days</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
              <TableBody>
                {d.requests.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium tabular-nums">{r.id}</TableCell>
                    <TableCell><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.reason}</div></TableCell>
                    <TableCell>{r.type}</TableCell>
                    <TableCell className="tabular-nums">{r.from}{r.to !== r.from && ` to ${r.to}`}</TableCell>
                    <TableCell className="text-right tabular-nums">{r.days}</TableCell>
                    <TableCell><StatusBadge>{r.status}</StatusBadge></TableCell>
                    <TableCell className="text-right">
                      {canDecide && r.status === 'Applied' && (
                        <div className="flex justify-end gap-2">
                          <Button size="sm" onClick={() => decide(r.id, 'Approved')}><Check /> Approve</Button>
                          <Button size="sm" variant="outline" onClick={() => decide(r.id, 'Rejected')}><X /> Reject</Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="mx-auto max-w-lg">
          <DrawerHeader className="text-left"><DrawerTitle className="text-xl">Request leave</DrawerTitle><DrawerDescription>Your manager and HR are notified.</DrawerDescription></DrawerHeader>
          <div className="grid gap-4 px-4">
            <div className="grid gap-2"><Label>Leave type</Label>
              <div className="grid grid-cols-2 gap-2">{d.balances.map((b) => <Button key={b.type} type="button" size="sm" variant={form.type === b.type ? 'default' : 'outline'} onClick={() => setForm((f) => ({ ...f, type: b.type }))}>{b.type}</Button>)}</div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2"><Label htmlFor="lf">From</Label><Input id="lf" type="date" value={form.from} onChange={(e) => setForm((f) => ({ ...f, from: e.target.value }))} /></div>
              <div className="grid gap-2"><Label htmlFor="lt">To</Label><Input id="lt" type="date" value={form.to} onChange={(e) => setForm((f) => ({ ...f, to: e.target.value }))} /></div>
            </div>
            <div className="grid gap-2"><Label htmlFor="lr">Reason</Label><Textarea id="lr" rows={3} value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} /></div>
          </div>
          <DrawerFooter><Button size="lg" onClick={submit}><Plus /> Submit request</Button><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button></DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

