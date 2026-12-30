import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { STATIC_DEMO } from './api.js';
import { AuthProvider } from './auth.jsx';
import { ToastProvider } from './components/toast.jsx';
import App from './App.jsx';
import AppLock from './components/AppLock.jsx';
import './index.css';
import { initTheme } from './theme.js';
import { initNativeShell } from './native.js';
import { ROLE_HOME } from './roles.js';

initTheme();
// If the site was updated while this page was open, a screen's code may no longer
// exist on the server. Reload once to pick up the new version instead of failing.
window.addEventListener('vite:preloadError', (e) => {
  e.preventDefault();
  try { if (sessionStorage.getItem('sjr_reloaded') === '1') return; sessionStorage.setItem('sjr_reloaded', '1'); } catch { /* private mode */ }
  window.location.reload();
});
window.addEventListener('load', () => setTimeout(() => { try { sessionStorage.removeItem('sjr_reloaded'); } catch { /* ignore */ } }, 5000));
// Installed app: system back closes sheets, then goes back, then leaves the app from a home screen.
const ROOTS = new Set([...Object.values(ROLE_HOME), '/login', '/welcome']);
initNativeShell(() => ROOTS.has((STATIC_DEMO ? window.location.hash.slice(1) : window.location.pathname) || '/'));

// GitHub Pages cannot rewrite deep links, so the static demo uses hash routes.
const Router = STATIC_DEMO ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <ToastProvider>
        <AuthProvider>
          <AppLock><App /></AppLock>
        </AuthProvider>
      </ToastProvider>
    </Router>
  </React.StrictMode>,
);

// After first paint, fetch the artwork later screens use so it is already
// cached when they open.
const warm = () => ['bg-hero.jpg', 'bg-curves.jpg', 'bg-data.jpg', 'bg-dc.jpg', 'bg-banner.jpg', 'bg-light.jpg']
  .forEach((n) => { const i = new Image(); i.decoding = 'async'; i.src = `${import.meta.env.BASE_URL}assets/${n}`; });
(window.requestIdleCallback || ((fn) => setTimeout(fn, 1200)))(warm);

