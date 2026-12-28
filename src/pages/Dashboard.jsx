import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, RefreshCcw, Server, LifeBuoy, Globe, ReceiptText, ShieldCheck } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { BalanceCard, QuickActions, SectionTitle, ListCard, ListRow, StatusBadge, PhotoCard, money } from '../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { daysLeft, dueLabel, dueColor, perMonth, niceDate, TERM } from '../components/renewal.jsx';
import { Ring } from '../components/kit-extras.jsx';
import { Skeleton } from '@/components/kit/skeleton';

export default function Dashboard() {
  const { client } = useAuth();
  const nav = useNavigate();
  const [d, setD] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [due, setDue] = useState([]);
  const [monthly, setMonthly] = useState(0);

  useEffect(() => {
    Promise.all([api.dashboard(), api.invoices()]).then(([dash, inv]) => { setD(dash); setInvoices(inv.slice(0, 4)); }).catch(() => setD({}));
    Promise.all([api.domains(), api.services()]).then(([dom, svc]) => {
      setDue([...dom.map((x) => ({ key: `d${x.id}`, name: x.domain, kind: 'Domain', date: x.nextduedate, term: 365, to: '/domains' })), ...svc.map((x) => ({ key: `s${x.id}`, name: x.name, kind: 'Service', date: x.nextduedate, term: TERM[x.billingcycle] || 30, to: '/services' }))].sort((a, b) => a.date.localeCompare(b.date)));
      setMonthly(svc.filter((x) => x.status === 'Active').reduce((t, x) => t + perMonth(x.amount, x.billingcycle), 0));
    }).catch(() => {});
  }, []);

  if (!d) return (<><Skeleton className="h-36 rounded-2xl" /><Skeleton className="h-20 rounded-2xl" /><Skeleton className="h-48 rounded-2xl" /></>);
  const cur = d.currency || 'MYR';
  const stats = [[Globe, d.domains ?? 0, 'Domains'], [Server, d.services ?? 0, 'Active services'], [ReceiptText, d.unpaidInvoices ?? 0, 'Unpaid invoices'], [ShieldCheck, 'OK', 'Account status']];

  return (
    <>
      <BalanceCard label="Account balance" value={money(d.credit, cur)} meta={`${client?.companyname || client?.email} · billing.shinjiru.com.my`} />
      <QuickActions items={[
        { icon: Wallet, label: 'Pay', onClick: () => nav('/billing') },
        { icon: RefreshCcw, label: 'Renew', onClick: () => nav('/domains') },
        { icon: Server, label: 'Services', onClick: () => nav('/services') },
        { icon: LifeBuoy, label: 'Support', onClick: () => nav('/support') },
      ]} />
      <div className="grid grid-cols-2 gap-3">
        {stats.map(([I, v, l]) => (
          <Card key={l} className="gap-2 py-4">
            <CardHeader className="px-4">
              <span className="mb-1 flex size-9 items-center justify-center rounded-xl bg-muted text-foreground"><I className="size-4.5" /></span>
              <CardTitle className="text-2xl font-semibold tabular-nums">{v}</CardTitle>
              <CardDescription>{l}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
      {due.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Coming up</CardTitle><CardDescription>Renewals in date order. Active services cost about {money(monthly, cur)} a month.</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            {due.slice(0, 4).map((x) => {
              const n = daysLeft(x.date), c = dueColor(n);
              return (
                <button key={x.key} onClick={() => nav(x.to)} className="pressable flex items-center gap-3 text-left">
                  <Ring value={n < 0 ? x.term : x.term - n} total={x.term} color={c} size={46} stroke={5}><span className="text-[11px] font-semibold tabular-nums" style={{ color: c }}>{n < 0 ? '!' : n > 99 ? '99+' : n}</span></Ring>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{x.name}</span><span className="block text-xs text-muted-foreground">{x.kind} · {niceDate(x.date)}</span></span>
                  <span className="shrink-0 text-xs font-semibold" style={{ color: c }}>{dueLabel(n)}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>
      )}
      <PhotoCard image="bg-dc.jpg" eyebrow="Infrastructure" title="Your services run in Kuala Lumpur" text="All systems operational" />
      <SectionTitle action="View all" onAction={() => nav('/billing')}>Recent invoices</SectionTitle>
      <ListCard>
        {invoices.map((i) => (
          <ListRow key={i.id} icon={ReceiptText} title={`Invoice #${i.id}`} sub={`Due ${i.duedate}`} onClick={() => nav('/billing')}
            end={<><span className="font-bold tabular-nums">{money(i.total, i.currency)}</span><StatusBadge>{i.status}</StatusBadge></>} />
        ))}
        {invoices.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">No invoices yet.</p>}
      </ListCard>
    </>
  );
}

