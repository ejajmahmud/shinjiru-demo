// Marketing department: web services revenue, new projects this month and the
// tracking of every project by designer.
import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { PageHeader, StatusBadge } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Progress } from '@/components/kit/progress';

const rm = (n) => (n == null ? '-' : 'MYR ' + Number(n).toLocaleString('en-MY', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }));
const open = (p) => p.status === 'Active' || p.status === 'On hold';
const TONE = { Active: 'bg-emerald-100 text-emerald-800', 'On hold': 'bg-amber-100 text-amber-800', Completed: 'bg-muted text-muted-foreground', Dead: 'bg-red-100 text-red-800' };

export default function WebProjects() {
  const [d, setD] = useState(null); const [who, setWho] = useState('all'); const [show, setShow] = useState('open');
  useEffect(() => { api.staff.web().then(setD).catch(() => setD(false)); }, []);
  if (d === null) return <Spinner />;
  if (!d) return <p className="text-sm text-muted-foreground">Web projects could not be loaded.</p>;
  const all = d.designers.flatMap((x) => x.projects.map((p) => ({ ...p, designer: x.name })));
  const rows = all.filter((p) => (who === 'all' || p.designer === who) && (show === 'all' || (show === 'open' ? open(p) : !open(p))));
  const openAll = all.filter(open); const max = Math.max(...d.revenue.products.map((p) => p.value), 1);
  const stats = [['Open projects', openAll.length, `${all.length - openAll.length} completed or closed`], ['Value in progress', rm(openAll.reduce((n, p) => n + (p.amount || 0), 0)), 'Across open projects'],
    [`New in ${d.fresh.month.split(' ')[0]}`, `${d.fresh.total} of ${d.fresh.target}`, `+${d.fresh.change} this week`], [`${d.revenue.period} collected`, rm(d.revenue.collected), `${rm(d.revenue.aboveTarget)} above target`]];
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Web projects" description="Web design, programming, SEO and creative work run by Marketing" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([l, v, sub]) => <Card key={l}><CardHeader><CardDescription>{l}</CardDescription><CardTitle className="text-2xl tabular-nums">{v}</CardTitle></CardHeader><CardContent className="text-sm text-muted-foreground">{sub}</CardContent></Card>)}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.1fr_1fr]">
        <Card>
          <CardHeader><CardTitle>{d.revenue.period} revenue by product</CardTitle><CardDescription>Collected, in MYR</CardDescription></CardHeader>
          <CardContent className="grid gap-3">
            {d.revenue.products.map((p) => (
              <div key={p.name} className="grid grid-cols-[150px_1fr_110px] items-center gap-3 text-sm"><span className="font-medium">{p.name}</span><Progress value={(p.value / max) * 100} /><span className="text-right tabular-nums">{p.value ? rm(p.value) : '-'}</span></div>))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>New projects, {d.fresh.month}</CardTitle><CardDescription>{d.fresh.week}. Target {d.fresh.target} projects.</CardDescription></CardHeader>
          <CardContent className="grid gap-4">
            <div><Progress value={(d.fresh.total / d.fresh.target) * 100} /><p className="mt-2 text-sm text-muted-foreground">{d.fresh.total} signed, {d.fresh.target - d.fresh.total} to go.</p></div>
            <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Signed</TableHead><TableHead>Website</TableHead><TableHead>Designer</TableHead><TableHead>Account manager</TableHead></TableRow></TableHeader>
              <TableBody>{d.fresh.projects.map((p) => <TableRow key={p.domain}><TableCell className="tabular-nums">{new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</TableCell><TableCell className="font-medium">{p.domain}</TableCell><TableCell>{p.designer}</TableCell><TableCell>{p.manager}</TableCell></TableRow>)}</TableBody></Table></div>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle>By designer</CardTitle><CardDescription>Open and finished projects for each person</CardDescription></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {d.designers.map((x) => { const o = x.projects.filter(open); return (
            <button type="button" key={x.name} onClick={() => setWho(who === x.name ? 'all' : x.name)} className={`rounded-2xl border p-4 text-left transition ${who === x.name ? 'border-primary bg-primary/5' : 'hover:bg-accent'}`}>
              <div className="flex items-baseline justify-between"><p className="font-semibold">{x.name}</p><p className="text-sm text-muted-foreground tabular-nums">{o.length} open</p></div>
              <Progress className="mt-3" value={((x.projects.length - o.length) / x.projects.length) * 100} />
              <p className="mt-2 text-xs text-muted-foreground">{x.projects.length - o.length} of {x.projects.length} finished. {rm(o.reduce((n, p) => n + (p.amount || 0), 0))} in progress.</p>
            </button>); })}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>{who === 'all' ? 'All projects' : `${who}'s projects`}</CardTitle><CardDescription>{rows.length} shown</CardDescription>
          <Tabs value={show} onValueChange={setShow} className="mt-2"><TabsList><TabsTrigger value="open">Open</TabsTrigger><TabsTrigger value="done">Finished</TabsTrigger><TabsTrigger value="all">All</TabsTrigger></TabsList></Tabs></CardHeader>
        <CardContent><div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead>Website</TableHead><TableHead>Designer</TableHead><TableHead>Started</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Value</TableHead></TableRow></TableHeader>
          <TableBody>{rows.map((p, i) => <TableRow key={p.designer + p.domain + i}><TableCell className="font-medium">{p.domain}{p.kind ? <span className="ml-2 text-xs text-muted-foreground">{p.kind}</span> : null}{p.note ? <span className="ml-2 text-xs text-muted-foreground">{p.note}</span> : null}</TableCell><TableCell>{p.designer}</TableCell><TableCell className="tabular-nums">{p.started || '-'}</TableCell>
            <TableCell><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[p.status]}`}>{p.status}</span></TableCell><TableCell className="text-right tabular-nums">{rm(p.amount)}</TableCell></TableRow>)}</TableBody></Table></div></CardContent>
      </Card>
    </div>
  );
}
