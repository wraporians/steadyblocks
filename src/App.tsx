import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { COMPONENTS } from './data';
import { ComfortControls, useComfort } from './comfort';
import { Logo } from './ui';
import { applyMeta, matchRoute, spaClick, useRoute } from './router';
import { A, Blocks, ComponentDetail, ComponentsIndex, DOC_TITLES, DocsIndex, DocsPage, Home, NotFound, Playground, Pricing, Themes } from './pages';

const NAV: [string, string][] = [
  ['/components', 'Components'],
  ['/themes', 'Themes'],
  ['/docs', 'Docs'],
  ['/playground', 'Playground'],
  ['/blocks', 'Blocks'],
  ['/pricing', 'Pricing'],
];

export default function App() {
  const [path, navRoute, isPop] = useRoute();
  const [comfortOpen, setComfortOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeResult, setActiveResult] = useState(0);
  const searchRef = useRef<HTMLDialogElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const comfortBtnRef = useRef<HTMLButtonElement>(null);
  const didMountRef = useRef(false);
  const { comfort, set } = useComfort();

  const nav = useCallback((to: string) => { navRoute(to); setSearchOpen(false); setComfortOpen(false); setMenuOpen(false); }, [navRoute]);

  const route = matchRoute(path);
  const compMatch = route?.pattern === '/components/:slug' ? [path, route.params.slug] : null;
  const docMatch = route?.pattern === '/docs/:slug' ? [path, route.params.slug] : null;

  useEffect(() => {
    setComfortOpen(false);
    setMenuOpen(false);
    const componentName = compMatch ? COMPONENTS.find((c) => c.slug === compMatch[1])?.name : undefined;
    const docTitle = docMatch ? DOC_TITLES[docMatch[1]] : undefined;
    applyMeta(path, { componentName, docTitle });
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    const saved = isPop ? sessionStorage.getItem(`sb-scroll:${path}`) : null;
    window.scrollTo(0, saved ? Number(saved) : 0);
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [path, isPop]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!comfortOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !searchOpen) {
        setComfortOpen(false);
        comfortBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [comfortOpen, searchOpen]);

  useEffect(() => {
    const dlg = searchRef.current;
    if (!dlg) return;
    if (searchOpen && !dlg.open) {
      setQuery('');
      setActiveResult(0);
      dlg.showModal();
      searchInputRef.current?.focus();
    }
    if (!searchOpen && dlg.open) dlg.close();
  }, [searchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pages = NAV.map(([to, label]) => ({ to, label }));
    const comps = COMPONENTS.map((c) => ({ to: `/components/${c.slug}`, label: `${c.name} component` }));
    return [...pages, ...comps].filter((r) => !q || r.label.toLowerCase().includes(q)).slice(0, 12);
  }, [query]);

  const focusResult = (index: number) => {
    if (results.length === 0) return;
    const next = (index + results.length) % results.length;
    setActiveResult(next);
    resultRefs.current[next]?.focus();
  };
  const onSearchKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); focusResult(activeResult + (document.activeElement === searchInputRef.current ? 0 : 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusResult(activeResult - 1); }
    else if (e.key === 'Home' && document.activeElement !== searchInputRef.current) { e.preventDefault(); focusResult(0); }
    else if (e.key === 'End' && document.activeElement !== searchInputRef.current) { e.preventDefault(); focusResult(results.length - 1); }
    else if (e.key === 'Enter' && document.activeElement === searchInputRef.current && results[activeResult]) {
      e.preventDefault();
      nav(results[activeResult].to);
    }
  };

  let page: React.ReactNode;
  if (path === '/') page = <Home nav={nav} />;
  else if (path === '/components') page = <ComponentsIndex nav={nav} />;
  else if (compMatch) {
    const entry = COMPONENTS.find((c) => c.slug === compMatch[1]);
    page = entry ? <ComponentDetail entry={entry} nav={nav} /> : <NotFound nav={nav} />;
  } else if (path === '/themes') page = <Themes nav={nav} />;
  else if (path === '/docs') page = <DocsIndex nav={nav} />;
  else if (docMatch) page = <DocsPage slug={docMatch[1]} nav={nav} />;
  else if (path === '/playground') page = <Playground nav={nav} />;
  else if (path === '/blocks') page = <Blocks nav={nav} />;
  else if (path === '/pricing') page = <Pricing nav={nav} />;
  else page = <NotFound nav={nav} />;

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site">
        <div className="wrap header-row">
          <a className="brand" href="/" onClick={spaClick(nav, '/')} aria-label="Steadyblocks home">
            <Logo /><span><b>steady</b>blocks</span>
          </a>
          <button type="button" className="tool-btn menu-toggle" aria-expanded={menuOpen} aria-controls="main-nav"
            onClick={() => setMenuOpen((o) => !o)}>
            {menuOpen ? 'Close' : 'Menu'}
          </button>
          <nav id="main-nav" className={menuOpen ? 'main open' : 'main'} aria-label="Main">
            {NAV.map(([to, label]) => (
              <a key={to} href={to} aria-current={path === to || path.startsWith(to + '/') ? 'page' : undefined}
                onClick={spaClick(nav, to)}>{label}</a>
            ))}
          </nav>
          <div className="header-tools">
            <button type="button" className="tool-btn" onClick={() => setSearchOpen(true)}>
              Search <kbd>Ctrl K</kbd>
            </button>
            <button ref={comfortBtnRef} type="button" className="tool-btn" aria-expanded={comfortOpen} aria-controls="comfort-panel" onClick={() => setComfortOpen((o) => !o)}>
              Comfort
            </button>
            {/* Action label, not a toggle state: no aria-pressed (it read "Light, pressed" in dark mode). */}
            <button type="button" className="tool-btn"
              aria-label={comfort.mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={() => set({ mode: comfort.mode === 'dark' ? 'light' : 'dark' })}>
              {comfort.mode === 'dark' ? 'Light' : 'Dark'}
            </button>
            <a className="tool-btn" href="https://github.com/wraporians/Steadyblocks-ui" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
        {comfortOpen && (
          <div className="comfort-panel" id="comfort-panel">
            <div className="wrap"><ComfortControls /></div>
          </div>
        )}
      </header>

      <main id="main" tabIndex={-1}>{page}</main>

      <footer className="site">
        <div className="wrap cols">
          <div style={{ maxWidth: 320 }}>
            <div className="brand" style={{ marginBottom: 8 }}><Logo size={28} /><span><b>steady</b>blocks</span></div>
            <p style={{ margin: 0 }}>Components that stay comfortable to use. Pre-release; not on npm yet.</p>
          </div>
          <nav aria-label="Footer">
            <ul>
              {NAV.map(([to, label]) => <li key={to}><A to={to} nav={nav}>{label}</A></li>)}
            </ul>
          </nav>
          <nav aria-label="Guides">
            <ul>
              <li><A to="/docs/getting-started" nav={nav}>Getting started</A></li>
              <li><A to="/docs/theming" nav={nav}>Theming</A></li>
              <li><A to="/docs/accessibility" nav={nav}>Accessibility</A></li>
              <li><A to="/docs/agents" nav={nav}>For AI agents</A></li>
            </ul>
          </nav>
        </div>
      </footer>

      <dialog ref={searchRef} className="search-dialog" aria-label="Search Steadyblocks"
        onClose={() => setSearchOpen(false)}
        onClick={(e) => { if (e.target === e.currentTarget) setSearchOpen(false); }}
        onKeyDown={onSearchKey}>
        <div style={{ padding: 16, borderBottom: '1px solid var(--border)' }}>
          <label htmlFor="site-search" style={{ fontWeight: 600, display: 'block', marginBottom: 8 }}>Search pages and components</label>
          <input ref={searchInputRef} id="site-search" className="input" type="search" value={query}
            placeholder="button, themes, pricing…" autoComplete="off"
            aria-describedby="site-search-hint"
            onChange={(e) => { setQuery(e.target.value); setActiveResult(0); }} />
          <p id="site-search-hint" className="small muted" style={{ margin: '8px 0 0' }}>Arrow keys move, Enter opens the highlighted result.</p>
        </div>
        <ul className="search-results">
          {results.map((r, i) => (
            <li key={r.to}>
              <a ref={(el) => { resultRefs.current[i] = el; }} href={r.to}
                className={i === activeResult ? 'active' : undefined}
                aria-current={i === activeResult ? 'true' : undefined}
                onMouseEnter={() => setActiveResult(i)}
                onFocus={() => setActiveResult(i)}
                onClick={spaClick(nav, r.to)}>{r.label}</a>
            </li>
          ))}
          {results.length === 0 && <li style={{ padding: '10px 12px' }} className="muted">No matches for “{query}”.</li>}
        </ul>
        <div style={{ padding: '12px 16px 16px', borderTop: '1px solid var(--border)' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSearchOpen(false)}>Close (Esc)</button>
        </div>
      </dialog>
    </>
  );
}
