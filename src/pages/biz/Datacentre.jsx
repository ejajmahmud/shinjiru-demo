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
import { HardDrive, Zap, Thermometer, LayoutGrid } from 'lucide-react';

export default function Datacentre() {
  const [d, setD] = useState(null);
  useEffect(() => { api.biz.datacentre().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;
  const freeU = d.racks.reduce((t, r) => t + (r.totalU - r.usedU), 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Datacentre" description={`${d.site} · rack space and power`} action="Allocate rack" />
      <StatGrid>
        <StatCard tone="primary" icon={HardDrive} label="Racks" value={d.racks.length} hint={`${d.racks.filter((r) => r.usedU === 0).length} unallocated`} />
        <StatCard icon={LayoutGrid} label="Free rack units" value={`${freeU} U`} />
        <StatCard icon={Zap} label="Power draw" value={`${d.powerKw} / ${d.powerCapKw} kW`} />
        <StatCard icon={Thermometer} label="Cold aisle" value={`${d.coolingC} °C`} />
      </StatGrid>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {d.racks.map((r) => (
          <Card key={r.id}>
            <CardHeader><CardTitle className="text-lg">Rack {r.id}</CardTitle><CardDescription>{r.customer}</CardDescription><CardAction><StatusBadge>{r.status}</StatusBadge></CardAction></CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2"><div className="flex justify-between text-sm"><span className="text-muted-foreground">Space</span><span className="font-semibold tabular-nums">{r.usedU} / {r.totalU} U</span></div><Progress value={(r.usedU / r.totalU) * 100} className="h-2" /></div>
              <div className="grid gap-2"><div className="flex justify-between text-sm"><span className="text-muted-foreground">Power</span><span className="font-semibold tabular-nums">{r.powerKw} / {r.capKw} kW</span></div><Progress value={(r.powerKw / r.capKw) * 100} className="h-2" /></div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

