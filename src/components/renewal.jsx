// Renewal helpers for the phone screens: days left, a plain-words label and a
// bar showing how far through the current term something is.
const DAY = 86400000;
export const TERM = { Monthly: 30, Quarterly: 91, 'Semi-Annually': 182, Annually: 365, Biennially: 730 };
export const daysLeft = (date) => Math.ceil((new Date(`${date}T00:00:00`) - new Date(new Date().toDateString())) / DAY);
export const dueLabel = (n) => (n < 0 ? `${-n} day${n === -1 ? '' : 's'} overdue` : n === 0 ? 'Due today' : `in ${n} day${n === 1 ? '' : 's'}`);
export const dueColor = (n) => (n < 0 ? '#dc2626' : n <= 30 ? '#d97706' : '#059669');
export const perMonth = (amount, cycle) => Number(amount || 0) / ((TERM[cycle] || 30) / 30.4);
export const niceDate = (s) => new Date(`${s}T00:00:00`).toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' });

export function TermBar({ due, term = 365 }) {
  const n = daysLeft(due), used = Math.max(0, Math.min(1, 1 - n / term)), c = dueColor(n);
  return (
    <div className="grid gap-1.5">
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="img" aria-label={`Renewal ${dueLabel(n)}`}><div className="h-full rounded-full" style={{ width: `${n < 0 ? 100 : used * 100}%`, background: c }} /></div>
      <div className="flex justify-between text-xs"><span className="text-muted-foreground">{n < 0 ? 'Was due' : 'Renews'} {niceDate(due)}</span><span className="font-semibold" style={{ color: c }}>{dueLabel(n)}</span></div>
    </div>
  );
}
