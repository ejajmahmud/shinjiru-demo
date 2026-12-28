import { useEffect, useState } from 'react';
import { Send, User, Mail, Inbox } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatusBadge } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Textarea } from '@/components/kit/textarea';
import { ScrollArea } from '@/components/kit/scroll-area';
import { cn } from '@/lib/utils';

export default function Tickets() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sel, setSel] = useState(null);
  const [detail, setDetail] = useState(null);
  const [draft, setDraft] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    api.staff.tickets().then((d) => { setData(d); if (d.tickets[0]) open(d.tickets[0].id); })
      .catch(() => setData({ stats: {}, tickets: [] }));
  }, []);

  function open(id) {
    setSel(id); setDetail(null); setDraft('');
    api.staff.ticket(id).then(setDetail).catch(() => setDetail({ error: true }));
  }
  function send() {
    if (!draft.trim()) return;
    setDetail((d) => ({ ...d, state: 'Answered', messages: [...(d.messages || []), { from: 'You', side: 'out', at: 'just now', body: draft.trim() }] }));
    setDraft('');
    toast('Reply sent', { type: 'success' });
  }

  if (!data) return <Spinner />;
  const s = data.stats;
  const list = data.tickets.filter((t) => {
    if (filter === 'mine') return t.owner && t.owner !== 'Unassigned';
    if (filter === 'new') return t.state === 'New' || t.owner === 'Unassigned';
    if (filter === 'priority') return t.priority === 'Urgent' || t.priority === 'High';
    return true;
  });
  const stats = [['Waiting', s.waiting], ['Unassigned', s.newUnassigned], ['Open (mine)', s.openMine], ['Overdue', s.overdue], ['Avg first reply', s.firstResponseMins != null ? `${s.firstResponseMins}m` : '—'], ['Resolved today', s.resolvedToday]];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Support desk" description="Every conversation from 247LiveSupport in one queue" action="New ticket" />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stats.map(([l, v]) => (
          <Card key={l} className="gap-1 py-4">
            <CardHeader className="px-4"><CardDescription>{l}</CardDescription><CardTitle className="text-2xl font-semibold tabular-nums">{v ?? '—'}</CardTitle></CardHeader>
          </Card>
        ))}
      </div>

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="mine">Mine</TabsTrigger><TabsTrigger value="new">Unassigned</TabsTrigger><TabsTrigger value="priority">Priority</TabsTrigger></TabsList>
      </Tabs>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(300px,380px)_1fr]">
        <div className="flex flex-col gap-3">
          {list.map((t) => (
            <button key={t.id} onClick={() => open(t.id)}
              className={cn('rounded-xl border bg-card p-4 text-left shadow-xs transition-colors hover:bg-accent', sel === t.id && 'border-primary ring-2 ring-primary/20')}>
              <div className="mb-1.5 flex items-center gap-2">
                {t.unread && <span className="size-2 rounded-full bg-primary" />}
                <span className="text-xs font-semibold tabular-nums text-muted-foreground">{t.ref}</span>
                <Badge variant={t.priority === 'Urgent' ? 'destructive' : 'secondary'} className="ml-auto">{t.priority}</Badge>
              </div>
              <p className="text-sm leading-snug font-semibold">{t.subject}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <StatusBadge>{t.state}</StatusBadge><span>{t.requester}</span><span className="ml-auto">{t.updated}</span>
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">{t.group} · {t.owner}</p>
            </button>
          ))}
          {list.length === 0 && (
            <Card><CardContent className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground"><Inbox className="size-8" />No tickets match this filter.</CardContent></Card>
          )}
        </div>

        <Card className="lg:sticky lg:top-20">
          {!detail ? <CardContent><Spinner /></CardContent> : detail.error ? (
            <CardContent className="text-sm text-destructive">Could not load this ticket.</CardContent>
          ) : (
            <>
              <CardHeader className="border-b">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold tabular-nums text-muted-foreground">{detail.ref}</span>
                  <StatusBadge>{detail.state}</StatusBadge>
                  <Badge variant="secondary">{detail.priority}</Badge>
                  {detail.tags?.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
                </div>
                <CardTitle className="text-xl">{detail.subject}</CardTitle>
                <CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1"><User className="size-3.5" />{detail.requester}</span>
                  <span className="inline-flex items-center gap-1"><Mail className="size-3.5" />{detail.channel}</span>
                  <span>{detail.group}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[340px] pr-3">
                  <div className="flex flex-col gap-4">
                    {(detail.messages || []).map((m, i) => (
                      <div key={i} className={cn('flex max-w-[82%] flex-col gap-1', m.side === 'out' ? 'self-end items-end' : 'self-start')}>
                        <div className={cn('rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap', m.side === 'out' ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm bg-muted')}>{m.body}</div>
                        <span className="px-1 text-xs text-muted-foreground">{m.from} · {m.at}</span>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
              <CardFooter className="items-end gap-3 border-t">
                <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type a reply… (demo, not sent to the customer)" className="min-h-11"
                  onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(); }} />
                <Button onClick={send}><Send /> Reply</Button>
              </CardFooter>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

