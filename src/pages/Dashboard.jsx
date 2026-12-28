import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, RefreshCcw, Server, LifeBuoy, Globe, ReceiptText, ShieldCheck } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { BalanceCard, QuickActions, SectionTitle, ListCard, ListRow, StatusBadge, PhotoCard, money } from '../components/kit-extras.jsx';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Skeleton } from '@/components/kit/skeleton';

export default function Dashboard() {
  const { client } = useAuth();
  const nav = useNavigate();
  const [d, setD] = useState(null);
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    Promise.all([api.dashboard(), api.invoices()]).then(([dash, inv]) => { setD(dash); setInvoices(inv.slice(0, 4)); }).catch(() => setD({}));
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

