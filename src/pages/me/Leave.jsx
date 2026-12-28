// Leave tracker for employees: balance per leave type, a calendar of the
// year's leave, and requests. Types follow Shinjiru's list.
import { useEffect, useMemo, useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, CalendarDays, TriangleAlert } from 'lucide-react';
import { api } from '../../api.js';
import { useToast } from '../../components/toast.jsx';
import { ListCard, ListRow, StatusBadge } from '../../components/kit-extras.jsx';
import { Card, CardContent } from '@/components/kit/card';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { Label } from '@/components/kit/label';
import { Textarea } from '@/components/kit/textarea';
import { Skeleton } from '@/components/kit/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/kit/tabs';
import TeamLeave from '../../components/TeamLeave.jsx';
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from '@/components/kit/drawer';

const COLOR = { annual: '#e62025', medical: '#059669', hospital: '#7c3aed', wfh: '#0284c7', unpaid: '#a16207' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const n1 = (v) => (Number.isInteger(v) ? v : v.toFixed(1));
const days = (v) => `${n1(v)} day${v === 1 ? '' : 's'}`;
const nice = (s) => new Date(`${s}T00:00:00`).toLocaleDateString('en-MY', { day: 'numeric', month: 'short' });

// Working days between two dates, skipping weekends and public holidays.
function workingDays(from, to, holidays) {
  if (!from || !to || to < from) return 0;
  let n = 0;
  for (let d = new Date(`${from}T00:00:00`); iso(d) <= to; d.setDate(d.getDate() + 1)) {
    if (d.getDay() !== 0 && d.getDay() !== 6 && !holidays[iso(d)]) n += 1;
  }
  return n;
}

function Ring({ value, total, color, size = 132 }) {
  const r = (size - 14) / 2, c = 2 * Math.PI * r, part = total ? Math.max(0, Math.min(1, value / total)) : 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="12" className="stroke-muted" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="12" strokeLinecap="round" stroke={color}
        strokeDasharray={c} strokeDashoffset={c * (1 - part)} style={{ transition: 'stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)' }} />
    </svg>
  );
}

