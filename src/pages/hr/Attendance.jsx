import { useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { MapPin, LogIn, LogOut, Loader2, Users, Clock, UserX, Navigation } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, StatCard, StatGrid, StatusBadge } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/kit/table';
import { Button } from '@/components/kit/button';
import { Badge } from '@/components/kit/badge';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/kit/chart';
import MapView from '../../components/MapView.jsx';
import { initials } from '../../components/kit-extras.jsx';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Ask the browser for the device position.
function locate() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('This device has no location service.'));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
      (e) => reject(new Error(e.code === 1 ? 'Location permission was denied. Allow it to clock in.' : 'Could not get your location. Try again.')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  });
}

function Stamp({ label, rec }) {
  return (
    <div className="rounded-xl border bg-muted/40 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold tabular-nums">{rec?.time || '—'}</p>
      {rec && (
        <div className="mt-2 grid gap-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Navigation className="size-3" />{rec.lat.toFixed(5)}, {rec.lng.toFixed(5)} (±{rec.accuracy} m)</span>
          <span>{rec.place}{rec.distanceM != null && ` · ${rec.distanceM >= 1000 ? `${(rec.distanceM / 1000).toFixed(1)} km` : `${rec.distanceM} m`} away`}</span>
          <Badge variant={rec.inside ? 'default' : 'secondary'} className="w-fit">{rec.inside == null ? 'No geofence' : rec.inside ? 'Inside geofence' : 'Outside geofence'}</Badge>
        </div>
      )}
    </div>
  );
}

export default function Attendance() {
  const [d, setD] = useState(null);
  const [busy, setBusy] = useState('');
  const [focus, setFocus] = useState(null);
  const { toast } = useToast();
  useEffect(() => { api.hr.attendance().then(setD).catch(() => setD(null)); }, []);
  if (!d) return <Spinner />;

  async function clock(type) {
    setBusy(type);
    try {
      const pos = await locate();
      const r = await api.hr.clock({ type, place: d.office.name, ...pos });
      setD((x) => ({ ...x, me: r.me }));
      const rec = r.me[type];
      toast(`${rec.place} · ${rec.inside ? 'inside' : 'outside'} the geofence, ${rec.distanceM} m away`, { type: 'success', title: `Clocked ${type} at ${rec.time}` });
    } catch (e) {
      toast(e.message, { type: 'error', title: 'Clock-in not recorded' });
    } finally { setBusy(''); }
  }

  const present = d.log.filter((r) => r.in).length;
  const points = [
    ...d.log.filter((r) => r.lat).map((r) => ({ lat: r.lat, lng: r.lng, label: initials(r.name), tone: r.status === 'Late' ? 'warn' : 'ok', title: `${r.name} · in ${r.in} · ${r.where}` })),
    ...(d.me.in ? [{ lat: d.me.in.lat, lng: d.me.in.lng, label: 'You', tone: 'me', title: `You · in ${d.me.in.time}` }] : []),
  ];
  const series = d.trend.map((v, i) => ({ day: DAYS[i], rate: v }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Attendance" description="Clock in with your location and see who is in today" />

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><MapPin className="size-5 text-primary" /> My attendance today</CardTitle>
            <CardDescription>{d.locations.length} work locations · clocking in here records {d.office.name}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Stamp label="Clock in" rec={d.me.in} />
            <Stamp label="Clock out" rec={d.me.out} />
          </CardContent>
          <CardFooter className="flex-wrap gap-3">
            <Button size="lg" disabled={!!busy || !!d.me.in} onClick={() => clock('in')}>{busy === 'in' ? <Loader2 className="animate-spin" /> : <LogIn />} Clock in</Button>
            <Button size="lg" variant="outline" disabled={!!busy || !d.me.in || !!d.me.out} onClick={() => clock('out')}>{busy === 'out' ? <Loader2 className="animate-spin" /> : <LogOut />} Clock out</Button>
            <p className="text-xs text-muted-foreground">Your browser will ask to share your location. It is used only to record this clock-in.</p>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader><CardTitle>Attendance rate</CardTitle><CardDescription>Last 7 days</CardDescription></CardHeader>
          <CardContent>
            <ChartContainer config={{ rate: { label: 'Present %', color: 'var(--chart-1)' } }} className="aspect-auto h-44 w-full">
              <AreaChart data={series}><CartesianGrid vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={6} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Area dataKey="rate" type="natural" stroke="var(--color-rate)" strokeWidth={2} fill="var(--color-rate)" fillOpacity={0.15} /></AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Work locations</CardTitle><CardDescription>Each red circle is a location's geofence. Pick a location to zoom to it. Green is on time, amber is late, red is you.</CardDescription></CardHeader>
        <CardContent><div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {d.locations.map((l) => {
              const here = d.log.filter((r) => r.site === l.id && r.in && !r.out).length;
              const on = focus === l.id;
              return (
                <button key={l.id} disabled={l.lat == null} onClick={() => setFocus(on ? null : l.id)}
                  className={`rounded-xl border p-3 text-left transition-colors ${on ? 'border-primary bg-primary/5' : 'hover:bg-accent'} disabled:hover:bg-transparent`}>
                  <p className="truncate text-sm font-medium">{l.name}</p>
                  <p className="text-xs text-muted-foreground">{l.kind}{l.radiusM ? ` · ${l.radiusM} m` : ''}</p>
                  <p className="mt-2 text-2xl font-semibold tabular-nums">{here}<span className="ml-1 text-xs font-normal text-muted-foreground">on site now</span></p>
                </button>
              );
            })}
          </div>
          <MapView sites={d.locations} points={points} focus={focus} height={400} /></CardContent>
      </Card>

      <StatGrid>
        <StatCard tone="primary" icon={Users} label="Present today" value={`${present} / ${d.log.length}`} />
        <StatCard icon={Clock} label="Late" value={d.log.filter((r) => r.status === 'Late').length} />
        <StatCard icon={MapPin} label="Working from home" value={d.log.filter((r) => r.site === 'wfh').length} />
        <StatCard icon={UserX} label="Absent or on leave" value={d.log.filter((r) => !r.in).length} />
      </StatGrid>

      <Card>
        <CardHeader><CardTitle>Today's log</CardTitle><CardDescription>Clock-in time, work location and distance from its centre</CardDescription></CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted"><TableRow><TableHead>Staff</TableHead><TableHead>Department</TableHead><TableHead>In</TableHead><TableHead>Out</TableHead><TableHead>Place</TableHead><TableHead className="text-right">Distance</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {d.log.map((r) => (
                  <TableRow key={r.name}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell className="text-muted-foreground">{r.dept}</TableCell>
                    <TableCell className="tabular-nums">{r.in || '—'}</TableCell>
                    <TableCell className="tabular-nums">{r.out || '—'}</TableCell>
                    <TableCell>{r.where}</TableCell>
                    <TableCell className="text-right tabular-nums">{r.distanceM == null ? '—' : r.distanceM >= 1000 ? `${(r.distanceM / 1000).toFixed(1)} km` : `${r.distanceM} m`}</TableCell>
                    <TableCell><StatusBadge>{r.status}</StatusBadge></TableCell>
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



