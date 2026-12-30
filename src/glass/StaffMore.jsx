// The rest of the staff modules for the phone app, in the same glass design.
import { useState } from 'react';
import { api } from '../api.js';
import { View, Head, Skel, Ic, Circ, Cta, KV, X, Ring, Count, IMG, useGx, useData } from './kit.jsx';
import { rm, big, pc, dmy, List, Row, Bars, Hero } from './staffkit.jsx';

const Chips = ({ top = 172, children }) => <div className="chips" style={{ top }}>{children}</div>;
const Tabs = ({ items, value, onChange, dark }) => <div className="scrollx">{items.map(([k, t]) => <button type="button" key={k} className={`pill sm ${value === k ? (dark ? 'red' : 'ink') : dark ? 'glassy' : 'white'}`} aria-pressed={value === k} onClick={() => onChange(k)}>{t}</button>)}</div>;
const Light = ({ v, title, chips, load, children }) => (<View v={v} light bg="light"><Head red /><h1 className="one" style={{ top: 116 }}>{title}</h1><Chips>{chips}</Chips>
  <div className="flow" style={{ marginTop: 222 }}>{load ? <><div className="skel" style={{ height: 196 }} /><div className="skel" style={{ height: 96 }} /></> : children}</div></View>);
const Dark = ({ v, bg = 'billing', label, value, lead, load, children }) => (load ? <View v={v} bg={bg}><Head /><Skel top={436} h={264} /></View> : (<View v={v} bg={bg}><Head />
  <h1 style={{ top: 150, fontSize: 30 }}>{label}</h1><div className="huge" style={{ top: 190 }}>{value}</div><p className="lead" style={{ top: 254 }}>{lead}</p><div className="flow" style={{ marginTop: 304 }}>{children}</div></View>));
const daysTo = (d) => Math.round((new Date(d) - Date.now()) / 864e5);
const TONE = { 'On track': 'green', 'At risk': 'amber', Done: 'soft', 'To do': 'soft', 'In progress': 'amber', Blocked: 'rej', Pending: 'amber', Approved: 'green', Rejected: 'rej', Paid: 'soft', Completed: 'green', Exceeds: 'green', Meets: 'soft', Below: 'amber', 'In use': 'green', Spare: 'soft', Repair: 'amber', Operational: 'green', Preferred: 'green' };
const tone = (s) => TONE[s] || 'soft';
const Decide = ({ onYes, onNo }) => <div className="two" style={{ marginTop: 12 }}><button type="button" className="pill red" style={{ height: 44 }} onClick={onYes}>Approve</button><button type="button" className="pill soft" style={{ height: 44 }} onClick={onNo}>Reject</button></div>;

function Projects({ v }) {
  const d = useData('m.projects', api.biz.projects); const [f, setF] = useState('open'); const P = d?.projects || []; const T = d?.tasks || [];
  const risk = P.filter((p) => p.status !== 'On track'); const tasks = T.filter((t) => (f === 'open' ? t.status !== 'Done' : f === 'all' || t.status === f));
  return (<Light v={v} title="Projects" load={!d} chips={<><span className="pill ink sm">{P.length} running</span>{risk.length > 0 && <span className="pill amber sm">{risk.length} at risk</span>}</>}>
    <Hero img="silk" pos="60% 60%"><div className="rowp"><div><h3>{P.reduce((n, p) => n + p.done, 0)} of {P.reduce((n, p) => n + p.tasks, 0)} tasks done</h3><p>Across {P.length} projects</p></div><div className="big">{pc(P.reduce((n, p) => n + p.done, 0), P.reduce((n, p) => n + p.tasks, 0))}%<small>complete</small></div></div></Hero>
    {P.map((p) => (<div className="wcard" key={p.id}><div className="row2"><Ring value={p.progress} total={100} size={58}><b style={{ fontSize: 15 }}>{p.progress}%</b></Ring>
      <div><div className="t"><h3>{p.name}</h3></div><small>{p.owner} · due {dmy(p.due)} · {daysTo(p.due)} days left</small></div><span className={`pill sm ${tone(p.status)}`}>{p.status}</span></div></div>))}
    <Tabs items={[['open', 'Open tasks'], ['To do', 'To do'], ['In progress', 'In progress'], ['all', 'All']]} value={f} onChange={setF} />
    {tasks.map((t) => <div className="wcard tk" key={t.id}><Circ n="tasks" c={t.priority === 'High' ? 'red' : 'soft'} s={44} /><div><b>{t.title}</b><small>{t.assignee} · due {dmy(t.due)}</small></div><span className={`pill sm ${tone(t.status)}`}>{t.status}</span></div>)}
  </Light>);
}

