import { useEffect, useMemo, useState } from 'react';
import { MapPin, LogIn, LogOut, Loader2, Navigation, Building2, Briefcase, House, Search } from 'lucide-react';
import { api } from '../../api.js';
import { Spinner } from '../../components/ui.jsx';
import { useToast } from '../../components/toast.jsx';
import { PageHeader, Ring } from '../../components/kit-extras.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/kit/tabs';
import { Input } from '@/components/kit/input';
import { Button } from '@/components/kit/button';
import { Badge } from '@/components/kit/badge';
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

const STATUS = { 'On time': '#059669', Late: '#d97706', 'On leave': '#0284c7', Absent: '#dc2626' };
const KIND_ICON = { Office: Building2, 'Data centre': Briefcase, Remote: House };
const pad = (n) => String(n).padStart(2, '0');
const mins = (hhmm) => { const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || ''); return m ? +m[1] * 60 + +m[2] : null; };
const span = (m) => `${Math.floor(m / 60)}h ${pad(Math.round(m % 60))}m`;
const far = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${m} m`);
const SHIFT = [9 * 60, 18 * 60];      // 09:00 to 18:00
const TRACK = [7 * 60, 20 * 60];      // day track drawn on each person's row
const at = (m, [a, b]) => Math.max(0, Math.min(100, ((m - a) / (b - a)) * 100));

// The clock ticks in its own component so the rest of the page does not redraw every second.
function LiveClock() {
  const [t, setT] = useState(() => new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  return (
    <p className="flex items-baseline gap-1.5 font-semibold tracking-tight tabular-nums">
      <span className="text-6xl leading-none">{pad(t.getHours())}:{pad(t.getMinutes())}</span><span className="text-2xl text-white/60">{pad(t.getSeconds())}</span>
    </p>
  );
}

export default function Attendance() {
  const [d, setD] = useState(null);
  const [busy, setBusy] = useState('');
  const [focus, setFocus] = useState(null);
  const [place, setPlace] = useState('');
  const [tab, setTab] = useState('All');
  const [q, setQ] = useState('');
  const [now, setNow] = useState(() => new Date());
  const { toast } = useToast();
  useEffect(() => { api.hr.attendance().then((x) => { setD(x); setPlace(x.office.name); }).catch(() => setD(null)); }, []);
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i); }, []);
  const points = useMemo(() => (!d ? [] : [
    ...d.log.filter((r) => r.lat).map((r) => ({ lat: r.lat, lng: r.lng, label: initials(r.name), tone: r.status === 'Late' ? 'warn' : 'ok', title: `${r.name} · in ${r.in} · ${r.where}` })),
    ...(d.me.in ? [{ lat: d.me.in.lat, lng: d.me.in.lng, label: 'You', tone: 'me', title: `You · in ${d.me.in.time}` }] : []),
  ]), [d]);
  if (!d) return <Spinner />;

  async function clock(type) {
    setBusy(type);
    try {
      const pos = await locate();
      const r = await api.hr.clock({ type, place, ...pos });
      setD((x) => ({ ...x, me: r.me }));
      const rec = r.me[type];
      toast(rec.inside == null ? rec.place : `${rec.place} · ${rec.inside ? 'inside' : 'outside'} the geofence, ${far(rec.distanceM)} away`, { type: 'success', title: `Clocked ${type} at ${rec.time}` });
    } catch (e) {
      toast(e.message, { type: 'error', title: 'Clock-in not recorded' });
    } finally { setBusy(''); }
  }

  const nowM = now.getHours() * 60 + now.getMinutes();
  const inM = mins(d.me.in?.time), outM = mins(d.me.out?.time);
  const worked = inM == null ? 0 : Math.max(0, (outM ?? nowM) - inM);
  const state = d.me.out ? 'Day complete' : d.me.in ? 'On shift' : 'Not clocked in';
  const total = d.log.length;
  const present = d.log.filter((r) => r.in).length;
  const count = (k) => d.log.filter((r) => r.status === k).length;
  const ARR = [8 * 60 + 30, 9 * 60 + 30];
  const clocked = d.log.filter((r) => r.in).map((r) => ({ ...r, m: mins(r.in) })).sort((x, y) => x.m - y.m);
  // Only the day shift belongs on the 08:30 to 09:30 strip; early and night shifts are counted beside it.
  const arrivals = clocked.filter((r) => r.m >= ARR[0] && r.m <= ARR[1]);
  const otherShifts = clocked.length - arrivals.length;
  const avgIn = arrivals.length ? Math.round(arrivals.reduce((n, r) => n + r.m, 0) / arrivals.length) : null;
  const week = d.trend.map((v, i) => ({ day: DAYS[i], v }));
  const weekAvg = Math.round(week.reduce((n, x) => n + x.v, 0) / week.length);
  const FILTER = { All: () => true, 'On site': (r) => r.in && r.site !== 'wfh', Remote: (r) => r.site === 'wfh', Late: (r) => r.status === 'Late', 'Not in': (r) => !r.in };
  const rows = d.log.filter(FILTER[tab]).filter((r) => !q || `${r.name} ${r.dept} ${r.where}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Attendance" description="Who is in, where they are working and how the day is going" />

      <div className="grid gap-6 xl:grid-cols-5">
        {/* My day */}
        <div className="kit-hero flex flex-col p-6 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-white/85">{now.toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <span className="flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-semibold backdrop-blur"><i className={`size-1.5 rounded-full ${d.me.in && !d.me.out ? 'animate-pulse bg-emerald-400' : d.me.out ? 'bg-white' : 'bg-amber-300'}`} />{state}</span>
          </div>
          <div className="mt-5"><LiveClock /></div>
          <div className="mt-5">
            <div className="h-2 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white transition-[width] duration-700" style={{ width: `${at(nowM, SHIFT)}%` }} /></div>
            <div className="mt-1.5 flex justify-between text-[11px] font-medium text-white/75 tabular-nums"><span>09:00</span><span>{d.me.in ? `${span(worked)} worked` : `Shift ${Math.round(at(nowM, SHIFT))}% through`}</span><span>18:00</span></div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {[['Clock in', d.me.in], ['Clock out', d.me.out]].map(([l, rec]) => (
              <div key={l} className="rounded-xl bg-black/20 p-3 backdrop-blur">
                <p className="text-[11px] text-white/70">{l}</p>
                <p className="text-xl font-semibold tabular-nums">{rec?.time || '—'}</p>
                {rec && <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-white/75"><Navigation className="size-3 shrink-0" />{rec.inside == null ? rec.place : `${far(rec.distanceM)} · ${rec.inside ? 'inside' : 'outside'} geofence`}</p>}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Work location for this clock-in">
            {d.locations.map((l) => (
              <button key={l.id} role="radio" aria-checked={place === l.name} disabled={!!d.me.out} onClick={() => setPlace(l.name)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${place === l.name ? 'bg-white text-primary' : 'bg-white/12 text-white/85 hover:bg-white/20'}`}>{l.name}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-5">
            <Button size="lg" className="bg-white font-semibold text-primary hover:bg-white/90" disabled={!!busy || !!d.me.in} onClick={() => clock('in')}>{busy === 'in' ? <Loader2 className="animate-spin" /> : <LogIn />} Clock in</Button>
            <Button size="lg" className="border border-white/40 bg-white/12 font-semibold text-white hover:bg-white/20" disabled={!!busy || !d.me.in || !!d.me.out} onClick={() => clock('out')}>{busy === 'out' ? <Loader2 className="animate-spin" /> : <LogOut />} Clock out</Button>
          </div>
          <p className="mt-auto pt-4 text-[11px] text-white/65">Your browser asks to share your location. It is used only to record this clock-in.</p>
        </div>

        {/* Today at a glance */}
        <Card className="xl:col-span-3">
          <CardHeader><CardTitle>Today at a glance</CardTitle><CardDescription>{present} of {total} people have clocked in</CardDescription></CardHeader>
          <CardContent className="grid gap-6">
            <div className="flex flex-wrap items-center gap-6">
              <Ring value={present} total={total} size={132} stroke={12} color="#059669"><span className="text-3xl font-semibold tabular-nums">{Math.round((present / total) * 100)}%</span><span className="text-[11px] text-muted-foreground">present</span></Ring>
              <div className="min-w-56 flex-1">
                <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="People by status">{Object.entries(STATUS).map(([k, c]) => count(k) > 0 && <i key={k} style={{ width: `${(count(k) / total) * 100}%`, background: c }} />)}</div>
                <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                  {Object.entries(STATUS).map(([k, c]) => (
                    <div key={k}><p className="flex items-center gap-1.5 text-xs text-muted-foreground"><i className="size-2 rounded-full" style={{ background: c }} />{k}</p><p className="mt-0.5 text-2xl font-semibold tabular-nums">{count(k)}</p></div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between"><p className="text-sm font-semibold">Arrivals</p><p className="text-xs text-muted-foreground tabular-nums">{avgIn != null && `Day shift average ${pad(Math.floor(avgIn / 60))}:${pad(avgIn % 60)}`}{otherShifts > 0 && ` · ${otherShifts} on other shifts`}</p></div>
              <div className="relative mt-9 h-12">
                <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted" />
                <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-r-full bg-amber-500/25" style={{ left: `${at(SHIFT[0], ARR)}%`, right: 0 }} />
                <div className="absolute inset-y-0 w-px bg-foreground/50" style={{ left: `${at(SHIFT[0], ARR)}%` }}><span className="absolute -top-7 left-1/2 -translate-x-1/2 rounded bg-foreground px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-background">09:00 start</span></div>
                {arrivals.map((r, i) => (
                  <span key={r.name} title={`${r.name} · ${r.in}`} className="absolute top-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-content-center rounded-full text-[10px] font-semibold text-white ring-2 ring-card transition-transform hover:z-10 hover:scale-110"
                    style={{ left: `${at(r.m, ARR)}%`, background: STATUS[r.status], marginTop: i % 2 ? 9 : -9 }}>{initials(r.name)}</span>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-muted-foreground tabular-nums"><span>08:30</span><span>08:45</span><span>09:00</span><span>09:15</span><span>09:30</span></div>
            </div>

            <div>
              <div className="flex items-baseline justify-between"><p className="text-sm font-semibold">Attendance rate, last 7 days</p><p className="text-xs text-muted-foreground tabular-nums">Average {weekAvg}%</p></div>
              <div className="mt-3 grid grid-cols-7 gap-2">
                {week.map((x) => (
                  <div key={x.day} className="text-center">
                    <div className="relative mx-auto h-16 w-full max-w-12 overflow-hidden rounded-lg bg-muted"><div className="absolute inset-x-0 bottom-0 rounded-lg" style={{ height: `${Math.max(8, (x.v - 80) * 5)}%`, background: x.v >= 95 ? '#059669' : x.v >= 90 ? '#d97706' : '#dc2626' }} /></div>
                    <p className="mt-1 text-xs font-semibold tabular-nums">{x.v}%</p><p className="text-[10px] text-muted-foreground">{x.day}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">Bars start at 80% so day-to-day differences show.</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Locations and map */}
      <Card className="gap-0 overflow-hidden py-0">
        <div className="grid xl:grid-cols-[340px_1fr]">
          <div className="border-b p-5 xl:border-r xl:border-b-0">
            <p className="font-semibold">Work locations</p>
            <p className="text-xs text-muted-foreground">Select a location to zoom the map to its geofence.</p>
            <div className="mt-4 grid gap-2">
              {d.locations.map((l) => {
                const here = d.log.filter((r) => r.site === l.id && r.in && !r.out);
                const on = focus === l.id; const I = KIND_ICON[l.kind] || MapPin;
                return (
                  <button key={l.id} disabled={l.lat == null} onClick={() => setFocus(on ? null : l.id)}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${on ? 'border-primary bg-primary/5' : 'enabled:hover:bg-accent'}`}>
                    <span className={`grid size-10 shrink-0 place-content-center rounded-xl ${on ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}><I className="size-5" /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{l.name}</span><span className="block text-xs text-muted-foreground">{l.kind}{l.radiusM ? ` · ${l.radiusM} m geofence` : ''}</span></span>
                    <span className="flex -space-x-2">{here.slice(0, 3).map((r) => <span key={r.name} title={r.name} className="grid size-7 place-content-center rounded-full text-[9px] font-semibold text-white ring-2 ring-card" style={{ background: STATUS[r.status] }}>{initials(r.name)}</span>)}</span>
                    <span className="w-5 text-right text-lg font-semibold tabular-nums">{here.length}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">Green is on time, amber is late, red is you.</p>
          </div>
          <MapView sites={d.locations} points={points} focus={focus} height={460} className="rounded-none border-0" />
        </div>
      </Card>

      {/* People */}
      <Card>
        <CardHeader className="gap-3">
          <div><CardTitle>People today</CardTitle><CardDescription>Each bar is the day from 07:00 to 20:00. The filled part is time on the clock; the marks are 09:00 and 18:00.</CardDescription></div>
          <div className="flex flex-wrap items-center gap-3">
            <Tabs value={tab} onValueChange={setTab}><TabsList>{Object.keys(FILTER).map((k) => <TabsTrigger key={k} value={k}>{k} <span className="ml-1 text-muted-foreground tabular-nums">{d.log.filter(FILTER[k]).length}</span></TabsTrigger>)}</TabsList></Tabs>
            <div className="relative ml-auto w-full sm:w-64"><Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search name, department, place" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search people" /></div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-2">
          {rows.map((r) => {
            const a = mins(r.in), b = mins(r.out) ?? (a != null ? Math.max(a, nowM) : null);
            return (
              <div key={r.name} className="grid items-center gap-x-4 gap-y-2 rounded-xl border p-3 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)_auto]">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="relative grid size-10 shrink-0 place-content-center rounded-full bg-muted text-xs font-semibold">{initials(r.name)}<i className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full ring-2 ring-card" style={{ background: STATUS[r.status] }} /></span>
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{r.name}</span><span className="block truncate text-xs text-muted-foreground">{r.dept} · {r.where || 'No location'}</span></span>
                </div>
                <div className="relative h-7">
                  <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-muted" />
                  {SHIFT.map((m) => <i key={m} className="absolute inset-y-1 w-px bg-foreground/25" style={{ left: `${at(m, TRACK)}%` }} />)}
                  {a != null && <div className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full" style={{ left: `${at(a, TRACK)}%`, width: `${Math.max(1.5, at(b, TRACK) - at(a, TRACK))}%`, background: STATUS[r.status] }} />}
                </div>
                <div className="flex items-center gap-4 text-sm tabular-nums sm:justify-end">
                  <span className="w-28">{r.in ? <><span className="font-medium">{r.in}</span><span className="text-muted-foreground"> to {r.out || 'now'}</span></> : <span className="text-muted-foreground">Not clocked in</span>}</span>
                  <span className="w-14 text-right text-xs text-muted-foreground">{r.distanceM == null ? '' : far(r.distanceM)}</span>
                  <Badge variant="outline" className="w-20 justify-center gap-1.5 font-medium"><i className="size-1.5 rounded-full" style={{ background: STATUS[r.status] }} />{r.status}</Badge>
                </div>
              </div>
            );
          })}
          {!rows.length && <p className="py-8 text-center text-sm text-muted-foreground">Nobody matches this filter.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
