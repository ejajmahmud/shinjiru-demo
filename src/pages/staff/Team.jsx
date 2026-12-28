import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader, StatusBadge, initials } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';

export default function Team() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.staff.team().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Spinner />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Team" description="Who is online and what they are handling" />
      <Card>
        <CardHeader><CardTitle>Team presence</CardTitle><CardDescription>{rows.length} staff online now</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted"><TableRow><TableHead>Staff</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead>Online for</TableHead><TableHead className="text-right">Open tickets</TableHead></TableRow></TableHeader>
              <TableBody>
                {rows.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell><div className="flex items-center gap-3"><Avatar className="size-8"><AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">{initials(m.name)}</AvatarFallback></Avatar><span className="font-medium">{m.name}</span></div></TableCell>
                    <TableCell className="text-muted-foreground">{m.role}</TableCell>
                    <TableCell><StatusBadge>Active</StatusBadge></TableCell>
                    <TableCell className="tabular-nums text-muted-foreground">{m.since}</TableCell>
                    <TableCell className="text-right tabular-nums">{m.tickets}</TableCell>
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

