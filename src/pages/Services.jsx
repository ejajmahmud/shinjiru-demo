import { useEffect, useState } from 'react';
import { Server } from 'lucide-react';
import { api } from '../api.js';
import { SectionTitle, ListCard, ListRow, StatusBadge, money } from '../components/kit-extras.jsx';
import { Skeleton } from '@/components/kit/skeleton';

export default function Services() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.services().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Skeleton className="h-56 rounded-2xl" />;
  if (rows.length === 0) return <p className="py-16 text-center text-sm text-muted-foreground">Your hosting, VPS and email plans will appear here.</p>;

  return (
    <>
      <SectionTitle>{rows.length} service{rows.length > 1 ? 's' : ''}</SectionTitle>
      <ListCard>
        {rows.map((s) => (
          <ListRow key={s.id} icon={Server} title={s.name}
            sub={<><StatusBadge>{s.status}</StatusBadge>{s.domain && <span>{s.domain}</span>}</>}
            end={<><span className="font-bold tabular-nums">{money(s.amount)}</span><span className="text-xs text-muted-foreground">{s.billingcycle} · {s.nextduedate}</span></>} />
        ))}
      </ListCard>
    </>
  );
}

