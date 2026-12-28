// Print-ready documents: the invoice and the exported report. Both are A4
// pages with fixed light colours, so they print the same in either theme.
import { company } from '../../server/company.js';

const base = import.meta.env.BASE_URL;
const fmt = (v, cur = 'MYR') => `${cur} ${Number(v || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const long = (s) => (s ? new Date(`${s}T00:00:00`).toLocaleDateString('en-MY', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
const STAMP = { Paid: ['#059669', 'PAID'], Unpaid: ['#e62025', 'DUE'], Overdue: ['#e62025', 'OVERDUE'], Cancelled: ['#737373', 'CANCELLED'] };

function Logo() {
  return <span role="img" aria-label="Shinjiru" style={{ display: 'block', width: 150, height: 34, background: '#e62025', WebkitMask: `url(${base}brand/logo-revert.png) left center / contain no-repeat`, mask: `url(${base}brand/logo-revert.png) left center / contain no-repeat` }} />;
}
function Page({ children }) {
  return <article className="print-doc mx-auto w-full max-w-[794px] bg-white text-[#231f20] shadow-xl" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{children}</article>;
}
function Foot({ note }) {
  return (
    <footer className="mt-10 flex flex-wrap items-end justify-between gap-3 border-t border-[#ececec] px-10 py-6 text-[11px] leading-relaxed text-[#6b6b6b]">
      <p>{[company.name, company.address, company.registrationNo && `Registration ${company.registrationNo}`, company.taxNo && `Tax no. ${company.taxNo}`].filter(Boolean).join(' · ')}<br />{company.website} · {company.tagline}</p>
      <p className="text-right">{note}</p>
    </footer>
  );
}

export function InvoiceDocument({ invoice, billTo }) {
  const [tone, word] = STAMP[invoice.status] || STAMP.Unpaid;
  const items = invoice.items || [];
  const subtotal = items.reduce((t, i) => t + Number(i.amount || 0), 0) || Number(invoice.total);
  const tax = Number(invoice.tax || 0);
  return (
    <Page>
      <div className="h-2 bg-[#e62025]" />
      <header className="flex items-start justify-between gap-6 px-10 pt-10">
        <div><Logo /><p className="mt-3 text-xs text-[#6b6b6b]">{company.name}</p></div>
        <div className="text-right">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#6b6b6b]">INVOICE</p>
          <p className="text-3xl font-semibold tracking-tight tabular-nums">#{invoice.id}</p>
          <span className="mt-2 inline-block rounded-md border-2 px-2.5 py-0.5 text-[11px] font-bold tracking-[0.14em]" style={{ borderColor: tone, color: tone }}>{word}</span>
        </div>
      </header>

      <section className="mt-9 grid grid-cols-3 gap-6 px-10 text-sm">
        <div className="col-span-1"><p className="mb-1 text-[11px] font-semibold tracking-wider text-[#6b6b6b]">BILLED TO</p><p className="font-semibold">{billTo?.name || 'Customer'}</p>{billTo?.company && <p>{billTo.company}</p>}{billTo?.email && <p className="text-[#6b6b6b]">{billTo.email}</p>}</div>
        <div><p className="mb-1 text-[11px] font-semibold tracking-wider text-[#6b6b6b]">ISSUED</p><p className="font-medium">{long(invoice.date)}</p></div>
        <div><p className="mb-1 text-[11px] font-semibold tracking-wider text-[#6b6b6b]">DUE</p><p className="font-medium">{long(invoice.duedate)}</p></div>
      </section>

      <section className="mt-9 px-10">
        <table className="w-full border-collapse text-sm">
          <thead><tr className="border-b-2 border-[#231f20] text-left text-[11px] tracking-wider text-[#6b6b6b]"><th className="py-2.5 font-semibold">DESCRIPTION</th><th className="w-16 py-2.5 text-right font-semibold">QTY</th><th className="w-36 py-2.5 text-right font-semibold">AMOUNT</th></tr></thead>
          <tbody>
            {items.map((it, i) => (<tr key={i} className="border-b border-[#ececec]"><td className="py-3.5 pr-4">{it.description}</td><td className="py-3.5 text-right tabular-nums">{it.qty || 1}</td><td className="py-3.5 text-right font-medium tabular-nums">{fmt(it.amount, invoice.currency)}</td></tr>))}
            {items.length === 0 && <tr className="border-b border-[#ececec]"><td className="py-3.5" colSpan={2}>Services</td><td className="py-3.5 text-right font-medium tabular-nums">{fmt(invoice.total, invoice.currency)}</td></tr>}
          </tbody>
        </table>
        <div className="mt-5 ml-auto grid w-full max-w-[300px] gap-2 text-sm">
          <div className="flex justify-between text-[#6b6b6b]"><span>Subtotal</span><span className="tabular-nums">{fmt(subtotal, invoice.currency)}</span></div>
          {tax > 0 && <div className="flex justify-between text-[#6b6b6b]"><span>Tax</span><span className="tabular-nums">{fmt(tax, invoice.currency)}</span></div>}
          <div className="mt-1 flex items-baseline justify-between rounded-lg bg-[#231f20] px-4 py-3 text-white"><span className="text-xs font-semibold tracking-wider">{invoice.status === 'Paid' ? 'TOTAL PAID' : 'TOTAL DUE'}</span><span className="text-xl font-semibold tabular-nums">{fmt(invoice.total, invoice.currency)}</span></div>
        </div>
      </section>

      <section className="mt-9 grid grid-cols-2 gap-6 px-10 text-xs leading-relaxed text-[#6b6b6b]">
        <div><p className="mb-1 text-[11px] font-semibold tracking-wider">HOW TO PAY</p><p>Sign in at {company.portal} and choose this invoice.</p><p>{company.paymentMethods.join(' · ')}</p></div>
        <div><p className="mb-1 text-[11px] font-semibold tracking-wider">NOTES</p><p>Quote invoice #{invoice.id} with any bank transfer. Services renew when payment is confirmed.</p></div>
      </section>
      <Foot note={`Invoice #${invoice.id} · Page 1 of 1`} />
    </Page>
  );
}

