import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader, StatusBadge } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Progress } from '@/components/kit/progress';

export default function Network() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.staff.network().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Spinner />;
  const ok = rows.filter((n) => n.status === 'Operational').length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Network status" description="Node health across the hosting fleet" />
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

