// Small compositions of stock shadcn/ui components shared by console screens.
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/kit/card';
import { Badge } from '@/components/kit/badge';
import { Button } from '@/components/kit/button';
import { Download, Plus } from 'lucide-react';
import { useToast } from './toast.jsx';

export const money = (n, cur = 'MYR') => `${cur} ${Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const num = (n) => Number(n || 0).toLocaleString('en-MY');
export const initials = (name = '') => name.split(' ').map((x) => x[0]).join('').slice(0, 2).toUpperCase();

const DOT = {
  ok: 'bg-emerald-500', warn: 'bg-amber-500', bad: 'bg-red-500', idle: 'bg-neutral-400',
};
const TONE = {
  Active: 'ok', Paid: 'ok', Answered: 'ok', Operational: 'ok', Good: 'ok', Won: 'ok',
  Open: 'warn', Unpaid: 'warn', Pending: 'warn', Suspended: 'warn', Degraded: 'warn', 'At risk': 'warn', Scheduled: 'warn', Assigned: 'warn', New: 'warn',
  Overdue: 'bad', Expired: 'bad', Down: 'bad', 'Churn risk': 'bad', Urgent: 'bad', High: 'warn',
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
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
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
        <CardTitle className="text-2xl font-semibold tabular-nums whitespace-nowrap">{value}</CardTitle>
      </CardHeader>
      {hint && <CardFooter className="text-sm text-muted-foreground">{hint}</CardFooter>}
    </Card>
  );
}

export function StatGrid({ children }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;
}


// ---- Phone-screen compositions (stock Card/Badge/Button underneath) ----------
export function BalanceCard({ label, value, meta, alt, children }) {
  return (
    <div className="kit-hero p-6" style={alt ? { backgroundImage: `linear-gradient(150deg, rgba(35,31,32,0.15), rgba(159,20,32,0.25)), url(${import.meta.env.BASE_URL}assets/bg-data.jpg)`, backgroundSize: 'cover', backgroundPosition: 'center' } : { backgroundImage: `linear-gradient(150deg, rgba(230,32,37,0.3), rgba(35,31,32,0.1)), url(${import.meta.env.BASE_URL}assets/bg-hero.jpg)`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <p className="text-xs font-bold tracking-wider text-white/80 uppercase">{label}</p>
      <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">{value}</p>
      {meta && <p className="mt-3 text-sm text-white/80">{meta}</p>}
      {children && <div className="mt-4 flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function QuickActions({ items }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {items.map(({ icon: I, label, onClick }) => (
        <button key={label} onClick={onClick} className="flex flex-col items-center gap-2 text-xs font-semibold text-muted-foreground">
          <span className="flex size-14 items-center justify-center rounded-full border bg-card text-primary shadow-xs transition-transform active:scale-95"><I className="size-5" /></span>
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
    <Tag onClick={onClick} className={`flex w-full items-center gap-3 border-b px-4 py-3.5 text-left last:border-b-0 ${onClick ? 'hover:bg-accent' : ''}`}>
      {I && <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground"><I className="size-5" /></span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{title}</span>
        {sub && <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">{sub}</span>}
      </span>
      {end && <span className="flex shrink-0 flex-col items-end gap-1 text-sm">{end}</span>}
    </Tag>
  );
}

