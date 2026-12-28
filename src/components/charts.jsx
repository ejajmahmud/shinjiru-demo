// Lightweight authored SVG charts — no charting library.

export function Sparkline({ data = [], height = 56, stroke = 'var(--red)', fill = 'rgba(230,32,37,0.16)' }) {
  if (!data.length) return null;
  const w = 100, h = height;
  const max = Math.max(...data), min = Math.min(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * w,
    h - 6 - ((v - min) / span) * (h - 12),
  ]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ');
  const area = `${line} L${w} ${h} L0 ${h} Z`;
  const id = 'sg' + Math.random().toString(36).slice(2, 7);
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" height={height} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={fill} />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Bars({ data = [], alt = false, labels }) {
  const max = Math.max(...data, 1);
  const hi = data.length - 1;
  return (
    <>
      <div className="bars">
        {data.map((v, i) => (
          <div key={i} className={`bar${alt ? ' alt' : ''}${i === hi ? ' hi' : ''}`} style={{ height: `${Math.max(4, (v / max) * 100)}%` }} title={String(v)} />
        ))}
      </div>
      {labels && <div className="bars-x">{labels.map((l) => <span key={l}>{l}</span>)}</div>}
    </>
  );
}

// Multi-segment donut with a centre label.
export function DonutMulti({ segments = [], size = 132, stroke = 18, center, sub }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((t, s) => t + s.value, 0) || 1;
  let acc = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={{ flex: 'none' }}>
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {segments.map((s) => {
          const len = (s.value / total) * c;
          const el = (
            <circle key={s.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={stroke}
              strokeDasharray={`${Math.max(0, len - 3)} ${c - Math.max(0, len - 3)}`} strokeDashoffset={-acc} />
          );
          acc += len;
          return el;
        })}
      </g>
      {center && <text x="50%" y="47%" dominantBaseline="central" textAnchor="middle" fontSize="17" fontWeight="800" fill="var(--ink)">{center}</text>}
      {sub && <text x="50%" y="62%" dominantBaseline="central" textAnchor="middle" fontSize="10.5" fill="var(--ink-3)">{sub}</text>}
    </svg>
  );
}

export function Donut({ value = 0, size = 92, stroke = 12, color = 'var(--ok)' }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (value / 100) * c;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset 0.6s var(--ease)' }} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize="19" fontWeight="800" fill="var(--ink)">{value}%</text>
    </svg>
  );
}


