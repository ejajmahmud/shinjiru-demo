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
import { Briefcase, Users, CalendarCheck, FileSignature } from 'lucide-react';

export default function Recruitment() {
  const [d, setD] = useState(null);
  useEffect(() => { api.biz.recruitment().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;
  const count = (k) => d.stages.find((s) => s.key === k)?.people.length || 0;
  const TONE = ['#231f20', '#7f1d1d', '#b91c1c', '#e62025'];
  const stageMax = Math.max(1, ...d.stages.map((st) => st.people.length));
  const avg = (st) => (st.people.length ? Math.round(st.people.reduce((t, p) => t + p.days, 0) / st.people.length) : 0);
  const dayMax = Math.max(1, ...d.stages.map(avg));
  const appMax = Math.max(1, ...d.openings.map((o) => o.applicants));
  const age = (date) => Math.max(0, Math.round((new Date(new Date().toDateString()) - new Date(`${date}T00:00:00`)) / 86400000));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Recruitment" description="Open roles and the candidate pipeline" action="Post a job" />
      <StatGrid>
        <StatCard tone="primary" icon={Briefcase} label="Open roles" value={d.openings.length} />
        <StatCard icon={Users} label="Applicants" value={d.openings.reduce((t, o) => t + o.applicants, 0)} />
        <StatCard icon={CalendarCheck} label="In interview" value={count('interview')} />
        <StatCard icon={FileSignature} label="Offers out" value={count('offer')} />
      </StatGrid>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Hiring funnel</CardTitle><CardDescription>Candidates in each stage now</CardDescription></CardHeader>
          <CardContent className="grid gap-1.5">
            {d.stages.map((st, i) => (
              <div key={st.key} className="mx-auto flex h-11 items-center justify-between gap-3 rounded-xl px-4 text-white" style={{ width: `${Math.max(48, 100 - i * 15)}%`, background: TONE[i % TONE.length] }}>
                <span className="truncate text-sm font-medium">{st.label}</span><span className="text-sm font-semibold tabular-nums">{st.people.length}</span>
              </div>
            ))}
            <p className="mt-2 text-center text-xs text-muted-foreground">Widths show the stage order, not the counts.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Time in stage</CardTitle><CardDescription>Average days candidates have waited</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            {d.stages.map((st) => { const v = avg(st), slow = v > 7; return (
              <div key={st.key} className="grid gap-1.5">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">{st.label}</span><span className={`font-semibold tabular-nums ${slow ? 'text-amber-700' : ''}`}>{v} days</span></div>
                <div className="h-2.5 rounded-full bg-muted"><div className={`h-full rounded-full ${slow ? 'bg-amber-500' : 'bg-emerald-600'}`} style={{ width: `${(v / dayMax) * 100}%` }} /></div>
              </div>
            ); })}
            <p className="text-xs text-muted-foreground">Amber means more than a week.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Applicants by role</CardTitle><CardDescription>With days since the role was posted</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            {d.openings.slice().sort((a, b) => b.applicants - a.applicants).map((o) => (
              <div key={o.id} className="grid gap-1.5">
                <div className="flex justify-between gap-3 text-sm"><span className="truncate text-muted-foreground">{o.title}</span><span className="shrink-0 font-semibold tabular-nums">{o.applicants}</span></div>
                <div className="h-2.5 rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(o.applicants / appMax) * 100}%` }} /></div>
                <p className="text-xs text-muted-foreground">{o.dept} · open {age(o.posted)} days · {(o.applicants / Math.max(1, age(o.posted))).toFixed(1)} a day</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {d.stages.map((st) => (
          <Card key={st.key} className="min-w-0 bg-muted/40">
            <CardHeader><CardTitle className="flex items-center gap-2 text-base">{st.label}<Badge variant="secondary">{st.people.length}</Badge></CardTitle></CardHeader>
            <CardContent className="grid min-w-0 gap-3">
              {st.people.map((p) => (
                <div key={p.name} className="flex min-w-0 items-center gap-3 rounded-xl border bg-card p-3 shadow-xs">
                  <Avatar className="size-9"><AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">{initials(p.name)}</AvatarFallback></Avatar>
                  <div className="min-w-0"><p className="truncate text-sm font-semibold">{p.name}</p><p className="truncate text-xs text-muted-foreground">{p.role}</p></div>
                  <span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${p.days > 7 ? 'bg-amber-100 text-amber-800' : 'bg-muted text-muted-foreground'}`}>{p.days}d</span>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>Open roles</CardTitle></CardHeader>
        <CardContent><div className="overflow-hidden rounded-lg border"><Table>
          <TableHeader className="bg-muted"><TableRow><TableHead>Role</TableHead><TableHead>Department</TableHead><TableHead>Type</TableHead><TableHead>Posted</TableHead><TableHead className="text-right">Applicants</TableHead></TableRow></TableHeader>
          <TableBody>{d.openings.map((o) => (<TableRow key={o.id}><TableCell className="font-medium">{o.title}</TableCell><TableCell>{o.dept}</TableCell><TableCell>{o.type}</TableCell><TableCell className="tabular-nums">{o.posted}</TableCell><TableCell className="text-right tabular-nums">{o.applicants}</TableCell></TableRow>))}</TableBody>
        </Table></div></CardContent>
      </Card>
    </div>
  );
}

