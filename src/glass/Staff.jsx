// The staff app for phones, in the concept's glass design: one home screen and
// the screens each role works in. The desktop console stays as it is.
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { ROLE_LABEL, ROLE_HOME, navForRole } from '../roles.js';
import { AppShell, View, Head, Skel, Ic, Circ, Cta, KV, X, Done, Ring, Count, IMG, useGx, useData, warm } from './kit.jsx';
import { rm, big, pc, dmy, List, Row, Bars, Hero } from './staffkit.jsx';
import { MORE, MORE_LIGHT } from './StaffMore.jsx';
import MapView from '../components/MapView.jsx';
import { MyDay } from './Employee.jsx';

const TAB = { tickets: ['/m/tickets', 'help', 'Tickets'], network: ['/m/network', 'server', 'Network'], sales: ['/m/sales', 'coins', 'Sales'], clients: ['/m/clients', 'users', 'Clients'],
  employees: ['/m/employees', 'users', 'Employees'], datacentre: ['/m/datacentre', 'server', 'Datacentre'], web: ['/m/web', 'globe', 'Web projects'], projects: ['/m/projects', 'tasks', 'Projects'], knowledge: ['/m/knowledge', 'mail', 'Knowledge'], billing: ['/m/billing', 'bill', 'Billing'], marketing: ['/m/marketing', 'mega', 'Marketing'], people: ['/m/people', 'cal', 'People'], approvals: ['/m/approvals', 'tasks', 'Approvals'], reports: ['/m/reports', 'chart', 'Reports'] };
const ROLE_TABS = { support: ['tickets', 'network', 'datacentre'], sales: ['sales', 'clients', 'tickets'], marketing: ['marketing', 'web', 'projects'], billing: ['billing', 'clients', 'approvals'],
  hr: ['people', 'approvals', 'employees'], admin: ['tickets', 'clients', 'billing'], clevel: ['sales', 'billing', 'reports'] };
const LIGHT = ['/m/tickets', '/m/clients', '/m/marketing', '/m/people', '/m/approvals', '/m/account', ...MORE_LIGHT];
// Where each console module lives in the phone app.
const APP_PATH = { '/staff/ops': '/m', '/staff/tickets': '/m/tickets', '/staff/network': '/m/network', '/staff/sales': '/m/sales', '/staff/clients': '/m/clients', '/staff/billing': '/m/billing', '/staff/marketing': '/m/marketing', '/staff/web': '/m/web',
  '/staff/hr/attendance': '/m/people', '/staff/hr/leave': '/m/people', '/staff/approvals': '/m/approvals', '/staff/reports': '/m/reports', '/staff/projects': '/m/projects', '/staff/knowledge': '/m/knowledge', '/staff/datacentre': '/m/datacentre',
  '/staff/procurement': '/m/procurement', '/staff/hr/recruitment': '/m/recruitment', '/staff/hr/performance': '/m/performance', '/staff/hr/shifts': '/m/shifts', '/staff/hr/claims': '/m/claims', '/staff/hr/employees': '/m/employees',
  '/staff/hr/payroll': '/m/payroll', '/staff/announcements': '/m/announcements', '/staff/assets': '/m/assets', '/staff/team': '/m/team' };
const MOD_ICON = { '/m/tickets': 'help', '/m/network': 'server', '/m/sales': 'coins', '/m/clients': 'users', '/m/billing': 'bill', '/m/marketing': 'mega', '/m/web': 'globe', '/m/people': 'cal', '/m/approvals': 'tasks', '/m/reports': 'chart', '/m/projects': 'tasks',
  '/m/knowledge': 'mail', '/m/datacentre': 'server', '/m/procurement': 'box', '/m/recruitment': 'user', '/m/performance': 'chart', '/m/shifts': 'clock', '/m/claims': 'wallet', '/m/employees': 'users', '/m/payroll': 'coins',
  '/m/announcements': 'mega', '/m/assets': 'box', '/m/team': 'users', '/staff/templates': 'bill' };
const modulesOf = (role) => { const seen = new Set(); const all = [{ label: 'Clock in', group: 'My day', to: '/m/clock', icon: 'clock' }, ...navForRole(role).map((n) => ({ label: n.to === '/staff/hr/attendance' ? 'People' : n.label, group: n.group, to: APP_PATH[n.to] || n.to }))];
  return all.filter((m) => m.to !== '/m' && !seen.has(m.to) && seen.add(m.to)).map((m) => ({ ...m, icon: m.icon || MOD_ICON[m.to] || 'box' })); };
