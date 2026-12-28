// Document templates in one place: the invoice, the exported report and the
// transactional emails, each shown exactly as it is sent or printed.
import { useState } from 'react';
import { Printer, Download, Copy, Mail } from 'lucide-react';
import { emailTemplates } from '../../../server/emailTemplates.js';
import { InvoiceDocument, ReportDocument } from '../../components/documents.jsx';
import { downloadCsv } from '../../lib/export.js';
import { useToast } from '../../components/toast.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Button } from '@/components/kit/button';

const INVOICE = { id: 20451, date: '2025-12-01', duedate: '2025-12-15', total: 127, currency: 'MYR', status: 'Unpaid', items: [{ description: 'Business Hosting, 1 month (01 Dec 2025 to 31 Dec 2025)', amount: 95 }, { description: 'Domain renewal, example.com.my, 1 year', amount: 32 }] };
const REPORT = {
  title: 'Invoices', period: 'December 2025',
  columns: [{ label: 'Invoice', key: 'id' }, { label: 'Client', key: 'client' }, { label: 'Issued', key: 'date' }, { label: 'Due', key: 'due' }, { label: 'Status', key: 'status' }, { label: 'Amount (MYR)', right: true, value: (r) => r.total.toLocaleString('en-MY', { minimumFractionDigits: 2 }) }],
  rows: [
    { id: '#20451', client: 'Sample Trading', date: '01 Dec', due: '15 Dec', status: 'Unpaid', total: 127 },
    { id: '#20447', client: 'Sample Logistics', date: '01 Dec', due: '15 Dec', status: 'Paid', total: 1840 },
    { id: '#20440', client: 'Sample Studio', date: '28 Nov', due: '12 Dec', status: 'Overdue', total: 460 },
    { id: '#20436', client: 'Sample Foods', date: '27 Nov', due: '11 Dec', status: 'Paid', total: 95 },
    { id: '#20431', client: 'Sample Clinic', date: '25 Nov', due: '09 Dec', status: 'Paid', total: 2390 },
  ],
};
const sum = REPORT.rows.reduce((t, r) => t + r.total, 0), paid = REPORT.rows.filter((r) => r.status === 'Paid').reduce((t, r) => t + r.total, 0);
const myr = (v) => `MYR ${v.toLocaleString('en-MY', { minimumFractionDigits: 2 })}`;

export default function Templates() {
  const [mail, setMail] = useState(emailTemplates[0].id);
  const { toast } = useToast();
  const logo = new URL(`${import.meta.env.BASE_URL}brand/logo-revert.png`, window.location.href).href;
  const t = emailTemplates.find((x) => x.id === mail), built = t.build(t.sample, logo);

  return (
    <div className="flex flex-col gap-6">
      <div className="print:hidden"><h2 className="text-2xl font-semibold tracking-tight">Templates</h2><p className="text-sm text-muted-foreground">How invoices, exports and emails look when they leave Shinjiru. Sample content.</p></div>
      <Tabs defaultValue="invoice" className="gap-6">
        <TabsList className="print:hidden"><TabsTrigger value="invoice">Invoice</TabsTrigger><TabsTrigger value="report">Report export</TabsTrigger><TabsTrigger value="email">Emails</TabsTrigger></TabsList>

        <TabsContent value="invoice" className="grid gap-4">
          <div className="flex gap-2 print:hidden"><Button onClick={() => window.print()}><Printer /> Print or save as PDF</Button></div>
          <div className="doc-stage"><InvoiceDocument invoice={INVOICE} billTo={{ name: 'Demo Customer', company: 'Sample Trading', email: 'customer@example.com' }} /></div>
        </TabsContent>

        <TabsContent value="report" className="grid gap-4">
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button onClick={() => window.print()}><Printer /> Print or save as PDF</Button>
            <Button variant="outline" onClick={() => { downloadCsv({ filename: 'invoices-2025-12', title: REPORT.title, period: REPORT.period, columns: REPORT.columns.map((c) => (c.value ? { ...c, value: (r) => r.total } : c)), rows: REPORT.rows, totals: ['Total', '', '', '', '', sum] }); toast('Spreadsheet downloaded', { type: 'success' }); }}><Download /> Download spreadsheet</Button>
          </div>
          <div className="doc-stage"><ReportDocument {...REPORT} summary={[['Invoiced', myr(sum)], ['Collected', myr(paid)], ['Outstanding', myr(sum - paid)], ['Invoices', REPORT.rows.length]]} totals={['Total', '', '', '', '', sum.toLocaleString('en-MY', { minimumFractionDigits: 2 })]} /></div>
        </TabsContent>

        <TabsContent value="email" className="grid gap-4 xl:grid-cols-[280px_1fr] print:hidden">
          <Card className="h-fit"><CardHeader><CardTitle>Emails</CardTitle><CardDescription>{emailTemplates.length} templates</CardDescription></CardHeader>
            <CardContent className="grid gap-1.5">
              {emailTemplates.map((x) => (<button key={x.id} onClick={() => setMail(x.id)} className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${mail === x.id ? 'bg-primary/10 font-medium text-primary' : 'hover:bg-accent'}`}><Mail className="size-4 shrink-0" />{x.name}</button>))}
            </CardContent></Card>
          <Card className="overflow-hidden">
            <CardHeader><CardDescription>Subject</CardDescription><CardTitle className="text-base">{built.subject}</CardTitle><p className="text-sm text-muted-foreground">{built.preview}</p>
              <div className="pt-2"><Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(built.html).then(() => toast('Email HTML copied', { type: 'success' }), () => toast('Could not copy', { type: 'error' }))}><Copy /> Copy HTML</Button></div>
            </CardHeader>
            <CardContent><iframe title={t.name} srcDoc={built.html} sandbox="" className="h-[720px] w-full rounded-xl border bg-[#f4f4f5]" /></CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
