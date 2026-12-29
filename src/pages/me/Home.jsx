// Employee home: live shift card, slide-to-clock control, the week at a glance,
// recent days and the work-location map.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, MapPin, Building2, House, Briefcase, Smartphone, ChevronsRight, ChevronRight, Check, ArrowUpRight, Flame } from 'lucide-react';
import { api } from '../../api.js';
import { useToast } from '../../components/toast.jsx';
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

const DOT = { 'On time': '#059669', Late: '#d97706', Leave: '#0284c7', Holiday: '#a3a3a3' };
const pad = (n) => String(n).padStart(2, '0');
const iso = (t) => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
const mins = (hhmm) => { const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || ''); return m ? +m[1] * 60 + +m[2] : null; };
const span = (m) => `${Math.floor(m / 60)}h ${pad(Math.round(m % 60))}m`;

// Slide the handle to the end (or tap it, or press Enter) to start a clock-in or out.
function SlideToClock({ label, disabled, onDone, inverse }) {
  const track = useRef(null);
  const start = useRef(null);
  const [x, setX] = useState(0);
  const room = () => (track.current ? track.current.clientWidth - 64 : 0);
  const down = (e) => { if (disabled) return; e.currentTarget.setPointerCapture(e.pointerId); start.current = { at: e.clientX, moved: 0 }; };
  const move = (e) => { if (!start.current) return; const dx = e.clientX - start.current.at; start.current.moved = Math.max(start.current.moved, Math.abs(dx)); setX(Math.max(0, Math.min(room(), dx))); };
  const up = () => { if (!start.current) return; const tap = start.current.moved < 5; const far = x > room() * 0.7; start.current = null; setX(0); if (tap || far) onDone(); };
  const pct = room() ? x / room() : 0;
  return (
    <div ref={track} style={inverse ? { '--muted-foreground': 'rgba(255,255,255,0.5)', '--foreground': '#fff' } : undefined} className={`relative h-16 overflow-hidden rounded-full p-1 select-none ${inverse ? 'bg-white/10 ring-1 ring-white/15' : 'border bg-card shadow-sm'} ${disabled ? 'opacity-60' : ''}`}>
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

const Eyebrow = ({ children, className = '' }) => <p className={`text-[11px] font-bold tracking-[0.09em] uppercase ${className}`}>{children}</p>;

export default function MeHome() {
  const nav = useNavigate();
  const [now, setNow] = useState(() => new Date());
  const [hist, setHist] = useState(null);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { api.hr.history().then(setHist).catch(() => setHist(null)); }, []);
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
      toast(rec.inside == null ? rec.place : `${rec.place} · ${rec.inside ? 'inside' : 'outside'} the geofence`, { type: 'success', title: `Clocked ${type} at ${rec.time}` });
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

  // Bento figures.
  let streak = 0; for (const r of hist?.days || []) { if (r.status === 'On time') streak += 1; else if (r.in) break; }
  const annual = d.leave.find((l) => l.key === 'annual');
  const annualLeft = annual ? annual.eligible - d.leaveLog.filter((l) => l.key === 'annual' && l.status === 'Approved').reduce((n, l) => n + l.days, 0) : null;
  const hoursDone = Math.max(0, Math.min(9, (nowM - from) / 60));
  const T = 'rounded-[28px] p-5';

  return (
    <>
      <div className="v2 stagger grid grid-cols-2 gap-3">
        {/* Clock: the one dominant tile */}
        <section className={`${T} col-span-2 bg-[#1a1718] pb-4 text-white dark:bg-neutral-800`}>
          <div className="flex items-center justify-between gap-3">
            <Eyebrow className="text-white/55">{now.toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'short' })}</Eyebrow>
            <span className="flex items-center gap-1.5 text-[11px] font-bold"><i className={`size-2 rounded-full ${clockedIn && !done ? 'animate-pulse bg-emerald-400' : done ? 'bg-white' : 'bg-amber-400'}`} />{state}</span>
          </div>
          <p className="mt-5 flex items-start font-extrabold tracking-tighter tabular-nums">
            <span className="text-[88px] leading-[0.85]">{pad(now.getHours())}<span className="text-primary">:</span>{pad(now.getMinutes())}</span>
            <span className="mt-1 ml-2 text-xl text-white/40">{pad(now.getSeconds())}</span>
          </p>
          <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-white/70"><MapPin className="size-4 shrink-0" /><span className="truncate">{d.workplace}</span><span className="text-white/35">·</span><span className="shrink-0 tabular-nums">{d.hours}</span></p>
          <div className="mt-4 flex gap-1" role="img" aria-label={`Shift ${Math.round(shiftPct)}% through`}>
            {Array.from({ length: 9 }, (_, i) => <i key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15"><b className="block h-full rounded-full bg-white" style={{ width: `${Math.max(0, Math.min(1, hoursDone - i)) * 100}%` }} /></i>)}
          </div>
          <div className="mt-5">
            <SlideToClock inverse disabled={done} onDone={openPicker} label={done ? `Done · ${d.today.in.time} to ${d.today.out.time}` : clockedIn ? 'Slide to clock out' : 'Slide to clock in'} />
          </div>
        </section>

        {/* Worked today */}
        <section className={`${T} flex aspect-square flex-col bg-primary text-white`}>
          <Eyebrow className="text-white/70">Worked today</Eyebrow>
          <p className="mt-auto font-extrabold tracking-tighter tabular-nums"><span className="text-6xl leading-none">{Math.floor(worked / 60)}</span><span className="text-xl text-white/70">h </span><span className="text-3xl">{pad(Math.round(worked % 60))}</span><span className="text-xl text-white/70">m</span></p>
          <p className="mt-2 text-xs font-semibold text-white/80 tabular-nums">{clockedIn ? `In ${d.today.in.time}${done ? ` · out ${d.today.out.time}` : ' · on the clock'}` : 'Not clocked in yet'}</p>
        </section>

        {/* On-time streak */}
        <section className={`${T} flex aspect-square flex-col bg-muted`}>
          <div className="flex items-start justify-between"><Eyebrow className="text-muted-foreground">On-time streak</Eyebrow><Flame className="size-5 text-primary" /></div>
          <p className="mt-auto font-extrabold tracking-tighter tabular-nums"><span className="text-6xl leading-none">{hist ? streak : '–'}</span><span className="ml-1 text-xl text-muted-foreground">days</span></p>
          <div className="mt-3 flex gap-1" role="img" aria-label="Last seven working days">{(hist?.days || []).filter((r) => r.in).slice(0, 7).reverse().map((r) => <i key={r.date} title={`${r.date}: ${r.status}`} className="h-1.5 flex-1 rounded-full" style={{ background: DOT[r.status] }} />)}</div>
        </section>

        {/* Week */}
        <section className={`${T} col-span-2 bg-muted`}>
          <div className="flex items-baseline justify-between"><Eyebrow className="text-muted-foreground">This week</Eyebrow><p className="text-sm font-extrabold tabular-nums">{weekHours.toFixed(1)}<span className="ml-0.5 text-xs font-semibold text-muted-foreground">h</span></p></div>
          <div className="mt-4 grid grid-cols-7 gap-1.5">
            {week.map(({ t, key, rec }) => {
              const today = key === iso(now), future = t > now && !today;
              const c = rec ? DOT[rec.status] : today && clockedIn ? DOT['On time'] : null;
              const h = rec?.hours || (today ? worked / 60 : 0);
              return (
                <div key={key} title={rec ? `${rec.status}${rec.in ? `, ${rec.in} to ${rec.out}` : ''}` : ''} className={`flex flex-col items-center gap-2 ${future ? 'opacity-40' : ''}`}>
                  <span className="relative h-16 w-full overflow-hidden rounded-xl bg-background"><i className="absolute inset-x-0 bottom-0 rounded-xl" style={{ height: `${Math.min(100, (h / 10) * 100)}%`, background: c || 'transparent' }} /></span>
                  <span className={`grid size-7 place-content-center rounded-full text-xs font-extrabold tabular-nums ${today ? 'bg-foreground text-background' : ''}`}>{t.getDate()}</span>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">{t.toLocaleDateString('en-MY', { weekday: 'short' }).slice(0, 2)}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Map */}
        <section className="relative col-span-2 overflow-hidden rounded-[28px]">
          <MapView sites={d.locations} height={230} className="rounded-none border-0"
            points={[d.today.in && { lat: d.today.in.lat, lng: d.today.in.lng, label: 'In', tone: 'me', title: `Clocked in ${d.today.in.time}` }, d.today.out && { lat: d.today.out.lat, lng: d.today.out.lng, label: 'Out', tone: 'idle', title: `Clocked out ${d.today.out.time}` }].filter(Boolean)} />
          <span className="pointer-events-none absolute bottom-3 left-3 z-[1] rounded-full bg-[#1a1718] px-3 py-1.5 text-xs font-bold text-white">{d.locations.filter((l) => l.lat != null).length} work locations</span>
        </section>

        {/* Leave */}
        <button onClick={() => nav('/me/leave')} className={`${T} pressable flex aspect-square flex-col bg-muted text-left`}>
          <div className="flex w-full items-start justify-between"><Eyebrow className="text-muted-foreground">Annual leave</Eyebrow><ArrowUpRight className="size-5" /></div>
          <p className="mt-auto font-extrabold tracking-tighter tabular-nums"><span className="text-6xl leading-none">{annualLeft ?? '–'}</span><span className="ml-1 text-xl text-muted-foreground">left</span></p>
          <p className="mt-2 text-xs font-semibold text-muted-foreground">of {annual?.eligible} days this year</p>
        </button>

        {/* Device */}
        <section className={`${T} flex aspect-square flex-col bg-[#1a1718] text-white dark:bg-neutral-800`}>
          <div className="flex items-start justify-between"><Eyebrow className="text-white/55">This phone</Eyebrow><Smartphone className="size-5 text-white/70" /></div>
          <p className="mt-auto text-3xl leading-none font-extrabold tracking-tight">Linked</p>
          <p className="mt-2 text-xs font-semibold text-white/60">Clock-ins are accepted from this phone only.</p>
        </section>

        {/* Recent days */}
        <section className={`${T} col-span-2 bg-muted`}>
          <div className="flex items-baseline justify-between"><Eyebrow className="text-muted-foreground">Recent days</Eyebrow><button className="text-xs font-extrabold text-primary" onClick={() => nav('/me/history')}>View all</button></div>
          <div className="mt-2">
            {!hist && [0, 1, 2].map((i) => <Skeleton key={i} className="my-2 h-10 rounded-xl" />)}
            {recent.map((r) => (
              <div key={r.date} className="flex items-center gap-3 border-t border-foreground/10 py-3 first:border-t-0">
                <span className="w-10 shrink-0"><span className="block text-2xl leading-none font-extrabold tabular-nums">{r.day}</span><span className="text-[10px] font-bold text-muted-foreground">{r.dow}</span></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold tabular-nums">{r.in} to {r.out}</span><span className="block truncate text-xs text-muted-foreground">{r.place}</span></span>
                <span className="text-right"><span className="block text-sm font-extrabold tabular-nums">{r.hours} h</span><span className="flex items-center justify-end gap-1 text-[11px] font-semibold text-muted-foreground"><i className="size-1.5 rounded-full" style={{ background: DOT[r.status] }} />{r.status}</span></span>
              </div>
            ))}
          </div>
        </section>
      </div>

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