// Every module a role can open, as a grid. Used in the More sheet and on Home.
function Modules({ role, dark, onPick }) {
  const { go } = useGx(); const all = modulesOf(role); const groups = [...new Set(all.map((m) => m.group))];
  return (<div className={`mods ${dark ? 'dk' : ''}`}>{groups.map((g) => (<div key={g}><small>{g}</small><div className="mgrid">{all.filter((m) => m.group === g).map((m) => (
    <button type="button" key={m.to} onClick={() => { onPick?.(); go(m.to); }}><span className={`circ ${dark ? 'dark' : 'soft'}`} style={{ width: 44, height: 44 }}><Ic n={m.icon} s={19} /></span><b>{m.label}</b></button>))}</div></div>))}</div>);
}
function MoreSheet({ role }) { const { go } = useGx(); return (<><X /><h2>All modules</h2><p>Everything your role can open.</p><Modules role={role} /><Cta c="white" onClick={() => go('/m/account')}>Account and settings</Cta></>); }
const navOf = (role) => [['/m', 'home', 'Home'], ...(ROLE_TABS[role] || []).slice(0, 3).map((k) => TAB[k]), ['#more', 'menu', 'More']];
function Home({ v }) {
  const { client, role } = useAuth(); const { go } = useGx(); const nav = navOf(role); const mods = modulesOf(role); const has = (p) => mods.some((m) => m.to === p);
  const o = useData('s.ops', api.staff.overview); const team = useData('s.team', api.staff.team); const att = useData('s.att', api.hr.attendance);
  const hr = new Date().getHours(); const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  if (!o) return <View v={v} bg="home" nav="/m"><Head cur="/m" /><h1 style={{ top: 116 }}>{hello},<br />{ROLE_LABEL[role]}</h1><Skel top={212} h={190} /><Skel top={418} h={120} /></View>;
  const first = nav[1] && nav[1][0][0] !== '#' ? nav[1][0] : '/m';
  const T = [['bill', `${o.pendingOrders} pending orders`, 'Waiting to be accepted', 'Review', has('/m/billing') ? '/m/billing' : has('/m/sales') ? '/m/sales' : null],
    ['help', `${o.ticketsWaiting} tickets waiting`, 'In the support queue', 'Open', has('/m/tickets') ? '/m/tickets' : null],
    ['renew', `${o.pendingCancellations} cancellations queued`, 'Clients asking to leave', 'See', has('/m/clients') ? '/m/clients' : null],
    ['tasks', `${o.pendingModuleActions} approvals waiting`, 'Leave, claims and purchases', 'Decide', has('/m/approvals') ? '/m/approvals' : null]].filter((r) => r[4]).slice(0, 3);
  const present = att ? att.log.filter((r) => r.in).length : 0;
  const hero = role === 'support' ? ['Tickets waiting', o.ticketsWaiting, '', `${o.usersOnlineLastHour} clients online in the last hour`]
    : role === 'hr' && att ? ['In today', present, ` of ${att.log.length}`, `${att.log.filter((r) => r.status === 'Late').length} late, ${att.log.length - present} not in`]
      : ['Monthly recurring revenue', o.mrr, '', `${o.activeClients.toLocaleString()} active clients`];
  const lines = [...o.revenueByLine].sort((a, b) => b.value - a.value); const tot = lines.reduce((n, l) => n + l.value, 0);
  return (
    <View v={v} bg="home" nav="/m">
      <Head cur="/m" /><h1 style={{ top: 116 }}>{hello},<br />{ROLE_LABEL[role]}</h1>
      <div className="flow" style={{ marginTop: 212 }}>
        {T.length > 0 && <section className="warn att" style={{ position: 'relative', left: 0, right: 0, top: 0 }}><h2>{T.length} {T.length > 1 ? 'things need' : 'thing needs'} attention</h2>
          {T.map(([ic, t, s2, b, to]) => <button type="button" key={t} onClick={() => go(to)}><Circ n={ic} c="wc" s={40} /><span><b>{t}</b><small>{s2}</small></span><i className="pill go">{b}</i></button>)}</section>}
        <div className="glass gcard"><div className="h2row"><small>{hero[0]}</small><span className="pill xs frost">{ROLE_LABEL[role]}</span></div>
          <div className="num" style={{ marginTop: 8 }}>{hero[0].includes('revenue') ? 'MYR ' : ''}<Count value={hero[1]} />{hero[2]}</div><p className="muted" style={{ marginTop: 4 }}>{hero[3]}</p>
          <Bars data={o.revenueSeries} /><div className="ends"><span>14 days ago</span><span>Revenue, MYR thousands a day</span><span>Today</span></div></div>
        <div className="glass gcard"><div className="h2row"><h2>Your modules</h2><small>{modulesOf(role).length} available</small></div><Modules role={role} dark /></div>
        <div className="glass gcard"><div className="h2row"><h2>Revenue by product line</h2><small>{rm(tot)}</small></div>
          <div className="split">{lines.map((l, i) => <i key={l.label} style={{ flex: l.value, background: ['#fff', 'rgba(255,255,255,.72)', '#ff5a5d', '#FF9F1C', 'rgba(255,255,255,.4)', 'rgba(255,255,255,.25)'][i % 6] }} />)}</div>
          {lines.slice(0, 4).map((l, i) => <div className="ends" key={l.label} style={{ fontSize: 13 }}><span><i className="dot" style={{ background: ['#fff', 'rgba(255,255,255,.72)', '#ff5a5d', '#FF9F1C'][i], marginRight: 7 }} />{l.label}</span><span><b>{rm(l.value)}</b> · {pc(l.value, tot)}%</span></div>)}</div>
        <List title="On shift now" more={<small>{team ? team.length : ''} people</small>}>
          {(team || []).slice(0, 5).map((p) => <Row key={p.id} ic="user" t={p.name} s={p.role} r={`${p.tickets} tickets`} r2={`on for ${p.since}`} />)}
          {!team && <div className="skel" style={{ height: 150, marginTop: 10 }} />}</List>
        <Cta onClick={() => go('/m/clock')}>Clock in or out</Cta>
      </div>
    </View>);
}

