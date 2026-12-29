// A real, pannable map (Leaflet + OpenStreetMap tiles) showing every work
// location with its geofence, and people as markers. Markers are CSS dots,
// so no image assets are needed.
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const TONE = { ok: '#059669', warn: '#d97706', me: '#e62025', idle: '#737373' };
const dot = (tone, label) => L.divIcon({
  className: '',
  iconSize: [26, 26], iconAnchor: [13, 13],
  html: `<span style="display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:${TONE[tone] || TONE.idle};color:#fff;font:600 10px Inter,system-ui,sans-serif;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35)">${label || ''}</span>`,
});
const sitePin = (name) => L.divIcon({
  className: '', iconSize: [0, 0], iconAnchor: [0, 34],
  html: `<span style="position:absolute;transform:translateX(-50%);white-space:nowrap;padding:3px 8px;border-radius:999px;background:#231f20;color:#fff;font:600 11px Inter,system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3)">${name}</span>`,
});

export default function MapView({ sites = [], points = [], height = 320, focus, className = '' }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const placed = sites.filter((s) => s.lat != null);
  const pkey = points.map((p) => `${p.lat},${p.lng},${p.label},${p.tone}`).join('|');
  const key = placed.map((s) => `${s.id}:${s.lat},${s.lng},${s.radiusM}`).join('|');

  useEffect(() => {
    if (!el.current || map.current || !placed.length) return undefined;
    const m = L.map(el.current, { zoomControl: true, scrollWheelZoom: false }).setView([placed[0].lat, placed[0].lng], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(m);
    placed.forEach((s) => {
      L.circle([s.lat, s.lng], { radius: s.radiusM, color: '#e62025', weight: 2, fillColor: '#e62025', fillOpacity: 0.14 }).addTo(m).bindTooltip(`${s.name} · ${s.radiusM} m geofence`);
      L.circleMarker([s.lat, s.lng], { radius: 5, color: '#e62025', fillColor: '#e62025', fillOpacity: 1 }).addTo(m);
      L.marker([s.lat, s.lng], { icon: sitePin(s.name), interactive: false }).addTo(m);
    });
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(el.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!map.current || !layer.current) return;
    layer.current.clearLayers();
    points.forEach((p) => L.marker([p.lat, p.lng], { icon: dot(p.tone, p.label) }).addTo(layer.current).bindTooltip(p.title || ''));
    const target = focus && placed.find((s) => s.id === focus);
    if (target) { map.current.setView([target.lat, target.lng], 16); return; }
    const bounds = [...placed.map((s) => [s.lat, s.lng]), ...points.map((p) => [p.lat, p.lng])];
    if (bounds.length > 1) map.current.fitBounds(bounds, { padding: [44, 44], maxZoom: 16 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pkey, key, focus]);

  return <div ref={el} className={`z-0 w-full overflow-hidden rounded-xl border ${className}`} style={{ height }} role="application" aria-label="Work locations map" />;
}

