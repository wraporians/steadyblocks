import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// SPA build for Cloudflare Workers static assets / Pages.
// Deep links rely on the SPA fallback (wrangler.toml not_found_handling
// + public/_redirects); the client router renders subroutes.
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false },
});
