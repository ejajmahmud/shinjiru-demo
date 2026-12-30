// The client app, screen for screen from the Shinjiru app concept v02, on the
// app's own data.
import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { isNative, lockEnabled, setLock, biometryAvailable } from '../native.js';
import { Frame, View, Ic, Circ, CBtn, Cta, KV, X, Done, NAV, IMG, useGx } from './kit.jsx';
import { useClient, loadClient, days, fmt, left, money, renewItem, toggleAuto, payInvoice, addTicket } from './store.js';

const LIGHT = ['/services', '/domains', '/support', '/profile'];
const ORDER = ['/', '/services', '/renew', '/domains', '/billing', '/support', '/profile'];
const base = (p) => (p.startsWith('/renew') ? '/renew' : p);

function Menu({ cur }) {
  const { go } = useGx(); const { logout } = useAuth(); const light = LIGHT.includes(cur);
  return (<><X light={light} /><h2>Menu</h2>
    <ul className="menu">
      {NAV.map(([to, i, t]) => <li key={to}><button type="button" className={to === cur ? 'cur' : ''} onClick={() => go(to)}><Ic n={i} s={22} />{t}</button></li>)}
      <li><button type="button" className={cur === '/profile' ? 'cur' : ''} onClick={() => go('/profile')}><Ic n="user" s={22} />Account</button></li>
      <li><button type="button" onClick={logout}><Ic n="left" s={22} />Sign out</button></li>
    </ul></>);
}
function Head({ red, cur }) {
  const { sheet } = useGx();
  return <header><img className="lg" src={IMG(red ? 'logor.png' : 'logo.png')} alt="Shinjiru" /><CBtn n="menu" c="white" s={46} label="Open menu" onClick={() => sheet(<Menu cur={cur} />)} /></header>;
}
const Skel = ({ top, h = 150 }) => <div className="skel" style={{ position: 'absolute', left: 12, right: 12, top, height: h }} />;

function Home({ v }) {
  const { ready, items, inv } = useClient(); const { client } = useAuth(); const { go } = useGx();
  const [idx, setIdx] = useState(0);
  const hr = new Date().getHours(); const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  const name = [client?.firstname, client?.lastname].filter(Boolean).join(' ') || 'there';
  const L = items.filter((x) => days(x.at) >= 0 && days(x.at) < 60).sort((a, b) => a.at - b.at);
  const u = inv.find((i) => i.status === 'Unpaid');
  const T = [...(u ? [['bill', 'Invoice #' + u.id, `MYR ${u.total} unpaid`, 'Pay', '/billing']] : []),
    ...items.filter((x) => days(x.at) < 0).sort((a, b) => a.at - b.at).map((x) => [x.t === 'dom' ? 'globe' : 'server', x.n, left(x.at), 'Renew', '/renew/' + x.k])];
  const i = Math.min(idx, Math.max(0, L.length - 1)); const e = L[i];
  const next = items.filter((x) => x.t === 'svc' && days(x.at) >= 0).sort((a, b) => a.at - b.at)[0];
  let card = <div className="glass" style={{ position: 'absolute', left: 12, right: 12, top: 458, borderRadius: 30, padding: '26px 20px' }}>Nothing due in the next 60 days.</div>;
  if (e) {
    const d = days(e.at), photo = e.img !== 'card';
    card = (
      <div className={`photo ${photo ? 'edge' : 'gd'}`} style={{ top: 458, height: 254 }}>
        {photo ? <img src={IMG(e.img + '.jpg')} alt="" style={{ objectPosition: '50% 20%' }} /> : <span className="orb"><Ic n={e.t === 'dom' ? 'globe' : 'mail'} s={64} /></span>}
        <div className={`panel ${photo ? '' : 'dk'}`} style={{ bottom: 10 }}><div className="rowp"><div><h3>{e.n}</h3><p>Renews {fmt(e.at)}</p></div><div className="big">{d}<small>days left</small></div></div></div>
        <button type="button" className="hit" onClick={() => go('/renew/' + e.k)} aria-label={`Renew ${e.n}`} />
      </div>);
  }
  return (
    <View v={v} bg="home" nav="/">
      <Head cur="/" /><h1 style={{ top: 116 }}>{hello},<br />{name}</h1>
      {!ready ? <><Skel top={212} h={78} /><Skel top={306} h={84} /><Skel top={458} h={254} /></> : <>
        {T.length > 0 && (
          <section className="warn att"><h2>{T.length} {T.length > 1 ? 'things need' : 'thing needs'} attention</h2>
            {T.map(([ic, t, s, b, to]) => <button type="button" key={to + t} onClick={() => go(to)}><Circ n={ic} c="wc" s={40} /><span><b>{t}</b><small>{s}</small></span><i className="pill go">{b}</i></button>)}
          </section>)}
        <div className="below" style={{ marginTop: T.length ? 80 + T.length * 54 : 0 }}>
          <button type="button" className="glass bal" onClick={() => go('/billing')}><span><small>Account balance</small><strong>MYR {money(client?.credit)}</strong></span><Circ n="wallet" c="red" s={46} /></button>
          <div className="quick">
            {[['wallet', 'Pay', '/billing'], ['renew', 'Renew', next ? '/renew/' + next.k : '/services'], ['server', 'Services', '/services'], ['help', 'Support', '/support']].map(([ic, t, to]) => (
              <button type="button" key={t} onClick={() => go(to)}><Circ n={ic} c="dark" s={56} /><small>{t}</small></button>))}
          </div>
          <div className="sec" style={{ top: 404 }}><h2>Coming up</h2><div>
            <CBtn n="left" c={`line ${i < 1 ? 'dim' : ''}`} s={44} label="Previous" onClick={() => setIdx(i - 1)} />
            <CBtn n="right" c={`line ${i >= L.length - 1 ? 'dim' : ''}`} s={44} label="Next" onClick={() => setIdx(i + 1)} /></div></div>
          {card}
        </div></>}
    </View>);
}

