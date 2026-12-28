import { useEffect, useState } from 'react';
import { LifeBuoy, Plus, Send } from 'lucide-react';
import { api } from '../api.js';
import { useToast } from '../components/toast.jsx';
import { SectionTitle, ListCard, ListRow, StatusBadge } from '../components/kit-extras.jsx';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { Label } from '@/components/kit/label';
import { Textarea } from '@/components/kit/textarea';
import { Skeleton } from '@/components/kit/skeleton';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/kit/drawer';

const DEPTS = ['Technical Support', 'Billing', 'Domains', 'Sales'];

export default function Support() {
  const [rows, setRows] = useState(null);
  const [compose, setCompose] = useState(false);
  const [view, setView] = useState(null);
  const [subject, setSubject] = useState('');
  const [dept, setDept] = useState(DEPTS[0]);
  const [body, setBody] = useState('');
  const { toast } = useToast();

  useEffect(() => { api.tickets().then(setRows).catch(() => setRows([])); }, []);

  function submit() {
    if (!subject.trim()) { toast('Add a subject first', { type: 'error' }); return; }
    const t = { id: Date.now(), tid: `SJR-${Math.floor(1000 + Math.random() * 9000)}`, subject: subject.trim(), department: dept, status: 'Open', lastreply: 'just now' };
    setRows((xs) => [t, ...(xs || [])]);
    setCompose(false); setSubject(''); setBody(''); setDept(DEPTS[0]);
    toast(`Ticket ${t.tid} opened`, { type: 'success', title: 'Support ticket created' });
  }

  return (
    <>
      <Button size="lg" onClick={() => setCompose(true)}><Plus /> New support ticket</Button>
      {!rows ? <Skeleton className="h-48 rounded-2xl" /> : rows.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">Open a ticket and our team will help you out.</p>
      ) : (
        <>
          <SectionTitle>Your tickets</SectionTitle>
          <ListCard>
            {rows.map((t) => (
              <ListRow key={t.id} icon={LifeBuoy} title={t.subject} sub={`${t.tid} · ${t.department}`} onClick={() => setView(t)}
                end={<><StatusBadge>{t.status}</StatusBadge><span className="text-xs text-muted-foreground">{t.lastreply}</span></>} />
            ))}
          </ListCard>
        </>
      )}

      <Drawer open={compose} onOpenChange={setCompose}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left"><DrawerTitle className="text-xl">New support ticket</DrawerTitle><DrawerDescription>We usually reply within the hour.</DrawerDescription></DrawerHeader>
          <div className="grid gap-4 px-4">
            <div className="grid gap-2"><Label htmlFor="subj">Subject</Label><Input id="subj" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Briefly describe your issue" /></div>
            <div className="grid gap-2">
              <Label>Department</Label>
              <div className="grid grid-cols-2 gap-2">{DEPTS.map((d) => <Button key={d} type="button" size="sm" variant={dept === d ? 'default' : 'outline'} onClick={() => setDept(d)}>{d}</Button>)}</div>
            </div>
            <div className="grid gap-2"><Label htmlFor="msg">Message</Label><Textarea id="msg" rows={4} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Tell us what's happening…" /></div>
          </div>
          <DrawerFooter><Button size="lg" onClick={submit}><Send /> Submit ticket</Button><Button variant="outline" onClick={() => setCompose(false)}>Cancel</Button></DrawerFooter>
        </DrawerContent>
      </Drawer>

      <Drawer open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left"><DrawerTitle className="text-xl">{view?.subject}</DrawerTitle><DrawerDescription>{view?.tid} · {view?.department}</DrawerDescription></DrawerHeader>
          <div className="grid gap-3 px-4 text-sm">
            <div><StatusBadge>{view?.status}</StatusBadge></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Last reply</span><span className="font-medium">{view?.lastreply}</span></div>
          </div>
          <DrawerFooter><Button size="lg" onClick={() => { setView(null); toast('Reply sent to support', { type: 'success' }); }}><Send /> Reply</Button><Button variant="outline" onClick={() => setView(null)}>Close</Button></DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}