function Knowledge({ v }) {
  const d = useData('m.kb', api.biz.knowledge); const { sheet, close } = useGx(); const [q, setQ] = useState(''); const [c, setC] = useState('all'); const L = d || [];
  const cats = [...new Set(L.map((a) => a.category))]; const shown = L.filter((a) => (c === 'all' || a.category === c) && (a.title + a.summary).toLowerCase().includes(q.toLowerCase()));
  const open = (a) => sheet(<><X light /><h2>{a.title}</h2><p><span className="pill soft sm">{a.category}</span> Updated {dmy(a.updated)} · {a.views.toLocaleString()} views</p><p style={{ marginTop: 12 }}>{a.summary}</p><Cta c="white" onClick={close}>Close</Cta></>);
  return (<Light v={v} title="Knowledge base" load={!d} chips={<span className="pill ink sm">{L.length} articles</span>}>
    <input className="inp" style={{ marginTop: 0 }} placeholder="Search articles" aria-label="Search articles" value={q} onChange={(e) => setQ(e.target.value)} />
    <Tabs items={[['all', 'All'], ...cats.map((x) => [x, x])]} value={c} onChange={setC} />
    {shown.map((a) => <button type="button" className="wcard" key={a.id} onClick={() => open(a)}><div className="t"><div><h3>{a.title}</h3><small>{a.summary}</small></div></div><div className="t" style={{ marginTop: 10 }}><span className="pill soft sm">{a.category}</span><small>{a.views.toLocaleString()} views · {dmy(a.updated)}</small></div></button>)}
    {!shown.length && <div className="wcard empty">No articles match.</div>}
  </Light>);
}

function Datacentre({ v }) {
  const d = useData('m.dc', api.biz.datacentre);
  const R = d?.racks || []; const used = R.reduce((n, r) => n + r.usedU, 0), tot = R.reduce((n, r) => n + r.totalU, 0);
  return (<Dark v={v} bg="planet" load={!d} label={d?.site} value={<><Count value={d?.powerKw} /> of {d?.powerCapKw} kW</>} lead={<><span className={`pill sm ${d && d.powerKw / d.powerCapKw > 0.85 ? 'amber' : 'green'}`}>{d ? pc(d.powerKw, d.powerCapKw) : 0}% of power</span> Cooling at {d?.coolingC}°C</>}>
    <div className="tiles two"><div className="glass tile"><small>Rack space</small><strong>{pc(used, tot)}%</strong><small>{tot - used} U free of {tot}</small></div><div className="glass tile"><small>Racks</small><strong>{R.length}</strong><small>{R.filter((r) => r.status === 'Operational').length} operational</small></div></div>
    {R.map((r) => (<div className="glass gcard" key={r.id} style={{ padding: '14px 16px' }}><div className="h2row"><b style={{ fontSize: 15 }}>Rack {r.id}</b><span className={`pill xs ${tone(r.status)}`}>{r.status}</span></div><small>{r.customer}</small>
      <div className="segs" style={{ marginTop: 10 }}><i><b style={{ width: pc(r.usedU, r.totalU) + '%' }} /></i></div><div className="ends"><span>Space {r.usedU} of {r.totalU} U</span><span>{pc(r.usedU, r.totalU)}%</span></div>
      <div className="segs" style={{ marginTop: 8 }}><i><b style={{ width: pc(r.powerKw, r.capKw) + '%', background: r.powerKw / r.capKw > 0.85 ? 'var(--amber)' : '#ff5a5d' }} /></i></div><div className="ends"><span>Power {r.powerKw} of {r.capKw} kW</span><span>{pc(r.powerKw, r.capKw)}%</span></div></div>))}
  </Dark>);
}

