import { useEffect, useState } from 'react';
import { Plus, Search, Users, Server, ReceiptText, ExternalLink } from 'lucide-react';
import { api } from '../../api.js';
import { useToast } from '../../components/toast.jsx';
import { SectionTitle, ListCard, ListRow, StatusBadge, money } from '../../components/kit-extras.jsx';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { Skeleton } from '@/components/kit/skeleton';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/kit/drawer';

export default function SubClients() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState(null);
  const [detail, setDetail] = useState(null);
  const { toast } = useToast();
  useEffect(() => { api.reseller.clients().then(setRows).catch(() => setRows([])); }, []);
  function view(id) { setOpenId(id); setDetail(null); api.reseller.client(id).then(setDetail).catch(() => setDetail({ error: true })); }

  if (!rows) return <Skeleton className="h-64 rounded-2xl" />;
  const list = rows.filter((c) => `${c.name} ${c.company} ${c.email}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <Button size="lg" onClick={() => toast('New sub-client provisioning started', { type: 'success' })}><Plus /> Add sub-client</Button>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sub-clients…" className="h-11 bg-card pl-9" />
      </div>
      {list.length === 0 ? <p className="py-12 text-center text-sm text-muted-foreground">No sub-clients match.</p> : (
        <ListCard>
          {list.map((c) => (
            <ListRow key={c.id} icon={Users} title={c.company} sub={<><StatusBadge>{c.status}</StatusBadge><span>{c.name} · {c.plan}</span></>} onClick={() => view(c.id)}
              end={<span className="font-bold tabular-nums">{money(c.mrr)}</span>} />
          ))}
        </ListCard>
      )}

      <Drawer open={!!openId} onOpenChange={(o) => !o && setOpenId(null)}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left">
            <DrawerTitle className="text-xl">{detail?.company || 'Sub-client'}</DrawerTitle>
            <DrawerDescription>{detail && !detail.error ? `${detail.name} · ${detail.email}` : 'Loading…'}</DrawerDescription>
          </DrawerHeader>
          {detail && !detail.error && (
            <div className="grid max-h-[52vh] gap-4 overflow-y-auto px-4">
              <div className="grid grid-cols-3 gap-3 rounded-xl border bg-muted/40 p-3 text-sm">
                {[['Plan', detail.plan], ['Since', detail.since], ['Monthly', money(detail.mrr)]].map(([k, v]) => (<div key={k}><p className="text-xs text-muted-foreground">{k}</p><p className="font-bold">{v}</p></div>))}
              </div>
              <SectionTitle>Services</SectionTitle>
              <ListCard>{detail.services.map((s, i) => (<ListRow key={i} icon={Server} title={s.name} sub={<><StatusBadge>{s.status}</StatusBadge><span>{s.cycle}</span></>} end={<span className="font-bold tabular-nums">{money(s.amount)}</span>} />))}</ListCard>
              <SectionTitle>Invoices</SectionTitle>
              <ListCard>{detail.invoices.map((inv) => (<ListRow key={inv.id} icon={ReceiptText} title={inv.id} sub={inv.date} end={<><span className="font-bold tabular-nums">{money(inv.total)}</span><StatusBadge>{inv.status}</StatusBadge></>} />))}</ListCard>
            </div>
          )}
          <DrawerFooter>
            <Button size="lg" onClick={() => toast(`Opening ${detail?.company} in the control panel`, { title: 'Control panel' })}><ExternalLink /> Manage in control panel</Button>
            <Button variant="outline" onClick={() => setOpenId(null)}>Close</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}