function Services({ v }) {
  const { ready, items } = useClient(); const { go, toast } = useGx(); const [all, setAll] = useState(false);
  const svc = items.filter((x) => x.t === 'svc'); const big = svc.find((x) => x.img === 'stack');
  const rest = svc.filter((x) => x !== big && (all || days(x.at) >= 0));
  const monthly = svc.reduce((n, x) => n + Number(x.p) / x.m, 0);
  return (
    <View v={v} light bg="light" nav="/services">
      <Head red cur="/services" /><h1 style={{ top: 116 }}>Your<br />services</h1>
      <div className="chips" style={{ top: 212 }}>
        <button type="button" className="pill white sm" onClick={() => { setAll(!all); toast(all ? 'Showing active services' : `Showing all ${svc.length} services`); }}>{all ? `All ${svc.length}` : 'Active'} <Ic n="chev" s={14} /></button>
        <span className="pill ink sm">MYR {money(monthly)} a month</span></div>
      <div className="flow" style={{ marginTop: 272 }}>
        {!ready && <><div className="skel" style={{ height: 384 }} /><div className="skel" style={{ height: 176 }} /></>}
        {big && (
          <div className="photo edge" style={{ height: 384 }}><img src={IMG('stack.jpg')} alt="" style={{ objectPosition: '50% 100%' }} /><span className="pill frost tag">{left(big.at)}</span>
            <div className="panel" style={{ bottom: 10 }}><div className="rowp"><div><h3>{big.n}</h3><p>{big.d}</p></div><div className="big" style={{ fontSize: 19 }}>MYR {big.p}<small>billed {big.c.toLowerCase()}</small></div></div>
              <Cta c="white" onClick={() => go('/renew/' + big.k)}>Manage</Cta></div></div>)}
        {rest.map((x) => { const l = days(x.at) < 0; return (
          <div key={x.k} className={`photo ${l ? 'rg' : 'g'}`} style={{ height: 176 }}><h3>{x.n}</h3><p>{x.d}</p>
            <div className="price" style={{ bottom: 76 }}><b>MYR {x.p}</b> billed {x.c.toLowerCase()}</div>
            <span className="pill glassy tag" style={{ top: 'auto', bottom: 68, height: 34 }}>{left(x.at)}</span>
            <div className="bot"><Cta c={l ? 'pri' : 'white'} a={l ? 'ink' : 'red'} onClick={() => go('/renew/' + x.k)}>{l ? 'Renew now' : 'Manage'}</Cta></div></div>); })}
        {ready && !svc.length && <div className="wcard empty">No services yet.</div>}
      </div>
    </View>);
}