function Procurement({ v }) {
  const d = useData('m.proc', api.biz.procurement); const { toast } = useGx(); const [dec, setDec] = useState({});
  const O = (d?.orders || []).map((o) => ({ ...o, status: dec[o.id] || o.status })); const pend = O.filter((o) => o.status === 'Pending');
  const act = (o, s) => { setDec((x) => ({ ...x, [o.id]: s })); toast(`${o.id}: ${s.toLowerCase()}`); };
  return (<Light v={v} title="Procurement" load={!d} chips={<><span className="pill ink sm">{rm(pend.reduce((n, o) => n + o.amount, 0))} waiting</span>{pend.length > 0 && <span className="pill amber sm">{pend.length} to approve</span>}</>}>
    {pend.map((o) => (<div className="wcard" key={o.id}><div className="t"><div><h3>{o.item}</h3><small>{o.vendor} · {o.requested} · {dmy(o.date)}</small></div><span className="pill amber sm">{rm(o.amount)}</span></div><Decide onYes={() => act(o, 'Approved')} onNo={() => act(o, 'Rejected')} /></div>))}
    {O.filter((o) => o.status !== 'Pending').map((o) => <div className="wcard tk" key={o.id}><Circ n="box" c="soft" s={44} /><div><b>{o.item}</b><small>{o.vendor} · {rm(o.amount)}</small></div><span className={`pill sm ${tone(o.status)}`}>{o.status}</span></div>)}
    {(d?.vendors || []).map((x) => { const max = Math.max(...d.vendors.map((y) => y.spendYtd)); return (<div className="wcard" key={x.name}><div className="t"><div><h3>{x.name}</h3><small>{x.category} · {x.contact}</small></div><span className={`pill sm ${tone(x.rating)}`}>{x.rating}</span></div><i className="bar"><i style={{ width: pc(x.spendYtd, max) + '%' }} /></i><div className="t"><small>Spend this year</small><small><b>{rm(x.spendYtd)}</b></small></div></div>); })}
  </Light>);
}

function Recruitment({ v }) {
  const d = useData('m.rec', api.biz.recruitment); const [s, setS] = useState(''); const St = d?.stages || []; const cur = St.find((x) => x.key === s) || St[0]; const all = St.reduce((n, x) => n + x.people.length, 0);
  return (<Light v={v} title="Recruitment" load={!d} chips={<><span className="pill ink sm">{d?.openings.length} open roles</span><span className="pill white sm">{all} candidates</span></>}>
    <div className="photo edge" style={{ height: 232 }}><img src={IMG('hq.jpg')} alt="Shinjiru office building" style={{ objectPosition: '50% 0' }} /><div className="panel dk" style={{ bottom: 10 }}><b style={{ fontSize: 15 }}>Hiring pipeline</b>
      <div className="split" style={{ margin: '10px 0 6px' }}>{St.map((x, i) => <i key={x.key} style={{ flex: Math.max(1, x.people.length), background: ['rgba(255,255,255,.4)', 'rgba(255,255,255,.65)', '#fff', '#ff5a5d'][i % 4] }} />)}</div>
      <div className="ends" style={{ color: '#fff' }}>{St.map((x) => <span key={x.key}>{x.label} {x.people.length}</span>)}</div></div></div>
    {(d?.openings || []).map((o) => <div className="wcard" key={o.id}><div className="t"><div><h3>{o.title}</h3><small>{o.dept} · {o.type} · posted {dmy(o.posted)}</small></div><span className="pill soft sm">{o.applicants} applied</span></div></div>)}
    <Tabs items={St.map((x) => [x.key, `${x.label} · ${x.people.length}`])} value={cur?.key} onChange={setS} />
    {(cur?.people || []).map((p) => <div className="wcard tk" key={p.name}><Circ n="user" c="soft" s={44} /><div><b>{p.name}</b><small>{p.role}</small></div><span className={`pill sm ${p.days > 7 ? 'amber' : 'soft'}`}>{p.days} days</span></div>)}
  </Light>);
}

