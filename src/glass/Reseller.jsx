// The reseller app (home, clients, plans, earnings) in the concept's glass design.
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { AppShell, View, Head, Skel, Ic, Circ, Cta, KV, X, Count, IMG, useGx } from './kit.jsx';
import { Support, Profile } from './Client.jsx';
import { loadClient } from './store.js';

const NAV = [['/reseller', 'home', 'Home'], ['/reseller/clients', 'users', 'Clients'], ['/reseller/plans', 'box', 'Plans'], ['/reseller/earnings', 'coins', 'Earnings'], ['/support', 'help', 'Support']];
const LIGHT = ['/reseller/clients', '/reseller/plans', '/support', '/profile'];
const rm = (n, d = 0) => 'MYR ' + Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: d, maximumFractionDigits: d });
const pc = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const dmy = (s) => new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
function useApi(fn) { const [d, set] = useState(null); useEffect(() => { let on = true; fn().then((r) => on && set(r)).catch(() => {}); return () => { on = false; }; /* eslint-disable-next-line */ }, []); return d; }

function Home({ v }) {
  const o = useApi(api.reseller.overview); const list = useApi(api.reseller.clients); const { go } = useGx();
  const hr = new Date().getHours(); const hello = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  if (!o) return <View v={v} bg="home" nav="/reseller"><Head cur="/reseller" /><h1 style={{ top: 116 }}>{hello}</h1><Skel top={212} h={78} /><Skel top={306} h={220} /></View>;
  const max = Math.max(...o.revenueSeries);
  return (
    <View v={v} bg="home" nav="/reseller">
      <Head cur="/reseller" /><h1 style={{ top: 116 }}>{hello},<br />{o.company}</h1>
      <div className="flow" style={{ marginTop: 212 }}>
        <button type="button" className="glass bal" style={{ position: 'relative', left: 0, right: 0, top: 0, width: '100%' }} onClick={() => go('/reseller/earnings')}><span><small>Wallet balance</small><strong>MYR <Count value={o.walletBalance} decimals={2} /></strong></span><Circ n="wallet" c="red" s={46} /></button>
        <div className="quick" style={{ position: 'relative', left: 0, right: 0, top: 0, padding: '6px 4px' }}>
          {[['users', 'Clients', '/reseller/clients'], ['box', 'Plans', '/reseller/plans'], ['coins', 'Earnings', '/reseller/earnings'], ['help', 'Support', '/support']].map(([ic, t, to]) => (
            <button type="button" key={t} onClick={() => go(to)}><Circ n={ic} c="dark" s={56} /><small>{t}</small></button>))}</div>
        <div className="glass gcard"><div className="h2row"><small>Monthly revenue</small><span className="pill xs frost">{o.plan}</span></div>
          <div className="num" style={{ marginTop: 8 }}>MYR <Count value={o.mrr} /></div>
          <div className="split"><i style={{ flex: o.cost, background: 'rgba(255,255,255,.3)' }} /><i style={{ flex: o.margin, background: '#fff' }} /></div>
          <div className="ends"><span>{rm(o.cost)} to Shinjiru</span><span><b>{rm(o.margin)}</b> you keep ({pc(o.margin, o.mrr)}%)</span></div></div>
        <div className="tiles two">
          {[['Sub-clients', o.subClients, `${o.activeAccounts} active accounts`, o.acctUsed, o.acctTotal, `${o.acctUsed} of ${o.acctTotal} accounts`], ['Disk space', `${o.diskUsedGB} GB`, `of ${o.diskTotalGB} GB`, o.diskUsedGB, o.diskTotalGB, `${pc(o.diskUsedGB, o.diskTotalGB)}% used`]].map(([l, val, sub, a, b, foot]) => (
            <div className="glass tile" key={l}><small>{l}</small><strong>{val}</strong><small>{sub}</small>
              <div className="segs" style={{ marginTop: 12 }}><i><b style={{ width: pc(a, b) + '%', background: pc(a, b) > 85 ? 'var(--amber)' : '#fff' }} /></i></div><small style={{ marginTop: 7 }}>{foot}</small></div>))}</div>
        <div className="glass gcard"><div className="h2row"><h2>Revenue, last 14 days</h2><small>MYR hundreds</small></div>
          <div className="mb">{o.revenueSeries.map((n, i) => <i key={i} className={i === o.revenueSeries.length - 1 ? 'hi' : ''} style={{ height: (n / max) * 100 + '%', animationDelay: i * 25 + 'ms' }} title={String(n)} />)}</div></div>
        <div className="glass list" style={{ position: 'relative', left: 0, right: 0, top: 0, height: 'auto', padding: '18px 12px 10px' }}>
          <div className="h2row" style={{ padding: '0 4px' }}><h2>Recent clients</h2><button type="button" onClick={() => go('/reseller/clients')}><b>View all</b></button></div>
          {(list || []).slice(0, 4).map((c) => <button type="button" className="ln" key={c.id} onClick={() => go('/reseller/clients')} style={{ width: '100%', marginTop: 8, padding: '7px 4px' }}><Circ n="user" c="dark" s={42} /><div><b>{c.company}</b><small>{c.plan} · {c.name}</small></div><div className="r"><b>{rm(c.mrr)}</b><small>{c.status}</small></div></button>)}
          {!list && <div className="skel" style={{ height: 150, marginTop: 10 }} />}</div>
      </div>
    </View>);
}

