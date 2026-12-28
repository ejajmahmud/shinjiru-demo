// Shared UI primitives for the Shinjiru Console.
import { useEffect } from 'react';
import Icon from './icons.jsx';
import { useToast } from './toast.jsx';

// Official Shinjiru masterbrand wordmark (reversed/white version for dark UI),
// sourced from brand.shinjiru.com.my.
export function Wordmark({ height = 22 }) {
  return (
    <span className="wordmark" role="img" aria-label="Shinjiru"
      style={{ height, width: height * 2.775 }} />
  );
}

const STATUS = {
  Active: 'ok', Paid: 'ok', Answered: 'ok', Online: 'ok',
  Open: 'warn', Unpaid: 'warn', Pending: 'warn', Suspended: 'warn', 'In Progress': 'warn',
  Expired: 'danger', Terminated: 'danger', Overdue: 'danger',
  Cancelled: 'muted', Closed: 'muted', Fraud: 'danger',
};

export function Badge({ children }) {
  const cls = STATUS[children] || 'muted';
  return <span className={`badge ${cls}`}>{children}</span>;
}

export function Money({ amount, currency = 'MYR', className = '' }) {
  const n = Number(amount || 0);
  const s = n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return <span className={`num ${className}`}>{currency} {s}</span>;
}

export function StatCard({ icon, value, label }) {
  const I = Icon[icon] || Icon.shield;
  return (
    <div className="stat">
      <div className="s-ic"><I /></div>
      <div className="s-v num">{value}</div>
      <div className="s-l">{label}</div>
    </div>
  );
}

export function SectionHead({ title, action, onAction }) {
  return (
    <div className="section-head">
      <h3>{title}</h3>
      {action && (
        <button className="link" onClick={onAction}>
          {action} <Icon.chevron size={15} />
        </button>
      )}
    </div>
  );
}

// A tappable (or static) list row: icon, title, subtitle, trailing content.
export function Row({ icon, brand, title, sub, end, onClick, chevron }) {
  const I = icon ? (Icon[icon] || Icon.globe) : null;
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className="row" onClick={onClick}>
      {I && <div className={`row-ic${brand ? ' brand' : ''}`}><I /></div>}
      <div className="row-main">
        <div className="row-t">{title}</div>
        {sub && <div className="row-s">{sub}</div>}
      </div>
      {end && <div className="row-end">{end}</div>}
      {chevron && <span className="row-chev"><Icon.chevron /></span>}
    </Tag>
  );
}

export function KV({ k, v }) {
  return (
    <div className="kv">
      <span className="k">{k}</span>
      <span className="v">{v || '—'}</span>
    </div>
  );
}

export function Spinner() {
  return <div className="center-load"><div className="spinner" /></div>;
}

// Shimmer skeleton list while data loads — same rhythm as a real list.
export function SkeletonList({ rows = 4 }) {
  return (
    <div className="card">
      {Array.from({ length: rows }).map((_, i) => (
        <div className="sk-row" key={i}>
          <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 11 }} />
          <div style={{ flex: 1 }}>
            <div className="skeleton" style={{ width: '55%', height: 13 }} />
            <div className="skeleton" style={{ width: '35%', height: 11, marginTop: 8 }} />
          </div>
          <div className="skeleton" style={{ width: 54, height: 13 }} />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon = 'globe', title, hint }) {
  const I = Icon[icon] || Icon.globe;
  return (
    <div className="card empty">
      <div className="e-ic"><I /></div>
      <h3>{title}</h3>
      {hint && <p>{hint}</p>}
    </div>
  );
}

// Bottom sheet: closes on scrim click and Escape; locks body scroll.
export function Sheet({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);
  return (
    <div className="sheet-scrim" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={title}>
        <div className="grab" />
        <div className="sheet-head">
          <h3>{title}</h3>
          <button className="iconbtn" onClick={onClose} aria-label="Close"><Icon.close size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Console page header: title, supporting line, optional primary action.
export function PageHead({ title, sub, action, actionIcon = 'plus', onAction }) {
  const toast = useToast()?.toast;
  const I = Icon[actionIcon] || Icon.plus;
  return (
    <div className="c-head">
      <div>
        <div className="ch-t">{title}</div>
        {sub && <div className="ch-s">{sub}</div>}
      </div>
      <div className="spacer" />
      <button className="btn sm ghost" onClick={() => toast?.('Report exported', { type: 'success' })}><Icon.external size={15} /> Export</button>
      {action && <button className="btn sm" onClick={onAction || (() => toast?.(`${action} started`, { type: 'success' }))}><I size={15} /> {action}</button>}
    </div>
  );
}

