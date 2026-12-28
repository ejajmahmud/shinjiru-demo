// A real, pannable map (Leaflet + OpenStreetMap tiles) showing the office
// geofence and people as markers. Markers are drawn as CSS dots so no image
// assets are needed.
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const TONE = { ok: '#059669', warn: '#d97706', me: '#e62025', idle: '#737373' };
const dot = (tone, label) => L.divIcon({
  className: '',
  iconSize: [26, 26], iconAnchor: [13, 13],
  html: `<span style="display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:${TONE[tone] || TONE.idle};color:#fff;font:600 10px Inter,system-ui,sans-serif;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35)">${label || ''}</span>`,
});

export default function MapView({ office, points = [], height = 320, className = '' }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);

  useEffect(() => {
    if (!el.current || map.current) return undefined;
    const m = L.map(el.current, { zoomControl: true, attributionControl: true, scrollWheelZoom: false }).setView([office.lat, office.lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(m);
    L.circle([office.lat, office.lng], { radius: office.radiusM, color: '#e62025', weight: 2, fillColor: '#e62025', fillOpacity: 0.12 }).addTo(m)
      .bindTooltip(`${office.name} · ${office.radiusM} m geofence`);
    L.circleMarker([office.lat, office.lng], { radius: 5, color: '#e62025', fillColor: '#e62025', fillOpacity: 1 }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(el.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; };
  }, [office.lat, office.lng, office.radiusM, office.name]);

  useEffect(() => {
    if (!map.current || !layer.current) return;
    layer.current.clearLayers();
    const bounds = [[office.lat, office.lng]];
    points.forEach((p) => {
      L.marker([p.lat, p.lng], { icon: dot(p.tone, p.label) }).addTo(layer.current).bindTooltip(p.title || '');
      bounds.push([p.lat, p.lng]);
    });
    if (points.length) map.current.fitBounds(bounds, { padding: [36, 36], maxZoom: 16 });
  }, [points, office.lat, office.lng]);

  return <div ref={el} className={`z-0 w-full overflow-hidden rounded-xl border ${className}`} style={{ height }} role="application" aria-label="Attendance map" />;
}

