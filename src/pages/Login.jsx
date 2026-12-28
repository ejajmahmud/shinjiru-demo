// Sign-in. Artwork hero on top (side panel on desktop), form in a rising sheet,
// one-tap demo accounts. Built from the kit's Card, Label, Input and Button.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, Loader2, ArrowRight, Server, Headset, Globe } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import { useToast } from '../components/toast.jsx';
import { ROLE_HOME } from '../roles.js';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { Label } from '@/components/kit/label';

// Demo accounts. Sample logins for the demo only; any password works.
const DEMO_PASSWORD = 'demo1234';
const DEMO_USERS = [
  { role: 'client', name: 'Client' }, { role: 'employee', name: 'Employee' }, { role: 'reseller', name: 'Reseller' }, { role: 'admin', name: 'Admin' },
  { role: 'support', name: 'Support' }, { role: 'sales', name: 'Sales' }, { role: 'hr', name: 'HR' },
  { role: 'billing', name: 'Billing' }, { role: 'marketing', name: 'Marketing' }, { role: 'clevel', name: 'C-Level' },
].map((u) => ({ ...u, email: `${u.role}@demo.shinjiru.app` }));

const POINTS = [[Server, '99.999% uptime network'], [Headset, '24/7 phone, chat and tickets'], [Globe, '50,000+ businesses served']];

export default function Login() {
  const { login, mode } = useAuth();
  const nav = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('client');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  function useDemo(u) { setEmail(u.email); setPassword(DEMO_PASSWORD); setRole(u.role); setErr(''); }

  async function submit(e) {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      await login(email, password, role);
      nav(ROLE_HOME[role] || '/', { replace: true });
    } catch (e2) {
      setErr(e2.message || 'Sign in failed');
    } finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-[#140507] lg:grid lg:grid-cols-[1.1fr_1fr]">
      {/* Artwork hero */}
      <div className="relative flex min-h-[40dvh] flex-col overflow-hidden px-6 pt-10 pb-16 text-white lg:min-h-dvh lg:justify-between lg:p-14">
        <div className="auth-art" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#140507]" />
        <div className="auth-hero relative flex flex-1 flex-col lg:flex-none">
          <span className="wordmark" role="img" aria-label="Shinjiru" style={{ height: 30, width: 83, background: '#fff' }} />
          <span className="mt-6 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
            <ShieldCheck className="size-3.5" /> Building Trust Online
          </span>
          <h1 className="mt-auto pt-10 text-4xl leading-[1.08] font-semibold tracking-tight lg:mt-10 lg:text-6xl">
            Hosting, domains and billing. <span className="text-[#ff5a5f]">One place.</span>
          </h1>
          <p className="mt-3 max-w-md text-sm text-white/70 lg:text-base">Manage everything you run with Shinjiru, and reach support, from a single app.</p>
        </div>
        <div className="relative hidden gap-3 lg:grid">
          {POINTS.map(([I, t]) => (
            <div key={t} className="flex items-center gap-3 text-sm text-white/80"><span className="flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 backdrop-blur"><I className="size-4" /></span>{t}</div>
          ))}
        </div>
      </div>

      {/* Form sheet */}
      <div className="auth-sheet relative -mt-8 flex flex-1 flex-col rounded-t-[28px] bg-background px-6 pt-7 pb-8 lg:mt-0 lg:justify-center lg:rounded-none lg:px-16">
        <div className="mx-auto w-full max-w-sm">
          <h2 className="text-2xl font-semibold tracking-tight">Welcome back</h2>
          <p className="mt-1 text-sm text-muted-foreground">Sign in with your Shinjiru account.</p>

          {mode === 'demo' && (
            <div className="mt-6">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Try a demo account</p>
              <div className="no-scrollbar -mx-6 mt-2 flex gap-2 overflow-x-auto px-6 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
                {DEMO_USERS.map((u) => {
                  const on = role === u.role && email === u.email;
                  return (
                    <button key={u.role} type="button" onClick={() => useDemo(u)}
                      className={`pressable shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium ${on ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
                      {u.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={submit} className="mt-6 grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="username" required className="h-12 bg-card text-base" />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between"><Label htmlFor="pw">Password</Label><button type="button" className="text-xs font-medium text-primary" onClick={() => toast(mode === 'demo' ? 'Password reset is switched off in the demo' : 'Reset your password at billing.shinjiru.com.my')}>Forgot password?</button></div>
              <div className="relative">
                <Input id="pw" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required className="h-12 bg-card pr-12 text-base" />
                <Button type="button" variant="ghost" size="icon" className="absolute top-1.5 right-1.5" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                  {show ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>
            {err && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{err}</p>}
            <Button type="submit" size="lg" disabled={busy} className="pressable mt-1 h-12 text-base">
              {busy ? <Loader2 className="animate-spin" /> : <>Sign in <ArrowRight /></>}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">New to Shinjiru? <Link to="/register" className="font-medium text-primary">Create an account</Link></p>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            {mode === 'demo' ? 'Demo mode. Everything shown is sample data and nothing you type is sent anywhere.' : 'Credentials are sent securely to billing.shinjiru.com.my and never stored by this app.'}
          </p>
        </div>
      </div>
    </div>
  );
}