const STATE = { New: 'amber', Open: 'openp', Assigned: 'soft', Pending: 'soft', Answered: 'green', Closed: 'soft' };
function TicketSheet({ id }) {
  const { toast } = useGx(); const [t, set] = useState(null); const [msg, setMsg] = useState(''); const [sent, setSent] = useState([]);
  useEffect(() => { api.staff.ticket(id).then(set).catch(() => {}); }, [id]);
  if (!t) return <><X light /><h2>Loading…</h2></>;
  const send = (e) => { e.preventDefault(); const m = msg.trim(); if (!m) return toast('Write a reply first'); setSent((x) => [...x, m]); setMsg(''); toast('Reply sent'); };
  return (<form onSubmit={send}><X light /><h2>{t.subject}</h2><p>{t.ref} · {t.requester} · {t.channel}</p>
    <div className="opts"><span className={`pill sm ${STATE[t.state] || 'soft'}`}>{t.state}</span><span className={`pill sm ${t.priority === 'Urgent' || t.priority === 'High' ? 'amber' : 'soft'}`}>{t.priority}</span><span className="pill sm soft">{t.owner || 'Unassigned'}</span></div>
    <div className="thread">{t.messages.slice(-3).map((m, i) => <div key={i} className={`bubble ${m.side}`}><small>{m.from} · {String(m.at).slice(5, 16)}</small>{m.body.length > 260 ? m.body.slice(0, 260) + '…' : m.body}</div>)}
      {sent.map((m, i) => <div key={'s' + i} className="bubble out"><small>You · just now</small>{m}</div>)}</div>
    <input className="inp" maxLength={300} placeholder="Write a reply" aria-label="Reply" value={msg} onChange={(e) => setMsg(e.target.value)} />
    <Cta type="submit">Send reply</Cta></form>);
}
function Tickets({ v }) {
  const d = useData('s.tickets', api.staff.tickets); const { sheet } = useGx(); const [f, setF] = useState('all');
  const L = d?.tickets || []; const st = d?.stats;
  const shown = L.filter((t) => f === 'all' || (f === 'un' ? !t.owner || t.owner === 'Unassigned' : f === 'hi' ? ['Urgent', 'High'].includes(t.priority) : t.unread));
  return (
    <View v={v} light bg="light" nav="/m/tickets">
      <Head red cur="/m/tickets" /><h1 className="one" style={{ top: 116 }}>Support desk</h1>
      <div className="chips" style={{ top: 172 }}><span className="pill ink sm">{st ? st.waiting : '…'} waiting</span>{st?.overdue > 0 && <button type="button" className="pill amber sm" onClick={() => setF(f === 'hi' ? 'all' : 'hi')}>{st.overdue} overdue</button>}</div>
      <div className="flow" style={{ marginTop: 222 }}>
        {!d && <><div className="skel" style={{ height: 262 }} /><div className="skel" style={{ height: 80 }} /></>}
        {st && <div className="photo edge" style={{ height: 262 }}><img src={IMG('hq.jpg')} alt="Shinjiru office building" style={{ objectPosition: '50% 0' }} />
          <div className="panel dk" style={{ bottom: 10 }}><div className="row2"><Ring value={Math.max(0, 30 - st.firstResponseMins)} total={30} size={74} color="#fff" track="rgba(255,255,255,.25)"><b style={{ fontSize: 22 }}>{st.firstResponseMins}</b><small style={{ color: '#fff' }}>min</small></Ring>
            <div><b style={{ fontSize: 15 }}>First reply today</b><p style={{ position: 'static', fontSize: 13 }}>{st.resolvedToday} resolved · {st.newUnassigned} unassigned · {st.openMine} yours</p></div></div></div></div>}
        <div className="scrollx">{[['all', 'All'], ['new', 'Unread'], ['un', 'Unassigned'], ['hi', 'Priority']].map(([k, t]) => <button type="button" key={k} className={`pill sm ${f === k ? 'ink' : 'white'}`} aria-pressed={f === k} onClick={() => setF(k)}>{t}</button>)}</div>
        {st && L.length < st.waiting && <small style={{ padding: '0 4px' }}>Showing the {L.length} most recent of {st.waiting} waiting.</small>}
        {shown.map((t) => <button type="button" className="wcard tk" key={t.id} onClick={() => sheet(<TicketSheet id={t.id} />)}><Circ n="help" c={t.unread ? 'red' : 'soft'} s={44} /><div><b>{t.subject}</b><small>{t.ref} · {t.requester} · {t.updated} ago</small></div><span className={`pill sm ${STATE[t.state] || 'soft'}`}>{t.state}</span></button>)}
        {d && !shown.length && <div className="wcard empty">Nothing in this view.</div>}
      </div>
    </View>);
}

function Network({ v }) {
  const n = useData('s.net', api.staff.network);
  if (!n) return <View v={v} bg="planet" nav="/m/network"><Head cur="/m/network" /><Skel top={262} h={300} /></View>;
  const up = n.filter((x) => x.status === 'Operational').length; const avg = n.reduce((a, x) => a + x.uptime, 0) / n.length; const busy = [...n].sort((a, b) => b.load - a.load)[0];
  return (
    <View v={v} bg="planet" nav="/m/network">
      <Head cur="/m/network" /><h1 style={{ top: 150, fontSize: 30 }}>Network</h1><div className="huge" style={{ top: 190 }}>{up} of {n.length} up</div>
      <p className="lead" style={{ top: 254 }}>{up === n.length ? 'All systems operational' : <><span className="pill amber sm">{n.length - up} degraded</span> Busiest: {busy.node}</>}</p>
      <div className="flow" style={{ marginTop: 304 }}>
        <div className="tiles two"><div className="glass tile"><small>Average uptime</small><strong>{avg.toFixed(2)}%</strong><small>last 30 days</small></div><div className="glass tile"><small>Busiest node</small><strong>{Math.round(busy.load * 100)}%</strong><small>{busy.node}</small></div></div>
        {n.map((x) => (<div className="glass gcard" key={x.id} style={{ padding: '14px 16px' }}><div className="h2row"><b style={{ fontSize: 15 }}>{x.node}</b><span className={`pill xs ${x.status === 'Operational' ? 'green' : 'amber'}`}>{x.status}</span></div>
          <small>{x.host}</small><div className="segs" style={{ marginTop: 10 }}><i><b style={{ width: Math.round(x.load * 100) + '%', background: x.load > 0.8 ? 'var(--amber)' : '#fff' }} /></i></div>
          <div className="ends"><span>Load {Math.round(x.load * 100)}%</span><span>Uptime {x.uptime}%</span></div></div>))}
      </div>
    </View>);
}

