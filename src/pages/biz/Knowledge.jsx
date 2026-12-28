import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, money, initials } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Progress } from '@/components/kit/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Input } from '@/components/kit/input';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';
import { Search, Eye } from 'lucide-react';

export default function Knowledge() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  useEffect(() => { api.biz.knowledge().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Spinner />;
  const cats = ['All', ...new Set(rows.map((r) => r.category))];
  const list = rows.filter((r) => (cat === 'All' || r.category === cat) && `${r.title} ${r.summary}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Knowledge base" description="Internal how-to articles for every team" action="New article" />
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm"><Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles…" className="bg-card pl-9" /></div>
        <Tabs value={cat} onValueChange={setCat}><TabsList className="flex-wrap">{cats.map((x) => <TabsTrigger key={x} value={x}>{x}</TabsTrigger>)}</TabsList></Tabs>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((a) => (
          <Card key={a.id}>
            <CardHeader><CardTitle className="text-base leading-snug">{a.title}</CardTitle><CardAction><Badge variant="secondary">{a.category}</Badge></CardAction></CardHeader>
            <CardContent className="text-sm text-muted-foreground">{a.summary}</CardContent>
            <CardFooter className="justify-between text-xs text-muted-foreground"><span>Updated {a.updated}</span><span className="inline-flex items-center gap-1"><Eye className="size-3.5" />{a.views.toLocaleString('en-MY')}</span></CardFooter>
          </Card>
        ))}
        {list.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted-foreground">No articles match.</p>}
      </div>
    </div>
  );
}

