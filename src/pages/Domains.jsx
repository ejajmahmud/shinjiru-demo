import { useEffect, useState } from 'react';
import { Globe, RefreshCcw } from 'lucide-react';
import { api } from '../api.js';
import { useToast } from '../components/toast.jsx';
import { StatusBadge, Ring } from '../components/kit-extras.jsx';
import { TermBar, daysLeft, dueLabel } from '../components/renewal.jsx';
import { Card, CardContent } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Skeleton } from '@/components/kit/skeleton';

export default function Domains() {
  const [rows, setRows] = useState(null);
  const { toast } = useToast();
  useEffect(() => { api.domains().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return (<><Skeleton className="h-32 rounded-2xl" /><Skeleton className="h-56 rounded-2xl" /></>);
  if (rows.length === 0) return <p className="py-16 text-center text-sm text-muted-foreground">Domains you register or transfer to Shinjiru will appear here.</p>;

  const active = rows.filter((d) => d.status === 'Active');
  const next = active.slice().sort((a, b) => a.nextduedate.localeCompare(b.nextduedate))[0];
  const sorted = rows.slice().sort((a, b) => daysLeft(a.nextduedate) - daysLeft(b.nextduedate));

  return (
    <>
      <Card><CardContent className="flex items-center gap-4">
        <Ring value={active.length} total={rows.length} color="#059669" size={96} stroke={9}><p className="text-2xl leading-none font-semibold tabular-nums">{active.length}<span className="text-sm text-muted-foreground">/{rows.length}</span></p><p className="mt-0.5 text-[10px] text-muted-foreground">active</p></Ring>
        <dl className="grid flex-1 gap-1.5 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Auto-renew on</dt><dd className="font-semibold tabular-nums">{rows.filter((d) => d.autorenew).length}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Need attention</dt><dd className="font-semibold tabular-nums">{rows.length - active.length}</dd></div>
          {next && <div className="flex justify-between gap-2 border-t pt-1.5"><dt className="text-muted-foreground">Next renewal</dt><dd className="font-semibold">{dueLabel(daysLeft(next.nextduedate))}</dd></div>}
        </dl>
      </CardContent></Card>

      {sorted.map((d) => (
        <Card key={d.id} className="gap-0 py-4"><CardContent className="grid gap-3 px-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted"><Globe className="size-5" /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{d.domain}</p><p className="text-xs text-muted-foreground">Registered {d.registrationdate.slice(0, 4)} · {d.registrar}</p></div>
            <StatusBadge>{d.status}</StatusBadge>
          </div>
          <TermBar due={d.nextduedate} term={365} />
          <div className="flex items-center justify-between">
            <Badge variant={d.autorenew ? 'default' : 'secondary'}>{d.autorenew ? 'Auto-renew on' : 'Manual renewal'}</Badge>
            {(daysLeft(d.nextduedate) <= 60) && <Button size="sm" variant="outline" onClick={() => toast(`${d.domain} added to your renewal order`, { type: 'success' })}><RefreshCcw /> Renew now</Button>}
          </div>
        </CardContent></Card>
      ))}
    </>
  );
}
