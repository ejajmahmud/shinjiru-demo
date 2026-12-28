import { useEffect, useState } from 'react';
import { Plus, Server } from 'lucide-react';
import { api } from '../../api.js';
import { useToast } from '../../components/toast.jsx';
import { money } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Skeleton } from '@/components/kit/skeleton';

export default function Plans() {
  const [rows, setRows] = useState(null);
  const { toast } = useToast();
  useEffect(() => { api.reseller.plans().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Skeleton className="h-64 rounded-2xl" />;

  return (
    <>
      <Button size="lg" onClick={() => toast('New plan builder opened', { type: 'success' })}><Plus /> Create plan</Button>
      <p className="px-1 text-sm text-muted-foreground">White-label packages you sell under your own brand.</p>
      {rows.map((p) => {
        const margin = p.price - p.cost;
        return (
          <Card key={p.id} className={p.active ? '' : 'opacity-60'}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Server className="size-4 text-primary" />{p.name}<Badge variant={p.active ? 'default' : 'secondary'}>{p.active ? 'Active' : 'Disabled'}</Badge></CardTitle>
              <CardDescription>{p.disk} · {p.bandwidth}</CardDescription>
              <CardAction className="text-right"><p className="text-lg font-semibold tabular-nums">{money(p.price)}</p><p className="text-xs text-muted-foreground">per month</p></CardAction>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 rounded-xl border bg-muted/40 p-3 text-sm">
                <div><p className="text-xs text-muted-foreground">Your cost</p><p className="font-bold tabular-nums">{money(p.cost)}</p></div>
                <div><p className="text-xs text-muted-foreground">Margin</p><p className="font-bold text-emerald-600 tabular-nums">{Math.round((margin / p.price) * 100)}%</p></div>
                <div><p className="text-xs text-muted-foreground">Accounts</p><p className="font-bold tabular-nums">{p.accounts}</p></div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </>
  );
}

