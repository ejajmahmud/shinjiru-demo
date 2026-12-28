import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, money, initials } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Progress } from '@/components/kit/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Check, X, CalendarDays, HandCoins, ShoppingCart, Banknote, Inbox } from 'lucide-react';

const ICON = { Leave: CalendarDays, Claim: HandCoins, Purchase: ShoppingCart, Payroll: Banknote };

export default function Approvals() {
  const [rows, setRows] = useState(null);
  const [f, setF] = useState('All');
  const { toast } = useToast();
  useEffect(() => { api.biz.approvals().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Spinner />;
  const kinds = ['All', ...new Set(rows.map((r) => r.kind))];
  const list = rows.filter((r) => f === 'All' || r.kind === f);
  const decide = (id, verb) => { setRows((xs) => xs.filter((r) => r.id !== id)); toast(`${id} ${verb}`, { type: 'success' }); };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Approvals" description="Everything waiting for a decision, in one inbox" />
      <Tabs value={f} onValueChange={setF}><TabsList>{kinds.map((k) => <TabsTrigger key={k} value={k}>{k}{k !== 'All' && ` (${rows.filter((r) => r.kind === k).length})`}</TabsTrigger>)}</TabsList></Tabs>
      <Card>
        <CardHeader><CardTitle>Waiting for you</CardTitle><CardDescription>{list.length} item{list.length === 1 ? '' : 's'}</CardDescription></CardHeader>
        <CardContent className="grid gap-3">
          {list.map((r) => {
            const I = ICON[r.kind] || Inbox;
            return (
              <div key={r.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground"><I className="size-5" /></div>
                <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{r.what}</p><p className="text-xs text-muted-foreground">{r.kind} · {r.id} · from {r.who} · {r.when} ago</p></div>
                <div className="flex gap-2"><Button size="sm" onClick={() => decide(r.id, 'approved')}><Check /> Approve</Button><Button size="sm" variant="outline" onClick={() => decide(r.id, 'rejected')}><X /> Reject</Button></div>
              </div>
            );
          })}
          {list.length === 0 && <div className="flex flex-col items-center gap-2 py-10 text-sm text-muted-foreground"><Inbox className="size-8" />Nothing waiting. You're up to date.</div>}
        </CardContent>
      </Card>
    </div>
  );
}

