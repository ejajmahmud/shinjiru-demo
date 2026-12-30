// Small pieces shared by the staff app's screens.
import { Circ, IMG } from './kit.jsx';

export const rm = (n, d = 0) => 'MYR ' + Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: d, maximumFractionDigits: d });
export const big = (n) => (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n));
export const pc = (a, b) => (b ? Math.round((a / b) * 100) : 0);
export const dmy = (s) => new Date(String(s).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
export const List = ({ title, more, children }) => (<div className="glass list" style={{ position: 'relative', left: 0, right: 0, top: 0, height: 'auto', padding: '18px 12px 10px' }}><div className="h2row" style={{ padding: '0 4px' }}><h2>{title}</h2>{more}</div>{children}</div>);
export const Row = ({ ic, t, s, r, r2, onClick, num }) => { const C = onClick ? 'button' : 'div'; return (<C type={onClick ? 'button' : undefined} className="ln" onClick={onClick} style={{ width: '100%', marginTop: 8, padding: '7px 4px' }}>
  {num != null ? <span className="circ dark" style={{ width: 42, height: 42, font: '500 15px PJ' }}>{num}</span> : <Circ n={ic} c="dark" s={42} />}<div><b>{t}</b><small>{s}</small></div><div className="r"><b>{r}</b><small>{r2}</small></div></C>); };
export const Bars = ({ data, hi }) => { const max = Math.max(...data, 1); return <div className="mb">{data.map((n, i) => <i key={i} className={(hi ?? data.length - 1) === i ? 'hi' : ''} style={{ height: (n / max) * 100 + '%', animationDelay: i * 25 + 'ms' }} />)}</div>; };
export const Hero = ({ img, pos = '50% 40%', h = 196, tag, children }) => (<div className="photo edge" style={{ height: h }}><img src={IMG(img + '.jpg')} alt="" style={{ objectPosition: pos }} />{tag && <span className="pill frost tag">{tag}</span>}<div className="panel" style={{ bottom: 10 }}>{children}</div></div>);

