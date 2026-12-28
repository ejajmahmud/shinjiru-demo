import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../../api.js';
import { useToast } from '../../components/toast.jsx';
import { SectionTitle, ListCard, ListRow, StatusBadge } from '../../components/kit-extras.jsx';
import { Card, CardContent } from '@/components/kit/card';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { Label } from '@/components/kit/label';
import { Textarea } from '@/components/kit/textarea';
import { Progress } from '@/components/kit/progress';
import { Skeleton } from '@/components/kit/skeleton';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/kit/drawer';
import { CalendarDays } from 'lucide-react';

export default function MeLeave() {
  const [me, setMe] = useState(null);
  const [mine, setMine] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ type: 'Annual', from: '', to: '', reason: '' });
  const { toast } = useToast();
  useEffect(() => { api.hr.me().then(setMe).catch(() => setMe(null)); }, []);
  if (!me) return (<><Skeleton className="h-40 rounded-2xl" /><Skeleton className="h-12 rounded-xl" /><Skeleton className="h-28 rounded-2xl" /></>);

  const main = me.leave.filter((l) => ['Annual', 'Medical'].includes(l.type));
  const other = me.leave.filter((l) => !['Annual', 'Medical'].includes(l.type));

  async function submit() {
    if (!form.from || !form.to) { toast('Choose the start and end dates', { type: 'error' }); return; }
    try {
      const row = await api.hr.requestLeave({ ...form, type: `${form.type} leave` });
      setMine((x) => [row, ...x]); setOpen(false); setForm({ type: 'Annual', from: '', to: '', reason: '' });
      toast(`${row.days} day${row.days > 1 ? 's' : ''} requested`, { type: 'success', title: 'Leave request sent' });
    } catch (e) { toast(e.message, { type: 'error' }); }
  }

  return (
    <>
      <p className="text-sm text-muted-foreground">Your contract: {me.contract.from} to {me.contract.to}</p>
      <Card><CardContent className="grid gap-5">
        {main.map((l) => (
          <div key={l.type} className="grid gap-2">
            <div className="flex items-baseline justify-between"><span className="text-sm font-semibold">{l.type}</span><span className="text-sm text-muted-foreground"><span className="text-base font-semibold text-foreground tabular-nums">{l.left}</span> of {l.total} days left</span></div>
            <Progress value={l.total ? ((l.total - l.left) / l.total) * 100 : 0} className="h-2" />
            {l.note && <p className="text-xs text-muted-foreground">{l.note}</p>}
          </div>
        ))}
        <p className="text-xs text-muted-foreground">Also {other.map((l) => `${l.type.toLowerCase()} leave ${l.left} of ${l.total}`).join(' · ')}</p>
      </CardContent></Card>

      <Button size="lg" onClick={() => setOpen(true)}><Plus /> Apply for leave</Button>

      <SectionTitle>My requests</SectionTitle>
      {mine.length === 0 ? (
        <Card className="bg-muted/50 shadow-none"><CardContent className="py-4 text-center text-sm text-muted-foreground">No leave requests yet this year.</CardContent></Card>
      ) : (
        <ListCard>{mine.map((r) => (<ListRow key={r.id} icon={CalendarDays} title={r.type} sub={`${r.from}${r.to !== r.from ? ` to ${r.to}` : ''} · ${r.days} day${r.days > 1 ? 's' : ''}`} end={<StatusBadge>{r.status}</StatusBadge>} />))}</ListCard>
      )}

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left"><DrawerTitle className="text-xl">Apply for leave</DrawerTitle><DrawerDescription>Your manager and HR are notified.</DrawerDescription></DrawerHeader>
          <div className="grid gap-4 px-4">
            <div className="grid grid-cols-2 gap-2">{me.leave.filter((l) => l.total > 0).map((l) => <Button key={l.type} type="button" size="sm" variant={form.type === l.type ? 'default' : 'outline'} onClick={() => setForm((f) => ({ ...f, type: l.type }))}>{l.type}</Button>)}</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2"><Label htmlFor="mf">From</Label><Input id="mf" type="date" value={form.from} onChange={(e) => setForm((f) => ({ ...f, from: e.target.value }))} /></div>
              <div className="grid gap-2"><Label htmlFor="mt">To</Label><Input id="mt" type="date" value={form.to} onChange={(e) => setForm((f) => ({ ...f, to: e.target.value }))} /></div>
            </div>
            <div className="grid gap-2"><Label htmlFor="mr">Reason</Label><Textarea id="mr" rows={3} value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} /></div>
          </div>
          <DrawerFooter><Button size="lg" onClick={submit}>Send request</Button><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button></DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}

