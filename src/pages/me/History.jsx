import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Card, CardContent } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';
import { Skeleton } from '@/components/kit/skeleton';

const TONE = { 'On time': 'bg-emerald-50 text-emerald-700 border-emerald-200', Late: 'bg-amber-50 text-amber-700 border-amber-200', Leave: 'bg-sky-50 text-sky-700 border-sky-200', Holiday: 'bg-muted text-muted-foreground', Today: 'bg-muted text-muted-foreground', Absent: 'bg-red-50 text-red-700 border-red-200' };

export default function MeHistory() {
  const [h, setH] = useState(null);
  useEffect(() => { api.hr.history().then(setH).catch(() => setH(null)); }, []);
  if (!h) return (<><Skeleton className="h-8 w-40 rounded-lg" /><Skeleton className="h-20 rounded-2xl" /><Skeleton className="h-96 rounded-2xl" /></>);

  return (
    <>
      <p className="text-2xl font-semibold tracking-tight">{h.month}</p>
      <div className="grid grid-cols-3 gap-3">
        {[[h.onTime, 'On time'], [h.late, 'Late / early'], [h.leave, 'Leave']].map(([v, l]) => (
          <Card key={l} className="gap-0 py-4"><CardContent className="px-4"><p className="text-2xl font-semibold tabular-nums">{v}</p><p className="text-xs text-muted-foreground">{l}</p></CardContent></Card>
        ))}
      </div>
      <Card className="gap-0 overflow-hidden py-0">
        {h.days.map((d) => (
          <div key={d.date} className="flex items-center gap-4 border-b px-4 py-3 last:border-b-0">
            <div className="w-9 text-center"><p className="text-lg leading-none font-semibold tabular-nums">{d.day}</p><p className="mt-1 text-[10px] font-medium text-muted-foreground">{d.dow}</p></div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium tabular-nums">{d.in ? `${d.in} – ${d.out}` : d.label}</p>
              {d.place && <p className="text-xs text-muted-foreground">{d.place}</p>}
            </div>
            <Badge variant="outline" className={TONE[d.status]}>{d.status === 'Today' ? 'Today' : d.status}</Badge>
          </div>
        ))}
      </Card>
      <p className="px-1 text-xs text-muted-foreground">The same record HR sees. Late and early-out follow your working hours.</p>
    </>
  );
}

