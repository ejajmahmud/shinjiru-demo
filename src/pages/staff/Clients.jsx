import { useEffect, useState } from 'react';
import { Search, Mail, ReceiptText, LifeBuoy, ExternalLink, Users, UserCheck, TriangleAlert, CreditCard, Server, CircleAlert } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, money, initials } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { cn } from '@/lib/utils';

const TL = { ticket: LifeBuoy, invoice: ReceiptText, service: Server, risk: CircleAlert };

export default function Clients() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(null);
  const [detail, setDetail] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    api.staff.clients().then((list) => { setRows(list); if (list[0]) open(list[0].id); }).catch(() => setRows([]));
  }, []);
  function open(id) { setSel(id); setDetail(null); api.staff.client(id).then(setDetail).catch(() => setDetail({ error: true })); }

  if (!rows) return <Spinner />;
  const list = rows.filter((c) => `${c.name} ${c.company} ${c.email}`.toLowerCase().includes(q.toLowerCase()));
  const cur = detail?.currency;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Clients" description="Billing and support history for every account" action="Add client" />
      <StatGrid>
        <StatCard tone="primary" icon={Users} label="Total clients" value={rows.length} />
        <StatCard icon={UserCheck} label="Active" value={rows.filter((c) => c.status === 'Active').length} />
        <StatCard icon={TriangleAlert} label="At or churn risk" value={rows.filter((c) => c.health !== 'Good').length} />
        <StatCard icon={CreditCard} label="With unpaid invoices" value={rows.filter((c) => c.unpaid > 0).length} />
      </StatGrid>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(300px,380px)_1fr]">
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clients, companies, email…" className="bg-card pl-9" />
          </div>
          {list.map((c) => (
            <button key={c.id} onClick={() => open(c.id)}
              className={cn('rounded-xl border bg-card p-4 text-left shadow-xs transition-colors hover:bg-accent', sel === c.id && 'border-primary ring-2 ring-primary/20')}>
              <div className="flex items-center gap-3">
                <Avatar className="size-9"><AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">{initials(c.name)}</AvatarFallback></Avatar>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{c.company}</p><p className="truncate text-xs text-muted-foreground">{c.name}</p></div>
                <StatusBadge>{c.health}</StatusBadge>
              </div>
              <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                <span className="tabular-nums">{money(c.mrr, c.currency)} / mo</span>
                <span>{c.serviceCount} services{c.openTickets ? ` · ${c.openTickets} open` : ''}{c.unpaid ? ` · ${c.unpaid} due` : ''}</span>
              </div>
            </button>
          ))}
          {list.length === 0 && <Card><CardContent className="py-8 text-center text-sm text-muted-foreground">No clients match “{q}”.</CardContent></Card>}
        </div>

        {!detail ? <Card><CardContent><Spinner /></CardContent></Card> : detail.error ? (
          <Card><CardContent className="text-sm text-destructive">Could not load this client.</CardContent></Card>
        ) : (
          <div className="flex min-w-0 flex-col gap-6">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-4">
                  <Avatar className="size-14"><AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">{initials(detail.name)}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="text-xl">{detail.company}</CardTitle>
                    <CardDescription>{detail.name} · {detail.email}</CardDescription>
                  </div>
                  <div className="flex gap-2"><StatusBadge>{detail.status}</StatusBadge><StatusBadge>{detail.health}</StatusBadge></div>
                </div>
              </CardHeader>
              <CardContent className="grid gap-5">
                <div className="grid grid-cols-2 gap-4 rounded-xl border bg-muted/40 p-4 md:grid-cols-4">
                  {[['Lifetime value', money(detail.ltv, cur)], ['Monthly', money(detail.mrr, cur)], ['Services', detail.services.length], ['Client since', detail.since]].map(([k, v]) => (
                    <div key={k}><p className="text-xs text-muted-foreground">{k}</p><p className="text-base font-bold tabular-nums">{v}</p></div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => toast(`Email drafted to ${detail.email}`, { type: 'success' })}><Mail /> Email</Button>
                  <Button size="sm" variant="outline" onClick={() => toast(`New invoice started for ${detail.company}`, { type: 'success' })}><ReceiptText /> New invoice</Button>
                  <Button size="sm" variant="outline" onClick={() => toast(`Ticket opened for ${detail.company}`, { type: 'success' })}><LifeBuoy /> Open ticket</Button>
                  <Button size="sm" variant="outline" onClick={() => toast('Opens the client in WHMCS admin', { title: 'billing.shinjiru.com.my' })}><ExternalLink /> View in WHMCS</Button>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="services">
              <TabsList>
                <TabsTrigger value="services">Services ({detail.services.length})</TabsTrigger>
                <TabsTrigger value="invoices">Invoices ({detail.invoices.length})</TabsTrigger>
                <TabsTrigger value="tickets">Tickets ({detail.tickets.length})</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
              </TabsList>

              <TabsContent value="services">
                <Card><CardContent><div className="overflow-hidden rounded-lg border"><Table>
                  <TableHeader className="bg-muted"><TableRow><TableHead>Product</TableHead><TableHead>Status</TableHead><TableHead>Next due</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {detail.services.map((s, i) => (
                      <TableRow key={i}><TableCell className="font-medium">{s.name}</TableCell><TableCell><StatusBadge>{s.status}</StatusBadge></TableCell><TableCell className="tabular-nums">{s.nextdue}</TableCell><TableCell className="text-right tabular-nums">{money(s.amount, cur)} <span className="text-muted-foreground">/ {s.cycle === 'Monthly' ? 'mo' : 'yr'}</span></TableCell></TableRow>
                    ))}
                    {detail.services.length === 0 && <TableRow><TableCell colSpan={4} className="h-16 text-center text-muted-foreground">No services.</TableCell></TableRow>}
                  </TableBody>
                </Table></div></CardContent></Card>
              </TabsContent>

              <TabsContent value="invoices">
                <Card><CardContent><div className="overflow-hidden rounded-lg border"><Table>
                  <TableHeader className="bg-muted"><TableRow><TableHead>Invoice</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Amount</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {detail.invoices.map((inv) => (
                      <TableRow key={inv.id}><TableCell className="font-medium tabular-nums">#{inv.id}</TableCell><TableCell className="tabular-nums">{inv.date}</TableCell><TableCell className="text-right tabular-nums">{money(inv.total, cur)}</TableCell><TableCell><StatusBadge>{inv.status}</StatusBadge></TableCell></TableRow>
                    ))}
                    {detail.invoices.length === 0 && <TableRow><TableCell colSpan={4} className="h-16 text-center text-muted-foreground">No invoices.</TableCell></TableRow>}
                  </TableBody>
                </Table></div></CardContent></Card>
              </TabsContent>

              <TabsContent value="tickets">
                <Card><CardContent className="grid gap-4">
                  {detail.tickets.map((t, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted"><LifeBuoy className="size-4" /></div>
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{t.subject}</p><p className="text-xs text-muted-foreground">{t.ref || t.tid} · {t.updated || t.lastreply}</p></div>
                      <StatusBadge>{t.status}</StatusBadge>
                    </div>
                  ))}
                  {detail.tickets.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">No tickets on record.</p>}
                </CardContent></Card>
              </TabsContent>

              <TabsContent value="activity">
                <Card><CardContent className="grid gap-5">
                  {detail.timeline.map((e, i) => {
                    const I = TL[e.kind] || LifeBuoy;
                    return (
                      <div key={i} className="flex items-start gap-3">
                        <div className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', e.kind === 'risk' ? 'bg-destructive/10 text-destructive' : 'bg-muted text-foreground')}><I className="size-4" /></div>
                        <div><p className="text-sm font-medium">{e.text}</p><p className="text-xs text-muted-foreground">{e.at} ago</p></div>
                      </div>
                    );
                  })}
                  {detail.timeline.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">No recent activity.</p>}
                </CardContent></Card>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}

