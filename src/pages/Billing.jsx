import { useEffect, useState } from 'react';
import { ReceiptText, Wallet, FileText, Printer, X } from 'lucide-react';
import { InvoiceDocument } from '../components/documents.jsx';
import { useAuth } from '../auth.jsx';
import { api } from '../api.js';
import { useToast } from '../components/toast.jsx';
import { BalanceCard, SectionTitle, ListCard, ListRow, StatusBadge, money } from '../components/kit-extras.jsx';
import { Button } from '@/components/kit/button';
import { Skeleton } from '@/components/kit/skeleton';
import { Separator } from '@/components/kit/separator';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/kit/drawer';

export default function Billing() {
  const [rows, setRows] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [doc, setDoc] = useState(false);
  const { client: user } = useAuth();
  const { toast } = useToast();

  useEffect(() => { api.invoices().then(setRows).catch(() => setRows([])); }, []);

  function view(id) { setOpenId(id); setDetail(null); api.invoice(id).then(setDetail).catch(() => setDetail({ error: true })); }
  function pay() {
    setRows((xs) => xs.map((i) => (i.id === openId ? { ...i, status: 'Paid' } : i)));
    toast(`${money(detail.total, detail.currency)} paid for invoice #${openId}`, { type: 'success', title: 'Payment confirmed' });
    setOpenId(null);
  }

  if (!rows) return <Skeleton className="h-64 rounded-2xl" />;
  if (rows.length === 0) return <p className="py-16 text-center text-sm text-muted-foreground">Invoices from billing.shinjiru.com.my will appear here.</p>;

  const unpaid = rows.filter((i) => i.status === 'Unpaid');
  const cur = rows[0]?.currency || 'MYR';

  return (
    <>
      {unpaid.length > 0 && (
        <BalanceCard alt label={`${unpaid.length} unpaid invoice${unpaid.length > 1 ? 's' : ''}`} value={money(unpaid.reduce((s, i) => s + Number(i.total || 0), 0), cur)}>
          <Button className="bg-white font-bold text-primary hover:bg-white/90" onClick={() => view(unpaid[0].id)}><Wallet /> Pay now</Button>
        </BalanceCard>
      )}
      <SectionTitle>All invoices</SectionTitle>
      <ListCard>
        {rows.map((i) => (
          <ListRow key={i.id} icon={ReceiptText} title={`Invoice #${i.id}`} sub={`Issued ${i.date} · Due ${i.duedate}`} onClick={() => view(i.id)}
            end={<><span className="font-bold tabular-nums">{money(i.total, i.currency)}</span><StatusBadge>{i.status}</StatusBadge></>} />
        ))}
      </ListCard>

      <Drawer open={!!openId} onOpenChange={(o) => !o && setOpenId(null)}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left">
            <DrawerTitle className="text-xl">Invoice #{openId}</DrawerTitle>
            <DrawerDescription>{detail && !detail.error ? `Issued ${detail.date} · Due ${detail.duedate}` : 'Loading…'}</DrawerDescription>
          </DrawerHeader>
          {detail && !detail.error && (
            <div className="grid gap-3 px-4">
              <div><StatusBadge>{rows.find((r) => r.id === openId)?.status || detail.status}</StatusBadge></div>
              {(detail.items || []).map((it, n) => (
                <div key={n} className="flex justify-between gap-4 text-sm"><span>{it.description}</span><span className="shrink-0 font-semibold tabular-nums">{money(it.amount, detail.currency)}</span></div>
              ))}
              {(!detail.items || detail.items.length === 0) && <p className="text-sm text-muted-foreground">No line items.</p>}
              <Separator />
              <div className="flex items-baseline justify-between"><span className="text-sm text-muted-foreground">Total</span><span className="text-2xl font-semibold tabular-nums">{money(detail.total, detail.currency)}</span></div>
            </div>
          )}
          {detail?.error && <p className="px-4 text-sm text-destructive">Could not load this invoice.</p>}
          <DrawerFooter>
            {detail && !detail.error && rows.find((r) => r.id === openId)?.status === 'Unpaid' && <Button size="lg" onClick={pay}>Pay {money(detail.total, detail.currency)}</Button>}
            {detail && !detail.error && <Button variant="outline" onClick={() => setDoc(true)}><FileText /> View full invoice</Button>}
            <Button variant="ghost" onClick={() => setOpenId(null)}>Close</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      {doc && detail && !detail.error && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-neutral-200 print:static print:bg-white">
          <div className="sticky top-0 z-10 flex items-center gap-2 border-b bg-background/95 px-4 py-3 backdrop-blur print:hidden">
            <p className="flex-1 text-sm font-semibold">Invoice #{openId}</p>
            <Button size="sm" onClick={() => window.print()}><Printer /> Print / PDF</Button>
            <Button size="icon" variant="ghost" aria-label="Close invoice" onClick={() => setDoc(false)}><X /></Button>
          </div>
          <div className="doc-stage p-3 sm:p-8"><InvoiceDocument invoice={{ ...detail, id: openId, status: rows.find((r) => r.id === openId)?.status || detail.status }} billTo={{ name: user?.fullname || user?.name || [user?.firstname, user?.lastname].filter(Boolean).join(' ') || 'Customer', company: user?.companyname, email: user?.email }} /></div>
        </div>
      )}
    </>
  );
}

