import { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { api } from '../api.js';
import { SectionTitle, ListCard, ListRow, StatusBadge } from '../components/kit-extras.jsx';
import { Badge } from '@/components/kit/badge';
import { Skeleton } from '@/components/kit/skeleton';

export default function Domains() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.domains().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Skeleton className="h-56 rounded-2xl" />;
  if (rows.length === 0) return <p className="py-16 text-center text-sm text-muted-foreground">Domains you register or transfer to Shinjiru will appear here.</p>;

  return (
    <>
      <SectionTitle>{rows.length} domain{rows.length > 1 ? 's' : ''}</SectionTitle>
      <ListCard>
        {rows.map((d) => (
          <ListRow key={d.id} icon={Globe} title={d.domain}
            sub={<><StatusBadge>{d.status}</StatusBadge><span>Renews {d.nextduedate}</span></>}
            end={<Badge variant={d.autorenew ? 'default' : 'secondary'}>{d.autorenew ? 'Auto-renew' : 'Manual'}</Badge>} />
        ))}
      </ListCard>
    </>
  );
}

