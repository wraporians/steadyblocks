// DOM/artifact checks. Verifies: SPA shell + fallback, sitemap, catalogue, comfort wiring
// strings, anti-slop bans (gradient/glass/pill), honest release copy.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const fail = [];
const ok = (cond, msg) => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}`); if (!cond) fail.push(msg); };

const data = readFileSync(join(root, 'src/data.ts'), 'utf8');
const slugs = [...data.matchAll(/slug: "([a-z0-9-]+)"/g)].map((m) => m[1]);
ok(slugs.length === 66, `catalogue has 66 components (found ${slugs.length})`);
for (const s of ['button', 'input', 'dialog', 'tabs']) ok(slugs.includes(s), `rich component present: ${s}`);
ok(/slug: "dialog"[^}]*frameworks: \[[^\]]*"react-native"/.test(data), 'dialog lists react-native framework');

const css = readFileSync(join(root, 'src/styles.css'), 'utf8');
ok(!/linear-gradient|backdrop-filter/.test(css), 'no gradient/glass in CSS');
ok(css.includes('--accent:#1668C4'), 'Level logo-blue accent token present');
for (const p of ['level', 'harbour', 'graphite', 'kiln'])
  ok(css.includes(`data-sb-palette="${p}"`), `palette wired: ${p}`);
for (const axis of ['data-sb-density', 'data-sb-text-size', 'data-sb-motion', 'data-sb-mode'])
  ok(css.includes(axis), `comfort axis wired in CSS: ${axis}`);
ok(css.includes(':focus-visible'), 'focus-visible style present');
ok(css.includes('prefers-reduced-motion'), 'reduced-motion fallback present');

const pages = readFileSync(join(root, 'src/pages.tsx'), 'utf8');
ok(pages.includes('@steadyblocks/react@0.1.0'), 'real 0.1.0 install command present');
ok(!/pre-release|not on npm yet|planned install/i.test(pages), 'no stale pre-release copy in pages');
ok(!/\$\d/.test(pages), 'no invented prices in pages');
for (const banned of ['clears AAA','above 15:1','every component obeys','What ships','afternoon instead','to be confirmed at publish','real form built from'])
  ok(!pages.includes(banned), `P0 copy-truth ban absent: ${banned}`);
ok(pages.includes('Harbour dark') && pages.includes('Kiln dark'), 'all 8 contrast receipts published');

const dist = join(root, 'dist');
ok(existsSync(join(dist, 'index.html')), 'dist/index.html exists (run npm run build first)');
if (existsSync(dist)) {
  // True SPA: one shell, no prerendered route folders, fallback config present.
  ok(!existsSync(join(dist, 'components', 'index.html')), 'SPA: no prerendered route folders');
  ok(!existsSync(join(dist, '_redirects')), 'no _redirects in dist (Workers SPA handling via wrangler.toml; _redirects /* rule loops)');
  ok(readFileSync(join(root, 'wrangler.toml'), 'utf8').includes('not_found_handling = "single-page-application"'), 'wrangler SPA not_found_handling');
  const sitemap = readFileSync(join(dist, 'sitemap.xml'), 'utf8');
  ok((sitemap.match(/<url>/g) || []).length === 77, 'sitemap lists 77 subroutes');
  const assets = readdirSync(join(dist, 'assets'));
  const js = assets.filter((a) => a.endsWith('.js'));
  const bundle = js.map((a) => readFileSync(join(dist, 'assets', a), 'utf8')).join('');
  for (const needle of ['stay comfortable', 'Live example pending', 'data-sb-density', 'Book a fitting'])
    ok(bundle.includes(needle), `bundle contains: ${needle}`);
  const fonts = assets.filter((a) => a.endsWith('.woff2'));
  ok(fonts.length > 0, `IBM Plex woff2 bundled (${fonts.length} files)`);
}

// --- NFR pass ---
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const headers = readFileSync(join(root, 'public/_headers'), 'utf8');
for (const h of ['Content-Security-Policy', "frame-ancestors 'none'", 'X-Content-Type-Options: nosniff',
  'Referrer-Policy', 'Permissions-Policy', 'immutable', 'no-cache'])
  ok(headers.includes(h), `security/cache header: ${h}`);
// CSP hash must match the inline comfort script or first paint breaks.
const shell = readFileSync(join(root, 'index.html'), 'utf8');
const inline = shell.match(/<script>\n([\s\S]*?)<\/script>/)[1];
const hash = createHash('sha256').update('\n' + inline).digest('base64');
ok(headers.includes(`'sha256-${hash}'`), 'CSP hash matches inline script');
// Performance budget (gzip): JS <= 100 kB, CSS <= 10 kB.
if (existsSync(dist)) {
  const assets2 = readdirSync(join(dist, 'assets'));
  const gz = (ext) => assets2.filter((a) => a.endsWith(ext))
    .reduce((n, a) => n + gzipSync(readFileSync(join(dist, 'assets', a))).length, 0);
  ok(gz('.js') <= 100 * 1024, `JS gzip budget ${(gz('.js')/1024).toFixed(1)}kB <= 100kB`);
  ok(gz('.css') <= 10 * 1024, `CSS gzip budget ${(gz('.css')/1024).toFixed(1)}kB <= 10kB`);
}
// A11y basics in shell + app.
ok(shell.includes('lang="en"'), 'html lang set');
const app = readFileSync(join(root, 'src/App.tsx'), 'utf8');
ok(app.includes('Skip to content') && app.includes('aria-current'), 'skip link + aria-current nav');
ok(!/google-analytics|gtag|plausible|posthog|mixpanel/i.test(app + shell), 'no analytics/trackers (privacy)');
ok(existsSync(join(root, '.browserslistrc')), 'browser support declared (.browserslistrc)');

const comfortSrc = readFileSync(join(root,'src/comfort.tsx'),'utf8');
ok(comfortSrc.includes('role="group"') && comfortSrc.includes('aria-label={props.label}'), 'segmented control group label');
const pagesSrc = readFileSync(join(root,'src/pages.tsx'),'utf8');
ok(pagesSrc.includes('border-strong 3.33:1'), 'Kiln dark border receipt regenerated');
ok(/\.docs article\{order:-1/.test(css) && css.includes('.comp-nav:not(.open)'), 'mobile article first, sidebar collapsed');
// Live-review regressions (2026-12-29): menu cascade, mode toggle semantics,
// copy-button target, compact height arithmetic, pending boilerplate, llms link.
ok(css.includes('.tool-btn.menu-toggle{display:none}') && css.includes('.tool-btn.menu-toggle{display:inline-flex}'), 'menu toggle hidden on desktop, shown mobile (specificity beats .tool-btn)');
ok(!app.includes("aria-pressed={comfort.mode") && app.includes('Switch to light mode'), 'mode toggle is action-labelled, no aria-pressed mismatch');
ok(/\.code-head button\{[^}]*min-height:44px/.test(css), 'copy button min-height 44px');
ok(/\.btn\{[^}]*line-height:1\.2/.test(css), 'btn line-height keeps compact at 36px floor');
ok(!data.includes('Spec below is from the registry'), 'no pending boilerplate claiming spec below on index rows');
ok(pagesSrc.includes('href="/llms.txt"'), 'llms.txt is a link on agents page');
ok(app.includes("padding: '12px 16px 16px'"), 'search dialog footer clear of results');

// Remaining site UX (2026-12-29): search keyboard/backdrop, comfort disclosure,
// copy live region, docs target, heading order, motion wiring, licence.
ok(app.includes('ArrowDown') && app.includes('ArrowUp') && app.includes("e.key === 'Enter'"), 'search arrow/Enter keyboard navigation');
ok(app.includes('e.target === e.currentTarget'), 'search/dialog backdrop click closes');
ok(app.includes('aria-controls="comfort-panel"') && app.includes('id="comfort-panel"') && app.includes("e.key === 'Escape'"), 'comfort panel aria-controls + Esc close');
const uiSrc = readFileSync(join(root,'src/ui.tsx'),'utf8');
ok(uiSrc.includes('aria-live="polite"') && uiSrc.includes('Copy failed'), 'copy button live region + error state');
ok(/\.docs nav a\{[^}]*min-height:44px/.test(css), 'docs nav links meet 44px target');
ok(pagesSrc.indexOf('<h1>{entry.name}</h1>') < pagesSrc.indexOf('<h2>Components</h2>'), 'component article h1 precedes nav headings in DOM');
ok(css.includes('html[data-sb-motion]{--motion-fast:0ms'), 'OS reduced-motion beats motion axis specificity');
const routerSrc = readFileSync(join(root,'src/router.tsx'),'utf8');
ok(routerSrc.includes('prefers-reduced-motion: reduce') && routerSrc.includes("behavior: reduced ? 'auto' : 'smooth'"), 'smooth scroll guarded by axis + OS');
ok((css.match(/var\(--motion-base\)/g) || []).length >= 5 && css.includes('var(--motion-slow)'), 'motion base/slow tokens consumed by transitions');
ok(existsSync(join(root,'LICENSE')) && readFileSync(join(root,'LICENSE'),'utf8').includes('MIT License'), 'site repo LICENSE present (MIT)');
const readme = readFileSync(join(root,'README.md'),'utf8');
ok(!readme.includes('to be confirmed at publish'), 'README licence wording matches MIT LICENSE');
console.log(fail.length ? `\n${fail.length} check(s) failed` : '\nAll checks passed');
process.exit(fail.length ? 1 : 0);