const SRC = [['team', 'Sales team', '#fff'], ['website', 'Website', '#ff5a5d'], ['reseller', 'Resellers', '#FF9F1C'], ['whatsapp', 'WhatsApp', 'rgba(255,255,255,.7)'], ['livechat', 'Live chat', 'rgba(255,255,255,.5)'], ['phone', 'Phone', 'rgba(255,255,255,.36)'], ['telegram', 'Telegram', 'rgba(255,255,255,.24)']];
function Sales({ v }) {
  const [year, setYear] = useState(''); const s = useData('s.sales.' + year, () => api.staff.sales(year || undefined));
  const daily = useData('s.daily', api.staff.salesDaily); const [mk, setMk] = useState('local'); const D = daily?.[mk];
  if (!s) return <View v={v} bg="billing" nav="/m/sales"><Head cur="/m/sales" /><Skel top={436} h={264} /></View>;
  const sum = (k) => s.monthly.reduce((n, m) => n + (m[k] || 0), 0); const src = SRC.map(([k, t, c]) => ({ k, t, c, val: sum(k) })).sort((a, b) => b.val - a.val); const tot = src.reduce((n, x) => n + x.val, 0);
  const months = s.monthly.map((m) => SRC.reduce((n, [k]) => n + (m[k] || 0), 0)); const won = s.team.reps.reduce((n, r) => n + r.won, 0);
  return (
    <View v={v} bg="billing" nav="/m/sales">
      <Head cur="/m/sales" /><h1 style={{ top: 150, fontSize: 30 }}>Sales in {s.year}</h1><div className="huge" style={{ top: 190 }}>MYR <Count value={s.totals.revenue / 1000} decimals={2} />M</div>
      <p className="lead" style={{ top: 254 }}><span className={`pill sm ${s.totals.growth >= 0 ? 'green' : 'amber'}`}>{s.totals.growth >= 0 ? '+' : ''}{s.totals.growth}%</span> on last year · {s.totals.orders.toLocaleString()} orders</p>
      <div className="flow" style={{ marginTop: 304 }}>
        <div className="scrollx">{s.years.map((y) => <button type="button" key={y} className={`pill sm ${y === s.year ? 'red' : 'glassy'}`} aria-pressed={y === s.year} onClick={() => setYear(String(y))}>{y}</button>)}</div>
        {D && <div className="glass gcard"><div className="h2row"><h2>Daily report</h2><small>to end of {dmy(daily.asOf)}</small></div>
          <div className="opts" style={{ marginTop: 10 }}>{[['local', 'Local'], ['offshore', 'Offshore']].map(([k, t]) => <button type="button" key={k} className={`pill ${mk === k ? 'red' : 'glassy'}`} aria-pressed={mk === k} onClick={() => setMk(k)}>{t}</button>)}</div>
          <div className="tiles two" style={{ marginTop: 12 }}><div className="tile" style={{ background: 'rgba(255,255,255,.07)' }}><small>Active clients</small><strong>{D.active.toLocaleString()}</strong><small>{D.activeChange >= 0 ? '+' : ''}{D.activeChange} today · {D.gained >= 0 ? '+' : ''}{D.gained.toLocaleString()} this year</small></div>
            <div className="tile" style={{ background: 'rgba(255,255,255,.07)' }}><small>New signups</small><strong>{D.signups}</strong><small>+{D.signupsChange} today</small></div></div>
          {D.hosting && <div className="ends" style={{ fontSize: 13, marginTop: 12 }}><span><b>Hosting plans</b></span><span><b>{D.hosting.paid}</b> of {D.hosting.target} · +{D.hosting.change} today</span></div>}
          {D.total && <div className="ends" style={{ fontSize: 13, marginTop: 12 }}><span><b>Month to date</b></span><span><b>{D.total.currency} {D.total.amount.toLocaleString('en-MY', { minimumFractionDigits: 2 })}</b> · {D.total.currency} {D.total.dailyAverage.toLocaleString('en-MY', { minimumFractionDigits: 2 })} a day</span></div>}
          {D.products.map((p) => { const hit = p.paid >= p.target; return (<div key={p.name} style={{ marginTop: 10 }}><div className="ends" style={{ marginTop: 0, fontSize: 13 }}><span>{p.name}{p.change ? <b style={{ color: '#6ee7a8', marginLeft: 6 }}>+{p.change}</b> : null}</span><span><b>{p.paid}</b> of {p.target}{hit ? ' · reached' : ''}</span></div>
            <div className="segs" style={{ marginTop: 5 }}><i><b style={{ width: Math.min(100, pc(p.paid, p.target)) + '%', background: hit ? '#34d399' : pc(p.paid, p.target) < 40 ? 'var(--amber)' : '#fff' }} /></i></div></div>); })}</div>}
        <div className="glass gcard"><div className="h2row"><h2>Month by month</h2><small>MYR thousands</small></div><Bars data={months} hi={months.indexOf(Math.max(...months))} /><div className="ends"><span>Jan</span><span>Best: {s.months[months.indexOf(Math.max(...months))]}</span><span>Dec</span></div></div>
        <div className="glass gcard"><div className="h2row"><h2>Where sales come from</h2><small>{src[0].t} leads</small></div>
          <div className="split">{src.map((x) => <i key={x.k} style={{ flex: x.val, background: x.c }} />)}</div>
          {src.map((x) => <div className="ends" key={x.k} style={{ fontSize: 13 }}><span><i className="dot" style={{ background: x.c, marginRight: 7 }} />{x.t}</span><span><b>MYR {big(x.val * 1000)}</b> · {pc(x.val, tot)}%</span></div>)}</div>
        <div className="glass gcard"><div className="h2row"><h2>Sales team target</h2><small>{pc(won, s.team.target)}% reached</small></div>
          <div className="segs"><i><b style={{ width: Math.min(100, pc(won, s.team.target)) + '%' }} /></i></div><div className="ends"><span>Won MYR {big(won * 1000)}</span><span>Target MYR {big(s.team.target * 1000)}</span></div></div>
        <List title="Sales team" more={<small>won this year</small>}>{[...s.team.reps].sort((a, b) => b.won - a.won).map((r, i) => <Row key={r.name} num={i + 1} t={r.name} s={`${r.deals} deals · ${r.winRate}% win rate`} r={`MYR ${big(r.won * 1000)}`} r2={`${pc(r.won, r.target)}% of target`} />)}</List>
        <List title="Open pipeline" more={<small>{s.team.stages.reduce((n, x) => n + x.count, 0)} deals</small>}>{s.team.deals.slice(0, 5).map((d) => <Row key={d.company} ic="coins" t={d.company} s={`${d.product} · ${d.owner}`} r={`MYR ${big(d.value * 1000)}`} r2={d.stage} />)}</List>
      </div>
    </View>);
}

