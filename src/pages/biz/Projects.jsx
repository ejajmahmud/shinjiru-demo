import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge, Ring, money, initials } from '../../components/kit-extras.jsx';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Progress } from '@/components/kit/progress';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Input } from '@/components/kit/input';
import { Avatar, AvatarFallback } from '@/components/kit/avatar';

export default function Projects() {
  const [d, setD] = useState(null);
  const [f, setF] = useState('All');
  useEffect(() => { api.biz.projects().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;
  const tasks = d.tasks.filter((t) => f === 'All' || t.status === f);
  const DAY = 86400000, start = new Date(new Date().toDateString()).getTime();
  const left = (date) => Math.ceil((new Date(`${date}T00:00:00`).getTime() - start) / DAY);
  const span = Math.max(30, ...d.projects.map((p) => left(p.due))) + 6;
  const tone = (p) => (p.status === 'On track' ? '#059669' : '#d97706');
  const allTasks = d.projects.reduce((t, p) => t + p.tasks, 0), allDone = d.projects.reduce((t, p) => t + p.done, 0);
  const STAT = { 'To do': '#a3a3a3', 'In progress': '#0284c7', Done: '#059669' };
  const mix = Object.keys(STAT).map((k) => ({ k, n: d.tasks.filter((t) => t.status === k).length })).filter((x) => x.n);
  const people = [...new Set(d.tasks.map((t) => t.assignee))].map((name) => ({ name, open: d.tasks.filter((t) => t.assignee === name && t.status !== 'Done').length, done: d.tasks.filter((t) => t.assignee === name && t.status === 'Done').length })).sort((a, b) => b.open - a.open);
  const loadMax = Math.max(1, ...people.map((p) => p.open + p.done));
  const months = []; for (let c = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1); (c.getTime() - start) / DAY < span; c = new Date(c.getFullYear(), c.getMonth() + 1, 1)) months.push({ label: c.toLocaleDateString('en-MY', { month: 'short' }), at: ((c.getTime() - start) / DAY / span) * 100 });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Projects" description="Active projects and their tasks" action="New project" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {d.projects.map((p) => (
          <Card key={p.id}>
            <CardHeader><CardDescription>{p.id} · due {p.due}</CardDescription><CardTitle className="text-base leading-snug">{p.name}</CardTitle></CardHeader>
            <CardContent className="flex items-center gap-3"><Ring value={p.progress} color={tone(p)} size={62} stroke={7}><span className="text-sm font-semibold tabular-nums">{p.progress}%</span></Ring><div className="text-xs text-muted-foreground"><p><b className="text-sm font-semibold text-foreground tabular-nums">{p.done}</b> of {p.tasks} tasks done</p><p className="mt-0.5" style={{ color: left(p.due) <= 7 ? '#dc2626' : undefined }}>{left(p.due) < 0 ? `${-left(p.due)} days late` : left(p.due) === 0 ? 'Due today' : `${left(p.due)} days left`}</p></div></CardContent>
            <CardFooter className="justify-between text-sm"><span className="text-muted-foreground">{p.owner}</span><StatusBadge>{p.status}</StatusBadge></CardFooter>
          </Card>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle>Delivery timeline</CardTitle><CardDescription>From today to each due date. The filled part is work done.</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            <div className="relative h-4 text-[11px] text-muted-foreground sm:ml-60"><span className="absolute left-0 font-semibold text-foreground">Today</span>{months.map((mo) => <span key={mo.label} className="absolute -translate-x-1/2" style={{ left: `${mo.at}%` }}>{mo.label}</span>)}</div>
            {d.projects.slice().sort((a, b) => a.due.localeCompare(b.due)).map((p) => {
              const w = Math.max(4, (Math.max(0, left(p.due)) / span) * 100);
              return (
                <div key={p.id} className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
                  <div className="flex items-baseline justify-between gap-3 sm:w-56 sm:shrink-0"><span className="truncate text-sm font-medium" title={p.name}>{p.name}</span><span className="shrink-0 text-xs font-semibold whitespace-nowrap tabular-nums">{p.due.slice(5)} · {p.progress}%</span></div>
                  <div className="relative h-7 w-full shrink-0 rounded-lg bg-muted/60 sm:w-auto sm:flex-1">
                    {months.map((mo) => <i key={mo.label} className="absolute inset-y-0 w-px bg-border" style={{ left: `${mo.at}%` }} />)}
                    <div className="absolute inset-y-1 left-0 overflow-hidden rounded-md" style={{ width: `${w}%`, background: `${tone(p)}33` }}><i className="block h-full" style={{ width: `${p.progress}%`, background: tone(p) }} /></div>
                  </div>
                </div>
              );
            })}
            <div className="flex gap-4 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[2px] bg-emerald-600" />On track</span><span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[2px] bg-amber-600" />At risk</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Workload</CardTitle><CardDescription>{allDone} of {allTasks} tasks done across all projects</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Listed tasks by status">{mix.map((x) => <span key={x.k} style={{ flex: x.n, background: STAT[x.k] }} />)}</div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">{mix.map((x) => <span key={x.k} className="flex items-center gap-1.5"><i className="size-2 rounded-full" style={{ background: STAT[x.k] }} />{x.k} <b className="font-semibold text-foreground tabular-nums">{x.n}</b></span>)}</div>
            </div>
            <div className="grid gap-2.5">
              {people.map((p) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className="grid size-7 shrink-0 place-content-center rounded-full bg-muted text-[10px] font-semibold">{initials(p.name)}</span>
                  <span className="w-24 truncate text-sm">{p.name}</span>
                  <span className="flex h-2.5 flex-1 gap-px overflow-hidden rounded-full bg-muted"><i className="bg-sky-600" style={{ width: `${(p.open / loadMax) * 100}%` }} /><i className="bg-emerald-600" style={{ width: `${(p.done / loadMax) * 100}%` }} /></span>
                  <span className="w-12 text-right text-xs text-muted-foreground tabular-nums">{p.open} open</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Tasks</CardTitle><CardDescription>{tasks.length} shown</CardDescription>
          <CardAction><Tabs value={f} onValueChange={setF}><TabsList>{['All', 'To do', 'In progress', 'Done'].map((x) => <TabsTrigger key={x} value={x}>{x}</TabsTrigger>)}</TabsList></Tabs></CardAction>
        </CardHeader>
        <CardContent><div className="overflow-hidden rounded-lg border"><Table>
          <TableHeader className="bg-muted"><TableRow><TableHead>Task</TableHead><TableHead>Project</TableHead><TableHead>Assignee</TableHead><TableHead>Due</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>
            {tasks.map((t) => (
              <TableRow key={t.id}><TableCell><div className="font-medium">{t.title}</div><div className="text-xs text-muted-foreground">{t.id}</div></TableCell><TableCell className="text-muted-foreground">{t.project}</TableCell><TableCell>{t.assignee}</TableCell><TableCell className="tabular-nums">{t.due}</TableCell>
                <TableCell><Badge variant={t.priority === 'Urgent' ? 'destructive' : t.priority === 'High' ? 'default' : 'secondary'}>{t.priority}</Badge></TableCell>
                <TableCell><StatusBadge>{t.status}</StatusBadge></TableCell></TableRow>
            ))}
          </TableBody>
        </Table></div></CardContent>
      </Card>
    </div>
  );
}

