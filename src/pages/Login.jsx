// Sign-in, built on the kit's login block (Card, Label, Input, Button).
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../auth.jsx';
import { Wordmark } from '../components/ui.jsx';
import { ROLE_LABEL, ROLE_HOME } from '../roles.js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/kit/card';
import { Button } from '@/components/kit/button';
import { Input } from '@/components/kit/input';
import { Label } from '@/components/kit/label';
import { Badge } from '@/components/kit/badge';

// Demo accounts. These are sample logins for the demo only; any password works.
const DEMO_PASSWORD = 'demo1234';
const DEMO_USERS = [
  { role: 'client', name: 'Client', hint: 'Hosting customer' },
  { role: 'reseller', name: 'Reseller', hint: 'White-label partner' },
  { role: 'support', name: 'Shift Support', hint: 'Ticket desk' },
  { role: 'sales', name: 'Sales', hint: 'Pipeline' },
  { role: 'marketing', name: 'Marketing', hint: 'Campaigns' },
  { role: 'billing', name: 'Billing Ops', hint: 'Collections' },
  { role: 'hr', name: 'HR', hint: 'People' },
  { role: 'admin', name: 'Admin', hint: 'Everything' },
  { role: 'clevel', name: 'C-Level', hint: 'Executive view' },
].map((u) => ({ ...u, email: `${u.role}@demo.shinjiru.app` }));

export default function Login() {
  const { login, mode } = useAuth();
  const nav = useNavigate();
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
    <div className="login flex min-h-dvh items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col gap-6">
        <div className="flex flex-col gap-4">
          <Wordmark height={30} />
          <Badge variant="outline" className="w-fit gap-1.5 bg-card py-1"><ShieldCheck className="size-3.5 text-primary" /> Building Trust Online</Badge>
          <h1 className="text-4xl leading-tight font-semibold tracking-tight">Your hosting, domains and billing, <span className="text-primary">in one place.</span></h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Sign in</CardTitle>
            <CardDescription>Use your Shinjiru account email and password.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-5">
              <div className="grid gap-2">
                <Label htmlFor="email">Email address</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="username" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pw">Password</Label>
                <div className="relative">
                  <Input id="pw" type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required className="pr-10" />
                  <Button type="button" variant="ghost" size="icon" className="absolute top-0 right-0" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                    {show ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </div>

              {err && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{err}</p>}

              <Button type="submit" size="lg" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : 'Sign in'}</Button>

            </form>
          </CardContent>
        </Card>

        {mode === 'demo' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Try a demo account</CardTitle>
              <CardDescription>Pick one to fill in its sign-in details, then press Sign in. All data is sample data.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-2">
              {DEMO_USERS.map((u) => (
                <button key={u.role} type="button" onClick={() => useDemo(u)}
                  className={`rounded-lg border p-2.5 text-left transition-colors hover:bg-accent ${role === u.role && email === u.email ? 'border-primary bg-primary/5' : ''}`}>
                  <span className="block text-sm font-medium">{u.name}</span>
                  <span className="block text-xs text-muted-foreground">{u.hint}</span>
                </button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

