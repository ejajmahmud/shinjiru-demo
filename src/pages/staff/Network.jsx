import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader, StatusBadge } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Progress } from '@/components/kit/progress';

// 30 daily marks per node. Sample pattern derived from the node's uptime figure.
function days(n) {
  const bad = n.uptime >= 99.99 ? 0 : n.uptime >= 99.9 ? 1 : 3;
  const seed = n.id.split('').reduce((t, c) => t + c.charCodeAt(0), 0);
  return Array.from({ length: 30 }, (_, i) => (bad && [(seed + 3) % 30, (seed * 7) % 30, (seed * 11 + 5) % 30].slice(0, bad).includes(i) ? (n.status === 'Degraded' && i > 24 ? 'warn' : 'blip') : 'ok'));
}
const MARK = { ok: 'bg-emerald-500', blip: 'bg-amber-400', warn: 'bg-red-500' };

export default function Network() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.staff.network().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Spinner />;
  const ok = rows.filter((n) => n.status === 'Operational').length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Network status" description="Node health across the hosting fleet" />
      <Card>
        <CardHeader><CardTitle>Uptime, last 30 days</CardTitle><CardDescription>One mark per day. Green is fully up, amber had a brief interruption, red was degraded.</CardDescription></CardHeader>
        <CardContent className="grid gap-4">
          {rows.map((n) => (
            <div key={n.id} className="grid items-center gap-2 sm:grid-cols-[160px_1fr_70px]">
              <div><p className="text-sm font-medium">{n.node}</p><p className="truncate text-xs text-muted-foreground">{n.host}</p></div>
              <div className="flex gap-[3px]">{days(n).map((x, i) => <span key={i} className={`h-8 flex-1 rounded-[3px] ${MARK[x]}`} title={`Day ${i + 1}`} />)}</div>
              <p className="text-sm font-semibold tabular-nums sm:text-right">{n.uptime.toFixed(2)}%</p>
            </div>
          ))}
          <div className="flex justify-between text-xs text-muted-foreground sm:pl-[168px] sm:pr-[78px]"><span>30 days ago</span><span>Today</span></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Infrastructure</CardTitle><CardDescription>{ok} of {rows.length} nodes operational</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted"><TableRow><TableHead>Node</TableHead><TableHead>Host</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Uptime (30d)</TableHead><TableHead className="w-56">Load</TableHead></TableRow></TableHeader>
              <TableBody>
                {rows.map((n) => (
                  <TableRow key={n.id}>
                    <TableCell className="font-medium">{n.node}</TableCell>
                    <TableCell className="text-muted-foreground">{n.host}</TableCell>
                    <TableCell><StatusBadge>{n.status}</StatusBadge></TableCell>
                    <TableCell className="text-right tabular-nums">{n.uptime.toFixed(2)}%</TableCell>
                    <TableCell><div className="flex items-center gap-3"><Progress value={Math.min(100, n.load * 100)} className="h-2" /><span className="w-10 text-right text-xs tabular-nums text-muted-foreground">{n.load.toFixed(2)}</span></div></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


