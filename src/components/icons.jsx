// Authored icon set — one consistent stroke weight, drawn as SVG.
// No emoji or unicode glyphs stand in for icons anywhere in the app.

const S = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function Svg({ children, size = 24, ...rest }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} {...S} {...rest} aria-hidden="true">
      {children}
    </svg>
  );
}

export const Icon = {
  home: (p) => <Svg {...p}><path d="M3.5 10.5 12 4l8.5 6.5" /><path d="M5.5 9.5V19a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" /><path d="M9.5 20v-5h5v5" /></Svg>,
  globe: (p) => <Svg {...p}><circle cx="12" cy="12" r="8.2" /><path d="M3.8 12h16.4" /><path d="M12 3.8c2.3 2.2 3.5 5.1 3.5 8.2S14.3 18 12 20.2C9.7 18 8.5 15.1 8.5 12S9.7 6 12 3.8Z" /></Svg>,
  server: (p) => <Svg {...p}><rect x="3.5" y="4.5" width="17" height="6" rx="1.8" /><rect x="3.5" y="13.5" width="17" height="6" rx="1.8" /><path d="M7 7.5h.01M7 16.5h.01" /><path d="M11 7.5h5M11 16.5h5" /></Svg>,
  receipt: (p) => <Svg {...p}><path d="M6 3.5h12a1 1 0 0 1 1 1v16l-2.3-1.4-2.2 1.4-2.2-1.4-2.3 1.4-2.2-1.4L5 20.5v-16a1 1 0 0 1 1-1Z" /><path d="M9 8.5h6M9 12h6" /></Svg>,
  support: (p) => <Svg {...p}><circle cx="12" cy="12" r="8.2" /><circle cx="12" cy="12" r="3.3" /><path d="m7.3 7.3 2.4 2.4M14.3 14.3l2.4 2.4M16.7 7.3l-2.4 2.4M9.7 14.3l-2.4 2.4" /></Svg>,
  user: (p) => <Svg {...p}><circle cx="12" cy="8" r="3.6" /><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0" /></Svg>,
  chevron: (p) => <Svg {...p}><path d="m9 5 7 7-7 7" /></Svg>,
  plus: (p) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>,
  bell: (p) => <Svg {...p}><path d="M6 9a6 6 0 0 1 12 0c0 4 1.3 5.4 2 6.2.3.4 0 1-.5 1H4.5c-.5 0-.8-.6-.5-1 .7-.8 2-2.2 2-6.2Z" /><path d="M10 19a2 2 0 0 0 4 0" /></Svg>,
  shield: (p) => <Svg {...p}><path d="M12 3.5 19 6v5.5c0 4.3-3 7.4-7 8.9-4-1.5-7-4.6-7-8.9V6l7-2.5Z" /><path d="m9 12 2 2 4-4" /></Svg>,
  wallet: (p) => <Svg {...p}><rect x="3.5" y="6" width="17" height="13" rx="2.4" /><path d="M3.5 9.5h17" /><path d="M16.5 14h.01" /></Svg>,
  calendar: (p) => <Svg {...p}><rect x="4" y="5.5" width="16" height="14.5" rx="2.2" /><path d="M4 9.5h16M8 3.5v4M16 3.5v4" /></Svg>,
  refresh: (p) => <Svg {...p}><path d="M19 8a7 7 0 0 0-12-2.5L4.5 8" /><path d="M5 16a7 7 0 0 0 12 2.5L19.5 16" /><path d="M4.5 4.5V8H8M19.5 19.5V16H16" /></Svg>,
  check: (p) => <Svg {...p}><path d="m5 12.5 4.5 4.5L19 7" /></Svg>,
  alert: (p) => <Svg {...p}><path d="M12 8v5" /><path d="M12 16.5h.01" /><circle cx="12" cy="12" r="8.2" /></Svg>,
  logout: (p) => <Svg {...p}><path d="M14 4.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 19.5h8" /><path d="M17 8.5 20.5 12 17 15.5M10 12h10.5" /></Svg>,
  close: (p) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>,
  mail: (p) => <Svg {...p}><rect x="3.5" y="5" width="17" height="14" rx="2.2" /><path d="m4.5 7 7.5 5.5L19.5 7" /></Svg>,
  lock: (p) => <Svg {...p}><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /><path d="M12 14.5v2.5" /></Svg>,
  eye: (p) => <Svg {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></Svg>,
  eyeOff: (p) => <Svg {...p}><path d="M4 4l16 16" /><path d="M9.5 9.6A3 3 0 0 0 12 15a3 3 0 0 0 2.4-1.2" /><path d="M6.7 6.8C4.3 8.3 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.5 0 2.9-.4 4.1-1M10 5.7a8.8 8.8 0 0 1 2-.2c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.3 3" /></Svg>,
  phone: (p) => <Svg {...p}><path d="M6.5 4.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 5 6.1 1.5 1.5 0 0 1 6.5 4.5Z" /></Svg>,
  pin: (p) => <Svg {...p}><path d="M12 21s6-5.3 6-10a6 6 0 1 0-12 0c0 4.7 6 10 6 10Z" /><circle cx="12" cy="11" r="2.3" /></Svg>,
  building: (p) => <Svg {...p}><rect x="5" y="3.5" width="14" height="17" rx="1.6" /><path d="M9 7.5h2M13 7.5h2M9 11h2M13 11h2M9 14.5h2M13 14.5h2" /><path d="M10 20.5v-3h4v3" /></Svg>,
  arrowUpRight: (p) => <Svg {...p}><path d="M7 17 17 7M9 7h8v8" /></Svg>,
  external: (p) => <Svg {...p}><path d="M14 4.5h5.5V10" /><path d="M19 5l-8 8" /><path d="M18 14v4.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1h4.5" /></Svg>,
  dns: (p) => <Svg {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M7.5 9h9M7.5 12h6M7.5 15h4" /></Svg>,
  search: (p) => <Svg {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></Svg>,
  send: (p) => <Svg {...p}><path d="M4.5 12 20 4.5 15.5 20l-3.5-6.5L4.5 12Z" /><path d="m12 13.5 3.5-5" /></Svg>,
  filter: (p) => <Svg {...p}><path d="M4 6h16M7 12h10M10 18h4" /></Svg>,
  trend: (p) => <Svg {...p}><path d="M4 15l4.5-5 3.5 3L20 7" /><path d="M20 11V7h-4" /></Svg>,
  sun: (p) => <Svg {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" /></Svg>,
  moon: (p) => <Svg {...p}><path d="M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5Z" /></Svg>,
};

export default Icon;


