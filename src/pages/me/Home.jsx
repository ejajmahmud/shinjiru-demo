// Employee home: live shift card, slide-to-clock control, the week at a glance,
// recent days and the work-location map.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, MapPin, Building2, House, Briefcase, Smartphone, Navigation, LogIn, LogOut, Timer, ChevronsRight, ChevronRight, Check } from 'lucide-react';
import { api } from '../../api.js';
import { locate, notify } from '../../native.js';
import { useToast } from '../../components/toast.jsx';
import { Card, CardContent } from '@/components/kit/card';
import { Button } from '@/components/kit/button';
import { Badge } from '@/components/kit/badge';
import { Skeleton } from '@/components/kit/skeleton';
import MapView from '../../components/MapView.jsx';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/kit/drawer';

const KIND_ICON = { Office: Building2, 'Data centre': Briefcase, Remote: House };
const NEAR_M = 25000; // "nearest" means within 25 km

function metres(a, b) {
  const R = 6371000, rad = (x) => (x * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
const far = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${m} m`);


const DOT = { 'On time': '#059669', Late: '#d97706', Leave: '#0284c7', Holiday: '#a3a3a3' };
const pad = (n) => String(n).padStart(2, '0');
const iso = (t) => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
const mins = (hhmm) => { const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || ''); return m ? +m[1] * 60 + +m[2] : null; };
const span = (m) => `${Math.floor(m / 60)}h ${pad(Math.round(m % 60))}m`;

// Slide the handle to the end (or tap it, or press Enter) to start a clock-in or out.
function SlideToClock({ label, disabled, onDone }) {
  const track = useRef(null);
  const start = useRef(null);
  const [x, setX] = useState(0);
  const room = () => (track.current ? track.current.clientWidth - 64 : 0);
  const down = (e) => { if (disabled) return; e.currentTarget.setPointerCapture(e.pointerId); start.current = { at: e.clientX, moved: 0 }; };
  const move = (e) => { if (!start.current) return; const dx = e.clientX - start.current.at; start.current.moved = Math.max(start.current.moved, Math.abs(dx)); setX(Math.max(0, Math.min(room(), dx))); };
  const up = () => { if (!start.current) return; const tap = start.current.moved < 5; const far = x > room() * 0.7; start.current = null; setX(0); if (tap || far) onDone(); };
  const pct = room() ? x / room() : 0;
  return (
    <div ref={track} className={`relative h-16 overflow-hidden rounded-full border bg-card p-1 shadow-sm select-none ${disabled ? 'opacity-60' : ''}`}>
      <div className="absolute inset-y-1 left-1 rounded-full bg-primary/15" style={{ width: x + 56 }} />
      <span className="pointer-events-none absolute inset-0 grid place-content-center pl-12 text-sm font-semibold" style={{ opacity: 1 - pct * 1.4 }}>
        <span className="slide-hint">{label}</span>
      </span>
      {!disabled && <ChevronsRight className="pointer-events-none absolute top-1/2 right-5 size-5 -translate-y-1/2 text-muted-foreground/60" />}
      <button type="button" disabled={disabled} aria-label={label}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDone(); } }}
        className="relative grid size-14 touch-none place-content-center rounded-full bg-primary text-primary-foreground shadow-[0_8px_20px_-8px_rgba(230,32,37,0.8)]"
        style={{ transform: `translateX(${x}px)`, transition: start.current ? 'none' : 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)' }}>
        {disabled ? <Check className="size-6" /> : <ChevronRight className="size-6" />}
      </button>
    </div>
  );
}

export default function MeHome() {
  const nav = useNavigate();
  const [now, setNow] = useState(() => new Date());
  const [hist, setHist] = useState(null);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { api.hr.history().then(setHist).catch(() => setHist(null)); }, []);
  // Send clock-ins that were saved while offline, now and whenever the connection returns.
  useEffect(() => {
    const flush = () => api.hr.flushClocks().then((r) => { if (r.sent) { if (r.me) setD((x) => (x ? { ...x, today: r.me } : x)); toast(`${r.sent} saved clock-in${r.sent > 1 ? 's' : ''} sent.`, { type: 'success', title: 'Back online' }); } }).catch(() => {});
    flush(); window.addEventListener('online', flush);
    return () => window.removeEventListener('online', flush);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [d, setD] = useState(null);
  const [pick, setPick] = useState(false);
  const [place, setPlace] = useState('');
  const [pos, setPos] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [finding, setFinding] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  useEffect(() => { api.hr.me().then(setD).catch(() => setD(null)); }, []);

  if (!d) return (<><Skeleton className="h-52 rounded-3xl" /><Skeleton className="h-16 rounded-full" /><Skeleton className="h-24 rounded-2xl" /><Skeleton className="h-28 rounded-2xl" /></>);

  const clockedIn = !!d.today.in, done = !!d.today.out;
  const type = clockedIn ? 'out' : 'in';

  // Opening the picker reads the position once, to sort locations nearest first.
  async function openPicker() {
    setPick(true); setFinding(true);
    try { const p = await locate(); setPos(p); } catch (e) { toast(e.message, { type: 'error', title: 'Location unavailable' }); } finally { setFinding(false); }
  }

  async function confirm() {
    setBusy(true);
    try {
      const p = pos || await locate();
      const r = await api.hr.clock({ type, place, ...p });
      setD((x) => ({ ...x, today: r.me }));
      setPick(false);
      const rec = r.me[type];
      if (r.queued) toast('No connection. It is saved on this phone and will be sent when you are back online.', { title: `Clocked ${type} at ${rec.time} (waiting to send)` });
      else toast(rec.inside == null ? rec.place : `${rec.place} · ${rec.inside ? 'inside' : 'outside'} the geofence`, { type: 'success', title: `Clocked ${type} at ${rec.time}` });
      notify(`Clocked ${type} at ${rec.time}`, rec.place);
    } catch (e) {
      toast(e.message, { type: 'error', title: 'Not recorded' });
    } finally { setBusy(false); }
  }

  // Shift window and time worked so far today.
  const [from, to] = d.hours.split(/[–-]/).map((t) => mins(t.trim()));
  const nowM = now.getHours() * 60 + now.getMinutes();
  const shiftPct = Math.max(0, Math.min(100, ((nowM - from) / (to - from)) * 100));
  const inM = mins(d.today.in?.time), outM = mins(d.today.out?.time);
  const worked = inM == null ? 0 : Math.max(0, (outM ?? nowM) - inM);
  const state = done ? 'Day complete' : clockedIn ? 'On shift' : nowM > from ? 'Not clocked in' : 'Shift not started';

  // Monday-to-Sunday strip for the current week, coloured from attendance history.
  const byDate = Object.fromEntries((hist?.days || []).map((r) => [r.date, r]));
  const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => { const t = new Date(monday); t.setDate(monday.getDate() + i); return { t, key: iso(t), rec: byDate[iso(t)] }; });
  const weekHours = week.reduce((n, w) => n + (w.rec?.hours || 0), 0) + worked / 60;
  const recent = (hist?.days || []).filter((r) => r.in).slice(0, 4);

  return (
    <>
      <div className="kit-hero p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-white/85">{now.toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <span className="flex items-center gap-1.5 rounded-full bg-black/25 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
            <i className={`size-1.5 rounded-full ${clockedIn && !done ? 'animate-pulse bg-emerald-400' : done ? 'bg-white' : 'bg-amber-300'}`} />{state}
          </span>
        </div>
        <p className="mt-4 flex items-baseline gap-1.5 font-semibold tracking-tight tabular-nums">
          <span className="text-6xl leading-none">{pad(now.getHours())}:{pad(now.getMinutes())}</span>
          <span className="text-2xl text-white/60">{pad(now.getSeconds())}</span>
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-white/85"><MapPin className="size-4 shrink-0" /><span className="truncate">{d.workplace}</span></p>
        <div className="mt-5">
          <div className="h-2 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-white transition-[width] duration-700" style={{ width: `${shiftPct}%` }} /></div>
          <div className="mt-1.5 flex justify-between text-[11px] font-medium text-white/75 tabular-nums">
            <span>{d.hours.split(/[–-]/)[0]}</span>
            <span>{clockedIn ? `${span(worked)} worked` : `Shift ${Math.round(shiftPct)}% through`}</span>
            <span>{d.hours.split(/[–-]/)[1]}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-2">
        <SlideToClock disabled={done} onDone={openPicker} label={done ? `Done for today · ${d.today.in.time} to ${d.today.out.time}` : clockedIn ? 'Slide to clock out' : 'Slide to clock in'} />
        <p className="text-center text-xs text-muted-foreground">{done ? 'See you tomorrow.' : 'You choose your work location on the next step.'}</p>
      </div>

      <Card className="py-0"><CardContent className="grid grid-cols-3 divide-x px-0">
        {[[LogIn, 'Clock in', d.today.in?.time, d.today.in?.place], [LogOut, 'Clock out', d.today.out?.time, d.today.out?.place], [Timer, 'Worked', clockedIn ? span(worked) : null, clockedIn && !done ? 'and counting' : null]].map(([I, l, v, sub]) => (
          <div key={l} className="min-w-0 px-3 py-4 text-center">
            <span className="mx-auto mb-2 grid size-9 place-content-center rounded-full bg-muted"><I className="size-4" /></span>
            <p className="text-lg font-semibold tabular-nums">{v || '—'}</p>
            <p className="text-[11px] text-muted-foreground">{l}</p>
            {sub && <p className="mt-0.5 truncate text-[10px] text-muted-foreground/80">{sub}</p>}
          </div>
        ))}
      </CardContent></Card>

      <Card className="gap-3 py-4"><CardContent className="px-4">
        <div className="flex items-baseline justify-between"><p className="text-sm font-semibold">This week</p><p className="text-xs text-muted-foreground tabular-nums">{weekHours.toFixed(1)} h worked</p></div>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {week.map(({ t, key, rec }) => {
            const today = key === iso(now), future = t > now && !today;
            const c = rec ? DOT[rec.status] : today && clockedIn ? DOT['On time'] : null;
            return (
              <div key={key} title={rec ? `${rec.status}${rec.in ? `, ${rec.in} to ${rec.out}` : ''}` : ''} className={`flex flex-col items-center gap-1.5 rounded-2xl py-2.5 ${today ? 'bg-primary text-primary-foreground shadow-[0_8px_18px_-10px_rgba(230,32,37,0.9)]' : 'bg-muted/60'} ${future ? 'opacity-50' : ''}`}>
                <span className={`text-[10px] font-medium uppercase ${today ? 'text-white/80' : 'text-muted-foreground'}`}>{t.toLocaleDateString('en-MY', { weekday: 'short' }).slice(0, 2)}</span>
                <span className="text-sm font-semibold tabular-nums">{t.getDate()}</span>
                <i className="size-1.5 rounded-full" style={{ background: today ? (c ? '#fff' : 'rgba(255,255,255,0.4)') : c || 'transparent', outline: !c && !today ? '1px solid var(--border)' : 'none' }} />
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">{Object.entries(DOT).map(([k, c]) => <span key={k} className="flex items-center gap-1"><i className="size-1.5 rounded-full" style={{ background: c }} />{k}</span>)}</div>
      </CardContent></Card>

      <div className="grid gap-2">
        <div className="flex items-center justify-between px-1"><p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Recent days</p><button className="text-xs font-semibold text-primary" onClick={() => nav('/me/history')}>View all</button></div>
        <Card className="py-0"><CardContent className="divide-y px-0">
          {!hist && [0, 1, 2].map((i) => <div key={i} className="p-4"><Skeleton className="h-9 rounded-lg" /></div>)}
          {recent.map((r) => (
            <div key={r.date} className="flex items-center gap-3 px-4 py-3">
              <span className="grid size-11 shrink-0 place-content-center rounded-xl bg-muted text-center leading-none"><span className="text-[9px] font-medium text-muted-foreground">{r.dow}</span><span className="mt-0.5 text-sm font-semibold tabular-nums">{r.day}</span></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-medium tabular-nums">{r.in} to {r.out}</span><span className="block truncate text-xs text-muted-foreground">{r.place}</span></span>
              <span className="text-right"><span className="block text-sm font-semibold tabular-nums">{r.hours} h</span><span className="flex items-center justify-end gap-1 text-[11px] text-muted-foreground"><i className="size-1.5 rounded-full" style={{ background: DOT[r.status] }} />{r.status}</span></span>
            </div>
          ))}
        </CardContent></Card>
      </div>

      <div className="grid gap-2">
        <p className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">{d.locations.filter((l) => l.lat != null).length} work locations</p>
        <Card className="gap-0 overflow-hidden py-0">
          <MapView sites={d.locations} height={200} className="rounded-none border-0"
            points={[d.today.in && { lat: d.today.in.lat, lng: d.today.in.lng, label: 'In', tone: 'me', title: `Clocked in ${d.today.in.time}` }, d.today.out && { lat: d.today.out.lat, lng: d.today.out.lng, label: 'Out', tone: 'idle', title: `Clocked out ${d.today.out.time}` }].filter(Boolean)} />
          <div className="flex gap-2 overflow-x-auto p-3 [scrollbar-width:none]">
            {d.locations.map((l) => { const I = KIND_ICON[l.kind] || MapPin; return <span key={l.id} className="flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium"><I className="size-3.5 text-muted-foreground" />{l.name}</span>; })}
          </div>
        </Card>
      </div>

      <Card className="py-4"><CardContent className="flex items-center gap-3 px-4">
        <span className="flex size-10 items-center justify-center rounded-xl bg-muted"><Smartphone className="size-5" /></span>
        <div className="min-w-0 flex-1"><p className="text-sm font-medium">This phone is linked to your account</p><p className="text-xs text-muted-foreground">Clock-ins are accepted from one phone only.</p></div>
        <Badge variant="secondary">Linked</Badge>
      </CardContent></Card>

      <Drawer open={pick} onOpenChange={setPick}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left"><DrawerTitle className="text-xl">Where are you working?</DrawerTitle><DrawerDescription>Your location is recorded with this clock-{type}.</DrawerDescription></DrawerHeader>
          <div className="flex items-center justify-between px-4 pb-2 text-sm">
            <span className="text-muted-foreground">{finding ? 'Finding your position…' : pos ? 'Showing nearest work locations' : 'Location off: showing all'}</span>
            <label className="flex items-center gap-2 font-medium"><input type="checkbox" className="size-4 accent-[var(--primary)]" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Show all</label>
          </div>
          <div className="grid max-h-[46vh] gap-2 overflow-y-auto px-4">
            {d.locations
              .map((l) => ({ ...l, dist: pos && l.lat != null ? metres(pos, l) : null }))
              .filter((l) => showAll || !pos || l.lat == null || l.dist <= NEAR_M)
              .sort((x, y) => (x.lat == null) - (y.lat == null) || (x.dist ?? 0) - (y.dist ?? 0))
              .map((l) => {
                const I = KIND_ICON[l.kind] || MapPin;
                const inside = l.dist != null && l.dist <= l.radiusM;
                return (
                  <button key={l.id} onClick={() => setPlace(l.name)} className={`pressable flex items-center gap-3 rounded-xl border p-3.5 text-left ${place === l.name ? 'border-primary bg-primary/5' : ''}`}>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted"><I className="size-5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{l.name}</span>
                      <span className="block text-xs text-muted-foreground">{l.kind}{l.dist != null && ` · ${far(l.dist)} away`}</span>
                    </span>
                    {inside && <Badge>You are here</Badge>}
                    <span className={`size-4 shrink-0 rounded-full border-2 ${place === l.name ? 'border-primary bg-primary' : ''}`} />
                  </button>
                );
              })}
          </div>
          <DrawerFooter>
            <Button size="lg" disabled={busy || !place} onClick={confirm}>{busy ? <Loader2 className="animate-spin" /> : <MapPin />} Confirm clock-{type}</Button>
            <Button variant="outline" onClick={() => setPick(false)}>Cancel</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}