const HEALTH = { Good: 'green', 'At risk': 'amber', 'Churn risk': 'rej' };
function ClientSheet({ id }) {
  const { close } = useGx(); const [c, set] = useState(null);
  useEffect(() => { api.staff.client(id).then(set).catch(() => {}); }, [id]);
  if (!c) return <><X light /><h2>Loading…</h2></>;
  return (<><X light /><h2>{c.company}</h2><p><span className={`pill sm ${HEALTH[c.health] || 'soft'}`}>{c.health}</span> {c.name} · {c.email}</p>
    <KV rows={[['Monthly', rm(c.mrr)], ['Lifetime value', rm(c.ltv)], ['Client since', String(c.since).slice(0, 4)], ...c.services.slice(0, 3).map((s) => [s.name, `${rm(s.amount)} · ${s.status}`]), ...c.invoices.slice(0, 2).map((i) => ['Invoice #' + i.id, `${rm(i.total)} · ${i.status}`])]} />
    <Cta c="white" onClick={close}>Close</Cta></>);
}
function Clients({ v }) {
  const list = useData('s.clients', api.staff.clients); const { sheet } = useGx(); const [q, setQ] = useState(''); const [f, setF] = useState('all');
  const L = list || []; const risk = L.filter((c) => c.health !== 'Good'); const total = L.reduce((n, c) => n + c.mrr, 0); const max = Math.max(...L.map((c) => c.mrr), 1);
  const shown = L.filter((c) => (f === 'all' || c.health !== 'Good') && (c.company + c.name + c.email).toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.mrr - a.mrr);
  return (
    <View v={v} light bg="light" nav="/m/clients">
      <Head red cur="/m/clients" /><h1 className="one" style={{ top: 116 }}>Clients</h1>
      <div className="chips" style={{ top: 172 }}><span className="pill ink sm">{rm(total)} a month</span>{risk.length > 0 && <button type="button" className="pill amber sm" aria-pressed={f !== 'all'} onClick={() => setF(f === 'all' ? 'risk' : 'all')}>{f === 'all' ? `${risk.length} at risk` : `Show all ${L.length}`}</button>}</div>
      <div className="flow" style={{ marginTop: 222 }}>
        {!list && <><div className="skel" style={{ height: 196 }} /><div className="skel" style={{ height: 96 }} /></>}
        {list && f === 'all' && !q && <Hero img="silk" pos="60% 60%"><div className="rowp"><div><h3>{L.length} clients</h3><p>{L.length - risk.length} healthy, {risk.length} need attention</p></div><div className="big" style={{ fontSize: 19 }}>{rm(risk.reduce((n, c) => n + c.mrr, 0))}<small>a month at risk</small></div></div></Hero>}
        <input className="inp" style={{ marginTop: 0 }} placeholder="Search clients" aria-label="Search clients" value={q} onChange={(e) => setQ(e.target.value)} />
        {shown.map((c) => (<button type="button" className="wcard" key={c.id} onClick={() => sheet(<ClientSheet id={c.id} />)}>
          <div className="t"><div><h3>{c.company}</h3><small>{c.name} · since {String(c.since).slice(0, 4)}</small></div><span className={`pill sm ${HEALTH[c.health] || 'soft'}`}>{c.health}</span></div>
          <i className="bar"><i style={{ width: Math.max(4, pc(c.mrr, max)) + '%' }} /></i>
          <div className="t"><small>{c.serviceCount} services · {c.openTickets} open tickets{c.unpaid ? ` · ${c.unpaid} unpaid` : ''}</small><small><b>{rm(c.mrr)}</b></small></div></button>))}
        {list && !shown.length && <div className="wcard empty">No clients match.</div>}
      </div>
    </View>);
}

function Billing({ v }) {
  const b = useData('s.billing', api.staff.billing); const { sheet, close, toast, go } = useGx(); const [f, setF] = useState('due');
  const view = (i) => go('/invoice/' + i.id, { state: { invoice: { id: i.id, date: i.date, duedate: i.duedate, total: i.total, status: i.status, currency: 'MYR', items: [{ description: 'Hosting services for the period', amount: i.total }] }, billTo: { name: i.client, company: i.company } } });
  if (!b) return <View v={v} bg="billing" nav="/m/billing"><Head cur="/m/billing" /><Skel top={436} h={264} /></View>;
  const total = b.collectedThisMonth + b.outstanding; const age = ['#fff', '#FFD08A', '#FF9F1C', '#ff5a5d']; const aged = b.aging.reduce((n, a) => n + a.value, 0);
  const inv = b.invoices.filter((i) => (f === 'due' ? ['Unpaid', 'Overdue'].includes(i.status) : f === 'all' || i.status === f));
  const open = (i) => sheet(<><X /><h2>Invoice #{i.id}</h2><p>{i.company} · {i.client}</p><KV rows={[['Amount', rm(i.total, 2)], ['Due', dmy(i.duedate)], ['Method', i.method], ['Status', i.status]]} />
    <Cta c="white" onClick={() => view(i)}>View invoice and save PDF</Cta>
    {['Unpaid', 'Overdue'].includes(i.status) && <Cta onClick={() => { close(); toast(`Reminder sent to ${i.client}`); }}>Send reminder</Cta>}</>);
  return (
    <View v={v} bg="billing" nav="/m/billing">
      <Head cur="/m/billing" /><h1 style={{ top: 150, fontSize: 30 }}>Collected this month</h1><div className="huge" style={{ top: 190 }}>MYR <Count value={b.collectedThisMonth} /></div>
      <p className="lead" style={{ top: 254 }}><span className="pill amber sm">{b.overdueCount} overdue</span> {rm(b.outstanding)} outstanding · {b.failedPayments} failed</p>
      <div className="flow" style={{ marginTop: 304 }}>
        <div className="glass gcard"><div className="row2"><Ring value={b.collectedThisMonth} total={total} size={86} color="#fff" track="rgba(255,255,255,.22)"><b>{pc(b.collectedThisMonth, total)}%</b><small>collected</small></Ring>
          <div><h2 style={{ fontSize: 18 }}>Collection health</h2><p className="muted" style={{ marginTop: 4 }}>{rm(total)} billed. {rm(b.outstanding)} still to come in.</p></div></div></div>
        <div className="glass gcard"><div className="h2row"><h2>Outstanding by age</h2><small>{rm(aged)}</small></div><div className="split">{b.aging.map((a, i) => <i key={a.bucket} style={{ flex: a.value, background: age[i % 4] }} />)}</div>
          {b.aging.map((a, i) => <div className="ends" key={a.bucket} style={{ fontSize: 13 }}><span><i className="dot" style={{ background: age[i % 4], marginRight: 7 }} />{a.bucket}</span><span><b>{rm(a.value)}</b> · {pc(a.value, aged)}%</span></div>)}</div>
        <div className="glass gcard"><div className="h2row"><h2>Collections, 14 days</h2><small>MYR thousands</small></div><Bars data={b.collectionsSeries} /></div>
        <div className="scrollx">{[['due', 'To collect'], ['Overdue', 'Overdue'], ['Paid', 'Paid'], ['all', 'All']].map(([k, t]) => <button type="button" key={k} className={`pill sm ${f === k ? 'red' : 'glassy'}`} aria-pressed={f === k} onClick={() => setF(k)}>{t}</button>)}</div>
        <List title="Invoices" more={<small>{inv.length} shown</small>}>{inv.map((i) => <Row key={i.id} ic="bill" t={i.company} s={`#${i.id} · due ${dmy(i.duedate)}`} r={rm(i.total)} r2={i.status} onClick={() => open(i)} />)}{!inv.length && <p style={{ padding: '14px 4px' }}>Nothing here.</p>}</List>
      </div>
    </View>);
}

