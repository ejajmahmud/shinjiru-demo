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

export default function Performance() {
  const [d, setD] = useState(null);
  useEffect(() => { api.biz.performance().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;

  const STEPS = [['Not started', '#a3a3a3'], ['Self review', '#d97706'], ['Manager review', '#0284c7'], ['Completed', '#059669']];
  const RATE = [['Exceeds', '#059669'], ['Meets', '#0284c7'], ['Below', '#dc2626']];
  const n = (key, v) => d.people.filter((p) => p[key] === v).length;
  const rated = d.people.filter((p) => p.rating !== '—').length || 1;
  const daysLeft = Math.ceil((new Date(`${d.due}T00:00:00`) - new Date(new Date().toDateString())) / 86400000);
  const avgGoal = Math.round(d.people.reduce((t, p) => t + p.progress, 0) / d.people.length);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Performance" description={`${d.cycle} · due ${d.due}`} action="Start review" />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Cycle progress</CardTitle><CardDescription>{d.cycle}</CardDescription></CardHeader>
          <CardContent className="flex items-center gap-4">
            <Ring value={d.completed} total={d.total} color="#059669" size={104} stroke={10}><p className="text-2xl leading-none font-semibold tabular-nums">{d.completed}<span className="text-sm text-muted-foreground">/{d.total}</span></p><p className="mt-0.5 text-[10px] text-muted-foreground">completed</p></Ring>
            <div className="grid gap-1.5 text-sm">
              <p className={`font-semibold ${daysLeft <= 7 ? 'text-red-600' : ''}`}>{daysLeft < 0 ? `${-daysLeft} days past the deadline` : `${daysLeft} days to the deadline`}</p>
              <p className="text-muted-foreground">{d.total - d.completed} reviews still open</p>
              <p className="text-muted-foreground">Average goal progress {avgGoal}%</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Where reviews stand</CardTitle><CardDescription>The {d.people.length} reviews listed below, by stage</CardDescription></CardHeader>
          <CardContent className="grid gap-3">
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Reviews by stage">{STEPS.map(([k, c]) => (n('status', k) ? <span key={k} style={{ flex: n('status', k), background: c }} /> : null))}</div>
            {STEPS.map(([k, c], i) => <div key={k} className="flex items-center gap-2 text-sm"><span className="grid size-5 place-content-center rounded-full text-[10px] font-semibold text-white" style={{ background: c }}>{i + 1}</span><span className="text-muted-foreground">{k}</span><span className="ml-auto font-semibold tabular-nums">{n('status', k)}</span></div>)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Ratings so far</CardTitle><CardDescription>{rated} of {d.people.length} listed reviews have a rating</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            {RATE.map(([k, c]) => (
              <div key={k} className="grid gap-1.5">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">{k}</span><span className="font-semibold tabular-nums">{n('rating', k)}</span></div>
                <div className="h-2.5 rounded-full bg-muted"><div className="h-full rounded-full" style={{ width: `${(n('rating', k) / rated) * 100}%`, background: c }} /></div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Reviews</CardTitle></CardHeader>
        <CardContent><div className="overflow-hidden rounded-lg border"><Table>
          <TableHeader className="bg-muted"><TableRow><TableHead>Employee</TableHead><TableHead>Goals</TableHead><TableHead className="w-64">Goal progress (line marks 100%)</TableHead><TableHead>Rating</TableHead><TableHead>Stage</TableHead></TableRow></TableHeader>
          <TableBody>
            {d.people.map((p) => (
              <TableRow key={p.name}>
                <TableCell><div className="font-medium">{p.name}</div><div className="text-xs text-muted-foreground">{p.dept}</div></TableCell>
                <TableCell className="tabular-nums">{p.goals}</TableCell>
                <TableCell><div className="flex items-center gap-3"><div className="relative h-2.5 flex-1 rounded-full bg-muted" role="img" aria-label={`${p.progress}% of goals, target 100%`}><div className="h-full rounded-full" style={{ width: `${Math.min(100, (p.progress / 120) * 100)}%`, background: p.progress >= 100 ? '#059669' : p.progress >= 70 ? '#0284c7' : '#d97706' }} /><i className="absolute -inset-y-1 w-0.5 bg-foreground" style={{ left: `${(100 / 120) * 100}%` }} title="Target" /></div><span className="w-10 text-right text-xs font-semibold tabular-nums">{p.progress}%</span></div></TableCell>
                <TableCell>{p.rating === '—' ? <span className="text-muted-foreground">—</span> : <Badge variant={p.rating === 'Exceeds' ? 'default' : 'secondary'}>{p.rating}</Badge>}</TableCell>
                <TableCell><StatusBadge>{p.status}</StatusBadge></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table></div></CardContent>
      </Card>
    </div>
  );
}

