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

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Recruitment" description="Open roles and the candidate pipeline" action="Post a job" />
      <StatGrid>
        <StatCard tone="primary" icon={Briefcase} label="Open roles" value={d.openings.length} />
        <StatCard icon={Users} label="Applicants" value={d.openings.reduce((t, o) => t + o.applicants, 0)} />
        <StatCard icon={CalendarCheck} label="In interview" value={count('interview')} />
        <StatCard icon={FileSignature} label="Offers out" value={count('offer')} />
      </StatGrid>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {d.stages.map((st) => (
          <Card key={st.key} className="min-w-0 bg-muted/40">
            <CardHeader><CardTitle className="flex items-center gap-2 text-base">{st.label}<Badge variant="secondary">{st.people.length}</Badge></CardTitle></CardHeader>
            <CardContent className="grid min-w-0 gap-3">
              {st.people.map((p) => (
                <div key={p.name} className="flex min-w-0 items-center gap-3 rounded-xl border bg-card p-3 shadow-xs">
                  <Avatar className="size-9"><AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">{initials(p.name)}</AvatarFallback></Avatar>
                  <div className="min-w-0"><p className="truncate text-sm font-semibold">{p.name}</p><p className="truncate text-xs text-muted-foreground">{p.role} · {p.days}d in stage</p></div>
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

