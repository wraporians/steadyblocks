// SPA SEO basics: static sitemap listing every subroute.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const data = readFileSync(join(root, 'src/data.ts'), 'utf8');
const slugs = [...data.matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);
const routes = ['/', '/components', '/themes', '/docs', '/playground', '/blocks', '/pricing',
  '/docs/getting-started', '/docs/theming', '/docs/accessibility', '/docs/agents',
  ...slugs.map((s) => `/components/${s}`)];
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `  <url><loc>https://steadyblocks.dev${r}</loc></url>`).join('\n')}\n</urlset>\n`;
writeFileSync(join(root, 'dist/sitemap.xml'), xml);
console.log(`sitemap: ${routes.length} routes`);