function Renew({ v, k }) {
  const { ready, items } = useClient(); const { go, sheet } = useGx();
  const x = items.find((i) => i.k === k);
  if (ready && !x) return <Navigate to="/services" replace />;
  if (!x) return <View v={v} bg="planet"><Skel top={262} h={230} /></View>;
  const s = x.t === 'svc', d = days(x.at), tab = s ? '/services' : '/domains';
  const rows = s ? [['server', 'Plan', x.n], ['globe', 'Domain', x.d], ['cal', d < 0 ? 'Was due' : 'Renews', fmt(x.at)], ['renew', 'Billing', x.c]]
    : [['globe', 'Domain', x.n], ['cal', d < 0 ? 'Was due' : 'Renews', fmt(x.at)], ['renew', 'Auto-renew', x.auto ? 'On' : 'Off'], ['shield', 'New term', '1 year']];
  const renew = () => { const until = renewItem(x.k); sheet(<Done t={`${x.n} renewed`} p={`Your ${s ? 'plan' : 'domain'} now runs until ${fmt(until)}.`} b={s ? 'See services' : 'See domains'} onClick={() => go(tab)} />); };
  return (
    <View v={v} bg="planet">
      <header><div className="tabs">{NAV.map(([to, i, t]) => <button type="button" key={to} className={to === tab ? 'on' : ''} onClick={() => go(to)} aria-label={t}><Ic n={i} s={19} /></button>)}</div>
        <CBtn n="menu" c="white" s={46} label="Open menu" onClick={() => sheet(<Menu cur={tab} />)} /></header>
      <h1 style={{ top: 128 }}>Renew your<br />{s ? x.n : 'domain'}</h1>
      <p className="lead" style={{ top: 214 }}>{d < 0 ? <span className="pill amber sm">{-d} days overdue</span> : `Your ${s ? 'plan' : 'domain'} renews in ${d} days.`}</p>
      <div className="rows rise" style={{ top: 262 }}>{rows.map(([i, a, b]) => <div className="glass f row" key={a}><Ic n={i} /><span>{a}</span><b>{b}</b></div>)}</div>
      {s && <div className="total"><small>Total</small><strong>MYR {x.p}</strong></div>}
      <div className="foot"><Cta onClick={renew}>Renew now</Cta></div>
    </View>);
}

