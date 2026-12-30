// First-run welcome and account creation, in the concept's glass design.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { Frame, View, Ic, Cta, IMG, useGx } from './kit.jsx';

export const WELCOME_KEY = 'sjr_welcomed';
const SLIDES = [
  { bg: 'home', img: 'stack', pos: '50% 78%', t: ['Everything Shinjiru,', 'in one app'], p: 'Hosting, domains, servers and billing together, for customers and for the team that runs them.' },
  { bg: 'billing', img: 'clouds', pos: '50% 40%', t: ['Renew and pay', 'in a couple of taps'], p: 'See what is due, renew it and settle invoices without opening a browser.' },
  { bg: 'signin', img: 'hq', pos: '50% 10%', t: ['Support,', 'day and night'], p: 'Open a ticket, follow the reply and reach our team around the clock.' },
];

export default function Welcome() {
  const nav = useNavigate(); const [i, setI] = useState(0); const [dir, setDir] = useState(1); const s = SLIDES[i]; const last = i === SLIDES.length - 1;
  const done = (to) => { try { localStorage.setItem(WELCOME_KEY, '1'); } catch { /* private mode */ } nav(to, { replace: true }); };
  const move = (n) => { if (n < 0 || n >= SLIDES.length) return; setDir(n > i ? 1 : -1); setI(n); };
  return (
    <Frame>
      <View key={i} bg={s.bg} v={{ dx: dir * 24 }}>
        <header><img className="lg" src={IMG('logo.png')} alt="Shinjiru" /><button type="button" className="pill glass sm" onClick={() => done('/login')}>Skip</button></header>
        <div className="photo edge wl-art"><img src={IMG(s.img + '.jpg')} alt="" style={{ objectPosition: s.pos }} /></div>
        <div className="wl-copy"><h2>{s.t[0]}<br /><em>{s.t[1]}</em></h2><p>{s.p}</p>
          <div className="wl-dots" role="tablist" aria-label="Welcome steps">{SLIDES.map((_, n) => <button type="button" key={n} role="tab" aria-selected={n === i} aria-label={`Step ${n + 1}`} className={n === i ? 'on' : ''} onClick={() => move(n)} />)}</div></div>
        <div className="foot"><Cta onClick={() => (last ? done('/login') : move(i + 1))}>{last ? 'Get started' : 'Next'}</Cta></div>
      </View>
    </Frame>);
}

function RegisterForm() {
  const { login, mode } = useAuth(); const nav = useNavigate(); const { toast } = useGx();
  const [f, setF] = useState({ name: '', email: '', password: '' }); const [agree, setAgree] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  async function submit(e) {
    e.preventDefault(); if (busy) return; setErr('');
    if (f.password.length < 8) return setErr('Use a password of at least 8 characters.');
    if (!agree) return setErr('Please accept the terms to continue.');
    if (mode !== 'demo') return setErr('New accounts are opened at billing.shinjiru.com.my.');
    setBusy(true);
    try { await login(f.email, f.password, 'client'); toast('You are signed in to a sample client account'); nav('/', { replace: true }); }
    catch (e2) { setErr(e2.message || 'Could not create the account'); } finally { setBusy(false); }
  }
  return (
    <form className="fields" onSubmit={submit}>
      <label className="glass f"><Ic n="user" /><input className="bare" required autoComplete="name" placeholder="Full name" aria-label="Full name" value={f.name} onChange={set('name')} /></label>
      <label className="glass f"><Ic n="mail" /><input className="bare" type="email" required autoComplete="email" placeholder="you@company.com" aria-label="Email address" value={f.email} onChange={set('email')} /></label>
      <label className="glass f"><Ic n="lock" /><input className="bare" type="password" required autoComplete="new-password" placeholder="Password, 8 characters or more" aria-label="Password" value={f.password} onChange={set('password')} /></label>
      <div className="wl-agree"><button type="button" className="sw" role="switch" aria-checked={agree} aria-label="Accept the terms" onClick={() => setAgree(!agree)} /><span>I accept Shinjiru's terms of service and privacy policy.</span></div>
      {err && <p className="err" role="alert">{err}</p>}
      <Cta type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</Cta>
      <p className="new">Already with Shinjiru? <Link to="/login"><b>Sign in</b></Link></p>
    </form>);
}
export function Register() {
  return (
    <Frame>
      <View bg="home">
        <header><img className="lg" src={IMG('logo.png')} alt="Shinjiru" /></header>
        <h1 className="reg-h">Create your<br /><em style={{ color: '#ff5a5d' }}>account.</em></h1>
        <RegisterForm />
      </View>
    </Frame>);
}
