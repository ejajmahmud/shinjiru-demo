import { useEffect, useState } from 'react';
import { Boxes, Server, Laptop, Wrench } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader, StatCard, StatGrid } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Badge } from '@/components/kit/badge';

export default function Assets() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.hr.assets().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Spinner />;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Assets" description="Servers, network gear and staff equipment" action="Register asset" />
      <StatGrid>
        <StatCard tone="primary" icon={Boxes} label="Total assets" value={rows.length} />
        <StatCard icon={Server} label="Servers and network" value={rows.filter((r) => r.category !== 'Laptop').length} />
        <StatCard icon={Laptop} label="Staff equipment" value={rows.filter((r) => r.category === 'Laptop').length} />
        <StatCard icon={Wrench} label="In repair" value={rows.filter((r) => r.status === 'Repair').length} />
      </StatGrid>
      <Card>
        <CardHeader><CardTitle>Asset register</CardTitle><CardDescription>{rows.filter((r) => r.warranty < today).length} out of warranty</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted"><TableRow><TableHead>Tag</TableHead><TableHead>Asset</TableHead><TableHead>Category</TableHead><TableHead>Location</TableHead><TableHead>Assigned to</TableHead><TableHead>Warranty</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.tag}>
                    <TableCell className="font-mono text-xs font-semibold">{r.tag}</TableCell>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell>{r.category}</TableCell>
                    <TableCell className="text-muted-foreground">{r.location}</TableCell>
                    <TableCell>{r.assignee}</TableCell>
                    <TableCell className={`tabular-nums ${r.warranty < today ? 'text-destructive' : ''}`}>{r.warranty}</TableCell>
                    <TableCell><Badge variant={r.status === 'In use' ? 'default' : r.status === 'Repair' ? 'destructive' : 'secondary'}>{r.status}</Badge></TableCell>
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