function Billing({ v }) {
  const { ready, inv } = useClient(); const { go, sheet, close } = useGx(); const { client } = useAuth();
  const u = inv.find((i) => i.status === 'Unpaid'); const L = inv.filter((i) => i !== u);
  const pay = () => { payInvoice(u.id); sheet(<Done t="Payment received" p={`Invoice #${u.id} is paid. Thank you.`} b="Done" onClick={close} />); };
  const ask = () => sheet(<><X /><h2>Pay MYR {u.total}?</h2><KV rows={[['Invoice', '#' + u.id], ['Due', fmt(u.due)], ['Account', client?.companyname || 'Your account']]} /><Cta onClick={pay}>Confirm payment</Cta></>);
  const open = (i) => sheet(<><X /><h2>Invoice #{i.id}</h2><KV rows={[['Amount', 'MYR ' + i.total], ['Due', fmt(i.due)], ['Status', i.status]]} /><Cta c="white" onClick={close}>Close</Cta></>);
  return (
    <View v={v} bg="billing" nav="/billing">
      <Head cur="/billing" />
      {!ready ? <Skel top={436} h={264} /> : <>
        <h1 style={{ top: 210, fontSize: 30 }}>{u ? '1 unpaid invoice' : 'All invoices paid'}</h1><div className="huge">MYR {u ? u.total : '0.00'}</div>
        <p className="lead" style={{ top: u ? 308 : 314 }}>{u ? <><span className="pill amber sm">{days(u.due) < 0 ? 'Overdue' : 'Due'}</span> Invoice #{u.id}, due {fmt(u.due)}</> : 'Nothing to pay right now'}</p>
        <div className="foot" style={{ bottom: 'auto', top: 354 }}>{u ? <Cta onClick={ask}>Pay now</Cta> : <Cta c="white" onClick={() => go('/')}>Back to Home</Cta>}</div>
        <div className="glass list flowl"><h2>Past invoices</h2>
          {L.map((i) => <button type="button" className="ln" key={i.id} onClick={() => open(i)}><Circ n="bill" c="dark" s={42} /><div><b>Invoice #{i.id}</b><small>Due {fmt(i.due)}</small></div><div className="r"><b>MYR {i.total}</b><small>{i.status}</small></div></button>)}
          {!L.length && <p style={{ padding: '14px 4px' }}>No past invoices.</p>}</div></>}
    </View>);
}

function DomSheet({ k }) {
  const { items } = useClient(); const { go, toast } = useGx(); const x = items.find((i) => i.k === k); if (!x) return null;
  const late = days(x.at) < 0;
  return (<><X light /><h2>{x.n}</h2><p>{late ? <span className="pill amber sm">{left(x.at)}</span> : 'Active, renews ' + left(x.at)}</p>
    <KV rows={[['Registered', x.y], [late ? 'Was due' : 'Renews', fmt(x.at)], ['Auto-renew', <button type="button" key="s" className="sw" role="switch" aria-checked={x.auto} aria-label="Auto-renew" onClick={() => { toggleAuto(k); toast('Auto-renew ' + (x.auto ? 'off' : 'on')); }} />]]} />
    <Cta onClick={() => go('/renew/' + k)}>Renew now</Cta></>);
}
function Domains({ v }) {
  const { ready, items } = useClient(); const { go, sheet } = useGx(); const [f, setF] = useState('all');
  const E = items.filter((x) => x.t === 'dom'), bad = E.filter((x) => days(x.at) < 0), ok = E.filter((x) => days(x.at) >= 0);
  const flip = (k) => setF(f === k ? 'all' : k);
  return (
    <View v={v} light bg="light" nav="/domains">
      <Head red cur="/domains" /><h1 style={{ top: 116 }}>Your<br />domains</h1>
      <div className="chips" style={{ top: 212 }}>
        <button type="button" className={`pill sm ${f === 'bad' ? 'soft' : 'white'}`} aria-pressed={f === 'ok'} onClick={() => flip('ok')}>{f === 'ok' ? `Show all ${E.length}` : `${ok.length} of ${E.length} active`} <Ic n="chev" s={14} /></button>
        {bad.length > 0 && <button type="button" className="pill amber sm" aria-pressed={f === 'bad'} onClick={() => flip('bad')}>{f === 'bad' ? `Show all ${E.length}` : `${bad.length} ${bad.length > 1 ? 'need' : 'needs'} attention`}</button>}</div>
      <div className="flow" style={{ marginTop: 262 }}>
        {!ready && <><div className="skel" style={{ height: 184 }} /><div className="skel" style={{ height: 96 }} /></>}
        {f !== 'ok' && bad.map((x) => (
          <div className="photo rg" style={{ height: 184 }} key={x.k}><button type="button" className="hit" onClick={() => sheet(<DomSheet k={x.k} />)} aria-label={`${x.n} details`} />
            <h3>{x.n}</h3><p>Was due {fmt(x.at)}</p><span className="pill glassy tag">Expired</span><div className="price" style={{ bottom: 76 }}><b>{left(x.at)}</b></div>
            <div className="bot"><Cta a="ink" onClick={() => go('/renew/' + x.k)}>Renew now</Cta></div></div>))}
        {f !== 'bad' && ok.map((x) => (
          <button type="button" className="wcard" key={x.k} onClick={() => sheet(<DomSheet k={x.k} />)}>
            <div className="t"><div><h3>{x.n}</h3><small>Registered {x.y}</small></div><span className="pill soft sm">Active</span></div>
            <i className="bar"><i style={{ width: Math.min(100, Math.max(4, Math.round(100 - days(x.at) / 365 * 100))) + '%' }} /></i>
            <div className="t"><small>Renews {fmt(x.at)}</small><small><b>{left(x.at)}</b></small></div></button>))}
        {ready && !E.length && <div className="wcard empty">No domains yet.</div>}
      </div>
    </View>);
}

function NewTicket() {
  const { sheet, close, toast } = useGx(); const [dept, setDept] = useState('Technical'); const [subj, setSubj] = useState('');
  const send = (e) => { e?.preventDefault(); const s = subj.trim(); if (!s) return toast('Add a short subject first');
    const n = addTicket(s, dept); sheet(<Done t="Ticket sent" p={`${n} is open with our ${dept.toLowerCase()} team.`} b="See my tickets" onClick={close} />); };
  return (<form onSubmit={send}><X light /><h2>New support ticket</h2>
    <div className="opts">{['Technical', 'Billing', 'Domains'].map((d) => <button type="button" key={d} className={`pill ${d === dept ? 'red' : 'soft'}`} aria-pressed={d === dept} onClick={() => setDept(d)}>{d}</button>)}</div>
    <input className="inp" maxLength={60} placeholder="What do you need help with?" aria-label="Subject" value={subj} onChange={(e) => setSubj(e.target.value)} />
    <Cta type="submit">Send ticket</Cta></form>);
}
function Support({ v }) {
  const { ready, tix } = useClient(); const { sheet, close } = useGx();
  const open = (t) => sheet(<><X light /><h2>{t.subject}</h2><KV rows={[['Ticket', t.tid], ['Team', t.team], ['Status', t.status]]} /><Cta c="white" onClick={close}>Close</Cta></>);
  return (
    <View v={v} light bg="light" nav="/support">
      <Head red cur="/support" /><h1 style={{ top: 116 }}>Support<br />day and night</h1>
      <div className="flow" style={{ marginTop: 212, gap: 8 }}>
        <div className="photo edge" style={{ height: 262, marginBottom: 2 }}><img src={IMG('hq.jpg')} alt="Shinjiru office building" style={{ objectPosition: '50% 0' }} />
          <div className="panel dk" style={{ bottom: 10 }}><b style={{ fontSize: 15 }}>24/7 phone, chat and tickets</b><Cta onClick={() => sheet(<NewTicket />)}>New support ticket</Cta></div></div>
        {!ready && <div className="skel" style={{ height: 68 }} />}
        {tix.map((t) => <button type="button" className="wcard tk" key={t.tid} onClick={() => open(t)}><Circ n="help" c="soft" s={44} /><div><b>{t.subject}</b><small>{t.tid}</small></div><span className={`pill ${t.status === 'Open' ? 'openp' : 'soft'} sm`}>{t.status}</span></button>)}
      </div>
    </View>);
}

function Profile({ v }) {
  const { client, logout } = useAuth(); const { toast } = useGx();
  const [lock, setL] = useState(lockEnabled()); const [bio, setBio] = useState(false);
  useEffect(() => { if (isNative) biometryAvailable().then(setBio).catch(() => {}); }, []);
  const flip = async () => { try { await setLock(!lock); setL(!lock); toast('App lock ' + (lock ? 'off' : 'on')); } catch { toast('Could not change app lock'); } };
  const c = client || {};
  return (
    <View v={v} light bg="light">
      <Head red cur="/profile" /><h1 style={{ top: 116 }}>Your<br />account</h1>
      <div className="flow" style={{ marginTop: 212 }}>
        <div className="wcard"><h3>{[c.firstname, c.lastname].filter(Boolean).join(' ')}</h3><small>{c.companyname}</small>
          <KV rows={[['Email', c.email || ''], ['Phone', c.phonenumber || ''], ['City', c.city || ''], ['Balance', 'MYR ' + money(c.credit)]].filter((r) => r[1])} /></div>
        {isNative && bio && <div className="wcard"><div className="t"><div><h3>App lock</h3><small>Ask for fingerprint or face to open</small></div><button type="button" className="sw" role="switch" aria-checked={lock} aria-label="App lock" onClick={flip} /></div></div>}
        <Cta a="ink" onClick={logout}>Sign out</Cta>
      </div>
    </View>);
}

const SCREENS = { '/': Home, '/services': Services, '/domains': Domains, '/billing': Billing, '/support': Support, '/profile': Profile };

export default function ClientApp() {
  const { pathname } = useLocation();
  const [stack, setStack] = useState([{ path: pathname, id: 0, dx: 0 }]);
  useEffect(() => { loadClient(); }, []);
  useEffect(() => {
    setStack((s) => { const last = s.at(-1); if (last.path === pathname) return s;
      return [{ ...last, out: true }, { path: pathname, id: last.id + 1, dx: ORDER.indexOf(base(pathname)) >= ORDER.indexOf(base(last.path)) ? 24 : -24 }]; });
    const t = setTimeout(() => setStack((s) => s.filter((x) => !x.out)), 320); return () => clearTimeout(t);
  }, [pathname]);
  if (!SCREENS[pathname] && !pathname.startsWith('/renew/')) return <Navigate to="/" replace />;
  return (
    <Frame light={LIGHT.includes(pathname)}>
      <div id="views">
        {stack.map((v) => { const C = SCREENS[v.path]; return C ? <C key={v.id} v={v} /> : <Renew key={v.id} v={v} k={v.path.slice(7)} />; })}
      </div>
    </Frame>);
}
