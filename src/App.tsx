import { useCallback, useEffect, useState } from 'react';
import { BenchmarksPage } from './components/BenchmarksPage';
import { DeployPage } from './components/DeployPage';
import { DocsPage } from './components/DocsPage';
import { Footer, ThemeMode } from './components/Footer';
import { IntegrationsPage } from './components/IntegrationsPage';
import { OverviewPage } from './components/OverviewPage';
import { SearchModal } from './components/SearchModal';
import { TopNav } from './components/TopNav';
import {
  TopRoute,
  formatHashRoute,
  parseHashRoute,
} from './utils/docsUtils';

const THEME_STORAGE_KEY = 'eve_docs_theme_v1';

export default function App() {
  const [route, setRoute] = useState(() => parseHashRoute(window.location.hash));
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {
      /* ignore */
    }
    return 'light';
  });

  // Sync theme mode with <html> .dark class
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldDark = theme === 'dark' || (theme === 'system' && prefersDark);
      root.classList.toggle('dark', shouldDark);
    };
    apply();
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
    if (theme === 'system' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [theme]);

  // Listen to hash routing changes (works cleanly on GitHub Pages subpaths)
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for instant search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = useCallback((view: TopRoute, docSlug?: string, sectionId?: string) => {
    const nextHash = formatHashRoute(view, docSlug, sectionId);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(parseHashRoute(nextHash));
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const handleSelectDoc = useCallback(
    (slug: string, sectionId?: string) => {
      navigate('docs', slug, sectionId);
    },
    [navigate],
  );

  const toggleThemeQuick = useCallback(() => {
    setTheme((prev) => {
      const currentlyDark = document.documentElement.classList.contains('dark');
      return prev === 'system' ? (currentlyDark ? 'light' : 'dark') : prev === 'dark' ? 'light' : 'dark';
    });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] text-[#111111] dark:bg-[#0a0a0a] dark:text-[#ededed]">
      <TopNav
        currentView={route.view}
        onNavigate={(view, slug) => navigate(view, slug)}
        onOpenSearch={() => setSearchOpen(true)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      <div className="flex-1">
        {route.view === 'overview' && (
          <OverviewPage onNavigate={(view, slug) => navigate(view, slug)} />
        )}
        {route.view === 'docs' && (
          <DocsPage
            docSlug={route.docSlug}
            sectionId={route.sectionId}
            onSelectDoc={handleSelectDoc}
          />
        )}
        {route.view === 'integrations' && <IntegrationsPage />}
        {route.view === 'benchmarks' && <BenchmarksPage />}
        {route.view === 'deploy' && (
          <DeployPage onNavigate={(view, slug) => navigate(view, slug)} />
        )}
      </div>

      <Footer
        theme={theme}
        onChangeTheme={setTheme}
        onNavigate={(view, slug) => navigate(view, slug)}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectDoc={handleSelectDoc}
        onToggleTheme={toggleThemeQuick}
      />
    </div>
  );
}
