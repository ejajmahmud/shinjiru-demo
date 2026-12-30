// The employee app (attendance, leave, history, account) in the concept's glass design.
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { locate, notify, isNative, lockEnabled, setLock, biometryAvailable, remindersEnabled, setReminders } from '../native.js';
import { downloadCsv } from '../lib/export.js';
import { ROLE_LABEL } from '../roles.js';
import MapView from '../components/MapView.jsx';
import { AppShell, View, Head, Skel, Ic, Circ, Cta, KV, X, Done, Ring, Count, IMG, useGx, useData, warm } from './kit.jsx';

const NAV = [['/me', 'home', 'Home'], ['/me/leave', 'cal', 'Leave'], ['/me/history', 'clock', 'History'], ['/me/profile', 'user', 'Account']];
const LIGHT = ['/me/leave', '/me/profile'];
const DOT = { 'On time': '#34d399', Late: '#FF9F1C', Leave: '#7dd3fc', Holiday: 'rgba(255,255,255,.45)' };
const pad = (n) => String(n).padStart(2, '0');
const iso = (t) => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
const mins = (s) => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
const span = (m) => `${Math.floor(m / 60)}h ${pad(Math.round(m % 60))}m`;
const dm = (s) => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const n1 = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const NEAR_M = 25000;
function metres(a, b) {
  const R = 6371000, rad = (x) => (x * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
const far = (m) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${m} m`);

// One copy of the employee record for all four screens.
let cache = null; const subs = new Set();
const setMe = (m) => { cache = typeof m === 'function' ? m(cache) : m; subs.forEach((f) => f(cache)); };
function useMe() {
  const [me, set] = useState(cache);
  useEffect(() => { subs.add(set); if (!cache) api.hr.me().then(setMe).catch(() => {}); return () => subs.delete(set); }, []);
  return me;
}

// Slide the handle across (or tap it, or press Enter) to start a clock-in or out.
const ROOM = 277;
function Slide({ label, done, onDone }) {
  const { z } = useGx(); const start = useRef(null); const [x, setX] = useState(0);
  const down = (e) => { if (done) return; e.currentTarget.setPointerCapture(e.pointerId); start.current = { at: e.clientX, moved: 0 }; };
  const move = (e) => { if (!start.current) return; const dx = (e.clientX - start.current.at) / z; start.current.moved = Math.max(start.current.moved, Math.abs(dx)); setX(Math.max(0, Math.min(ROOM, dx))); };
  const up = () => { if (!start.current) return; const go = start.current.moved < 5 || x > ROOM * 0.7; start.current = null; setX(0); if (go) onDone(); };
  return (
    <div className="glass slide">
      <span className="fill" style={{ width: x + 52 }} />
      <span className="lbl" style={{ opacity: 1 - (x / ROOM) * 1.4 }}><span className={done ? '' : 'hint'}>{label}</span></span>
      <button type="button" className="circ red knob" disabled={done} aria-label={label} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDone(); } }}
        style={{ transform: `translateX(${x}px)`, transition: start.current ? 'none' : 'transform .35s cubic-bezier(.2,.75,.2,1)' }}><Ic n={done ? 'ok' : 'right'} s={22} /></button>
    </div>);
}

function Picker({ me, type }) {
  const { close, toast } = useGx(); const { mode } = useAuth();
  const [pos, setPos] = useState(null); const [finding, setFinding] = useState(true); const [all, setAll] = useState(false); const [place, setPlace] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { locate().then(setPos).catch(() => {}).finally(() => setFinding(false)); }, []);
  const list = me.locations.map((l) => ({ ...l, dist: pos && l.lat != null ? metres(pos, l) : null }))
    .filter((l) => all || !pos || l.lat == null || l.dist <= NEAR_M).sort((a, b) => (a.lat == null) - (b.lat == null) || (a.dist ?? 0) - (b.dist ?? 0));
  async function confirm() {
    if (!place) return toast('Choose where you are working'); setBusy(true);
    try {
      // In demo, a blocked or unavailable location never stops a clock-in: the
      // chosen site's own position is recorded instead, and marked as simulated.
      let p = pos; let simulated = false;
      if (!p) { try { p = await locate(); } catch (e) { if (mode !== 'demo') throw e; const site = me.locations.find((l) => l.name === place); const at = site?.lat != null ? site : me.locations.find((l) => l.lat != null); p = { lat: at.lat, lng: at.lng, accuracy: 0 }; simulated = true; } }
      const r = await api.hr.clock({ type, place, ...p }); const rec = r.me[type];
      setMe((m) => ({ ...m, today: r.me })); close();
      toast(r.queued ? `Clocked ${type} at ${rec.time}. Saved on this phone until you are online.` : simulated ? `Clocked ${type} at ${rec.time}, using the site position (demo)` : `Clocked ${type} at ${rec.time}`);
      notify(`Clocked ${type} at ${rec.time}`, rec.place);
    } catch (e) { toast(e.message || 'Not recorded'); } finally { setBusy(false); }
  }
  return (<><X /><h2>Where are you working?</h2>
    <p>{finding ? 'Finding your position...' : pos ? 'Nearest work locations first.' : mode === 'demo' ? 'Location is off. In this demo you can still clock in at any site.' : 'Location is off, so every location is listed.'} <button type="button" onClick={() => setAll(!all)}><b>{all ? 'Show nearest' : 'Show all'}</b></button></p>
    <div className="pick">{list.map((l) => (
      <button type="button" key={l.id} className={place === l.name ? 'sel' : ''} aria-pressed={place === l.name} onClick={() => setPlace(l.name)}>
        <Circ n={l.kind === 'Remote' ? 'home' : l.kind === 'Data centre' ? 'server' : 'pin'} c="dark" s={42} />
        <span><b>{l.name}</b><small>{l.kind}{l.dist != null && ` · ${far(l.dist)} away`}</small></span>
        {l.dist != null && l.dist <= l.radiusM && <i className="pill amber xs">You are here</i>}<i className="radio" />
      </button>))}</div>
    <Cta onClick={confirm} disabled={busy}>{busy ? 'Recording…' : `Confirm clock-${type}`}</Cta></>);
}

function Home({ v, staff }) {
  const HOME = staff ? '/m/clock' : '/me'; const HIST = staff ? null : '/me/history';
  const me = useMe(); const { role } = useAuth(); const { go, sheet, toast } = useGx(); const who = ROLE_LABEL[role] || 'there';
  const [now, setNow] = useState(() => new Date()); const hist = useData('e.hist.', () => api.hr.history());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const flush = () => api.hr.flushClocks().then((r) => { if (r.sent) { if (r.me) setMe((m) => (m ? { ...m, today: r.me } : m)); toast(`${r.sent} saved clock-in${r.sent > 1 ? 's' : ''} sent`); } }).catch(() => {});
    flush(); window.addEventListener('online', flush); return () => window.removeEventListener('online', flush);
  }, [toast]);
  const hr = now.getHours(); const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  if (!me) return <View v={v} bg="home" nav={staff ? undefined : HOME}><Head cur={HOME} /><h1 style={{ top: 116 }}>{hello},<br />{who}</h1><Skel top={212} h={230} /><Skel top={452} h={64} /></View>;
  const inT = me.today.in, outT = me.today.out, done = !!outT, type = inT ? 'out' : 'in';
  const [from, to] = me.hours.split(/-/).map((t) => mins(t.trim())); const [h0, h1] = me.hours.split(/-/).map((t) => t.trim());
  const nowM = hr * 60 + now.getMinutes(); const pct = Math.max(0, Math.min(1, (nowM - from) / (to - from)));
  const worked = inT ? Math.max(0, (mins(outT?.time) ?? nowM) - mins(inT.time)) : 0;
  const state = done ? 'Day complete' : inT ? 'On shift' : nowM > from ? 'Not clocked in' : 'Shift not started';
  const SEG = Math.max(1, Math.round((to - from) / 60));
  const byDate = Object.fromEntries((hist?.days || []).map((r) => [r.date, r]));
  const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => { const t = new Date(monday); t.setDate(monday.getDate() + i); return { t, key: iso(t), rec: byDate[iso(t)] }; });
  const weekH = week.reduce((n, w) => n + (w.rec?.hours || 0), 0) + worked / 60;
  const recent = (hist?.days || []).filter((r) => r.in).slice(0, 4);
  const sites = me.locations.filter((l) => l.lat != null);
  return (
    <View v={v} bg="home" nav={staff ? undefined : HOME}>
      <Head cur={HOME} /><h1 style={{ top: 116 }}>{hello},<br />{who}</h1>
      <div className="flow" style={{ marginTop: 212 }}>
        <div className="glass gcard">
          <div className="h2row"><small>{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</small><span className={`pill xs ${inT && !done ? 'green' : done ? 'frost' : 'amber'}`}>{state}</span></div>
          <div className="time">{pad(hr)}:{pad(now.getMinutes())}<small>{pad(now.getSeconds())}</small></div>
          <div className="where"><Ic n="pin" s={16} />{me.workplace}</div>
          <div className="segs">{Array.from({ length: SEG }, (_, i) => <i key={i}><b style={{ width: Math.max(0, Math.min(1, pct * SEG - i)) * 100 + '%' }} /></i>)}</div>
          <div className="ends"><span>{h0}</span><span>{inT ? `${span(worked)} worked` : `Shift ${Math.round(pct * 100)}% through`}</span><span>{h1}</span></div>
        </div>
        <Slide done={done} onDone={() => sheet(<Picker me={me} type={type} />)} label={done ? `Done for today · ${inT.time} to ${outT.time}` : inT ? 'Slide to clock out' : 'Slide to clock in'} />
        <div className="tiles">
          {[['Clock in', inT?.time, inT?.place], ['Clock out', outT?.time, outT?.place], ['Worked', inT ? span(worked) : null, inT && !done ? 'and counting' : '']].map(([l, val, sub]) => (
            <div className="glass tile" key={l}><small>{l}</small><strong>{val || '-'}</strong><small>{sub || '\u00a0'}</small></div>))}
        </div>
        <div className="glass gcard"><div className="h2row"><h2>This week</h2><small>{weekH.toFixed(1)} h worked</small></div>
          <div className="week">{week.map(({ t, key, rec }) => { const today = key === iso(now); const c = rec ? DOT[rec.status] : today && inT ? DOT['On time'] : null;
            return <span key={key} className={`${today ? 'on' : ''} ${t > now && !today ? 'later' : ''}`}>{t.toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 2)}<b>{t.getDate()}</b><i className="dot" style={{ background: today ? (c ? '#fff' : 'rgba(255,255,255,.4)') : c || 'transparent' }} /></span>; })}</div>
          <div className="legend">{Object.entries(DOT).map(([k, c]) => <span key={k}><i className="dot" style={{ background: c }} />{k}</span>)}</div></div>
        <div className="glass list" style={{ position: 'relative', left: 0, right: 0, top: 0, height: 'auto', padding: '18px 12px 10px' }}>
          <div className="h2row" style={{ padding: '0 4px' }}><h2>Recent days</h2>{HIST && <button type="button" onClick={() => go(HIST)}><b>View all</b></button>}</div>
          {recent.map((r) => <div className="ln" key={r.date} style={{ marginTop: 8, padding: '7px 4px' }}><span className="circ dark" style={{ width: 42, height: 42, font: '500 16px PJ' }}>{r.day}</span>
            <div><b>{r.in} to {r.out}</b><small>{r.place}</small></div><div className="r"><b>{r.hours} h</b><small>{r.status}</small></div></div>)}
          {!hist && <div className="skel" style={{ height: 150, marginTop: 10 }} />}</div>
        <div className="photo edge mapc"><div className="mapbox"><MapView sites={me.locations} height={230}
          points={[inT && { lat: inT.lat, lng: inT.lng, label: 'In', tone: 'me', title: `Clocked in ${inT.time}` }, outT && { lat: outT.lat, lng: outT.lng, label: 'Out', tone: 'idle', title: `Clocked out ${outT.time}` }].filter(Boolean)} /></div>
          <div className="panel dk" style={{ bottom: 10, zIndex: 500 }}><b style={{ fontSize: 15 }}>{sites.length} work locations</b><p style={{ fontSize: 13 }}>Each has its own geofence. You pick one when you clock in.</p></div></div>
      </div>
    </View>);
}

const TONE = { Applied: 'amber', Approved: 'green', Rejected: 'rej', Cancelled: 'soft' };
function Apply({ types, onDone }) {
  const { sheet, close, toast } = useGx(); const t0 = iso(new Date());
  const [key, setKey] = useState(types[0].key); const [from, setFrom] = useState(t0); const [to, setTo] = useState(t0); const [reason, setReason] = useState(''); const [busy, setBusy] = useState(false);
  const picked = types.find((t) => t.key === key); const asking = Math.max(1, Math.round((new Date(to) - new Date(from)) / 864e5) + 1); const after = picked.balance - picked.pending - asking;
  async function send(e) {
    e.preventDefault(); if (to < from) return toast('The end date is before the start date'); if (after < 0) return toast(`That is ${n1(-after)} more than your balance`);
    setBusy(true);
    try { const row = await api.hr.requestLeave({ type: picked.type, from, to, reason }); onDone({ ...row, key }); sheet(<Done t="Request sent" p={`${n1(asking)} ${asking > 1 ? 'days' : 'day'} of ${picked.type.toLowerCase()} is with your manager.`} b="Done" onClick={close} />); }
    catch (er) { toast(er.message || 'Not sent'); } finally { setBusy(false); }
  }
  return (<form onSubmit={send}><X light /><h2>Apply for leave</h2>
    <div className="opts">{types.map((t) => <button type="button" key={t.key} className={`pill ${t.key === key ? 'red' : 'soft'}`} aria-pressed={t.key === key} onClick={() => setKey(t.key)}>{t.type.replace(' leave', '')}</button>)}</div>
    <div className="two"><div><label className="lab" htmlFor="lf">From</label><input id="lf" className="inp" type="date" value={from} onChange={(e) => { setFrom(e.target.value); if (to < e.target.value) setTo(e.target.value); }} /></div>
      <div><label className="lab" htmlFor="lt">To</label><input id="lt" className="inp" type="date" min={from} value={to} onChange={(e) => setTo(e.target.value)} /></div></div>
    <input className="inp" maxLength={80} placeholder="Reason (optional)" aria-label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
    <p style={{ marginTop: 12 }}>{n1(asking)} {asking > 1 ? 'days' : 'day'}. {after < 0 ? 'More than your balance.' : `${n1(after)} left after this.`}</p>
    <Cta type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send request'}</Cta></form>);
}
// Who is off on one day: opened by tapping a date in the team calendar.
function DaySheet({ day, rows, holiday }) {
  const { close } = useGx(); const d = new Date(day + 'T00:00:00');
  const off = rows.filter((r) => r.status === 'Approved').length, wait = rows.filter((r) => r.status === 'Applied').length;
  return (<><X light /><h2>{d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
    <p>{holiday ? `${holiday}. ` : ''}{rows.length ? `${off} approved, ${wait} waiting for approval.` : [0, 6].includes(d.getDay()) ? 'Weekend. Nobody has leave booked.' : 'Everyone on your team is in.'}</p>
    <div className="who">{rows.map((r, i) => (
      <div className="tk" key={i}><Circ n="user" c={r.me ? 'red' : 'soft'} s={42} /><div><b>{r.name}</b><small>{r.type} · {dm(r.from)}{r.to !== r.from ? ` to ${dm(r.to)}` : ''}</small></div><span className={`pill sm ${TONE[r.status]}`}>{r.status}</span></div>))}</div>
    <Cta c="white" onClick={close}>Close</Cta></>);
}
// Month calendar of the team's leave. Each date carries a dot per status.
function TeamCal({ me, mine, typeName }) {
  const { sheet } = useGx(); const now = new Date(); const [ym, setYm] = useState([now.getFullYear(), now.getMonth()]);
  const [y, m] = ym; const first = (new Date(y, m, 1).getDay() + 6) % 7, len = new Date(y, m + 1, 0).getDate(); const today = iso(now);
  const all = useMemo(() => [...me.teamLeave.map((l) => ({ ...l })), ...mine.map((l) => ({ name: 'You', me: true, type: typeName(l.key), from: l.from, to: l.to, status: l.status }))], [me, mine, typeName]);
  const on = (k) => all.filter((l) => l.from <= k && l.to >= k);
  const move = (n) => setYm(([yy, mm]) => { const d = new Date(yy, mm + n, 1); return [d.getFullYear(), d.getMonth()]; });
  const offToday = on(today).filter((l) => l.status === 'Approved').length;
  return (
    <div className="wcard tcal"><div className="t"><div><h3>Team calendar</h3><small>{me.team} team · {offToday} off today</small></div>
      <div className="mnav"><button type="button" className="circ soft" aria-label="Previous month" onClick={() => move(-1)}><Ic n="left" s={16} /></button><b>{new Date(y, m, 1).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</b><button type="button" className="circ soft" aria-label="Next month" onClick={() => move(1)}><Ic n="right" s={16} /></button></div></div>
      <div className="cgrid" key={y + '-' + m}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <em key={d}>{d}</em>)}{Array.from({ length: first }, (_, i) => <i key={'p' + i} />)}
        {Array.from({ length: len }, (_, i) => { const k = `${y}-${pad(m + 1)}-${pad(i + 1)}`; const rows = on(k).filter((l) => l.status !== 'Cancelled' || l.me); const hol = me.holidays?.[k]; const we = (first + i) % 7 > 4;
          const ap = rows.some((l) => l.status === 'Approved'), wt = rows.some((l) => l.status === 'Applied'), rj = rows.some((l) => l.status === 'Rejected'), mineOn = rows.some((l) => l.me && (l.status === 'Approved' || l.status === 'Applied'));
          return (<button type="button" key={k} className={`${k === today ? 'now' : ''} ${we ? 'we' : ''} ${hol ? 'hol' : ''} ${mineOn ? 'mine' : ''}`} aria-label={`${i + 1}, ${rows.length} on leave`} onClick={() => sheet(<DaySheet day={k} rows={rows} holiday={hol} />)}>
            <b>{i + 1}</b><span>{ap && <i className="dot" style={{ background: '#D9141A' }} />}{wt && <i className="dot" style={{ background: '#FF9F1C' }} />}{rj && !ap && !wt && <i className="dot" style={{ background: '#1A1A1A' }} />}{hol && <i className="dot" style={{ background: '#8b8b8b' }} />}</span></button>); })}</div>
      <div className="legend"><span><i className="dot" style={{ background: '#D9141A' }} />Approved</span><span><i className="dot" style={{ background: '#FF9F1C' }} />Applied</span><span><i className="dot" style={{ background: '#8b8b8b' }} />Holiday</span><span><i className="ringdot" />Your leave</span></div>
      <p className="muted" style={{ marginTop: 8, fontSize: 12.5 }}>Tap a date to see who is off.</p></div>);
}
function Leave({ v }) {
  const me = useMe(); const { sheet, close, toast } = useGx(); const [extra, setExtra] = useState([]); const [gone, setGone] = useState([]); const [f, setF] = useState('all');
  const year = new Date().getFullYear();
  const log = useMemo(() => (me ? [...extra, ...me.leaveLog].filter((l) => l.from.startsWith(String(year))).map((l) => (gone.includes(l.id) ? { ...l, status: 'Cancelled' } : l)) : []), [me, extra, gone, year]);
  if (!me) return <View v={v} light bg="light" nav="/me/leave"><Head red cur="/me/leave" /><h1 className="one" style={{ top: 116 }}>Your leave</h1><Skel top={222} h={190} /></View>;
  const sum = (k, st) => log.filter((l) => l.key === k && l.status === st).reduce((n, l) => n + l.days, 0);
  const types = me.leave.map((t) => { const taken = sum(t.key, 'Approved'), pending = sum(t.key, 'Applied'); return { ...t, taken, pending, balance: t.eligible - taken }; });
  const hero = types[0]; const applied = log.filter((l) => l.status === 'Applied').length;
  const name = (k) => types.find((t) => t.key === k)?.type || k;
  const open = (l) => sheet(<><X light /><h2>{name(l.key)}</h2><p><span className={`pill sm ${TONE[l.status]}`}>{l.status}</span></p>
    <KV rows={[['Request', l.id], ['From', dm(l.from)], ['To', dm(l.to)], ['Days', n1(l.days)], ...(l.reason ? [['Reason', l.reason]] : []), ...(l.note ? [['Manager note', l.note]] : [])]} />
    {l.status === 'Applied' ? <Cta a="ink" onClick={() => { setGone((g) => [...g, l.id]); close(); toast('Request cancelled'); }}>Cancel request</Cta> : <Cta c="white" onClick={close}>Close</Cta>}</>);
  const shown = log.filter((l) => f === 'all' || l.status === f).sort((a, b) => (a.from < b.from ? 1 : -1));
  return (
    <View v={v} light bg="light" nav="/me/leave">
      <Head red cur="/me/leave" /><h1 className="one" style={{ top: 116 }}>Your leave</h1>
      <div className="chips" style={{ top: 172 }}><span className="pill white sm">{year}</span>{applied > 0 && <button type="button" className="pill amber sm" onClick={() => setF(f === 'Applied' ? 'all' : 'Applied')}>{applied} waiting for approval</button>}</div>
      <div className="flow" style={{ marginTop: 222 }}>
        <div className="photo edge" style={{ height: 372 }}><img src={IMG('calendar.jpg')} alt="" style={{ objectPosition: '50% 0' }} />
          <div className="panel" style={{ bottom: 10 }}><div className="row2"><Ring value={hero.balance} total={hero.eligible} size={78}><b>{n1(hero.balance)}</b><small>days left</small></Ring>
            <div><h3 style={{ position: 'static' }}>{hero.type}</h3><p style={{ position: 'static', marginTop: 4 }}>{n1(hero.taken)} taken, {n1(hero.pending)} applied, of {hero.eligible} this year.</p></div></div>
          <Cta onClick={() => sheet(<Apply types={types} onDone={(r) => setExtra((x) => [r, ...x])} />)}>Apply for leave</Cta></div></div>
        {types.slice(1).map((t) => (
          <div className="wcard" key={t.key}><div className="t"><div><h3>{t.type}</h3><small>{t.paid ? 'Paid' : 'Unpaid'} · {t.eligible} days a year</small></div><span className="pill soft sm">{n1(t.balance)} left</span></div>
            <i className="bar"><i style={{ width: Math.min(100, (t.taken / t.eligible) * 100) + '%' }} /></i><div className="t"><small>Taken {n1(t.taken)}</small><small>Applied {n1(t.pending)}</small></div></div>))}
        <TeamCal me={me} mine={log} typeName={name} />
        <div className="scrollx">{['all', 'Applied', 'Approved', 'Rejected', 'Cancelled'].map((s) => <button type="button" key={s} className={`pill sm ${f === s ? 'ink' : 'white'}`} aria-pressed={f === s} onClick={() => setF(s)}>{s === 'all' ? 'All requests' : s}</button>)}</div>
        {shown.map((l) => <button type="button" className="wcard tk" key={l.id} onClick={() => open(l)}><Circ n="cal" c="soft" s={44} /><div><b>{name(l.key)}</b><small>{dm(l.from)}{l.to !== l.from ? ` to ${dm(l.to)}` : ''} · {n1(l.days)} {l.days > 1 ? 'days' : 'day'}</small></div><span className={`pill sm ${TONE[l.status]}`}>{l.status}</span></button>)}
        {!shown.length && <div className="wcard empty">No requests here.</div>}
      </div>
    </View>);
}

function History({ v }) {
  const { toast } = useGx(); const [key, setKey] = useState(''); const h = useData('e.hist.' + key, () => api.hr.history(key || undefined));
  if (!h) return <View v={v} bg="billing" nav="/me/history"><Head cur="/me/history" /><Skel top={436} h={264} /></View>;
  const [y, m] = h.key.split('-').map(Number); const first = (new Date(y, m - 1, 1).getDay() + 6) % 7; const len = new Date(y, m, 0).getDate();
  const by = Object.fromEntries(h.days.map((d) => [d.day, d])); const today = iso(new Date());
  const exportCsv = () => { downloadCsv({ filename: `attendance-${h.key}`, title: 'Attendance record', period: h.month,
    columns: [{ label: 'Date', key: 'date' }, { label: 'Day', key: 'dow' }, { label: 'Status', key: 'status' }, { label: 'Clock in', key: 'in' }, { label: 'Clock out', key: 'out' }, { label: 'Hours', key: 'hours' }, { label: 'Work location', key: 'place' }, { label: 'Note', key: 'label' }],
    rows: h.days.slice().reverse(), totals: ['Total hours', '', '', '', '', h.hours] }); toast(`${h.month} saved as a spreadsheet`); };
  return (
    <View v={v} bg="billing" nav="/me/history">
      <Head cur="/me/history" />
      <h1 style={{ top: 150, fontSize: 30 }}>{h.month}</h1><div className="huge" style={{ top: 190 }}><Count value={h.hours} /> hours</div>
      <p className="lead" style={{ top: 254 }}>{h.onTime} on time · {h.late} late · {h.leave} leave · {h.holiday} holiday</p>
      <div className="flow" style={{ marginTop: 296 }}>
        <div className="scrollx">{h.months.map((mo) => <button type="button" key={mo.key} className={`pill sm ${mo.key === h.key ? 'red' : 'glassy'}`} aria-pressed={mo.key === h.key} onClick={() => setKey(mo.key)}>{mo.short} {mo.key.slice(0, 4)}</button>)}</div>
        <div className="glass gcard"><div className="h2row"><h2>Calendar</h2><small>{h.onTime + h.late} days worked</small></div>
          <div className="calg">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <em key={i}>{d}</em>)}{Array.from({ length: first }, (_, i) => <i key={'p' + i} />)}
            {Array.from({ length: len }, (_, i) => { const d = by[i + 1]; const k = `${h.key}-${pad(i + 1)}`; return <span key={i} className={k === today ? 'now' : d ? '' : 'off'} title={d ? d.status : ''}>{i + 1}{d && DOT[d.status] && <i className="dot" style={{ background: k === today ? '#fff' : DOT[d.status] }} />}</span>; })}</div>
          <div className="legend">{Object.entries(DOT).map(([k, c]) => <span key={k}><i className="dot" style={{ background: c }} />{k}</span>)}</div></div>
        <div className="glass list" style={{ position: 'relative', left: 0, right: 0, top: 0, height: 'auto', padding: '18px 12px 10px' }}><h2 style={{ padding: '0 4px', fontSize: 18 }}>Every day</h2>
          {h.days.map((r) => <div className="ln" key={r.date} style={{ marginTop: 8, padding: '7px 4px' }}><span className="circ dark" style={{ width: 42, height: 42, font: '500 16px PJ' }}>{r.day}</span>
            <div><b>{r.in ? `${r.in} to ${r.out}` : r.label || r.status}</b><small>{r.in ? r.place : r.dow}</small></div><div className="r"><b>{r.hours ? `${r.hours} h` : ''}</b><small>{r.status}</small></div></div>)}</div>
        <Cta c="white" onClick={exportCsv}>Export {h.short} as spreadsheet</Cta>
      </div>
    </View>);
}

function Profile({ v }) {
  const me = useMe(); const { client, logout } = useAuth(); const { toast } = useGx();
  const [lock, setL] = useState(lockEnabled()); const [rem, setR] = useState(remindersEnabled()); const [bio, setBio] = useState(false);
  useEffect(() => { if (isNative) biometryAvailable().then(setBio).catch(() => {}); }, []);
  const flipLock = async () => { try { await setLock(!lock); setL(!lock); toast('App lock ' + (lock ? 'off' : 'on')); } catch { toast('Could not change app lock'); } };
  const flipRem = async () => { try { await setReminders(!rem, me?.hours); setR(!rem); toast('Shift reminders ' + (rem ? 'off' : 'on')); } catch { toast('Could not change reminders'); } };
  const c = client || {};
  return (
    <View v={v} light bg="light" nav="/me/profile">
      <Head red cur="/me/profile" /><h1 className="one" style={{ top: 116 }}>Your account</h1>
      <div className="flow" style={{ marginTop: 172 }}>
        <div className="wcard"><h3>{[c.firstname, c.lastname].filter(Boolean).join(' ')}</h3><small>{me ? `${me.team} team` : ''}</small>
          {me && <KV rows={[['Email', c.email || ''], ['Workplace', me.workplace], ['Hours', me.hours], ['Contract', `${dm(me.contract.from)} to ${new Date(me.contract.to).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`]].filter((r) => r[1])} />}</div>
        <div className="wcard tk"><Circ n="phone" c="soft" s={44} /><div><b>This phone is linked</b><small>Clock-ins are accepted from one phone only.</small></div><span className="pill soft sm">Linked</span></div>
        {isNative && bio && <div className="wcard"><div className="t"><div><h3>App lock</h3><small>Fingerprint or face to open</small></div><button type="button" className="sw" role="switch" aria-checked={lock} aria-label="App lock" onClick={flipLock} /></div></div>}
        {isNative && <div className="wcard"><div className="t"><div><h3>Shift reminders</h3><small>Before your shift starts and when it ends</small></div><button type="button" className="sw" role="switch" aria-checked={rem} aria-label="Shift reminders" onClick={flipRem} /></div></div>}
        <div className="wcard"><h3>Privacy</h3><p className="muted" style={{ marginTop: 6 }}>Your location is read only at the moment you clock in or out. Attendance and leave are visible to you, your manager and HR.</p></div>
        <Cta a="ink" onClick={logout}>Sign out</Cta>
      </div>
    </View>);
}

export const MyDay = Home;
const SCREENS = { '/me': Home, '/me/leave': Leave, '/me/history': History, '/me/profile': Profile };
export default function EmployeeApp() {
  useEffect(() => { warm('e.hist.', () => api.hr.history()); return () => { cache = null; }; }, []);
  return <AppShell nav={NAV} home="/me" isLight={(p) => LIGHT.includes(p)} render={(p) => { const C = SCREENS[p]; return C ? <C /> : null; }} />;
}
