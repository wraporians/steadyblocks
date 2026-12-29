import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// SPA build for Cloudflare Workers static assets.
// Deep links rely on wrangler.toml not_found_handling SPA fallback
// (no public/_redirects: the /* rule loops on Workers); router renders subroutes.
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false },
});