function Marketing({ v }) {
  const m = useData('s.mkt', api.staff.marketing); const { sheet, close, go } = useGx();
  const top = m ? m.funnel[0].value : 1; const camps = m ? [...m.campaigns].sort((a, b) => b.revenue / b.spend - a.revenue / a.spend) : [];
  const open = (c) => sheet(<><X light /><h2>{c.name}</h2><p><span className={`pill sm ${c.status === 'Active' ? 'green' : 'soft'}`}>{c.status}</span> {c.channel}</p>
    <KV rows={[['Spend', rm(c.spend)], ['Revenue', rm(c.revenue)], ['Return', (c.revenue / c.spend).toFixed(1) + '×'], ['Impressions', c.impressions.toLocaleString()], ['Clicks', c.clicks.toLocaleString()], ['Conversions', String(c.conversions)]]} /><Cta c="white" onClick={close}>Close</Cta></>);
  return (
    <View v={v} light bg="light" nav="/m/marketing">
      <Head red cur="/m/marketing" /><h1 className="one" style={{ top: 116 }}>Marketing</h1>
      <div className="chips" style={{ top: 172 }}><span className="pill ink sm">{m ? m.activeCampaigns : '…'} campaigns live</span>{m && <span className="pill white sm">{m.conversionRate}% convert</span>}</div>
      <div className="flow" style={{ marginTop: 222 }}>
        {!m && <><div className="skel" style={{ height: 230 }} /><div className="skel" style={{ height: 160 }} /></>}
        {m && <><Cta onClick={() => go('/m/web')}>Open web projects</Cta><Hero img="clouds" pos="50% 35%" h={230} tag="Last 14 days"><div className="rowp"><div><h3>{m.visitors.toLocaleString()} visitors</h3><p>{m.signups.toLocaleString()} signed up</p></div><div className="big">{m.mqlToPaid}%<small>of leads paid</small></div></div></Hero>
          <div className="wcard"><div className="t"><h3>Acquisition funnel</h3><span className="pill soft sm">{((m.funnel.at(-1).value / top) * 100).toFixed(1)}% end to end</span></div>
            {m.funnel.map((s, i) => <div key={s.stage} style={{ marginTop: 10 }}><div className="t"><small><b>{s.stage}</b></small><small>{s.value.toLocaleString()}{i > 0 ? ` · ${((s.value / m.funnel[i - 1].value) * 100).toFixed(0)}% of previous` : ''}</small></div>
              <i className="bar" style={{ margin: '6px 0 0' }}><i style={{ width: Math.max(3, (Math.log10(s.value) / Math.log10(top)) * 100) + '%', background: i === m.funnel.length - 1 ? '#D9141A' : undefined }} /></i></div>)}
            <small style={{ display: 'block', marginTop: 8 }}>Bar lengths use a log scale so the last step stays visible.</small></div>
          <div className="wcard"><div className="t"><h3>Traffic by channel</h3></div>{m.channels.slice(0, 5).map((c) => <div key={c.label} style={{ marginTop: 10 }}><div className="t"><small><b>{c.label}</b></small><small>{c.visitors.toLocaleString()} · {c.share}%</small></div><i className="bar" style={{ margin: '6px 0 0' }}><i style={{ width: c.share + '%' }} /></i></div>)}</div>
          {camps.map((c) => <button type="button" className="wcard tk" key={c.id} onClick={() => open(c)}><Circ n="mega" c="soft" s={44} /><div><b>{c.name}</b><small>{c.channel} · spent {rm(c.spend)}</small></div><span className={`pill sm ${c.revenue / c.spend >= 4 ? 'green' : 'soft'}`}>{(c.revenue / c.spend).toFixed(1)}×</span></button>)}
          {(m.coupons || []).map((c) => <div className="wcard" key={c.code}><div className="t"><div><h3>{c.code}</h3><small>{c.discount}</small></div><span className={`pill sm ${c.status === 'Active' ? 'soft' : 'amber'}`}>{c.status}</span></div><i className="bar"><i style={{ width: pc(c.used, c.limit) + '%' }} /></i><div className="t"><small>{c.used} of {c.limit} used</small><small><b>{rm(c.revenue)}</b></small></div></div>)}</>}
      </div>
    </View>);
}

