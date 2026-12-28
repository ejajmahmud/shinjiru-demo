// First-run welcome: three full-screen slides with licensed artwork.
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/kit/button';

const B = import.meta.env.BASE_URL;
const SLIDES = [
  { art: 'bg-waves.jpg', title: 'Everything Shinjiru, in one app', text: 'Hosting, domains, servers and billing together, for customers and for the team that runs them.' },
  { art: 'bg-dc.jpg', title: 'Built on our own infrastructure', text: 'See your services, renew what is due and pay invoices in a couple of taps.' },
  { art: 'bg-hero.jpg', title: 'Support that is one tap away', text: 'Open a ticket, follow the reply and get help around the clock.' },
];

export const WELCOME_KEY = 'sjr_welcomed';

export default function Welcome() {
  const nav = useNavigate();
  const [i, setI] = useState(0);
  const touch = useRef(null);
  const last = i === SLIDES.length - 1;
  const s = SLIDES[i];

  function done(to) { try { localStorage.setItem(WELCOME_KEY, '1'); } catch { /* ignore */ } nav(to, { replace: true }); }
  const go = (n) => setI(Math.max(0, Math.min(SLIDES.length - 1, n)));

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#140507] text-white"
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - (touch.current ?? 0); if (Math.abs(dx) > 48) go(i + (dx < 0 ? 1 : -1)); }}>
      <div key={s.art} className="slide-art" style={{ backgroundImage: `url(${B}assets/${s.art})` }} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/90" />

      <div className="relative flex items-center justify-between p-6">
        <span className="wordmark" role="img" aria-label="Shinjiru" style={{ height: 28, width: 78, background: '#fff' }} />
        {!last && <button onClick={() => done('/login')} className="text-sm font-medium text-white/80">Skip</button>}
      </div>

      <div className="relative mt-auto mx-auto w-full max-w-md p-6 pb-10">
        <div key={i} className="slide-copy">
          <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight">{s.title}</h1>
          <p className="mt-3 text-base text-white/75">{s.text}</p>
        </div>
        <div className="mt-8 flex items-center gap-2" role="tablist" aria-label="Welcome slides">
          {SLIDES.map((_, n) => (
            <button key={n} role="tab" aria-selected={n === i} aria-label={`Slide ${n + 1}`} onClick={() => go(n)}
              className={`h-1.5 rounded-full transition-all duration-500 ${n === i ? 'w-8 bg-white' : 'w-1.5 bg-white/40'}`} />
          ))}
        </div>
        <div className="mt-8 grid gap-3">
          {last ? (
            <>
              <Button size="lg" className="h-12 text-base" onClick={() => done('/login')}>Sign in <ArrowRight /></Button>
              <Button size="lg" variant="outline" className="h-12 border-white/30 bg-white/10 text-base text-white hover:bg-white/20 hover:text-white" onClick={() => done('/register')}>Create an account</Button>
            </>
          ) : (
            <Button size="lg" className="h-12 text-base" onClick={() => go(i + 1)}>Next <ArrowRight /></Button>
          )}
        </div>
      </div>
    </div>
  );
}