function ClientSheet({ id }) {
  const { close } = useGx(); const [c, set] = useState(null);
  useEffect(() => { api.reseller.client(id).then(set).catch(() => {}); }, [id]);
  if (!c) return <><X light /><h2>Loading…</h2></>;
  return (<><X light /><h2>{c.company}</h2><p>{c.name} · {c.email}</p>
    <KV rows={[['Plan', c.plan], ['Client since', dmy(c.since)], ['Monthly', rm(c.mrr)], ...c.services.map((s) => [s.name, `${rm(s.amount)} · due ${dmy(s.nextdue)}`]), ...c.invoices.slice(0, 2).map((i) => ['Invoice ' + i.id, `${rm(i.total)} · ${i.status}`])]} />
    <Cta c="white" onClick={close}>Close</Cta></>);
}
function Clients({ v }) {
  const list = useApi(api.reseller.clients); const { sheet } = useGx(); const [q, setQ] = useState(''); const [f, setF] = useState('all');
  const L = list || []; const off = L.filter((c) => c.status !== 'Active');
  const shown = L.filter((c) => (f === 'all' || c.status !== 'Active') && (c.company + c.name + c.email).toLowerCase().includes(q.toLowerCase()));
  const total = L.reduce((n, c) => n + c.mrr, 0);
  return (
    <View v={v} light bg="light" nav="/reseller/clients">
      <Head red cur="/reseller/clients" /><h1 className="one" style={{ top: 116 }}>Your clients</h1>
      <div className="chips" style={{ top: 172 }}><span className="pill ink sm">{rm(total)} a month</span>{off.length > 0 && <button type="button" className="pill amber sm" aria-pressed={f !== 'all'} onClick={() => setF(f === 'all' ? 'off' : 'all')}>{f === 'all' ? `${off.length} suspended` : `Show all ${L.length}`}</button>}</div>
      <div className="flow" style={{ marginTop: 222 }}>
        {list && f === 'all' && !q && (
          <div className="photo edge" style={{ height: 196 }}><img src={IMG('silk.jpg')} alt="" style={{ objectPosition: '60% 60%' }} />
            <div className="panel" style={{ bottom: 10 }}><div className="rowp"><div><h3>{L.length} clients</h3><p>{L.length - off.length} active, {off.length} suspended</p></div><div className="big" style={{ fontSize: 19 }}>{rm(total)}<small>a month</small></div></div></div></div>)}
        <input className="inp" style={{ marginTop: 0 }} placeholder="Search clients" aria-label="Search clients" value={q} onChange={(e) => setQ(e.target.value)} />
        {!list && <><div className="skel" style={{ height: 96 }} /><div className="skel" style={{ height: 96 }} /></>}
        {shown.map((c) => (
          <button type="button" className="wcard" key={c.id} onClick={() => sheet(<ClientSheet id={c.id} />)}>
            <div className="t"><div><h3>{c.company}</h3><small>{c.name} · since {c.since.slice(0, 4)}</small></div><span className={`pill sm ${c.status === 'Active' ? 'soft' : 'amber'}`}>{c.status}</span></div>
            <i className="bar"><i style={{ width: Math.max(4, pc(c.mrr, Math.max(...L.map((x) => x.mrr)))) + '%' }} /></i>
            <div className="t"><small>{c.plan} · {c.serviceCount} {c.serviceCount > 1 ? 'services' : 'service'}</small><small><b>{rm(c.mrr)} a month</b></small></div></button>))}
        {list && !shown.length && <div className="wcard empty">No clients match.</div>}
      </div>
    </View>);
}

