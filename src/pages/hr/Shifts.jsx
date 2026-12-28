import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Badge } from '@/components/kit/badge';

const STYLE = { M: 'bg-amber-100 text-amber-800', A: 'bg-sky-100 text-sky-800', N: 'bg-indigo-100 text-indigo-800', O: 'bg-muted text-muted-foreground' };

export default function Shifts() {
  const [d, setD] = useState(null);
  useEffect(() => { api.hr.shifts().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;
  const slot = Object.fromEntries(d.slots.map((s) => [s.key, s]));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Shift roster" description="This week's 24/7 cover for support and infrastructure" action="Assign shift" />
      <div className="flex flex-wrap gap-2">
        {d.slots.map((s) => <Badge key={s.key} variant="outline" className="gap-2 py-1"><span className={`size-2.5 rounded-full ${STYLE[s.key].split(' ')[0]}`} />{s.label}{s.time && ` · ${s.time}`}</Badge>)}
      </div>
      <Card>
        <CardHeader><CardTitle>Weekly roster</CardTitle><CardDescription>{d.roster.length} staff on rotation</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted"><TableRow><TableHead>Staff</TableHead>{d.days.map((x) => <TableHead key={x} className="text-center">{x}</TableHead>)}</TableRow></TableHeader>
              <TableBody>
                {d.roster.map((r) => (
                  <TableRow key={r.name}>
                    <TableCell><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.role}</div></TableCell>
                    {r.week.map((k, i) => <TableCell key={i} className="text-center"><span className={`inline-block min-w-20 rounded-md px-2 py-1 text-xs font-semibold ${STYLE[k]}`}>{slot[k]?.label}</span></TableCell>)}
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

