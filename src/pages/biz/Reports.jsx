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
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { FileBarChart, Download } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/kit/chart';

const cfg = { revenue: { label: 'Revenue (k)', color: 'var(--chart-1)' }, cost: { label: 'Cost (k)', color: 'var(--chart-5)' } };

export default function Reports() {
  const [d, setD] = useState(null);
  const [area, setArea] = useState('All');
  const { toast } = useToast();
  useEffect(() => { api.biz.reports().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;
  const areas = ['All', ...new Set(d.catalogue.map((r) => r.area))];
  const list = d.catalogue.filter((r) => area === 'All' || r.area === area);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Reports" description="Company reports across every department" />
      <Card>
        <CardHeader><CardTitle>Revenue and cost by quarter</CardTitle><CardDescription>2026, MYR thousands</CardDescription></CardHeader>
        <CardContent>
          <ChartContainer config={cfg} className="aspect-auto h-64 w-full">
            <BarChart data={d.quarters}><CartesianGrid vertical={false} /><XAxis dataKey="q" tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} /><ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={6} /><Bar dataKey="cost" fill="var(--color-cost)" radius={6} /></BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Tabs value={area} onValueChange={setArea}><TabsList className="flex-wrap">{areas.map((a) => <TabsTrigger key={a} value={a}>{a}</TabsTrigger>)}</TabsList></Tabs>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {list.map((r) => (
          <Card key={r.id}>
            <CardHeader><div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-muted text-foreground"><FileBarChart className="size-5" /></div><CardTitle className="text-base leading-snug">{r.name}</CardTitle><CardDescription>{r.area} · last run {r.last}</CardDescription></CardHeader>
            <CardFooter><Button variant="outline" size="sm" onClick={() => toast(`"${r.name}" is being generated`, { type: 'success' })}><Download /> Generate</Button></CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

