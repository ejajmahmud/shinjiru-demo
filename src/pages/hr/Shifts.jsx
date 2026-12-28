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
  const work = d.slots.filter((x) => x.key !== 'O');
  const cover = (k, i) => d.roster.filter((r) => r.week[i] === k);
  const gaps = work.reduce((t, x) => t + d.days.filter((_, i) => cover(x.key, i).length === 0).length, 0);
  const TINT = ['bg-red-100 text-red-700 ring-1 ring-red-300', 'bg-emerald-100 text-emerald-800', 'bg-emerald-300 text-emerald-950', 'bg-emerald-500 text-white'];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Shift roster" description="This week's 24/7 cover for support and infrastructure" action="Assign shift" />
      <div className="flex flex-wrap gap-2">
        {d.slots.map((s) => <Badge key={s.key} variant="outline" className="gap-2 py-1"><span className={`size-2.5 rounded-full ${STYLE[s.key].split(' ')[0]}`} />{s.label}{s.time && ` · ${s.time}`}</Badge>)}
      </div>
      <Card>
        <CardHeader><CardTitle>Cover this week</CardTitle><CardDescription>People on each shift, each day. {gaps === 0 ? 'Every shift is covered.' : `${gaps} shift${gaps === 1 ? ' has' : 's have'} nobody assigned.`}</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="grid min-w-[560px] gap-1.5 text-sm" style={{ gridTemplateColumns: `150px repeat(${d.days.length}, minmax(0, 1fr))` }}>
              <span />{d.days.map((x) => <span key={x} className="text-center text-xs font-medium text-muted-foreground">{x}</span>)}
              {work.map((x) => (
                <div key={x.key} className="contents">
                  <span className="self-center"><span className="font-medium">{x.label}</span><span className="block text-xs text-muted-foreground">{x.time}</span></span>
                  {d.days.map((day, i) => { const who = cover(x.key, i); return <span key={day} title={who.length ? who.map((r) => r.name).join(', ') : 'Nobody assigned'} className={`grid h-12 place-content-center rounded-lg text-base font-semibold tabular-nums ${TINT[Math.min(who.length, 3)]}`}>{who.length || '!'}</span>; })}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><i className="size-3 rounded bg-red-100 ring-1 ring-red-300" />No cover</span><span className="flex items-center gap-1.5"><i className="size-3 rounded bg-emerald-100" />1 person</span><span className="flex items-center gap-1.5"><i className="size-3 rounded bg-emerald-300" />2 people</span><span className="flex items-center gap-1.5"><i className="size-3 rounded bg-emerald-500" />3 or more</span></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Weekly roster</CardTitle><CardDescription>{d.roster.length} staff on rotation</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted"><TableRow><TableHead>Staff</TableHead>{d.days.map((x) => <TableHead key={x} className="text-center">{x}</TableHead>)}<TableHead className="text-right">Hours</TableHead></TableRow></TableHeader>
              <TableBody>
                {d.roster.map((r) => (
                  <TableRow key={r.name}>
                    <TableCell><div className="font-medium">{r.name}</div><div className="text-xs text-muted-foreground">{r.role}</div></TableCell>
                    {r.week.map((k, i) => <TableCell key={i} className="text-center"><span className={`inline-block min-w-20 rounded-md px-2 py-1 text-xs font-semibold ${STYLE[k]}`}>{slot[k]?.label}</span></TableCell>)}
                    <TableCell className="text-right"><span className="font-semibold tabular-nums">{r.week.filter((k) => k !== 'O').length * 8}</span><span className="ml-2 inline-block h-1.5 w-14 rounded-full bg-muted align-middle"><i className="block h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (r.week.filter((k) => k !== 'O').length * 8 / 48) * 100)}%` }} /></span></TableCell>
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

