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

export default function Performance() {
  const [d, setD] = useState(null);
  useEffect(() => { api.biz.performance().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Performance" description={`${d.cycle} · due ${d.due}`} action="Start review" />
      <Card>
        <CardHeader><CardTitle>Cycle progress</CardTitle><CardDescription>{d.completed} of {d.total} reviews completed</CardDescription></CardHeader>
        <CardContent><Progress value={(d.completed / d.total) * 100} className="h-3" /></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Reviews</CardTitle></CardHeader>
        <CardContent><div className="overflow-hidden rounded-lg border"><Table>
          <TableHeader className="bg-muted"><TableRow><TableHead>Employee</TableHead><TableHead>Goals</TableHead><TableHead className="w-64">Goal progress</TableHead><TableHead>Rating</TableHead><TableHead>Stage</TableHead></TableRow></TableHeader>
          <TableBody>
            {d.people.map((p) => (
              <TableRow key={p.name}>
                <TableCell><div className="font-medium">{p.name}</div><div className="text-xs text-muted-foreground">{p.dept}</div></TableCell>
                <TableCell className="tabular-nums">{p.goals}</TableCell>
                <TableCell><div className="flex items-center gap-3"><Progress value={Math.min(100, p.progress)} className="h-2" /><span className="w-10 text-right text-xs tabular-nums">{p.progress}%</span></div></TableCell>
                <TableCell>{p.rating === '—' ? <span className="text-muted-foreground">—</span> : <Badge variant={p.rating === 'Exceeds' ? 'default' : 'secondary'}>{p.rating}</Badge>}</TableCell>
                <TableCell><StatusBadge>{p.status === 'Completed' ? 'Paid' : p.status === 'Not started' ? 'Closed' : 'Pending'}</StatusBadge> <span className="text-xs text-muted-foreground">{p.status}</span></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table></div></CardContent>
      </Card>
    </div>
  );
}

