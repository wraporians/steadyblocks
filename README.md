# Steadyblocks site — SPA with subroutes

steadyblocks.dev: Vite + React + TypeScript SPA, SB monogram identity,
logo-blue Level palette, IBM Plex Sans/Mono self-hosted via Fontsource.

## Stack

Vite + React + TypeScript, **true SPA** (Suraj's pick 2026-12-29): one
`index.html` shell, client router in `src/router.tsx` (route table,
`:slug` params, back/forward, modified-click new-tab, scroll restoration,
per-route title/description/canonical/OG/Twitter meta). Subroutes are real
paths — `/components/:slug`, `/docs/:slug`, `/themes`, `/playground`,
`/blocks`, `/pricing`. Deep links work via Cloudflare SPA fallback:
`wrangler.toml` `assets.not_found_handling = "single-page-application"`
(Workers). No `public/_redirects` — its `/* /index.html 200` rule
loops on Workers static assets and breaks the deploy. No
prerendered route folders. `npm run build` = `tsc` + `vite build` +
sitemap generation (77 routes).

```bash
npm install
npm run dev      # local dev
npm run build    # tsc + vite build + dist/sitemap.xml (77 subroutes)
npm run preview  # serve dist/
npm run check    # 74 checks: catalogue, axes, SPA fallback, NFR budgets/headers
```

## Routes

| Route | What |
|---|---|
| `/` | Claim, live comfort bench (real form + settings + code), contrast receipts, spec table |
| `/components` | Searchable catalogue, all 66, category filter, live count |
| `/components/:slug` | All 66. Rich live examples: Button, Input, Dialog, Tabs. Others: registry spec + honest "live example pending" slot, no fake demos |
| `/themes` | 4 palettes (Level/Harbour/Graphite/Kiln) light+dark, swatches, receipts, live switch |
| `/docs`, `/docs/getting-started`, `/docs/theming`, `/docs/accessibility`, `/docs/agents` | Guides; real 0.1.0 install commands |
| `/playground` | Button/Input/Dialog/Tabs together under comfort controls |
| `/blocks`, `/pricing` | Honest split: core free, paid blocks planned, no invented prices |

Component page anatomy (from the IA study): title, one-line job, Preview/Code
tabs, installation, usage, comfort behaviour, keyboard table, accessibility,
props table.

## Comfort system

Global state in `src/comfort.tsx`, persisted to `localStorage`, applied before
first paint by the inline script in `index.html`. Axes set `data-sb-palette`,
`data-sb-mode`, `data-sb-density`, `data-sb-text-size`, `data-sb-motion` on
`<html>`; `src/styles.css` maps them to tokens (control height 36/44/52px,
font scale 1/1.125/1.25, motion durations, palette colours). Controls live in
the header (Comfort panel), the homepage bench, Themes and Playground. Search
is Ctrl/Cmd-K with arrow-key/Enter navigation and backdrop-click close;
the Comfort panel closes on Esc and returns focus to its toggle. Dialog uses the native element (focus trap, Esc, focus return);
Tabs implement roving tabindex with arrow/Home/End keys.

Catalogue data (`src/data.ts`) is generated from the library registry
(the library registry) — regenerate, don't hand-edit
counts.

## QA status — read this

Build passes (`tsc` clean), `npm run check` passes 74/74 (2026-12-29: live-review fixes plus search arrow/Enter/backdrop, Comfort aria-controls/Esc, copy live region/error, 44px docs nav, heading/DOM order, reduced-motion specificity + smooth-scroll guard, motion-token transitions, MIT LICENSE). Screenshot QA done
2026-12-27 with Chrome Headless Shell 149 (Playwright route interception
serving `dist/`; loopback HTTP is blocked in this environment and the bundled
Muse Chromium refuses headless startup). 12 screenshots in `qa-screenshots/`:
home desktop/mobile/320px, components, button desktop/mobile, themes
desktop/mobile, docs mobile, home dark, home Kiln+spacious+larger mobile,
playground. No horizontal overflow at any width (scrollWidth == innerWidth),
no console/page errors. Keyboard walk passed: dialog Esc + focus return, tabs
arrow keys, Ctrl-K search, palette switch (Harbour accent `#0B5E7E` applied),
bench booking. Contrast recomputed from `src/styles.css` matches the audit §6
receipts exactly for all 8 palette/mode combinations.

Screenshot QA found and fixed: `.hero`/`.docs`/`section.block` padding
shorthands overrode `.wrap` horizontal padding (mobile text flush to the
edge), datum rule wider than content, oversized mobile header (now one tools
row, Ctrl-K hint hidden), and forced-colors copy with no CSS behind it (now
implemented). Also completed: status `on-*` tokens, og/theme-color/canonical
meta using the SB monogram.

Known limits: non-rich component pages have no live demo yet; install commands
install the published 0.1.0 packages from npm. Licence: MIT, see `LICENSE`
(matches the Pricing page and the library repository).

## Deploy / swap plan (when Suraj approves)

1. ~~Screenshot + keyboard QA~~ Done 2026-12-27 (see above).
2. Repo check done 2026-12-27: `wraporians/steadyblocks` main contains only
   `README.md` + `public/` (Coming Soon, head `bd5e047`). No `wrangler.toml`,
   no build config in repo — the Cloudflare Worker serves `public/` as-is, so
   its settings live in the Cloudflare dashboard. Pushing this app's source
   alone changes nothing live; pushing built `dist/` into `public/` cannot be
   done through the GitHub connector (text-only push, binary woff2 fonts
   rejected) and committing build output is the wrong shape anyway.
3. Swap (needs Cloudflare dashboard access, ~5 minutes): push this app's
   source to `wraporians/steadyblocks` main (Coming Soon stays recoverable in
   git history at `bd5e047` and earlier), then in the Worker's build settings
   set build command `npm run build`, deploy/output directory `dist`,
   root directory `/`. SPA fallback comes from `wrangler.toml`
   `not_found_handling` in repo — do not add a `public/_redirects`
   `/*` rule, it loops on Workers. Verify a deep link refresh, not just `/`. Redeploy and verify below.
   Rollback: revert the build settings to serve `public/`, or revert the
   commit — either restores Coming Soon.
4. Optional first: preview deployment / `preview.steadyblocks.dev` route and
   Suraj review; palette names Level/Harbour/Graphite/Kiln are already the
   public copy in this app.
5. Verify apex deep links (`/components/button`, `/themes`), favicon/SB monogram,
   dark mode, and that install copy matches the published 0.1.0 packages.
6. Done 2026-12-29: site live, npm 0.1.0 published with provenance; copy
   updated to real install commands the same day.

Do not push this app over the live site until the Cloudflare build settings in step 3 are changed with it — source alone does not deploy, and a half-swap risks the live Coming Soon.


## NFR (verified 2026-12-29, `npm run check` 74/74)

- **Performance budget:** JS 83.2 kB gzip (budget ≤100), CSS 4.2 kB gzip
  (≤10), self-hosted IBM Plex woff2, no router/analytics dependencies.
  Budget enforced in `scripts/check.mjs`.
- **Accessibility (WCAG AA target):** skip link, `aria-current` nav,
  focus-visible, reduced-motion + forced-colors CSS, native dialog
  (Esc/focus return), roving-tabindex tabs, contrast receipts on
  /themes (text ≥14.5:1, accent ≥5.1:1 light). Full axe audit still
  pending a real browser run — see gaps.
- **SEO/social:** per-route title/description/canonical/OG/Twitter via
  `applyMeta`, static home defaults in `index.html`, `sitemap.xml`
  (77 subroutes) + robots.txt. SPA caveat: non-JS crawlers see home
  meta on every subroute; og:image is SVG (some scrapers ignore it —
  ship a 1200×630 PNG before announcing).
- **Security headers** (`public/_headers`): CSP `default-src 'self'`
  with sha256 hash for the inline comfort script (check recomputes it;
  update header if that script changes), `frame-ancestors 'none'`,
  nosniff, Referrer-Policy, Permissions-Policy, COOP. HSTS is set at
  Cloudflare zone level, not here. `style-src 'unsafe-inline'` remains
  because components use React inline styles.
- **Caching:** hashed `/assets/*` immutable 1y; HTML shell `no-cache`
  (deploys land immediately); sitemap/llms.txt 1h.
- **Deep links / 404:** fallback serves shell for every subroute
  (verified 200 for /, /components/button, /docs/agents locally);
  unknown paths render the NotFound page — soft-404 (HTTP 200),
  inherent to SPA fallback.
- **Analytics/privacy:** none. No cookies, no trackers; only
  `localStorage` comfort prefs + scroll positions, never sent anywhere.
- **Browser support:** `.browserslistrc` — last 2 evergreen
  Chrome/Edge/Firefox/Safari (React 19, native `<dialog>`).