export default function MeLeave() {
  const [me, setMe] = useState(null);
  const [extra, setExtra] = useState([]);
  const [cancelled, setCancelled] = useState([]);
  const [show, setShow] = useState('All');
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState('annual');
  const [cursor, setCursor] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [form, setForm] = useState({ key: 'annual', from: '', to: '', reason: '' });
  const { toast } = useToast();
  useEffect(() => { api.hr.me().then(setMe).catch(() => setMe(null)); }, []);

  const year = new Date().getFullYear();
  const log = useMemo(() => (me ? [...extra, ...me.leaveLog].filter((l) => l.from.startsWith(String(year))).map((l) => (cancelled.includes(l.id) ? { ...l, status: 'Cancelled' } : l)) : []), [me, extra, cancelled, year]);
  const types = useMemo(() => (me ? me.leave.map((t) => {
    const sum = (st) => log.filter((l) => l.key === t.key && l.status === st).reduce((a, l) => a + l.days, 0);
    const taken = sum('Approved'), pending = sum('Applied');
    return { ...t, taken, pending, balance: t.eligible - taken, color: COLOR[t.key] };
  }) : []), [me, log]);

  if (!me) return (<><Skeleton className="h-44 rounded-2xl" /><Skeleton className="h-10 rounded-xl" /><Skeleton className="h-64 rounded-2xl" /></>);

  const hero = types.find((t) => t.key === focus) || types[0];
  const byDay = {};
  log.filter((l) => ['Applied', 'Approved'].includes(l.status)).forEach((l) => {
    for (let d = new Date(`${l.from}T00:00:00`); iso(d) <= l.to; d.setDate(d.getDate() + 1)) byDay[iso(d)] = l;
  });
  const perMonth = MONTHS.map((_, m) => types.map((t) => ({ key: t.key, color: t.color, v: log.filter((l) => l.key === t.key && l.status === 'Approved' && Number(l.from.slice(5, 7)) === m + 1).reduce((a, l) => a + l.days, 0) })));
  const peak = Math.max(1, ...perMonth.map((m) => m.reduce((a, x) => a + x.v, 0)));

  // calendar cells, Monday first
  const y = cursor.getFullYear(), m = cursor.getMonth();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7, count = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  const monthKey = `${y}-${String(m + 1).padStart(2, '0')}`;
  const inMonth = log.filter((l) => l.from.startsWith(monthKey) || l.to.startsWith(monthKey));
  const today = iso(new Date());

  const picked = types.find((t) => t.key === form.key);
  const asking = workingDays(form.from, form.to, me.holidays);
  const after = picked.balance - picked.pending - asking;

  async function submit() {
    if (!asking) { toast('Choose a start and end date that include a working day', { type: 'error' }); return; }
    if (after < 0) { toast(`That is ${days(-after)} more than your ${picked.type.toLowerCase()} balance`, { type: 'error' }); return; }
    try {
      const row = await api.hr.requestLeave({ type: picked.type, from: form.from, to: form.to, reason: form.reason });
      setExtra((x) => [{ id: row.id, key: form.key, from: form.from, to: form.to, days: asking, status: 'Applied', reason: form.reason }, ...x]);
      setOpen(false); setForm({ key: 'annual', from: '', to: '', reason: '' });
      toast(`${days(asking)} of ${picked.type.toLowerCase()} requested`, { type: 'success', title: 'Leave request sent' });
    } catch (e) { toast(e.message, { type: 'error' }); }
  }

  return (
    <>
      <Card className="overflow-hidden">
        <CardContent className="flex items-center gap-5">
          <div className="relative shrink-0">
            <Ring value={hero.balance} total={hero.eligible} color={hero.color} />
            <div className="absolute inset-0 grid place-content-center text-center">
              <p className="text-3xl leading-none font-semibold tabular-nums">{n1(hero.balance)}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">of {hero.eligible} left</p>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{year}</p>
            <p className="truncate text-lg font-semibold">{hero.type}</p>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
              <dt className="text-muted-foreground">Taken</dt><dd className="text-right font-medium tabular-nums">{n1(hero.taken)}</dd>
              <dt className="text-muted-foreground">Applied</dt><dd className="text-right font-medium tabular-nums">{n1(hero.pending)}</dd>
            </dl>
            {hero.balance - hero.pending <= 1 && hero.eligible > 0 && <p className="mt-2 flex items-center gap-1 text-xs font-medium text-amber-700"><TriangleAlert className="size-3.5" /> Almost used up</p>}
          </div>
        </CardContent>
      </Card>

      <Button size="lg" onClick={() => setOpen(true)}><Plus /> Apply for leave</Button>

      <Tabs defaultValue="balance" className="gap-4">
        <TabsList className="grid w-full grid-cols-4"><TabsTrigger value="balance">Balance</TabsTrigger><TabsTrigger value="calendar">Mine</TabsTrigger><TabsTrigger value="team">Team</TabsTrigger><TabsTrigger value="requests">Requests</TabsTrigger></TabsList>

        <TabsContent value="balance" className="grid gap-3">
          {types.map((t) => {
            const on = focus === t.key, pct = (v) => `${t.eligible ? (v / t.eligible) * 100 : 0}%`;
            return (
              <button key={t.key} onClick={() => setFocus(t.key)} className={`pressable rounded-2xl border bg-card p-4 text-left shadow-xs transition-colors ${on ? 'border-foreground/30' : ''}`}>
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full" style={{ background: t.color }} />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">{t.type}</span>
                  {!t.paid && <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">Unpaid</span>}
                  <span className="text-sm text-muted-foreground"><span className="text-lg font-semibold text-foreground tabular-nums">{n1(t.balance)}</span> left</span>
                </div>
                <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${n1(t.taken)} taken, ${n1(t.pending)} applied, ${n1(t.balance)} left of ${t.eligible}`}>
                  <span style={{ width: pct(t.taken), background: t.color }} />
                  <span style={{ width: pct(t.pending), background: `repeating-linear-gradient(135deg, ${t.color} 0 3px, transparent 3px 6px)` }} />
                </div>
                <div className="mt-2 flex justify-between text-xs text-muted-foreground tabular-nums">
                  <span>Eligible {t.eligible}</span><span>Taken {n1(t.taken)}</span><span>Applied {n1(t.pending)}</span>
                </div>
              </button>
            );
          })}
          <Card><CardContent className="grid gap-3">
            <div><p className="text-sm font-semibold">Through {year}</p><p className="text-xs text-muted-foreground">Days taken each month, by leave type</p></div>
            <div className="flex h-24 items-end gap-1.5">
              {perMonth.map((mo, i) => (
                <div key={i} className="flex h-full flex-1 flex-col justify-end gap-px">
                  {mo.filter((x) => x.v).map((x) => <span key={x.key} className="rounded-[3px]" style={{ height: `${(x.v / peak) * 100}%`, background: x.color }} title={`${MONTHS[i]}: ${days(x.v)}`} />)}
                  {mo.every((x) => !x.v) && <span className="h-0.5 rounded bg-muted" />}
                </div>
              ))}
            </div>
            <div className="flex gap-1.5 text-[10px] text-muted-foreground">{MONTHS.map((x) => <span key={x} className="flex-1 text-center">{x[0]}</span>)}</div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="calendar" className="grid gap-3">
          <Card><CardContent className="grid gap-3">
            <div className="flex items-center justify-between">
              <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => setCursor(new Date(y, m - 1, 1))}><ChevronLeft /></Button>
              <p className="text-sm font-semibold">{cursor.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' })}</p>
              <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => setCursor(new Date(y, m + 1, 1))}><ChevronRight /></Button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-muted-foreground">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((d, i) => {
                if (!d) return <span key={i} />;
                const key = `${monthKey}-${String(d).padStart(2, '0')}`, l = byDay[key], hol = me.holidays[key], wk = i % 7 > 4;
                const c = l && !wk ? COLOR[l.key] : null;
                return (
                  <span key={i} title={l ? me.leave.find((t) => t.key === l.key).type : hol || ''}
                    className={`relative grid aspect-square place-content-center rounded-lg text-sm tabular-nums ${wk ? 'text-muted-foreground/50' : ''} ${key === today ? 'ring-2 ring-foreground' : ''}`}
                    style={c ? { background: l.status === 'Applied' ? `repeating-linear-gradient(135deg, ${c}33 0 4px, ${c}14 4px 8px)` : c, color: l.status === 'Applied' ? c : '#fff', fontWeight: 600 } : hol ? { background: 'var(--muted)' } : undefined}>
                    {d}{hol && <i className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground/60" />}
                  </span>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
              {types.map((t) => <span key={t.key} className="flex items-center gap-1"><i className="size-2 rounded-full" style={{ background: t.color }} />{t.type}</span>)}
              <span className="flex items-center gap-1"><i className="size-2 rounded-full bg-foreground/60" />Public holiday</span>
            </div>
          </CardContent></Card>
          {inMonth.length === 0
            ? <p className="py-3 text-center text-sm text-muted-foreground">No leave this month.</p>
            : <ListCard>{inMonth.map((l) => <ListRow key={l.id} icon={CalendarDays} title={me.leave.find((t) => t.key === l.key).type} sub={`${nice(l.from)}${l.to !== l.from ? ` to ${nice(l.to)}` : ''} · ${days(l.days)}`} end={<StatusBadge>{l.status}</StatusBadge>} />)}</ListCard>}
        </TabsContent>

        <TabsContent value="team">
          <Card><CardContent className="grid gap-3">
            <div><p className="text-sm font-semibold">{me.team} team</p><p className="text-xs text-muted-foreground">See who is off before you apply.</p></div>
            <TeamLeave rows={[...me.teamLeave, ...log.map((l) => ({ name: 'You', type: me.leave.find((t) => t.key === l.key).type, from: l.from, to: l.to, status: l.status }))]} holidays={me.holidays} />
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="requests" className="grid gap-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {['All', 'Applied', 'Approved', 'Rejected', 'Cancelled'].map((st) => {
              const n = st === 'All' ? log.length : log.filter((l) => l.status === st).length;
              return <button key={st} onClick={() => setShow(st)} className={`pressable shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${show === st ? 'border-foreground bg-foreground text-background' : 'bg-card text-muted-foreground'}`}>{st} <span className="tabular-nums opacity-70">{n}</span></button>;
            })}
          </div>
          {log.filter((l) => show === 'All' || l.status === show).length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No {show.toLowerCase()} requests this year.</p>}
          {log.filter((l) => show === 'All' || l.status === show).sort((x, z) => z.from.localeCompare(x.from)).map((l) => (
            <Card key={l.id} className="gap-0 py-3.5"><CardContent className="grid gap-2 px-4">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: COLOR[l.key] }} />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{me.leave.find((t) => t.key === l.key).type}</span>
                <StatusBadge>{l.status}</StatusBadge>
              </div>
              <p className="text-sm text-muted-foreground">{nice(l.from)}{l.to !== l.from ? ` to ${nice(l.to)}` : ''} · {days(l.days)}{l.reason ? ` · ${l.reason}` : ''}</p>
              {l.note && <p className="rounded-lg bg-muted px-3 py-2 text-xs">Manager's note: {l.note}</p>}
              {l.status === 'Applied' && <Button variant="outline" size="sm" className="justify-self-start" onClick={() => { setCancelled((x) => [...x, l.id]); toast('Your request was withdrawn', { type: 'success', title: 'Request cancelled' }); }}>Cancel request</Button>}
            </CardContent></Card>
          ))}
        </TabsContent>
      </Tabs>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="mx-auto max-w-[460px]">
          <DrawerHeader className="text-left"><DrawerTitle className="text-xl">Apply for leave</DrawerTitle><DrawerDescription>Your manager and HR are notified.</DrawerDescription></DrawerHeader>
          <div className="grid max-h-[58vh] gap-4 overflow-y-auto px-4">
            <div className="grid gap-2">
              {types.map((t) => (
                <button key={t.key} type="button" onClick={() => setForm((f) => ({ ...f, key: t.key }))} className={`pressable flex items-center gap-3 rounded-xl border p-3 text-left ${form.key === t.key ? 'border-primary bg-primary/5' : ''}`}>
                  <span className="size-2.5 rounded-full" style={{ background: t.color }} />
                  <span className="flex-1 text-sm font-medium">{t.type}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{n1(t.balance - t.pending)} available</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2"><Label htmlFor="mf">From</Label><Input id="mf" type="date" value={form.from} onChange={(e) => setForm((f) => ({ ...f, from: e.target.value, to: f.to && f.to >= e.target.value ? f.to : e.target.value }))} /></div>
              <div className="grid gap-2"><Label htmlFor="mt">To</Label><Input id="mt" type="date" min={form.from} value={form.to} onChange={(e) => setForm((f) => ({ ...f, to: e.target.value }))} /></div>
            </div>
            {asking > 0 && <p className={`rounded-xl px-3 py-2 text-sm ${after < 0 ? 'bg-red-50 text-red-700' : 'bg-muted'}`}>{days(asking)} of working time. {after < 0 ? `That is ${days(-after)} over your balance.` : `${days(after)} left afterwards.`}</p>}
            <div className="grid gap-2"><Label htmlFor="mr">Reason</Label><Textarea id="mr" rows={3} value={form.reason} onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))} /></div>
          </div>
          <DrawerFooter><Button size="lg" onClick={submit}>Send request</Button><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button></DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
