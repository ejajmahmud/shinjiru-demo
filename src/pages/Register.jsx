// Create an account. In the demo this opens a sample client account.
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Loader2, Check } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import { useToast } from '../components/toast.jsx';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { Label } from '@/components/kit/label';

const RULES = [['8 or more characters', (p) => p.length >= 8], ['A number', (p) => /\d/.test(p)], ['A capital letter', (p) => /[A-Z]/.test(p)]];

export default function Register() {
  const { login, mode } = useAuth();
  const nav = useNavigate();
  const { toast } = useToast();
  const [f, setF] = useState({ first: '', last: '', company: '', email: '', phone: '', password: '' });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const strong = RULES.every(([, test]) => test(f.password));

  async function submit(e) {
    e.preventDefault();
    if (!strong) { setErr('Choose a stronger password.'); return; }
    if (!agree) { setErr('Please accept the terms to continue.'); return; }
    if (mode !== 'demo') { setErr('New accounts are opened at billing.shinjiru.com.my.'); return; }
    setErr(''); setBusy(true);
    try {
      await login(f.email, f.password, 'client');
      toast('You are signed in to a sample client account', { type: 'success', title: 'Demo account ready' });
      nav('/', { replace: true });
    } catch (e2) { setErr(e2.message || 'Could not create the account'); } finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-dvh flex-col overflow-x-hidden bg-[#140507] lg:grid lg:grid-cols-[1.1fr_1fr]">
      <div className="relative flex min-h-[26dvh] flex-col overflow-hidden px-6 pt-8 pb-14 text-white lg:min-h-dvh lg:justify-end lg:p-14">
        <div className="auth-art" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#140507]" />
        <div className="auth-hero relative flex flex-1 flex-col lg:flex-none">
          <Link to="/login" className="inline-flex w-fit items-center gap-1.5 text-sm text-white/80"><ArrowLeft className="size-4" /> Back to sign in</Link>
          <h1 className="mt-auto pt-6 text-3xl leading-tight font-semibold tracking-tight lg:text-5xl">Create your Shinjiru account</h1>
          <p className="mt-2 text-sm text-white/70">Order hosting, register domains and manage billing from one place.</p>
        </div>
      </div>

      <div className="auth-sheet relative -mt-8 flex flex-1 flex-col rounded-t-[28px] bg-background px-6 pt-7 pb-8 lg:mt-0 lg:justify-center lg:rounded-none lg:px-16">
        <form onSubmit={submit} className="mx-auto grid w-full max-w-sm gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2"><Label htmlFor="rf">First name</Label><Input id="rf" value={f.first} onChange={set('first')} autoComplete="given-name" required className="h-11 bg-card" /></div>
            <div className="grid gap-2"><Label htmlFor="rl">Last name</Label><Input id="rl" value={f.last} onChange={set('last')} autoComplete="family-name" required className="h-11 bg-card" /></div>
          </div>
          <div className="grid gap-2"><Label htmlFor="rc">Company <span className="font-normal text-muted-foreground">(optional)</span></Label><Input id="rc" value={f.company} onChange={set('company')} autoComplete="organization" className="h-11 bg-card" /></div>
          <div className="grid gap-2"><Label htmlFor="re">Email address</Label><Input id="re" type="email" value={f.email} onChange={set('email')} autoComplete="email" required className="h-11 bg-card" /></div>
          <div className="grid gap-2"><Label htmlFor="rp">Phone</Label><Input id="rp" type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="+60" className="h-11 bg-card" /></div>
          <div className="grid gap-2">
            <Label htmlFor="rw">Password</Label>
            <Input id="rw" type="password" value={f.password} onChange={set('password')} autoComplete="new-password" required className="h-11 bg-card" />
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              {RULES.map(([label, test]) => { const ok = test(f.password); return (
                <span key={label} className={`inline-flex items-center gap-1 text-xs transition-colors ${ok ? 'text-emerald-600' : 'text-muted-foreground'}`}><Check className={`size-3 transition-opacity ${ok ? 'opacity-100' : 'opacity-30'}`} />{label}</span>
              ); })}
            </div>
          </div>
          <label className="flex items-start gap-2 text-sm text-muted-foreground">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 accent-[var(--primary)]" />
            <span>I agree to the terms of service and privacy policy.</span>
          </label>
          {err && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{err}</p>}
          <Button type="submit" size="lg" disabled={busy} className="h-12 text-base">{busy ? <Loader2 className="animate-spin" /> : <>Create account <ArrowRight /></>}</Button>
          <p className="text-center text-xs text-muted-foreground">{mode === 'demo' ? 'Demo mode. No account is created and nothing you type is sent anywhere.' : 'Your details are sent securely to billing.shinjiru.com.my.'}</p>
          <p className="text-center text-sm text-muted-foreground">Already have an account? <Link to="/login" className="font-medium text-primary">Sign in</Link></p>
        </form>
      </div>
    </div>
  );
}

