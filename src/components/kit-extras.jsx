// Small compositions of stock shadcn/ui components shared by console screens.
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Download, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useToast } from './toast.jsx';

export const money = (n, cur = 'MYR') => `${cur} ${Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const num = (n) => Number(n || 0).toLocaleString('en-MY');
export const initials = (name = '') => name.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase();

const DOT = {
  ok: 'bg-emerald-500', warn: 'bg-amber-500', bad: 'bg-red-500', idle: 'bg-neutral-400',
};
const TONE = {
  Active: 'ok', Completed: 'ok', Done: 'ok', 'On track': 'ok', 'In progress': 'warn', 'Self review': 'warn', 'Manager review': 'warn', Paid: 'ok', Approved: 'ok', Answered: 'ok', Operational: 'ok', Good: 'ok', Won: 'ok',
  Open: 'warn', Unpaid: 'warn', Pending: 'warn', Applied: 'warn', Suspended: 'warn', Degraded: 'warn', 'At risk': 'warn', Scheduled: 'warn', Assigned: 'warn', New: 'warn',
  Overdue: 'bad', Rejected: 'bad', Expired: 'bad', Down: 'bad', 'Churn risk': 'bad', Urgent: 'bad', High: 'warn',
  Closed: 'idle', Cancelled: 'idle', Ended: 'idle', Standard: 'idle', Inactive: 'idle',
};

export function StatusBadge({ children }) {
  return (
    <Badge variant="outline" className="gap-1.5 font-medium text-muted-foreground">
      <span className={`size-1.5 rounded-full ${DOT[TONE[children] || 'idle']}`} />{children}
    </Badge>
  );
}

export function PageHeader({ title, description, action, onAction }) {
  const { toast } = useToast();
  return (
    <div className="ph flex flex-wrap items-end gap-3">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight max-md:hidden">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="ml-auto flex gap-2">
        <Button variant="outline" size="sm" onClick={() => toast('Report exported', { type: 'success' })}><Download /> Export</Button>
        {action && <Button size="sm" onClick={onAction || (() => toast(`${action} started`, { type: 'success' }))}><Plus /> {action}</Button>}
      </div>
    </div>
  );
}

export function StatCard({ icon: I, label, value, hint }) {
  return (
    <Card className="gap-2">
      <CardHeader>
        <CardDescription className="flex items-center justify-between">{label}{I && <I className="size-4 text-muted-foreground" />}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums whitespace-nowrap">{typeof value === 'string' || typeof value === 'number' ? <CountUp value={value} /> : value}</CardTitle>
      </CardHeader>
      {hint && <CardFooter className="text-sm text-muted-foreground">{hint}</CardFooter>}
    </Card>
  );
}

export function StatGrid({ children }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}


// Counts a money string up from zero when it first appears ("MYR 1,240.00").
function CountUp({ value }) {
  const m = String(value).match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
  const target = m ? Number(m[2].replace(/,/g, '')) : null;
  const decimals = m && m[2].includes('.') ? m[2].split('.')[1].length : 0;
  const [n, setN] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    if (target == null) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(target); return undefined; }
    const t0 = performance.now(), dur = 900;
    const tick = (t) => { const p = Math.min(1, (t - t0) / dur); setN(target * (1 - Math.pow(1 - p, 3))); if (p < 1) raf.current = requestAnimationFrame(tick); };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target]);
  if (target == null) return value;
  return <>{m[1]}{n.toLocaleString('en-MY', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{m[3]}</>;
}

// ---- Phone-screen compositions (stock Card/Badge/Button underneath) ----------
export function BalanceCard({ label, value, meta, alt, children }) {
  return (
    <div className="kit-hero p-6" style={alt ? { backgroundImage: `linear-gradient(150deg, rgba(35,31,32,0.15), rgba(159,20,32,0.25)), url(${import.meta.env.BASE_URL}assets/bg-data.jpg)`, backgroundSize: 'cover', backgroundPosition: 'center' } : { backgroundImage: `linear-gradient(150deg, rgba(230,32,37,0.3), rgba(35,31,32,0.1)), url(${import.meta.env.BASE_URL}assets/bg-hero.jpg)`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <p className="text-xs font-bold tracking-wider text-white/80 uppercase">{label}</p>
      <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums"><CountUp value={value} /></p>
      {meta && <p className="mt-3 text-sm text-white/80">{meta}</p>}
      {children && <div className="mt-4 flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function QuickActions({ items }) {
  return (
    <div className="pop-group grid grid-cols-4 gap-2">
      {items.map(({ icon: I, label, onClick }) => (
        <button key={label} onClick={onClick} className="pressable flex flex-col items-center gap-2 text-xs font-medium text-muted-foreground">
          <span className="flex size-14 items-center justify-center rounded-2xl border bg-card text-primary shadow-[0_6px_18px_-10px_rgba(0,0,0,0.3)]"><I className="size-5" /></span>
          {label}
        </button>
      ))}
    </div>
  );
}

export function SectionTitle({ children, action, onAction }) {
  return (
    <div className="flex items-baseline justify-between px-1">
      <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">{children}</h3>
      {action && <button onClick={onAction} className="text-sm font-semibold text-primary">{action}</button>}
    </div>
  );
}

// A list inside a Card; rows are buttons when onClick is given.
export function ListCard({ children }) {
  return <Card className="gap-0 overflow-hidden py-0">{children}</Card>;
}
export function ListRow({ icon: I, title, sub, end, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} className={`flex w-full items-center gap-3 border-b px-4 py-3.5 text-left last:border-b-0 ${onClick ? 'pressable hover:bg-accent' : ''}`}>
      {I && <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground"><I className="size-5" /></span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{title}</span>
        {sub && <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">{sub}</span>}
      </span>
      {end && <span className="flex shrink-0 flex-col items-end gap-1 text-sm">{end}</span>}
    </Tag>
  );
}


// Photo card with a caption, for licensed imagery (e.g. the data centre).
export function PhotoCard({ image, eyebrow, title, text }) {
  const [ready, setReady] = useState(false);
  return (
    <div className="relative overflow-hidden rounded-2xl bg-neutral-800 text-white shadow-[0_14px_34px_-18px_rgba(0,0,0,0.5)]">
      <img src={`${import.meta.env.BASE_URL}assets/${image}`} alt="" decoding="async" onLoad={() => setReady(true)} className={`h-40 w-full object-cover transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        {eyebrow && <p className="text-[11px] font-medium tracking-wider text-white/70 uppercase">{eyebrow}</p>}
        <p className="text-base font-semibold">{title}</p>
        {text && <p className="text-xs text-white/75">{text}</p>}
      </div>
    </div>
  );
}


// Progress ring with content in the middle.
export function Ring({ value, total = 100, color = 'var(--primary)', size = 120, stroke = 11, children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, part = total ? Math.max(0, Math.min(1, value / total)) : 0;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-muted" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" stroke={color} strokeDasharray={c} strokeDashoffset={c * (1 - part)} style={{ transition: 'stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">{children}</div>
    </div>
  );
}
