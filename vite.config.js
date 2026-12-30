import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { defineConfig } from 'vite';

// Adds a Content-Security-Policy to the built page. Static hosts such as GitHub
// Pages cannot send the header, so the policy travels in the page itself. Each
// inline script is allowed by its exact hash; nothing else inline may run.
function cspMeta() {
  return { name: 'csp-meta', apply: 'build', transformIndexHtml: { order: 'post', handler(html) {
    const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`);
    const csp = ["default-src 'self'", `script-src 'self' ${hashes.join(' ')}`.trim(), "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://*.tile.openstreetmap.org", "media-src 'self'", "connect-src 'self'", "frame-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; ');
    return html.replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />\n    <meta name="referrer" content="no-referrer" />`);
  } } };
}
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// In dev, the frontend runs on 5173 and proxies API calls to the Express
// backend so WHMCS credentials never touch the browser.
export default defineConfig({
  // Relative base so the static demo works from any GitHub Pages sub-path.
  base: process.env.VITE_STATIC_DEMO === '1' ? './' : '/',
  plugins: [cspMeta(), react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
  build: {
    outDir: 'dist',
  },
});
