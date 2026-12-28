// Team leave calendar: one row per teammate across the days of a month, so
// anyone can see who is off before applying. Approved leave is solid, applied
// (not yet decided) is striped. Rejected and cancelled requests are not shown.
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/kit/button';
import { initials } from './kit-extras.jsx';

const COLOR = { 'Annual leave': '#e62025', 'Medical leave': '#059669', 'Hospitalization leave': '#7c3aed', 'Work from home': '#0284c7', 'Unpaid leave': '#a16207' };
const pad = (n) => String(n).padStart(2, '0');

export default function TeamLeave({ rows, holidays = {} }) {
  const [cur, setCur] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const y = cur.getFullYear(), m = cur.getMonth(), count = new Date(y, m + 1, 0).getDate();
  const key = (d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const now = new Date(), today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const live = rows.filter((r) => ['Applied', 'Approved'].includes(r.status) && r.from <= key(count) && r.to >= key(1));
  const people = [...new Set(live.map((r) => r.name))];
  const offToday = [...new Set(rows.filter((r) => r.status === 'Approved' && r.from <= today && today <= r.to).map((r) => r.name))];
  const dayList = Array.from({ length: count }, (_, i) => i + 1);
  // Open on today's column (or the first leave of another month), not on day 1.
  const scroller = useRef(null);
  const first = live.length ? Math.max(1, Math.min(...live.map((r) => (r.from < key(1) ? 1 : Number(r.from.slice(8)))))) : 1;
  const startDay = today.startsWith(key(1).slice(0, 7)) ? now.getDate() : first;
  useEffect(() => { if (scroller.current) scroller.current.scrollLeft = Math.max(0, (startDay - 3) * 26); }, [y, m, startDay]);

  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => setCur(new Date(y, m - 1, 1))}><ChevronLeft /></Button>
        <p className="flex-1 text-center text-sm font-semibold">{cur.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' })}</p>
        <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => setCur(new Date(y, m + 1, 1))}><ChevronRight /></Button>
      </div>
      <p className="rounded-xl bg-muted px-3 py-2 text-sm">{offToday.length ? <>Off today: <span className="font-medium">{offToday.join(', ')}</span></> : 'Nobody on the team is off today.'}</p>

      {people.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">Nobody on the team has leave this month.</p> : (
        <div ref={scroller} className="overflow-x-auto rounded-xl border">
          <div className="grid min-w-max text-xs" style={{ gridTemplateColumns: `148px repeat(${count}, 26px)` }}>
            <span className="sticky left-0 z-10 border-b bg-card px-3 py-2 font-medium text-muted-foreground">Teammate</span>
            {dayList.map((d) => {
              const wk = [0, 6].includes(new Date(y, m, d).getDay());
              return <span key={d} className={`border-b py-2 text-center tabular-nums ${key(d) === today ? 'font-bold text-primary' : wk || holidays[key(d)] ? 'text-muted-foreground/50' : 'text-muted-foreground'}`}>{d}</span>;
            })}
            {people.map((name) => (
              <div key={name} className="contents">
                <span className="sticky left-0 z-10 flex items-center gap-2 border-b bg-card px-3 py-2 last:border-b-0">
                  <i className="grid size-6 shrink-0 place-content-center rounded-full bg-muted text-[9px] font-semibold not-italic">{initials(name)}</i>
                  <span className="truncate font-medium">{name}</span>
                </span>
                {dayList.map((d) => {
                  const k = key(d), wk = [0, 6].includes(new Date(y, m, d).getDay());
                  const r = !wk && live.find((x) => x.name === name && x.from <= k && k <= x.to);
                  const c = r && (COLOR[r.type] || '#737373');
                  return (
                    <span key={d} className={`border-b p-[3px] ${wk || holidays[k] ? 'bg-muted/50' : ''}`} title={r ? `${name}: ${r.type}, ${r.status.toLowerCase()}` : ''}>
                      {r && <i className="block h-full min-h-5 rounded-[4px]" style={{ background: r.status === 'Approved' ? c : `repeating-linear-gradient(135deg, ${c} 0 3px, ${c}33 3px 6px)` }} />}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        {Object.entries(COLOR).map(([t, c]) => <span key={t} className="flex items-center gap-1"><i className="size-2 rounded-full" style={{ background: c }} />{t}</span>)}
        <span className="flex items-center gap-1"><i className="h-2 w-4 rounded-sm" style={{ background: 'repeating-linear-gradient(135deg,#737373 0 3px,#73737333 3px 6px)' }} />Applied, not yet approved</span>
      </div>
    </div>
  );
}