const LTONE = { Applied: 'amber', Approved: 'green', Rejected: 'rej', Cancelled: 'soft' };
function People({ v }) {
  const att = useData('s.att', api.hr.attendance); const lv = useData('s.leave', api.hr.leave); const { toast } = useGx(); const { role } = useAuth(); const canDecide = ['hr', 'admin', 'clevel'].includes(role); const [dec, setDec] = useState({}); const [f, setF] = useState('all');
  const log = att?.log || []; const inN = log.filter((r) => r.in).length; const late = log.filter((r) => r.status === 'Late').length;
  const reqs = (lv?.requests || []).map((r) => ({ ...r, status: dec[r.id] || r.status })); const waiting = reqs.filter((r) => r.status === 'Applied');
  const decide = async (r, status) => { setDec((d) => ({ ...d, [r.id]: status })); try { await api.hr.decideLeave(r.id, status); toast(`${r.name}: ${status.toLowerCase()}`); } catch { toast('Saved on this phone only'); } };
  const shown = log.filter((r) => f === 'all' || (f === 'late' ? r.status === 'Late' : f === 'out' ? !r.in : r.in));
  return (
    <View v={v} light bg="light" nav="/m/people">
      <Head red cur="/m/people" /><h1 className="one" style={{ top: 116 }}>People</h1>
      <div className="chips" style={{ top: 172 }}><span className="pill ink sm">{att ? `${inN} of ${log.length} in` : '…'}</span>{waiting.length > 0 && <span className="pill amber sm">{waiting.length} leave to decide</span>}</div>
      <div className="flow" style={{ marginTop: 222 }}>
        {!att && <><div className="skel" style={{ height: 300 }} /><div className="skel" style={{ height: 120 }} /></>}
        {att && <div className="photo edge" style={{ height: 300 }}><img src={IMG('calendar.jpg')} alt="" style={{ objectPosition: '50% 0' }} /><span className="pill frost tag">Today</span>
          <div className="panel" style={{ bottom: 10 }}><div className="row2"><Ring value={inN} total={log.length} size={78}><b>{pc(inN, log.length)}%</b><small>present</small></Ring>
            <div><h3 style={{ position: 'static' }}>Attendance</h3><p style={{ position: 'static', marginTop: 4 }}>{inN - late} on time, {late} late, {log.length - inN} not in.</p></div></div></div></div>}
        {waiting.map((r) => (<div className="wcard" key={r.id}><div className="t"><div><h3>{r.name}</h3><small>{r.type} · {dmy(r.from)}{r.to !== r.from ? ` to ${dmy(r.to)}` : ''} · {r.days} {r.days > 1 ? 'days' : 'day'}</small></div><span className="pill amber sm">Applied</span></div>
          {r.reason && <p className="muted" style={{ marginTop: 8 }}>{r.reason}</p>}
          {canDecide && <div className="two" style={{ marginTop: 12 }}><button type="button" className="pill red" style={{ height: 44 }} onClick={() => decide(r, 'Approved')}>Approve</button><button type="button" className="pill soft" style={{ height: 44 }} onClick={() => decide(r, 'Rejected')}>Reject</button></div>}</div>))}
        {att && <div className="photo edge mapc"><div className="mapbox"><MapView sites={att.locations} height={230} points={log.filter((r) => r.in && r.lat != null).map((r) => ({ lat: r.lat, lng: r.lng, label: r.name.split(' ').map((w) => w[0]).join(''), tone: r.status === 'Late' ? 'idle' : 'me', title: `${r.name}, in at ${r.in}` }))} /></div>
          <div className="panel dk" style={{ bottom: 10, zIndex: 500 }}><b style={{ fontSize: 15 }}>Where people clocked in</b><p style={{ position: 'static', fontSize: 13 }}>{att.locations.filter((l) => l.lat != null).length} work locations, each with its own geofence.</p></div></div>}
        <div className="scrollx">{[['all', 'Everyone'], ['in', 'In'], ['late', 'Late'], ['out', 'Not in']].map(([k, t]) => <button type="button" key={k} className={`pill sm ${f === k ? 'ink' : 'white'}`} aria-pressed={f === k} onClick={() => setF(k)}>{t}</button>)}</div>
        {shown.map((r) => <div className="wcard tk" key={r.name}><Circ n="user" c="soft" s={44} /><div><b>{r.name}</b><small>{r.in ? `${r.in}${r.out ? ' to ' + r.out : ''} · ${r.where}` : r.dept}</small></div><span className={`pill sm ${r.status === 'On time' ? 'green' : r.status === 'Late' ? 'amber' : 'soft'}`}>{r.status}</span></div>)}
        {reqs.filter((r) => r.status !== 'Applied').slice(0, 4).map((r) => <div className="wcard tk" key={r.id}><Circ n="cal" c="soft" s={44} /><div><b>{r.name}</b><small>{r.type} · {dmy(r.from)}</small></div><span className={`pill sm ${LTONE[r.status]}`}>{r.status}</span></div>)}
      </div>
    </View>);
}

