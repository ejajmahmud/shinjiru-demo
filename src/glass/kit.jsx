// Building blocks of the glass app, ported from the Shinjiru app concept v02.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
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
export function Frame({ light, children }) {
  const nav = useNavigate(); const { pathname } = useLocation();
  const [z, setZ] = useState(1); const [h, setH] = useState(812);
  const [open, setOpen] = useState(false); const [content, setContent] = useState(null);
  const [msg, setMsg] = useState(''); const [shown, setShown] = useState(false);
  const timer = useRef(); const sheetRef = useRef();
  useLayoutEffect(() => {
    const fit = () => { const k = Math.min(window.innerWidth, 480) / 365; setZ(k); setH(window.innerHeight / k); };
    fit(); window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit);
  }, []);
  useEffect(() => { setOpen(false); setShown(false); }, [pathname]);
  const close = useCallback(() => setOpen(false), []);
  const sheet = useCallback((node) => { setShown(false); setContent(node); setOpen(true); }, []);
  const toast = useCallback((m) => { setMsg(m); setShown(true); clearTimeout(timer.current); timer.current = setTimeout(() => setShown(false), 2200); }, []);
  const go = useCallback((to) => { setOpen(false); nav(to); }, [nav]);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') setOpen(false); }; document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, []);
  useEffect(() => { if (open) sheetRef.current?.querySelector('input,button:not(.x)')?.focus({ preventScroll: true }); }, [open, content]);
  return (
    <Ctx.Provider value={{ sheet, close, toast, go }}>
      <div className="gx" style={{ '--z': z }}>
        <main className={`phone ${open ? 'open' : ''}`} style={{ zoom: z, height: h }}>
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

export function X({ light }) { const { close } = useGx(); return <button type="button" className={`circ x ${light ? 'soft' : 'dark'}`} style={box(44)} onClick={close} aria-label="Close"><Ic n="x" s={18} /></button>; }
export const Done = ({ t, p, b, onClick }) => (<><span className="circ red ok"><Ic n="ok" s={28} /></span><h2>{t}</h2><p>{p}</p><Cta c="white" onClick={onClick}>{b}</Cta></>);

export const NAV = [['/', 'home', 'Home'], ['/domains', 'globe', 'Domains'], ['/services', 'server', 'Services'], ['/billing', 'bill', 'Billing'], ['/support', 'help', 'Support']];
export function Nav({ on }) {
  const { go } = useGx();
  return (
    <nav aria-label="Main">
      {NAV.map(([to, i, t]) => (
        <button key={to} type="button" className={to === on ? 'on' : ''} aria-label={t} aria-current={to === on ? 'page' : undefined} onClick={() => { haptic(); go(to); }}>
          <Ic n={i} s={21} />{to === on && <b>{t}</b>}
        </button>
      ))}
    </nav>
  );
}

// One screen. `v` carries the transition state from the app's view stack.
export function View({ v = {}, light, bg, nav, children }) {
  return (
    <div className={`view ${light ? 'light' : 'dark'} ${v.out ? 'out' : v.dx ? 'in' : ''}`} style={{ '--dx': (v.dx || 0) + 'px' }} inert={v.out || undefined}>
      {bg && <img className="bg" src={IMG(bg + '.jpg')} alt="" />}
      <div className="page"><div className="inner">{children}</div></div>
      {nav && <Nav on={nav} />}
    </div>
  );
}