function Performance({ v }) {
  const d = useData('m.perf', api.biz.performance); const P = d?.people || []; const avg = P.length ? Math.round(P.reduce((n, p) => n + p.progress, 0) / P.length) : 0;
  return (<Dark v={v} load={!d} label={d?.cycle} value={<>{d?.completed} of {d?.total} done</>} lead={<><span className={`pill sm ${d && daysTo(d.due) < 14 ? 'amber' : 'green'}`}>{d ? daysTo(d.due) : 0} days left</span> Average goal progress {avg}%</>}>
    <div className="glass gcard"><div className="row2"><Ring value={d?.completed || 0} total={d?.total || 1} size={86} color="#fff" track="rgba(255,255,255,.22)"><b>{d ? pc(d.completed, d.total) : 0}%</b><small>reviewed</small></Ring>
      <div><h2 style={{ fontSize: 17 }}>Ratings so far</h2><p className="muted" style={{ marginTop: 4 }}>{['Exceeds', 'Meets', 'Below'].map((r) => `${P.filter((p) => p.rating === r).length} ${r.toLowerCase()}`).join(' · ')}</p></div></div></div>
    {P.map((p) => (<div className="glass gcard" key={p.name} style={{ padding: '14px 16px' }}><div className="h2row"><b style={{ fontSize: 15 }}>{p.name}</b><span className={`pill xs ${tone(p.status)}`}>{p.status}</span></div><small>{p.dept} · {p.goals} goals{p.rating ? ` · ${p.rating}` : ''}</small>
      <div className="segs" style={{ marginTop: 10 }}><i><b style={{ width: Math.min(100, p.progress) + '%', background: p.progress >= 100 ? '#34d399' : '#fff' }} /></i></div><div className="ends"><span>Goal progress</span><span>{p.progress}%</span></div></div>))}
  </Dark>);
}

const SHIFT = { M: ['#fff', '#1A1A1A'], A: ['#FF9F1C', '#1A1A1A'], N: ['#ED1F24', '#fff'], D: ['rgba(255,255,255,.7)', '#1A1A1A'] };
function Shifts({ v }) {
  const d = useData('m.shifts', api.hr.shifts); const days = d?.days || []; const R = d?.roster || []; const today = (new Date().getDay() + 6) % 7;
  const cover = days.map((_, i) => R.filter((r) => SHIFT[r.week[i]]).length); const gaps = cover.filter((c) => c < 2).length;
  return (<Dark v={v} bg="home" load={!d} label="This week's roster" value={<>{cover[today] || 0} on today</>} lead={gaps ? <><span className="pill amber sm">{gaps} thin days</span> Fewer than two people on shift</> : 'Every day has at least two people on shift'}>
    <div className="glass gcard"><div className="h2row"><h2>Cover by day</h2><small>people on shift</small></div><Bars data={cover} hi={today} /><div className="ends">{days.map((x, i) => <span key={x} style={i === today ? { color: '#fff', fontWeight: 600 } : undefined}>{x}</span>)}</div></div>
    <div className="legend">{(d?.slots || []).map((s) => <span key={s.key}><i className="dot" style={{ background: (SHIFT[s.key] || ['rgba(255,255,255,.3)'])[0] }} />{s.label} {s.time}</span>)}</div>
    {R.map((r) => (<div className="glass gcard" key={r.name} style={{ padding: '14px 16px' }}><div className="h2row"><b style={{ fontSize: 15 }}>{r.name}</b><small>{r.role} · {r.week.filter((x) => SHIFT[x]).length * 8} h</small></div>
      <div className="week" style={{ marginTop: 10 }}>{r.week.map((x, i) => { const c = SHIFT[x]; return <span key={i} style={{ background: c ? c[0] : undefined, color: c ? c[1] : undefined, opacity: c ? 1 : 0.5, outline: i === today ? '1.5px solid #fff' : undefined, outlineOffset: 2 }}>{days[i]?.slice(0, 2)}<b style={{ color: 'inherit' }}>{c ? x : '-'}</b></span>; })}</div></div>))}
  </Dark>);
}

