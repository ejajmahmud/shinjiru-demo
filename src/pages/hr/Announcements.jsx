import { useEffect, useState } from 'react';
import { Pin } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';

export default function Announcements() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.hr.announcements().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Spinner />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Announcements" description="Company-wide notices" action="Post announcement" />
      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map((a) => (
          <Card key={a.id} className={a.pinned ? 'border-primary/40' : ''}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">{a.pinned && <Pin className="size-4 text-primary" />}{a.title}</CardTitle>
              <CardDescription>{a.by} · {a.date}</CardDescription>
              <CardAction><Badge variant="secondary">{a.tag}</Badge></CardAction>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground">{a.body}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

