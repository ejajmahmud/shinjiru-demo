import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import { STATIC_DEMO } from './api.js';
import { AuthProvider } from './auth.jsx';
import { ToastProvider } from './components/toast.jsx';
import App from './App.jsx';
import './index.css';
import { initTheme } from './theme.js';

initTheme();

// GitHub Pages cannot rewrite deep links, so the static demo uses hash routes.
const Router = STATIC_DEMO ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </Router>
  </React.StrictMode>,
);