function Claims({ v }) {
  const d = useData('m.claims', api.hr.claims); const { toast } = useGx(); const [dec, setDec] = useState({});
  const C = (d || []).map((c) => ({ ...c, status: dec[c.id] || c.status })); const pend = C.filter((c) => c.status === 'Pending'); const cats = {}; C.forEach((c) => { cats[c.category] = (cats[c.category] || 0) + c.amount; });
  const tot = C.reduce((n, c) => n + c.amount, 0); const act = (c, s) => { setDec((x) => ({ ...x, [c.id]: s })); toast(`${c.name}: ${s.toLowerCase()}`); };
  return (<Light v={v} title="Claims" load={!d} chips={<><span className="pill ink sm">{rm(pend.reduce((n, c) => n + c.amount, 0), 2)} waiting</span>{pend.length > 0 && <span className="pill amber sm">{pend.length} to approve</span>}</>}>
    <div className="wcard"><div className="t"><h3>By category</h3><span className="pill soft sm">{rm(tot, 2)}</span></div><div className="split" style={{ margin: '12px 0 8px' }}>{Object.entries(cats).map(([k, val], i) => <i key={k} style={{ flex: val, background: ['#D9141A', '#1A1A1A', '#FF9F1C', '#8d7f80', '#e8a6a8'][i % 5] }} />)}</div>
      {Object.entries(cats).map(([k, val], i) => <div className="t" key={k} style={{ marginTop: 4 }}><small><i className="dot" style={{ background: ['#D9141A', '#1A1A1A', '#FF9F1C', '#8d7f80', '#e8a6a8'][i % 5], marginRight: 7 }} />{k}</small><small><b>{rm(val, 2)}</b></small></div>)}</div>
    {pend.map((c) => (<div className="wcard" key={c.id}><div className="t"><div><h3>{c.name}</h3><small>{c.category} · {dmy(c.date)}</small></div><span className="pill amber sm">{rm(c.amount, 2)}</span></div>{c.note && <p className="muted" style={{ marginTop: 8 }}>{c.note}</p>}<Decide onYes={() => act(c, 'Approved')} onNo={() => act(c, 'Rejected')} /></div>))}
    {C.filter((c) => c.status !== 'Pending').map((c) => <div className="wcard tk" key={c.id}><Circ n="wallet" c="soft" s={44} /><div><b>{c.name}</b><small>{c.category} · {rm(c.amount, 2)}</small></div><span className={`pill sm ${tone(c.status)}`}>{c.status}</span></div>)}
  </Light>);
}

