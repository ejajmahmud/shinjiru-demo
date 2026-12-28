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

export default function Projects() {
  const [d, setD] = useState(null);
  const [f, setF] = useState('All');
  useEffect(() => { api.biz.projects().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;
  const tasks = d.tasks.filter((t) => f === 'All' || t.status === f);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Projects" description="Active projects and their tasks" action="New project" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {d.projects.map((p) => (
          <Card key={p.id}>
            <CardHeader><CardDescription>{p.id} · due {p.due}</CardDescription><CardTitle className="text-base leading-snug">{p.name}</CardTitle></CardHeader>
            <CardContent className="grid gap-2"><Progress value={p.progress} className="h-2" /><div className="flex justify-between text-xs text-muted-foreground"><span>{p.done} of {p.tasks} tasks</span><span className="tabular-nums">{p.progress}%</span></div></CardContent>
            <CardFooter className="justify-between text-sm"><span className="text-muted-foreground">{p.owner}</span><StatusBadge>{p.status === 'On track' ? 'Active' : 'At risk'}</StatusBadge></CardFooter>
          </Card>
        ))}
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
                <TableCell><StatusBadge>{t.status === 'Done' ? 'Paid' : t.status === 'In progress' ? 'Pending' : 'Closed'}</StatusBadge> <span className="text-xs text-muted-foreground">{t.status}</span></TableCell></TableRow>
            ))}
          </TableBody>
        </Table></div></CardContent>
      </Card>
    </div>
  );
}

