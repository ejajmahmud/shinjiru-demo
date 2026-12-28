import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// In dev, the frontend runs on 5173 and proxies API calls to the Express
// backend so WHMCS credentials never touch the browser.
export default defineConfig({
  // Relative base so the static demo works from any GitHub Pages sub-path.
  base: process.env.VITE_STATIC_DEMO === '1' ? './' : '/',
  plugins: [react(), tailwindcss()],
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