function Employees({ v }) {
  const d = useData('m.emp', api.hr.employees); const { sheet, close } = useGx(); const [q, setQ] = useState(''); const [dept, setDept] = useState('all'); const L = d || [];
  const depts = [...new Set(L.map((e) => e.dept))]; const shown = L.filter((e) => (dept === 'all' || e.dept === dept) && (e.name + e.title + e.email).toLowerCase().includes(q.toLowerCase()));
  const open = (e) => sheet(<><X light /><h2>{e.name}</h2><p><span className="pill soft sm">{e.dept}</span> {e.title}</p><KV rows={[['Employee ID', e.id], ['Email', e.email], ['Phone', e.phone], ['Joined', dmy(e.joined) + ' ' + String(e.joined).slice(0, 4)], ['Manager', e.manager], ['Type', e.type], ['Status', e.status]]} /><Cta c="white" onClick={close}>Close</Cta></>);
  return (<Light v={v} title="Employees" load={!d} chips={<><span className="pill ink sm">{L.length} people</span><span className="pill white sm">{depts.length} departments</span></>}>
    <div className="wcard"><div className="t"><h3>Headcount by department</h3></div>{depts.map((x) => { const n = L.filter((e) => e.dept === x).length; return <div key={x} style={{ marginTop: 10 }}><div className="t"><small><b>{x}</b></small><small>{n}</small></div><i className="bar" style={{ margin: '6px 0 0' }}><i style={{ width: pc(n, L.length) + '%' }} /></i></div>; })}</div>
    <input className="inp" style={{ marginTop: 0 }} placeholder="Search people" aria-label="Search people" value={q} onChange={(e) => setQ(e.target.value)} />
    <Tabs items={[['all', 'All'], ...depts.map((x) => [x, x])]} value={dept} onChange={setDept} />
    {shown.map((e) => <button type="button" className="wcard tk" key={e.id} onClick={() => open(e)}><span className="circ soft" style={{ width: 40, height: 40, font: '500 14px PJ' }}>{e.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span><div><b>{e.name}</b><small>{e.title}</small></div><span className="pill soft sm">{e.dept}</span></button>)}
  </Light>);
}

function Payroll({ v }) {
  const d = useData('m.pay', api.hr.payroll); const { sheet, close, toast } = useGx(); const L = d?.lines || [];
  const open = (l) => sheet(<><X /><h2>{l.name}</h2><p>{l.dept} · {d.period}</p><KV rows={[['Basic', rm(l.basic)], ['Allowance', rm(l.allowance)], ['EPF', '- ' + rm(l.epf)], ['SOCSO', '- ' + rm(l.socso)], ['Net pay', rm(l.net)]]} /><Cta c="white" onClick={close}>Close</Cta></>);
  return (<Dark v={v} load={!d} label={`Payroll, ${d?.period}`} value={<>MYR <Count value={d?.net} /></>} lead={<><span className={`pill sm ${d?.status === 'Draft' ? 'amber' : 'green'}`}>{d?.status}</span> Pay day {d ? dmy(d.payDate) : ''} · {d?.headcount} people</>}>
    <div className="glass gcard"><div className="row2"><Ring value={d?.net || 0} total={d?.gross || 1} size={86} color="#fff" track="rgba(255,255,255,.22)"><b>{d ? pc(d.net, d.gross) : 0}%</b><small>take-home</small></Ring>
      <div><h2 style={{ fontSize: 17 }}>Where gross pay goes</h2><p className="muted" style={{ marginTop: 4 }}>{rm(d?.gross)} gross, {rm(d?.deductions)} in EPF and SOCSO.</p></div></div></div>
    <div className="glass gcard"><div className="h2row"><h2>Net payroll, 6 months</h2><small>MYR thousands</small></div><Bars data={d?.series || []} /></div>
    <List title="Payslips" more={<small>{L.length} shown</small>}>{L.map((l) => <Row key={l.name} ic="user" t={l.name} s={l.dept} r={rm(l.net)} r2="net" onClick={() => open(l)} />)}</List>
    {d?.status === 'Draft' && <Cta onClick={() => toast('Payroll runs are made from the console')}>Review and run</Cta>}
  </Dark>);
}

function Announcements({ v }) {
  const d = useData('m.ann', api.hr.announcements); const { sheet, close } = useGx(); const L = d || []; const pin = L.find((a) => a.pinned);
  const open = (a) => sheet(<><X light /><h2>{a.title}</h2><p><span className="pill soft sm">{a.tag}</span> {a.by} · {dmy(a.date)}</p><p style={{ marginTop: 12 }}>{a.body}</p><Cta c="white" onClick={close}>Close</Cta></>);
  return (<Light v={v} title="Announcements" load={!d} chips={<span className="pill ink sm">{L.length} notices</span>}>
    {pin && <div className="photo edge" style={{ height: 262 }}><img src={IMG('hq.jpg')} alt="Shinjiru office building" style={{ objectPosition: '50% 0' }} /><span className="pill frost tag">Pinned</span>
      <div className="panel dk" style={{ bottom: 10 }}><b style={{ fontSize: 15 }}>{pin.title}</b><p style={{ position: 'static', fontSize: 13, marginTop: 2 }}>{pin.body.length > 90 ? pin.body.slice(0, 90) + '…' : pin.body}</p><Cta onClick={() => open(pin)}>Read notice</Cta></div></div>}
    {L.filter((a) => a !== pin).map((a) => <button type="button" className="wcard" key={a.id} onClick={() => open(a)}><div className="t"><div><h3>{a.title}</h3><small>{a.by} · {dmy(a.date)}</small></div><span className="pill soft sm">{a.tag}</span></div><p className="muted" style={{ marginTop: 8, textAlign: 'left' }}>{a.body.length > 110 ? a.body.slice(0, 110) + '…' : a.body}</p></button>)}
  </Light>);
}

function Assets({ v }) {
  const d = useData('m.assets', api.hr.assets); const { sheet, close } = useGx(); const [q, setQ] = useState(''); const [c, setC] = useState('all'); const L = d || [];
  const cats = [...new Set(L.map((a) => a.category))]; const soon = L.filter((a) => daysTo(a.warranty) < 180);
  const shown = L.filter((a) => (c === 'all' || a.category === c) && (a.name + a.tag + a.assignee).toLowerCase().includes(q.toLowerCase()));
  const open = (a) => sheet(<><X light /><h2>{a.name}</h2><p><span className={`pill sm ${tone(a.status)}`}>{a.status}</span> {a.tag}</p><KV rows={[['Category', a.category], ['Location', a.location], ['Assigned to', a.assignee], ['Warranty ends', dmy(a.warranty) + ' ' + String(a.warranty).slice(0, 4)]]} /><Cta c="white" onClick={close}>Close</Cta></>);
  return (<Light v={v} title="Assets" load={!d} chips={<><span className="pill ink sm">{L.length} items</span>{soon.length > 0 && <span className="pill amber sm">{soon.length} warranties ending</span>}</>}>
    <input className="inp" style={{ marginTop: 0 }} placeholder="Search assets" aria-label="Search assets" value={q} onChange={(e) => setQ(e.target.value)} />
    <Tabs items={[['all', 'All'], ...cats.map((x) => [x, x])]} value={c} onChange={setC} />
    {shown.map((a) => <button type="button" className="wcard tk" key={a.tag} onClick={() => open(a)}><Circ n={a.category === 'Server' ? 'server' : a.category === 'Laptop' ? 'phone' : 'box'} c="soft" s={44} /><div><b>{a.name}</b><small>{a.tag} · {a.location}</small></div><span className={`pill sm ${daysTo(a.warranty) < 180 ? 'amber' : tone(a.status)}`}>{daysTo(a.warranty) < 180 ? 'Warranty' : a.status}</span></button>)}
  </Light>);
}

function Team({ v }) {
  const d = useData('s.team', api.staff.team); const L = d || []; const tix = L.reduce((n, p) => n + p.tickets, 0); const max = Math.max(...L.map((p) => p.tickets), 1);
  return (<Dark v={v} bg="home" load={!d} label="On shift now" value={<>{L.length} people</>} lead={`${tix} open tickets between them`}>
    {L.map((p) => (<div className="glass gcard" key={p.id} style={{ padding: '14px 16px' }}><div className="h2row"><b style={{ fontSize: 15 }}>{p.name}</b><span className="pill xs green">On for {p.since}</span></div><small>{p.role}</small>
      <div className="segs" style={{ marginTop: 10 }}><i><b style={{ width: pc(p.tickets, max) + '%' }} /></i></div><div className="ends"><span>Open tickets</span><span>{p.tickets}</span></div></div>))}
  </Dark>);
}

const OPEN = (p) => p.status === 'Active' || p.status === 'On hold';
const PT = { Active: 'green', 'On hold': 'amber', Completed: 'soft', Dead: 'rej' };
function DesignerSheet({ d }) {
  const { close } = useGx(); const [f, setF] = useState('open'); const list = d.projects.filter((p) => (f === 'all' ? true : f === 'open' ? OPEN(p) : !OPEN(p)));
  return (<><X /><h2>{d.name}</h2><p>{d.projects.filter(OPEN).length} open, {d.projects.filter((p) => !OPEN(p)).length} finished.</p>
    <div className="opts">{[['open', 'Open'], ['done', 'Finished'], ['all', 'All']].map(([k, t]) => <button type="button" key={k} className={`pill ${f === k ? 'red' : 'glassy'}`} aria-pressed={f === k} onClick={() => setF(k)}>{t}</button>)}</div>
    <div className="pick" style={{ maxHeight: 300 }}>{list.map((p, i) => <div className="ln" key={p.domain + i} style={{ padding: '9px 2px', borderTop: '1px solid rgba(255,255,255,.12)' }}><div><b>{p.domain}</b><small>Started {p.started || 'earlier'}{p.kind ? ' · ' + p.kind : ''}{p.note ? ' · ' + p.note : ''}</small></div><div className="r"><b>{p.amount != null ? rm(p.amount, p.amount % 1 ? 2 : 0) : '-'}</b><small>{p.status}</small></div></div>)}
      {!list.length && <p style={{ padding: '14px 2px' }}>Nothing here.</p>}</div>
    <Cta c="white" onClick={close}>Close</Cta></>);
}
function WebProjects({ v }) {
  const d = useData('m.web', api.staff.web); const { sheet } = useGx();
  const all = d ? d.designers.flatMap((x) => x.projects) : []; const openN = all.filter(OPEN); const P = d?.revenue.products || []; const tot = d?.revenue.collected || 1;
  const col = ['#fff', '#ff5a5d', '#FF9F1C', 'rgba(255,255,255,.7)', 'rgba(255,255,255,.5)', 'rgba(255,255,255,.36)', 'rgba(255,255,255,.26)', 'rgba(255,255,255,.18)', 'rgba(255,255,255,.12)'];
  return (<Dark v={v} load={!d} label="Web projects" value={<><Count value={openN.length} /> open</>} lead={<><span className="pill green sm">{all.length - openN.length} finished</span> {rm(openN.reduce((n, p) => n + (p.amount || 0), 0))} in progress</>}>
    <div className="glass gcard"><div className="h2row"><h2>New in {d?.fresh.month.split(' ')[0]}</h2><small>target {d?.fresh.target}</small></div>
      <div className="num" style={{ marginTop: 6 }}>{d?.fresh.total}<span style={{ fontSize: 16, opacity: 0.7 }}> of {d?.fresh.target} · +{d?.fresh.change} this week</span></div>
      <div className="segs">{Array.from({ length: d?.fresh.target || 0 }, (_, i) => <i key={i}><b style={{ width: i < d.fresh.total ? '100%' : 0 }} /></i>)}</div>
      {(d?.fresh.projects || []).map((p) => <div key={p.domain} style={{ marginTop: 10 }}><b style={{ fontSize: 13.5 }}>{p.domain}</b><small style={{ display: 'block' }}>Signed {dmy(p.date)} · designer {p.designer} · account manager {p.manager}</small></div>)}</div>
    <div className="glass gcard"><div className="h2row"><h2>{d?.revenue.period} revenue</h2><small>{rm(d?.revenue.collected)}</small></div>
      <div className="split">{P.filter((p) => p.value).map((p, i) => <i key={p.name} style={{ flex: p.value, background: col[i] }} />)}</div>
      {P.map((p, i) => <div className="ends" key={p.name} style={{ fontSize: 13 }}><span><i className="dot" style={{ background: p.value ? col[i] : 'transparent', outline: p.value ? 'none' : '1px solid rgba(255,255,255,.4)', marginRight: 7 }} />{p.name}</span><span>{p.value ? <><b>{rm(p.value)}</b> · {pc(p.value, tot)}%</> : '-'}</span></div>)}
      <p className="muted" style={{ marginTop: 10 }}>{rm(d?.revenue.aboveTarget, 2)} above target.</p></div>
    {(d?.designers || []).map((x) => { const o = x.projects.filter(OPEN); return (
      <button type="button" className="glass gcard" key={x.name} style={{ padding: '14px 16px', textAlign: 'left' }} onClick={() => sheet(<DesignerSheet d={x} />)}>
        <div className="h2row"><b style={{ fontSize: 15 }}>{x.name}</b><span className={`pill xs ${o.length ? 'frost' : 'green'}`}>{o.length} open</span></div><small>{rm(o.reduce((n, p) => n + (p.amount || 0), 0))} in progress</small>
        <div className="segs" style={{ marginTop: 10 }}><i><b style={{ width: pc(x.projects.length - o.length, x.projects.length) + '%' }} /></i></div><div className="ends"><span>{x.projects.length - o.length} of {x.projects.length} finished</span><span>{pc(x.projects.length - o.length, x.projects.length)}%</span></div></button>); })}
  </Dark>);
}

export const MORE = { '/m/web': WebProjects, '/m/projects': Projects, '/m/knowledge': Knowledge, '/m/datacentre': Datacentre, '/m/procurement': Procurement, '/m/recruitment': Recruitment, '/m/performance': Performance, '/m/shifts': Shifts,
  '/m/claims': Claims, '/m/employees': Employees, '/m/payroll': Payroll, '/m/announcements': Announcements, '/m/assets': Assets, '/m/team': Team };
export const MORE_LIGHT = ['/m/projects', '/m/knowledge', '/m/procurement', '/m/recruitment', '/m/claims', '/m/employees', '/m/announcements', '/m/assets'];
