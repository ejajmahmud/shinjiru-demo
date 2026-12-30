// A full invoice on its own page, with Save as PDF. Opened from the phone apps.
// It reads the invoice passed by the screen that opened it, or loads a client's
// own invoice by number.
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { InvoiceDocument } from '../components/documents.jsx';

export default function InvoiceView() {
  const { id } = useParams(); const { state } = useLocation(); const nav = useNavigate(); const { client } = useAuth();
  const [inv, setInv] = useState(state?.invoice || null); const [err, setErr] = useState('');
  useEffect(() => { if (!inv) api.invoice(id).then(setInv).catch(() => setErr('This invoice could not be loaded.')); }, [id, inv]);
  // On a phone the A4 page is scaled to the screen's width, not scrolled sideways.
  const [zoom, setZoom] = useState(1);
  useEffect(() => { const fit = () => setZoom(Math.min(1, (window.innerWidth - 24) / 720)); fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit); }, []);
  const billTo = state?.billTo || { name: [client?.firstname, client?.lastname].filter(Boolean).join(' ') || 'Customer', company: client?.companyname, email: client?.email };
  const merged = inv && { ...inv, id: inv.id || id, status: state?.status || inv.status };
  return (
    <div className="min-h-dvh bg-[#f4f1f1] text-[#1a1a1a]">
      <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-black/10 bg-white/90 px-3 py-2.5 backdrop-blur print:hidden" style={{ paddingTop: 'calc(10px + env(safe-area-inset-top, 0px))' }}>
        <button type="button" onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))} className="flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-black/5"><ArrowLeft className="size-4" /> Back</button>
        <p className="min-w-0 flex-1 truncate text-center text-sm font-semibold">Invoice #{id}</p>
        <button type="button" disabled={!merged} onClick={() => window.print()} className="flex h-10 items-center gap-1.5 rounded-full bg-[#ed1f24] px-4 text-sm font-semibold text-white disabled:opacity-50"><Download className="size-4" /> Save as PDF</button>
      </div>
      {err && <p className="p-8 text-center text-sm">{err}</p>}
      {!merged && !err && <div className="mx-auto mt-6 h-[70vh] max-w-[820px] animate-pulse rounded-xl bg-black/5" />}
      {merged && <div className="inv-zoom p-3 sm:p-8" style={{ zoom }}><div style={{ minWidth: 696 }}><InvoiceDocument invoice={merged} billTo={billTo} /></div></div>}
      <p className="px-4 pb-8 text-center text-xs text-black/55 print:hidden">Save as PDF opens your device's print screen. Choose "Save as PDF" there.</p>
    </div>
  );
}
