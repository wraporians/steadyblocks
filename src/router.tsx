import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from 'react';

/** Minimal client router for the Steadyblocks SPA (no dependency).
 *  Routes are real paths (/components/button); Cloudflare serves
 *  index.html for every unknown path (see wrangler.toml
 *  assets.not_found_handling), and this router
 *  renders the matching subroute. Back/forward, modified clicks
 *  (new tab), hash anchors and scroll restoration are handled. */

export type Nav = (to: string) => void;

const normalize = (p: string) => p.replace(/\/+$/, '') || '/';

export function useRoute(): [string, Nav, boolean] {
  const [path, setPath] = useState(() => normalize(window.location.pathname));
  const [isPop, setIsPop] = useState(false);

  const nav = useCallback<Nav>((to) => {
    if (normalize(to) === normalize(window.location.pathname)) {
      // Motion axis and OS preference both veto smooth scrolling.
      const motion = document.documentElement.dataset.sbMotion;
      const reduced = motion === 'reduced' || motion === 'none'
        || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    // Remember scroll position of the page we are leaving.
    sessionStorage.setItem(`sb-scroll:${normalize(window.location.pathname)}`, String(window.scrollY));
    window.history.pushState(null, '', to);
    setIsPop(false);
    setPath(normalize(to));
  }, []);

  useEffect(() => {
    const onPop = () => { setIsPop(true); setPath(normalize(window.location.pathname)); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  return [path, nav, isPop];
}

/** Intercept only plain left-clicks; cmd/ctrl/shift/middle click keep
 *  native behaviour (new tab/window), external links untouched. */
export function spaClick(nav: Nav, to: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    nav(to);
  };
}

export function Link({ to, nav, children, className, ariaCurrent }: {
  to: string; nav: Nav; children: ReactNode; className?: string; ariaCurrent?: 'page';
}) {
  return <a href={to} className={className} aria-current={ariaCurrent} onClick={spaClick(nav, to)}>{children}</a>;
}

/** Route table: pattern -> name. `:slug` captures one segment. */
export const ROUTES = [
  '/', '/components', '/components/:slug', '/themes', '/docs', '/docs/:slug',
  '/playground', '/blocks', '/pricing',
] as const;

export function matchRoute(path: string): { pattern: string; params: Record<string, string> } | null {
  for (const pattern of ROUTES) {
    const pSeg = pattern.split('/').filter(Boolean);
    const aSeg = path.split('/').filter(Boolean);
    if (pSeg.length !== aSeg.length) continue;
    const params: Record<string, string> = {};
    let ok = true;
    pSeg.forEach((seg, i) => {
      if (seg.startsWith(':')) params[seg.slice(1)] = decodeURIComponent(aSeg[i]);
      else if (seg !== aSeg[i]) ok = false;
    });
    if (ok) return { pattern, params };
  }
  return null;
}

const META: Record<string, { title: string; description: string }> = {
  '/': { title: 'Steadyblocks — UI components that stay comfortable to use', description: 'Steadyblocks is a pre-release UI component library for React, Vue and React Native, built around density, text-size and motion settings with computed contrast receipts.' },
  '/components': { title: 'Components — Steadyblocks', description: '66 Steadyblocks registry components for React, Vue and React Native; 4 live examples so far.' },
  '/themes': { title: 'Themes — Steadyblocks', description: 'Four palettes, light and dark, with computed contrast receipts and live comfort axes: density, text size, motion.' },
  '/docs': { title: 'Docs — Steadyblocks', description: 'Getting started, theming, accessibility and agent docs for Steadyblocks.' },
  '/playground': { title: 'Playground — Steadyblocks', description: 'Button, Input, Dialog and Tabs together under live comfort controls.' },
  '/blocks': { title: 'Blocks — Steadyblocks', description: 'Composed sections planned as a paid layer on the free Steadyblocks core catalogue.' },
  '/pricing': { title: 'Pricing — Steadyblocks', description: 'Core catalogue free. Paid blocks planned; no prices invented before they exist.' },
};

/** Per-route SEO basics for an SPA: title, description, canonical, OG.
 *  Crawlers that run JS see these; the static index.html carries the
 *  home defaults, sitemap.xml lists every subroute. */
export function applyMeta(path: string, opts?: { componentName?: string; docTitle?: string }) {
  const matched = matchRoute(path);
  let meta = META[path];
  if (!meta) {
    if (matched?.pattern === '/components/:slug' && opts?.componentName) {
      meta = { title: `${opts.componentName} — Steadyblocks component`, description: `${opts.componentName} component: registry spec, planned install shape and comfort contract.` };
    } else if (matched?.pattern === '/docs/:slug' && opts?.docTitle) {
      meta = { title: `${opts.docTitle} — Steadyblocks docs`, description: `Steadyblocks documentation: ${opts.docTitle}.` };
    } else {
      meta = { title: 'Not found — Steadyblocks', description: 'This Steadyblocks page does not exist.' };
    }
  }
  document.title = meta.title;
  const set = (sel: string, attr: string, value: string) =>
    document.querySelector(sel)?.setAttribute(attr, value);
  set('meta[name="description"]', 'content', meta.description);
  set('link[rel="canonical"]', 'href', `https://steadyblocks.dev${path === '/' ? '/' : path}`);
  set('meta[property="og:title"]', 'content', meta.title);
  set('meta[property="og:description"]', 'content', meta.description);
  set('meta[name="twitter:title"]', 'content', meta.title);
  set('meta[name="twitter:description"]', 'content', meta.description);
  set('meta[property="og:url"]', 'content', `https://steadyblocks.dev${path === '/' ? '/' : path}`);
}
