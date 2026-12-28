// Employee home: today's shift, one large clock button, and a place picker.
import { useEffect, useState } from 'react';
import { Loader2, MapPin, Building2, House, Briefcase, Smartphone, Navigation } from 'lucide-react';
import { api } from '../../api.js';
import { useToast } from '../../components/toast.jsx';
import { Card, CardContent } from '@/components/kit/card';
import { Button } from '@/components/kit/button';
import { Badge } from '@/components/kit/badge';
import { Skeleton } from '@/components/kit/skeleton';
import MapView from '../../components/MapView.jsx';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/kit/drawer';

const PLACE_ICON = { Office: Building2, 'Work from home': House, 'Client site': Briefcase };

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

export default function MeHome() {
  const [d, setD] = useState(null);
  const [pick, setPick] = useState(false);
  const [place, setPlace] = useState('Office');
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  useEffect(() => { api.hr.me().then(setD).catch(() => setD(null)); }, []);

  if (!d) return (<><Skeleton className="h-16 rounded-2xl" /><Skeleton className="mx-auto size-56 rounded-full" /><Skeleton className="h-24 rounded-2xl" /></>);

  const clockedIn = !!d.today.in, done = !!d.today.out;
  const type = clockedIn ? 'out' : 'in';

  async function confirm() {
    setBusy(true);
    try {
      const pos = await locate();
      const r = await api.hr.clock({ type, place, ...pos });
      setD((x) => ({ ...x, today: r.me }));
      setPick(false);
      const rec = r.me[type];
      toast(`${place} · ${rec.inside ? 'inside' : 'outside'} the office geofence`, { type: 'success', title: `Clocked ${type} at ${rec.time}` });
    } catch (e) {
      toast(e.message, { type: 'error', title: 'Not recorded' });
    } finally { setBusy(false); }
  }

  return (
    <>
      <div>
        <p className="text-2xl font-semibold tracking-tight">{new Date().toLocaleDateString('en-MY', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
        <p className="text-sm text-muted-foreground">{d.hours} · {d.workplace}</p>
      </div>

      <div className="flex flex-col items-center gap-4 py-4">
        <button disabled={done} onClick={() => setPick(true)}
          className="pressable relative flex size-56 flex-col items-center justify-center rounded-full bg-foreground text-background shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] ring-[14px] ring-foreground/10 disabled:opacity-60">
          {!done && <span className="absolute inset-0 animate-ping rounded-full bg-foreground/10 [animation-duration:2.6s]" />}
          <span className="relative text-2xl font-semibold">{done ? 'Day complete' : clockedIn ? 'Clock Out' : 'Clock In'}</span>
          <span className="relative mt-1 text-xs text-background/70">{done ? `${d.today.in.time} to ${d.today.out.time}` : 'Map and location'}</span>
        </button>
        <p className="max-w-[16rem] text-center text-sm text-muted-foreground">{done ? 'See you tomorrow.' : 'Pick where you are working on the next screen.'}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {[['Clock in', d.today.in], ['Clock out', d.today.out]].map(([l, rec]) => (
          <Card key={l} className="gap-1 py-4"><CardContent className="px-4">
            <p className="text-xs text-muted-foreground">{l}</p>
            <p className="text-2xl font-semibold tabular-nums">{rec?.time || '—'}</p>
            {rec && <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><Navigation className="size-3" />{rec.place} · {rec.distanceM >= 1000 ? `${(rec.distanceM / 1000).toFixed(1)} km` : `${rec.distanceM} m`}</p>}
          </CardContent></Card>
        ))}
      </div>

      <div className="grid gap-2">
        <p className="px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">{d.office.name}</p>
        <MapView office={d.office} height={220}
          points={[d.today.in && { lat: d.today.in.lat, lng: d.today.in.lng, label: 'In', tone: 'me', title: `Clocked in ${d.today.in.time}` }, d.today.out && { lat: d.today.out.lat, lng: d.today.out.lng, label: 'Out', tone: 'idle', title: `Clocked out ${d.today.out.time}` }].filter(Boolean)} />
      </div>

      <Card className="py-4"><CardContent className="flex items-center gap-3 px-4">
        <span className="flex size-10 items-center justify-center rounded-xl bg-muted"><Smartphone className="size-5" /></span>
        <div className="min-w-0 flex-1"><p className="text-sm font-medium">This phone is linked to your account</p><p className="text-xs text-muted-foreground">Clock-ins are accepted from one phone only.</p></div>
        <Badge variant="secondary">Linked</Badge>
      </CardContent></Card>

      <Drawer open={pick} onOpenChange={setPick}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left"><DrawerTitle className="text-xl">Where are you working?</DrawerTitle><DrawerDescription>Your location is recorded with this clock-{type}.</DrawerDescription></DrawerHeader>
          <div className="grid gap-2 px-4">
            {d.places.map((p) => {
              const I = PLACE_ICON[p] || MapPin;
              return (
                <button key={p} onClick={() => setPlace(p)} className={`pressable flex items-center gap-3 rounded-xl border p-4 text-left ${place === p ? 'border-primary bg-primary/5' : ''}`}>
                  <I className="size-5" /><span className="text-sm font-medium">{p}</span>
                  <span className={`ml-auto size-4 rounded-full border-2 ${place === p ? 'border-primary bg-primary' : ''}`} />
                </button>
              );
            })}
          </div>
          <DrawerFooter>
            <Button size="lg" disabled={busy} onClick={confirm}>{busy ? <Loader2 className="animate-spin" /> : <MapPin />} Confirm clock-{type}</Button>
            <Button variant="outline" onClick={() => setPick(false)}>Cancel</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}


