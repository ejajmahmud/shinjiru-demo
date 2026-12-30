// Sign-in, from the Shinjiru app concept v02, with real fields and the demo accounts.
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { ROLE_HOME } from '../roles.js';
import { Frame, View, Ic, Cta, X, IMG, BgVideo, useGx, clearData } from './kit.jsx';

const APPS = { client: () => import('./Client.jsx'), employee: () => import('./Employee.jsx'), reseller: () => import('./Reseller.jsx') };
const preload = (role) => { (APPS[role] || (() => (window.matchMedia('(max-width: 767px)').matches ? import('./Staff.jsx') : import('../components/ConsoleLayout.jsx'))))().catch(() => {}); ['home.jpg', 'light.jpg', 'logor.png', 'billing.jpg', 'stack.jpg'].forEach((n) => { const i = new Image(); i.decoding = 'async'; i.src = IMG(n); }); };

// Demo accounts. Sample logins for the demo only; any password works.
const DEMO_PASSWORD = 'demo1234';
const DEMO_USERS = [['client', 'Client'], ['reseller', 'Reseller'], ['employee', 'Employee'], ['support', 'Shift Support'], ['sales', 'Sales'], ['marketing', 'Marketing'],
  ['billing', 'Billing'], ['hr', 'HR'], ['admin', 'Admin'], ['clevel', 'C-Level']].map(([role, name]) => ({ role, name, email: `${role}@demo.shinjiru.app` }));

function Form() {
  const { login, mode } = useAuth(); const nav = useNavigate(); const { sheet, close, toast } = useGx();
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [role, setRole] = useState('client');
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  useEffect(() => { clearData(); const t = setTimeout(() => preload('client'), 900); return () => clearTimeout(t); }, []);
  const pick = (u) => { preload(u.role); setEmail(u.email); setPassword(DEMO_PASSWORD); setRole(u.role); setErr(''); close(); toast(`${u.name} demo filled in. Tap Sign in.`); };
  const demo = () => sheet(<><X /><h2>Try a demo account</h2><p>Sample data only. Nothing you do is sent anywhere.</p>
    <ul className="menu sm">{DEMO_USERS.map((u) => <li key={u.role}><button type="button" onClick={() => pick(u)}>{u.name}</button></li>)}</ul></>);
  async function submit(e) {
    e.preventDefault(); if (busy) return; setErr(''); setBusy(true);
    try { await login(email, password, role); nav(ROLE_HOME[role] || '/', { replace: true }); }
    catch (e2) { setErr(e2.message || 'Sign in failed'); } finally { setBusy(false); }
  }
  return (
    <form className="fields" onSubmit={submit}>
      <label className="glass f"><Ic n="mail" /><input className="bare" type="email" required autoComplete="username" placeholder="you@company.com" aria-label="Email address" value={email} onChange={(e) => { setEmail(e.target.value); setRole('client'); }} /></label>
      <label className="glass f"><Ic n="lock" /><input className="bare" type={show ? 'text' : 'password'} required autoComplete="current-password" placeholder="Password" aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}><Ic n="eye" /></button></label>
      {err && <p className="err" role="alert">{err}</p>}
      <Cta type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Cta>
      <p className="new">New to Shinjiru? <Link to="/register"><b>Create an account</b></Link></p>
      {mode === 'demo' && <p className="new" style={{ marginTop: 10 }}><button type="button" onClick={demo}><b>Try a demo account</b> <Ic n="chev" s={13} /></button></p>}
    </form>);
}

export default function SignIn() {
  return (
    <Frame>
      <View bg="signin" extra={<><BgVideo name="signin" /><span className="vshade" /></>}>
        <header><img className="lg" src={IMG('logo.png')} alt="Shinjiru" /></header>
        <h1 style={{ top: 304, fontSize: 37 }}>Hosting, domains<br />and billing.<br /><em style={{ color: '#ff5a5d' }}>One place.</em></h1>
        <Form />
      </View>
    </Frame>);
}
