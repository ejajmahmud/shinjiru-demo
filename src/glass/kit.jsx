// Building blocks of the glass app, ported from the Shinjiru app concept v02.
import { cloneElement, createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { haptic } from '../native.js';
import './proto.css';
import './shell.css';

const ICONS = {
  menu: '<path d="M5 9h14M5 15h14"/>', arrow: '<path d="M7 17 17 7M8 7h9v9"/>', left: '<path d="M19 12H5m6-6-6 6 6 6"/>', right: '<path d="M5 12h14m-6-6 6 6-6 6"/>', chev: '<path d="m9 6 6 6-6 6"/>',
  home: '<path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z"/>', globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
  bill: '<path d="M5 3v18l2.3-1.5L9.7 21l2.3-1.5 2.3 1.5 2.4-1.5L19 21V3z"/><path d="M9 8h6M9 12h6"/>',
  help: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.8"/><path d="m5.7 5.7 3.6 3.6m5.400 5.400 3.600 3.600m0-12.600-3.600 3.600m-5.400 5.400-3.600 3.600"/>',
  wallet: '<path d="M19 8V5H6a2 2 0 0 0 0 4h14v10H6a2 2 0 0 1-2-2V7"/><path d="M16 14h.01"/>',
  renew: '<path d="M20 11a8 8 0 0 0-14.5-3.5L4 9m0-5v5h5M4 13a8 8 0 0 0 14.5 3.5L20 15m0 5v-5h-5"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.5 3 7.7 7 9.5 4-1.800 7-5 7-9.500V6z"/><path d="m9 12 2.200 2.200L15.500 10"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 6 8-6"/>', lock: '<rect x="5" y="10.5" width="14" height="10" rx="3"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>', cal: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>', pin: '<path d="M12 21s7-6.2 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.600"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', down: '<path d="M12 4v11m-4.500-4.500L12 15l4.500-4.500M5 20h14"/>', users: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0 1 13 0M16 5.200a3.500 3.500 0 0 1 0 6.600M17.500 14.200A6.500 6.500 0 0 1 21.500 20"/>',
  box: '<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/>', coins: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.700 3.100 3 7 3s7-1.300 7-3V7M5 12v5c0 1.700 3.100 3 7 3s7-1.300 7-3v-5"/>', phone: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-7M21 20H3"/>', tasks: '<rect x="4" y="4" width="16" height="17" rx="3"/><path d="m8.500 11 2 2 4.500-4.500M8.500 17h7"/>', mega: '<path d="M4 10v4l10 5V5zM14 9a3 3 0 0 1 0 6M7 15.500V19h3v-2"/>', send: '<path d="M4 12 20 4l-5 16-3.500-6.500z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.500a7.500 7.500 0 0 1 15 0"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
};
export const IMG = (n) => `${import.meta.env.BASE_URL}glass/${n}`;
export const Ic = ({ n, s = 20, w }) => <svg className="ic" width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" style={w ? { strokeWidth: w } : undefined} dangerouslySetInnerHTML={{ __html: ICONS[n] }} />;
const box = (s) => ({ width: s, height: s });
export const Circ = ({ n, c = '', s = 48 }) => <span className={`circ ${c}`} style={box(s)}><Ic n={n} s={Math.round(s * 0.42)} /></span>;
export const CBtn = ({ n, c, s, label, ...p }) => <button type="button" className={`circ ${c}`} style={box(s)} aria-label={label} {...p}><Ic n={n} s={Math.round(s * 0.42)} /></button>;
export const Cta = ({ children, c = 'pri', a = 'red', type = 'button', ...p }) => (
  <button type={type} className="cta" style={{ height: 52 }} {...p}><span className={`pill ${c}`}>{children}</span><Circ n="arrow" c={a} s={52} /></button>
);
export const KV = ({ rows }) => <div className="kv">{rows.map(([a, b]) => <div key={a}><span>{a}</span>{typeof b === 'string' ? <b>{b}</b> : b}</div>)}</div>;

const Ctx = createContext(null);
export const useGx = () => useContext(Ctx);

// The canvas is drawn 365 units wide, as in the design, and scaled to the
// screen. On wide windows it becomes a centred phone-width column.
export function Frame({ light, nav: items = NAV, account = '/profile', bar = false, more = null, children }) {
  const nav = useNavigate(); const { pathname } = useLocation();
  const [z, setZ] = useState(1); const [h, setH] = useState(812); const [cw, setW] = useState(365);
  const [open, setOpen] = useState(false); const [content, setContent] = useState(null);
  const [msg, setMsg] = useState(''); const [shown, setShown] = useState(false);
  const timer = useRef(); const sheetRef = useRef();
  useLayoutEffect(() => {
    const fit = () => { const w = window.innerWidth, hh = window.innerHeight; const col = Math.min(w, 430); let k = Math.min(1.08, col / 365); if (w > 520) k = Math.max(0.8, Math.min(k, hh / 720)); setZ(k); setH(hh / k); setW(col / k); };
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, []);
  useEffect(() => { setOpen(false); setShown(false); }, [pathname]);
  const close = useCallback(() => setOpen(false), []);
  const sheet = useCallback((node) => { setShown(false); setContent(node); setOpen(true); }, []);
  const toast = useCallback((m) => { setMsg(m); setShown(true); clearTimeout(timer.current); timer.current = setTimeout(() => setShown(false), 2200); }, []);
  const go = useCallback((to, opts) => { setOpen(false); nav(to, opts); }, [nav]);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') setOpen(false); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);
  useEffect(() => { if (open) sheetRef.current?.querySelector('input,button:not(.x)')?.focus({ preventScroll: true }); }, [open, content]);
  return (
    <Ctx.Provider value={{ sheet, close, toast, go, z, light: !!light, nav: items, account, bar, more }}>
      <div className="gx" style={{ '--z': z }}>
        <main className={`phone ${open ? 'open' : ''}`} style={{ zoom: z, height: h, width: cw }}>
          <div className="scr">
            <div inert={open || undefined}>{children}</div>
            <div className="back" onClick={close} />
            <div ref={sheetRef} className={`sheet ${light ? 'l' : ''}`} role="dialog" aria-modal="true" data-state={open ? 'open' : 'closed'} inert={!open || undefined}>{content}</div>
            <div className={`toast ${shown ? 'show' : ''}`} role="status">{msg}</div>
          </div>
        </main>
      </div>
    </Ctx.Provider>
  );
}

export function X({ light }) { const g = useGx(); const { close } = g; if (light == null) light = g.light; return <button type="button" className={`circ x ${light ? 'soft' : 'dark'}`} style={box(44)} onClick={close} aria-label="Close"><Ic n="x" s={18} /></button>; }
export const Done = ({ t, p, b, onClick }) => (<><span className="circ red ok"><Ic n="ok" s={28} /></span><h2>{t}</h2><p>{p}</p><Cta c="white" onClick={onClick}>{b}</Cta></>);

export const NAV = [['/', 'home', 'Home'], ['/domains', 'globe', 'Domains'], ['/services', 'server', 'Services'], ['/billing', 'bill', 'Billing'], ['/support', 'help', 'Support']];
export function Nav({ on }) {
  const { go, sheet, more, nav: NAV } = useGx();
  // A screen that is not one of the tabs lights up "More".
  if (on !== undefined && !NAV.some((n) => n[0] === on)) on = '#more';
  if (on === undefined && more) on = '#more';
  return (
    <nav aria-label="Main">
      {NAV.map(([to, i, t]) => (
        <button key={to} type="button" className={to === on ? 'on' : ''} aria-label={t} aria-current={to === on ? 'page' : undefined} onClick={() => { haptic(); if (to[0] === '#') sheet(more); else go(to); }}>
          <Ic n={i} s={21} />{to === on && <b>{t}</b>}
        </button>
      ))}
    </nav>
  );
}

// One screen. `v` carries the transition state from the app's view stack.
export function View({ v = {}, light, bg, nav, extra, children }) {
  const bar = useGx()?.bar;
  return (
    <div className={`view ${light ? 'light' : 'dark'} ${v.out ? 'out' : v.dx ? 'in' : ''}`} style={{ '--dx': (v.dx || 0) + 'px' }} inert={v.out || undefined}>
      {bg && <img className="bg" src={IMG(bg + '.jpg')} alt="" />}{extra}
      <div className="page"><div className="inner">{children}</div></div>
      {(nav || (bar && nav !== false)) && <Nav on={nav} />}
    </div>
  );
}

export const Skel = ({ top, h = 150 }) => <div className="skel" style={{ position: 'absolute', left: 12, right: 12, top, height: h }} />;

export function Menu({ cur }) {
  const { go, sheet, more, nav: all, account } = useGx(); const { logout } = useAuth(); const nav = all.filter((n) => n[0][0] !== '#');
  const items = nav.some((n) => n[0].endsWith('/profile')) ? nav : [...nav, [account, 'user', 'Account']];
  return (<><X /><h2>Menu</h2>
    <ul className="menu">
      {items.map(([to, i, t]) => <li key={to}><button type="button" className={to === cur ? 'cur' : ''} onClick={() => go(to)}><Ic n={i} s={22} />{t}</button></li>)}
      {more && <li><button type="button" onClick={() => sheet(more)}><Ic n="menu" s={22} />All modules</button></li>}
      <li><button type="button" onClick={logout}><Ic n="left" s={22} />Sign out</button></li>
    </ul></>);
}
export function Head({ red, cur }) {
  const { sheet } = useGx();
  return <header><img className="lg" src={IMG(red ? 'logor.png' : 'logo.png')} alt="Shinjiru" /><CBtn n="menu" c="white" s={46} label="Open menu" onClick={() => sheet(<Menu cur={cur} />)} /></header>;
}

// Progress ring with something in the middle.
export function Ring({ value, total, size = 96, color = '#ED1F24', track = 'rgba(120,20,26,.12)', children }) {
  const [on, setOn] = useState(false); useEffect(() => { const t = setTimeout(() => setOn(true), 120); return () => clearTimeout(t); }, []);
  const r = size / 2 - 6, c = 2 * Math.PI * r, p = on && total > 0 ? Math.max(0, Math.min(1, value / total)) : 0;
  return (<span className="ring" style={{ width: size, height: size }}>
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth="8" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1)' }} /></svg>
    <span>{children}</span></span>);
}

// One app per role: keeps the outgoing screen while the next slides in.
// `render(path)` returns the screen for a path, or null when there is none.
export function AppShell({ nav, isLight, home, render, account, more }) {
  const { pathname } = useLocation();
  const [stack, setStack] = useState([{ path: pathname, id: 0, dx: 0 }]);
  const pos = (p) => { const i = nav.findIndex((n) => n[0] === p); return i < 0 ? nav.length - 0.5 : i; };
  useEffect(() => {
    setStack((s) => { const last = s.at(-1); if (last.path === pathname) return s;
      return [{ ...last, out: true }, { path: pathname, id: last.id + 1, dx: pos(pathname) >= pos(last.path) ? 24 : -24 }]; });
    const t = setTimeout(() => setStack((s) => s.filter((x) => !x.out)), 320); return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  if (!render(pathname)) return <Navigate to={home} replace />;
  return (
    <Frame nav={nav} account={account} more={more} bar light={isLight(pathname)}>
      <div id="views">{stack.map((v) => { const el = render(v.path); return el ? cloneElement(el, { key: v.id, v }) : null; })}</div>
    </Frame>);
}

// A number that counts up to its value when it first appears.
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export function Count({ value, decimals = 0, ms = 900 }) {
  const to = Number(value) || 0; const [n, setN] = useState(still() ? to : 0); const from = useRef(0);
  useEffect(() => {
    if (still()) { setN(to); return undefined; }
    const a = from.current, t0 = performance.now(); let raf;
    const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; const val = a + (to - a) * e; from.current = val; setN(val); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return n.toLocaleString('en-MY', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

// Looping background video. Starts after the screen is up, and is skipped on
// data-saver connections and when the system asks for less motion.
export function BgVideo({ name }) {
  const [src, setSrc] = useState(null); const [on, setOn] = useState(false);
  useEffect(() => { if (still() || navigator.connection?.saveData) return undefined; const t = setTimeout(() => setSrc(IMG(name + '.mp4')), 500); return () => clearTimeout(t); }, [name]);
  return src ? <video className={`bg vid ${on ? 'on' : ''}`} src={src} muted loop playsInline autoPlay preload="auto" aria-hidden="true" onPlaying={() => setOn(true)} /> : null;
}

// Screen data, fetched once and kept: going back to a screen shows it at once,
// then refreshes quietly. `warm` starts a fetch before the screen opens.
const store = new Map();
export function warm(key, fn) { const e = store.get(key) || {}; if (!e.p) { e.p = fn().then((d) => { e.d = d; e.p = null; (e.subs || []).forEach((f) => f(d)); return d; }).catch(() => { e.p = null; }); store.set(key, e); } return e.p; }
export function useData(key, fn) {
  const [d, set] = useState(() => store.get(key)?.d ?? null);
  useEffect(() => {
    const e = store.get(key) || {}; store.set(key, e); (e.subs ||= []).push(set); if (e.d != null) set(e.d);
    warm(key, fn);
    return () => { e.subs = e.subs.filter((f) => f !== set); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return d;
}
export const clearData = () => store.clear();
