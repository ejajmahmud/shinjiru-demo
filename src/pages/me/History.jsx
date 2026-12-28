// Attendance history for employees: any month since the contract began.
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { api } from '../../api.js';
import { downloadCsv } from '../../lib/export.js';
import { useToast } from '../../components/toast.jsx';
import { Card, CardContent } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Skeleton } from '@/components/kit/skeleton';

const TONE = { 'On time': 'bg-emerald-50 text-emerald-700 border-emerald-200', Late: 'bg-amber-50 text-amber-700 border-amber-200', Leave: 'bg-sky-50 text-sky-700 border-sky-200', Holiday: 'bg-muted text-muted-foreground', Today: 'bg-muted text-muted-foreground' };
const FILL = { 'On time': '#059669', Late: '#d97706', Leave: '#0284c7', Holiday: '#a3a3a3', Today: '#231f20' };

export default function MeHistory() {
  const [h, setH] = useState(null);
  const [month, setMonth] = useState(null);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  useEffect(() => { setBusy(true); api.hr.history(month).then(setH).catch(() => setH(null)).finally(() => setBusy(false)); }, [month]);
  if (!h) return (<><Skeleton className="h-10 rounded-xl" /><Skeleton className="h-24 rounded-2xl" /><Skeleton className="h-20 rounded-2xl" /><Skeleton className="h-96 rounded-2xl" /></>);

  const at = h.months.findIndex((x) => x.key === h.key);
  const worked = h.onTime + h.late, rate = worked ? Math.round((h.onTime / worked) * 100) : 0;
  const peak = Math.max(1, ...h.months.map((x) => x.onTime + x.late + x.leave));
  const [yy, mm] = h.key.split('-').map(Number);
  const lead = (new Date(yy, mm - 1, 1).getDay() + 6) % 7, total = new Date(yy, mm, 0).getDate();
  const byDay = Object.fromEntries(h.days.map((d) => [d.day, d]));

  function exportCsv() {
    downloadCsv({
      filename: `attendance-${h.key}`, title: 'Attendance record', period: h.month,
      columns: [{ label: 'Date', key: 'date' }, { label: 'Day', key: 'dow' }, { label: 'Status', key: 'status' }, { label: 'Clock in', key: 'in' }, { label: 'Clock out', key: 'out' }, { label: 'Hours', key: 'hours' }, { label: 'Work location', key: 'place' }, { label: 'Note', key: 'label' }],
      rows: h.days.slice().reverse(), totals: ['Total hours', '', '', '', '', h.hours],
    });
    toast(`${h.month} saved as a spreadsheet`, { type: 'success', title: 'Export ready' });
  }

  return (
    <>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="Earlier month" disabled={at >= h.months.length - 1} onClick={() => setMonth(h.months[at + 1].key)}><ChevronLeft /></Button>
        <p className={`flex-1 text-center text-xl font-semibold tracking-tight transition-opacity ${busy ? 'opacity-50' : ''}`}>{h.month}</p>
        <Button variant="ghost" size="icon" aria-label="Later month" disabled={at <= 0} onClick={() => setMonth(h.months[at - 1].key)}><ChevronRight /></Button>
      </div>

      <Card><CardContent className="grid gap-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">All months</p>
        <div className="flex items-end gap-2 overflow-x-auto pb-1">
          {h.months.slice().reverse().map((x) => {
            const on = x.key === h.key, s = (v) => `${(v / peak) * 100}%`;
            return (
              <button key={x.key} ref={on ? (el) => el?.scrollIntoView({ inline: 'center', block: 'nearest' }) : undefined} onClick={() => setMonth(x.key)} className="pressable flex min-w-9 flex-1 flex-col items-center gap-1.5" aria-label={x.label} aria-pressed={on}>
                <span className={`flex h-16 w-full flex-col justify-end gap-px rounded-md p-0.5 ${on ? 'bg-muted ring-1 ring-foreground/20' : ''}`}>
                  <i className="rounded-[2px]" style={{ height: s(x.leave), background: FILL.Leave }} />
                  <i className="rounded-[2px]" style={{ height: s(x.late), background: FILL.Late }} />
                  <i className="rounded-[2px]" style={{ height: s(x.onTime), background: FILL['On time'] }} />
                </span>
                <span className={`text-[11px] ${on ? 'font-semibold' : 'text-muted-foreground'}`}>{x.short}</span>
              </button>
            );
          })}
        </div>
      </CardContent></Card>

      <div className="grid grid-cols-4 gap-2">
        {[[h.onTime, 'On time'], [h.late, 'Late'], [h.leave, 'Leave'], [h.hours, 'Hours']].map(([v, l]) => (
          <Card key={l} className="gap-0 py-3"><CardContent className="px-3"><p className="text-xl font-semibold tabular-nums">{v}</p><p className="text-[11px] text-muted-foreground">{l}</p></CardContent></Card>
        ))}
      </div>

      <Card><CardContent className="grid gap-3">
        <div className="flex items-baseline justify-between"><p className="text-sm font-semibold">Punctuality</p><p className="text-sm text-muted-foreground"><span className="text-lg font-semibold text-foreground tabular-nums">{rate}%</span> on time</p></div>
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-muted-foreground">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
        <div className="grid grid-cols-7 gap-1">
          {[...Array(lead).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)].map((d, i) => {
            const r = d && byDay[d];
            return <span key={i} title={r ? `${r.date}: ${r.status}` : ''} className={`grid aspect-square place-content-center rounded-lg text-xs tabular-nums ${d ? '' : 'invisible'} ${r ? 'font-semibold text-white' : 'text-muted-foreground/50'}`} style={r ? { background: FILL[r.status] } : undefined}>{d}</span>;
          })}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">{['On time', 'Late', 'Leave', 'Holiday'].map((k) => <span key={k} className="flex items-center gap-1"><i className="size-2 rounded-full" style={{ background: FILL[k] }} />{k}</span>)}</div>
      </CardContent></Card>

      <Card className="gap-0 overflow-hidden py-0">
        {h.days.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">No working days recorded in this month.</p>}
        {h.days.map((d) => (
          <div key={d.date} className="flex items-center gap-4 border-b px-4 py-3 last:border-b-0">
            <div className="w-9 text-center"><p className="text-lg leading-none font-semibold tabular-nums">{d.day}</p><p className="mt-1 text-[10px] font-medium text-muted-foreground">{d.dow}</p></div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium tabular-nums">{d.in ? `${d.in} – ${d.out}` : d.label}</p>
              {d.place && <p className="truncate text-xs text-muted-foreground">{d.place}</p>}
            </div>
            <Badge variant="outline" className={TONE[d.status]}>{d.status}</Badge>
          </div>
        ))}
      </Card>
      <Button variant="outline" onClick={exportCsv}><Download /> Export {h.month}</Button>
      <p className="px-1 text-xs text-muted-foreground">The same record HR sees, back to the start of your contract.</p>
    </>
  );
}