function Plans({ v }) {
  const plans = useApi(api.reseller.plans); const P = plans || []; const top = P[0];
  const rev = P.reduce((n, p) => n + p.price * p.accounts, 0), keep = P.reduce((n, p) => n + (p.price - p.cost) * p.accounts, 0);
  return (
    <View v={v} light bg="light" nav="/reseller/plans">
      <Head red cur="/reseller/plans" /><h1 className="one" style={{ top: 116 }}>Your plans</h1>
      <div className="chips" style={{ top: 172 }}><span className="pill white sm">{P.length} plans</span><span className="pill ink sm">{rm(keep)} kept a month</span></div>
      <div className="flow" style={{ marginTop: 232 }}>
        {!plans && <><div className="skel" style={{ height: 320 }} /><div className="skel" style={{ height: 150 }} /></>}
        {top && (
          <div className="photo edge" style={{ height: 344 }}><img src={IMG('clouds.jpg')} alt="" style={{ objectPosition: '50% 30%' }} /><span className="pill frost tag">{top.accounts} accounts</span>
            <div className="panel" style={{ bottom: 10 }}><div className="rowp"><div><h3>{top.name}</h3><p>{top.disk} · {top.bandwidth}</p></div><div className="big" style={{ fontSize: 19 }}>{rm(top.price)}<small>a month</small></div></div>
              <div className="split" style={{ margin: '12px 0 7px' }}><i style={{ flex: top.cost, background: 'rgba(26,26,26,.2)' }} /><i style={{ flex: top.price - top.cost, background: '#D9141A' }} /></div>
              <div className="t"><small>Costs you {rm(top.cost)}</small><small><b>You keep {rm(top.price - top.cost)} ({pc(top.price - top.cost, top.price)}%)</b></small></div></div></div>)}
        {P.slice(1).map((p) => (
          <div className="wcard" key={p.id}><div className="t"><div><h3>{p.name}</h3><small>{p.disk} · {p.bandwidth}</small></div><span className={`pill sm ${p.active ? 'soft' : 'amber'}`}>{p.active ? `${p.accounts} accounts` : 'Hidden'}</span></div>
            <div className="split" style={{ margin: '12px 0 8px' }}><i style={{ flex: p.cost, background: 'rgba(26,26,26,.16)' }} /><i style={{ flex: p.price - p.cost, background: '#D9141A' }} /></div>
            <div className="t"><small>{rm(p.price)} a month, costs {rm(p.cost)}</small><small><b>Keep {rm(p.price - p.cost)} ({pc(p.price - p.cost, p.price)}%)</b></small></div></div>))}
        {plans && <div className="wcard"><div className="t"><h3>All plans together</h3><span className="pill soft sm">{pc(keep, rev)}% margin</span></div><p className="muted" style={{ marginTop: 6 }}>{rm(rev)} billed a month across {P.reduce((n, p) => n + p.accounts, 0)} accounts.</p></div>}
      </div>
    </View>);
}

function Earnings({ v }) {
  const e = useApi(api.reseller.earnings); const { sheet, close } = useGx();
  if (!e) return <View v={v} bg="billing" nav="/reseller/earnings"><Head cur="/reseller/earnings" /><Skel top={436} h={264} /></View>;
  const max = Math.max(...e.series); const up = e.thisMonth - e.lastMonth; const avg = e.series.reduce((a, b) => a + b, 0) / e.series.length;
  const open = (p) => sheet(<><X /><h2>Payout {p.id}</h2><KV rows={[['Amount', rm(p.amount, 2)], ['Paid on', dmy(p.date)], ['Method', p.method], ['Status', p.status]]} /><Cta c="white" onClick={close}>Close</Cta></>);
  return (
    <View v={v} bg="billing" nav="/reseller/earnings">
      <Head cur="/reseller/earnings" />
      <h1 style={{ top: 210, fontSize: 30 }}>Pending payout</h1><div className="huge">MYR <Count value={e.pendingPayout} decimals={2} /></div>
      <p className="lead" style={{ top: 308 }}><span className={`pill sm ${up >= 0 ? 'green' : 'amber'}`}>{up >= 0 ? '+' : '−'}{rm(Math.abs(up))}</span> on last month · {e.commissionRate}% commission</p>
      <div className="flow" style={{ marginTop: 362 }}>
        <div className="tiles two"><div className="glass tile"><small>This month</small><strong>{rm(e.thisMonth)}</strong><small>Last month {rm(e.lastMonth)}</small></div>
          <div className="glass tile"><small>Lifetime</small><strong>{rm(e.lifetimeEarnings)}</strong><small>Average {rm(avg)}</small></div></div>
        <div className="glass gcard"><div className="h2row"><h2>Last {e.series.length} months</h2><small>What you kept</small></div>
          <div className="mb">{e.series.map((n, i) => <i key={i} className={i === e.series.length - 1 ? 'hi' : ''} style={{ height: (n / max) * 100 + '%', animationDelay: i * 40 + 'ms' }} title={rm(n)} />)}</div></div>
        <div className="glass list" style={{ position: 'relative', left: 0, right: 0, top: 0, height: 'auto', padding: '18px 12px 10px' }}><h2 style={{ padding: '0 4px', fontSize: 18 }}>Payouts</h2>
          {e.payouts.map((p) => <button type="button" className="ln" key={p.id} onClick={() => open(p)} style={{ width: '100%', marginTop: 8, padding: '7px 4px' }}><Circ n="coins" c="dark" s={42} /><div><b>{p.id}</b><small>{dmy(p.date)} · {p.method}</small></div><div className="r"><b>{rm(p.amount, 2)}</b><small>{p.status}</small></div></button>)}</div>
      </div>
    </View>);
}

const SCREENS = { '/reseller': Home, '/reseller/clients': Clients, '/reseller/plans': Plans, '/reseller/earnings': Earnings, '/support': Support, '/profile': Profile };
export default function ResellerApp() {
  useEffect(() => { loadClient(); }, []);
  return <AppShell nav={NAV} home="/reseller" isLight={(p) => LIGHT.includes(p)} render={(p) => { const C = SCREENS[p]; return C ? <C /> : null; }} />;
}
