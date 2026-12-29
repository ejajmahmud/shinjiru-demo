// Bridges to the installed (Capacitor) app. Every function also works in a
// plain browser, where it falls back to the web equivalent or does nothing.
import { Capacitor } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private mode */ } };

// ---- Location -------------------------------------------------------------
export async function locate() {
  if (isNative) {
    const { Geolocation } = await import('@capacitor/geolocation');
    try {
      const perm = await Geolocation.requestPermissions();
      if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') throw new Error('denied');
      const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
      return { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy) };
    } catch (e) {
      throw new Error(e.message === 'denied' ? 'Location permission was denied. Allow it in Settings to clock in.' : 'Could not get your location. Check that Location is on and try again.');
    }
  }
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('This device has no location service.'));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
      (e) => reject(new Error(e.code === 1 ? 'Location permission was denied. Allow it to clock in.' : 'Could not get your location. Try again.')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  });
}

// ---- Fingerprint / face lock ---------------------------------------------
const LOCK = 'sjr_biolock';
export const lockEnabled = () => isNative && get(LOCK) === '1';

export async function biometryAvailable() {
  if (!isNative) return false;
  try { const { BiometricAuth } = await import('@aparajita/capacitor-biometric-auth'); return (await BiometricAuth.checkBiometry()).isAvailable; } catch { return false; }
}

// Resolves true when the person proves it is them; false if they cancel or fail.
export async function unlock(reason = 'Unlock Shinjiru') {
  if (!isNative) return true;
  try {
    const { BiometricAuth } = await import('@aparajita/capacitor-biometric-auth');
    await BiometricAuth.authenticate({ reason, androidTitle: 'Shinjiru', androidSubtitle: reason, cancelTitle: 'Cancel', allowDeviceCredential: true });
    return true;
  } catch { return false; }
}

export async function setLock(on) {
  if (on && !(await unlock('Confirm to turn on app lock'))) return false;
  set(LOCK, on ? '1' : null);
  return true;
}

// Calls back when the app returns to the foreground after `ms` in the background.
export async function onResumeAfter(ms, fn) {
  if (!isNative) return () => {};
  const { App } = await import('@capacitor/app');
  let left = 0;
  const h = await App.addListener('appStateChange', ({ isActive }) => { if (!isActive) left = Date.now(); else if (left && Date.now() - left > ms) fn(); });
  return () => h.remove();
}

// ---- Shift reminders (local notifications, no server needed) -------------
const REMIND = 'sjr_reminders';
export const remindersEnabled = () => isNative && get(REMIND) === '1';
const IDS = { in: 100, out: 200 };

export async function setReminders(on, hours = '09:00–18:00') {
  if (!isNative) return false;
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  const all = [2, 3, 4, 5, 6].flatMap((wd) => [{ id: IDS.in + wd }, { id: IDS.out + wd }]); // Monday to Friday
  await LocalNotifications.cancel({ notifications: all }).catch(() => {});
  if (!on) { set(REMIND, null); return true; }
  const perm = await LocalNotifications.requestPermissions();
  if (perm.display !== 'granted') return false;
  const [a, b] = hours.split(/[–-]/).map((t) => t.trim().split(':').map(Number));
  const before = (h, m, d) => { const t = h * 60 + m - d; return { hour: Math.floor(t / 60), minute: t % 60 }; };
  await LocalNotifications.schedule({
    notifications: [2, 3, 4, 5, 6].flatMap((weekday) => [
      { id: IDS.in + weekday, title: 'Shift starts soon', body: `Your shift starts at ${hours.split(/[–-]/)[0]}. Remember to clock in.`, schedule: { on: { weekday, ...before(a[0], a[1], 10) }, allowWhileIdle: true } },
      { id: IDS.out + weekday, title: 'Shift finished', body: 'Remember to clock out before you leave.', schedule: { on: { weekday, hour: b[0], minute: b[1] }, allowWhileIdle: true } },
    ]),
  });
  set(REMIND, '1');
  return true;
}

export async function notify(title, body) {
  if (!isNative) return;
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    if ((await LocalNotifications.checkPermissions()).display !== 'granted') return;
    await LocalNotifications.schedule({ notifications: [{ id: Date.now() % 100000 + 1000, title, body }] });
  } catch { /* notifications are optional */ }
}

// ---- Offline clock-in queue ----------------------------------------------
// A clock-in made with no connection is kept on the phone with its own time
// and position, shown at once, and sent when the connection returns.
const QUEUE = 'sjr_clock_queue', TODAY = 'sjr_me_today';
const day = () => new Date().toLocaleDateString('en-CA');
const readQueue = () => { try { return JSON.parse(get(QUEUE) || '[]'); } catch { return []; } };
export const queuedClocks = () => readQueue().length;

export function rememberToday(me) { if (me) set(TODAY, JSON.stringify({ day: day(), me })); }
function lastToday() { try { const x = JSON.parse(get(TODAY) || 'null'); return x && x.day === day() ? x.me : { in: null, out: null }; } catch { return { in: null, out: null }; } }

const offlineError = (e) => (typeof navigator !== 'undefined' && navigator.onLine === false) || e instanceof TypeError || /failed to fetch|network/i.test(e?.message || '');

export async function clockWithQueue(send, body) {
  try {
    const r = await send(body);
    rememberToday(r.me);
    return r;
  } catch (e) {
    if (!offlineError(e)) throw e;
    const at = new Date();
    const rec = { time: `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`, place: body.place, lat: body.lat, lng: body.lng, accuracy: body.accuracy, distanceM: null, inside: null, pending: true };
    set(QUEUE, JSON.stringify([...readQueue(), { ...body, recordedAt: at.toISOString() }]));
    const me = { ...lastToday(), [body.type]: rec };
    rememberToday(me);
    return { me, queued: true };
  }
}

// Sends anything waiting. Stops at the first failure and keeps the rest.
export async function flushClockQueue(send) {
  let q = readQueue(), sent = 0, last = null;
  while (q.length) {
    try { last = await send(q[0]); q = q.slice(1); set(QUEUE, q.length ? JSON.stringify(q) : null); sent += 1; } catch { break; }
  }
  if (last) rememberToday(last.me);
  return { sent, left: q.length, me: last?.me };
}

// ---- Native shell behaviour ----------------------------------------------
export async function haptic() {
  if (!isNative) return;
  try { const { Haptics, ImpactStyle } = await import('@capacitor/haptics'); await Haptics.impact({ style: ImpactStyle.Light }); } catch { /* no vibrator */ }
}

// Android back: close whatever is open, else go back, else leave the app.
// `isRoot` says whether the current screen is a top-level one.
export async function initNativeShell(isRoot) {
  if (!isNative) return;
  document.documentElement.classList.add('native');
  const vp = document.querySelector('meta[name="viewport"]');
  if (vp) vp.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
  const { App } = await import('@capacitor/app');
  App.addListener('backButton', () => {
    const open = document.querySelector('[data-state="open"][role="dialog"], [data-vaul-drawer][data-state="open"], [data-slot="popover-content"], [data-slot="dropdown-menu-content"]');
    if (open) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return; }
    if (!isRoot()) { window.history.back(); return; }
    App.minimizeApp();
  });
}