function Approvals({ v }) {
  const list = useData('s.appr', api.biz.approvals); const { toast } = useGx(); const [done, setDone] = useState({});
  const L = (list || []).filter((a) => !done[a.id]); const kinds = [...new Set((list || []).map((a) => a.kind))]; const [k, setK] = useState('all');
  const act = (a, yes) => { setDone((d) => ({ ...d, [a.id]: yes ? 'Approved' : 'Rejected' })); toast(`${a.who}: ${yes ? 'approved' : 'rejected'}`); };
  const IC = { Leave: 'cal', Claim: 'wallet', Purchase: 'box', Payroll: 'coins' };
  return (
    <View v={v} light bg="light" nav="/m/approvals">
      <Head red cur="/m/approvals" /><h1 className="one" style={{ top: 116 }}>Approvals</h1>
      <div className="chips" style={{ top: 172 }}><span className="pill ink sm">{L.length} waiting</span>{Object.keys(done).length > 0 && <span className="pill white sm">{Object.keys(done).length} decided today</span>}</div>
      <div className="flow" style={{ marginTop: 222 }}>
        {!list && <><div className="skel" style={{ height: 196 }} /><div className="skel" style={{ height: 130 }} /></>}
        {list && <Hero img="silk" pos="70% 55%"><div className="rowp"><div><h3>{L.length ? 'Waiting on you' : 'All clear'}</h3><p>{kinds.map((x) => `${L.filter((a) => a.kind === x).length} ${x.toLowerCase()}`).join(' · ')}</p></div><div className="big">{L.length}<small>to decide</small></div></div></Hero>}
        <div className="scrollx">{['all', ...kinds].map((x) => <button type="button" key={x} className={`pill sm ${k === x ? 'ink' : 'white'}`} aria-pressed={k === x} onClick={() => setK(x)}>{x === 'all' ? 'All' : x}</button>)}</div>
        {L.filter((a) => k === 'all' || a.kind === k).map((a) => (<div className="wcard" key={a.id}><div className="tk" style={{ padding: 0 }}><Circ n={IC[a.kind] || 'tasks'} c="soft" s={44} /><div><b>{a.who}</b><small>{a.what}</small></div><span className="pill soft sm">{a.when} ago</span></div>
          <div className="two" style={{ marginTop: 12 }}><button type="button" className="pill red" style={{ height: 44 }} onClick={() => act(a, true)}>Approve</button><button type="button" className="pill soft" style={{ height: 44 }} onClick={() => act(a, false)}>Reject</button></div></div>))}
        {list && !L.length && <div className="wcard empty">Nothing is waiting for a decision.</div>}
      </div>
    </View>);
}

function Reports({ v }) {
  const r = useData('s.reports', api.biz.reports); const { toast } = useGx();
  if (!r) return <View v={v} bg="planet" nav="/m/reports"><Head cur="/m/reports" /><Skel top={436} h={264} /></View>;
  const rev = r.quarters.reduce((n, q) => n + q.revenue, 0), cost = r.quarters.reduce((n, q) => n + q.cost, 0); const max = Math.max(...r.quarters.map((q) => q.revenue));
  const days = (d) => Math.max(0, Math.round((Date.now() - new Date(d)) / 864e5));
  return (
    <View v={v} bg="planet" nav="/m/reports">
      <Head cur="/m/reports" /><h1 style={{ top: 150, fontSize: 30 }}>This year</h1><div className="huge" style={{ top: 190 }}>MYR <Count value={rev / 1000} decimals={2} />M</div>
      <p className="lead" style={{ top: 254 }}><span className="pill green sm">{pc(rev - cost, rev)}% margin</span> MYR {((rev - cost) / 1000).toFixed(2)}M kept</p>
      <div className="flow" style={{ marginTop: 304 }}>
        <div className="glass gcard"><div className="h2row"><h2>By quarter</h2><small>revenue and what was kept</small></div>
          {r.quarters.map((q) => <div key={q.q} style={{ marginTop: 12 }}><div className="ends" style={{ marginTop: 0 }}><span><b>{q.q}</b></span><span>MYR {big(q.revenue * 1000)} · {pc(q.revenue - q.cost, q.revenue)}% margin</span></div>
            <div className="split" style={{ margin: '6px 0 0', width: pc(q.revenue, max) + '%' }}><i style={{ flex: q.cost, background: 'rgba(255,255,255,.3)' }} /><i style={{ flex: q.revenue - q.cost, background: '#fff' }} /></div></div>)}</div>
        <List title="Reports" more={<small>{r.catalogue.length} available</small>}>{r.catalogue.map((x) => <Row key={x.id} ic="chart" t={x.name} s={x.area} r={days(x.last) === 0 ? 'Today' : `${days(x.last)}d ago`} r2="last run" onClick={() => toast(`${x.name} is being prepared`)} />)}</List>
      </div>
    </View>);
}

function Account({ v }) {
  const { client, role, mode, login, logout } = useAuth(); const { go, toast } = useGx(); const c = client || {};
  const swap = async (r) => { try { await login(c.email || 'demo@shinjiru.my', 'demo', r); window.location.hash ? (window.location.hash = '#' + (ROLE_HOME[r] || '/')) : window.location.assign(ROLE_HOME[r] || '/'); window.location.reload(); } catch { toast('Could not switch role'); } };
  return (
    <View v={v} light bg="light">
      <Head red cur="/m/account" /><h1 className="one" style={{ top: 116 }}>Your account</h1>
      <div className="flow" style={{ marginTop: 172 }}>
        <div className="wcard"><div className="t"><div><h3>{[c.firstname, c.lastname].filter(Boolean).join(' ')}</h3><small>{c.email}</small></div><span className="pill ink sm">{ROLE_LABEL[role]}</span></div></div>
        <div className="wcard"><h3>All modules</h3><small>Everything your role can open.</small>
          <Modules role={role} /></div>
        {mode === 'demo' && <div className="wcard"><h3>View as another role</h3><small>Demo only.</small><div className="opts">{Object.keys(ROLE_LABEL).filter((r) => r !== role).map((r) => <button type="button" key={r} className="pill soft sm" onClick={() => swap(r)}>{ROLE_LABEL[r]}</button>)}</div></div>}
        <Cta a="ink" onClick={logout}>Sign out</Cta>
      </div>
    </View>);
}

const SCREENS = { ...MORE, '/m/clock': () => <MyDay staff />, '/m': Home, '/m/tickets': Tickets, '/m/network': Network, '/m/sales': Sales, '/m/clients': Clients, '/m/billing': Billing, '/m/marketing': Marketing, '/m/people': People, '/m/approvals': Approvals, '/m/reports': Reports, '/m/account': Account };
export default function StaffApp() {
  const { role } = useAuth(); const nav = navOf(role);
  useEffect(() => { warm('s.ops', api.staff.overview); warm('s.team', api.staff.team); }, []);
  return <AppShell nav={nav} account="/m/account" more={<MoreSheet role={role} />} home="/m" isLight={(p) => LIGHT.includes(p)}
    render={(p) => { const C = SCREENS[p]; return C && (p === '/m' || p === '/m/account' || nav.some((n) => n[0] === p) || modulesOf(role).some((n) => n.to === p)) ? <C /> : null; }} />;
}