export function ReportDocument({ title, period, summary = [], columns, rows, totals }) {
  const when = new Date().toLocaleString('en-MY', { dateStyle: 'long', timeStyle: 'short' });
  return (
    <Page>
      <div className="h-2 bg-[#e62025]" />
      <header className="flex items-start justify-between gap-6 px-10 pt-10">
        <div><Logo /><p className="mt-5 text-[11px] font-semibold tracking-[0.18em] text-[#6b6b6b]">REPORT</p><h1 className="text-3xl font-semibold tracking-tight">{title}</h1></div>
        <div className="text-right text-xs text-[#6b6b6b]"><p className="font-semibold text-[#231f20]">{period}</p><p>Generated {when}</p><p>{rows.length} rows</p></div>
      </header>
      {summary.length > 0 && (
        <section className="mt-8 grid gap-px overflow-hidden rounded-xl border border-[#ececec] bg-[#ececec] mx-10" style={{ gridTemplateColumns: `repeat(${summary.length}, minmax(0, 1fr))` }}>
          {summary.map(([label, value]) => (<div key={label} className="bg-white px-4 py-3.5"><p className="text-[11px] font-semibold tracking-wider text-[#6b6b6b]">{label.toUpperCase()}</p><p className="mt-0.5 text-xl font-semibold tabular-nums">{value}</p></div>))}
        </section>
      )}
      <section className="mt-8 px-10">
        <table className="w-full border-collapse text-[13px]">
          <thead><tr className="border-b-2 border-[#231f20] text-[11px] tracking-wider text-[#6b6b6b]">{columns.map((c) => <th key={c.label} className={`py-2.5 font-semibold ${c.right ? 'text-right' : 'text-left'}`}>{c.label.toUpperCase()}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => (<tr key={i} className={`border-b border-[#ececec] ${i % 2 ? 'bg-[#fafafa]' : ''}`}>{columns.map((c) => <td key={c.label} className={`px-1 py-2.5 ${c.right ? 'text-right tabular-nums' : ''}`}>{typeof c.value === 'function' ? c.value(r) : r[c.key]}</td>)}</tr>))}</tbody>
          {totals && <tfoot><tr className="border-t-2 border-[#231f20] font-semibold">{totals.map((t, i) => <td key={i} className={`px-1 py-3 ${columns[i]?.right ? 'text-right tabular-nums' : ''}`}>{t}</td>)}</tr></tfoot>}
        </table>
      </section>
      <Foot note="Confidential. For internal use." />
    </Page>
  );
}
