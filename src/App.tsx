import { useCallback, useEffect, useState } from 'react';
import { BenchmarksPage } from './components/BenchmarksPage';
import { CliPage } from './components/cli/CliPage';
import { DeployPage } from './components/DeployPage';
import { DocsAgentDrawer } from './components/DocsAgentDrawer';
import { DocsPage } from './components/DocsPage';
import { Footer, ThemeMode } from './components/Footer';
import { IntegrationsPage } from './components/IntegrationsPage';
import { OverviewPage } from './components/OverviewPage';
import { RestApiPage } from './components/rest-api/RestApiPage';
import { SearchModal } from './components/SearchModal';
import { StudioPage } from './components/studio/StudioPage';
import { TopNav } from './components/TopNav';
import { CLI_COMMANDS } from './data/cliData';
import { DOC_PAGES } from './data/docsData';
import { API_ENDPOINTS } from './data/restApiData';
import {
  TopRoute,
  formatHashRoute,
  parseHashRoute,
} from './utils/docsUtils';
import { applySeoMeta, getPageSeoMeta } from './utils/seoUtils';

const THEME_STORAGE_KEY = 'udr_docs_theme_v1';

export default function App() {
  const [route, setRoute] = useState(() => parseHashRoute(window.location.hash));
  const [searchOpen, setSearchOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [pendingAgentPrompt, setPendingAgentPrompt] = useState<string | null>(null);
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

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      const prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      return saved === 'dark' || (saved === 'system' && prefersDark);
    } catch {
      return false;
    }
  });

  // Sync theme mode with <html> .dark class
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark =
        window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldDark = theme === 'dark' || (theme === 'system' && prefersDark);
      root.classList.toggle('dark', shouldDark);
      setIsDark(shouldDark);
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

  // Update per-route <title>, description, OpenGraph, Twitter, and canonical tags
  useEffect(() => {
    const endpoint =
      route.view === 'rest-api' && route.apiEndpointId
        ? API_ENDPOINTS.find((ep) => ep.id === route.apiEndpointId)
        : undefined;
    const docTitle = route.view === 'docs' ? DOC_PAGES[route.docSlug]?.title : undefined;
    const cliCommandName =
      route.view === 'cli' && route.cliCommand
        ? CLI_COMMANDS.find((c) => c.id === route.cliCommand)?.name
        : undefined;
    applySeoMeta(
      getPageSeoMeta(route, {
        endpointTitle: endpoint?.title,
        endpointMethod: endpoint?.method,
        endpointPath: endpoint?.path,
        docTitle,
        cliCommandName,
      }),
    );
  }, [route]);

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

  const handleSelectApiEndpoint = useCallback(
    (category: string, endpointId: string) => {
      navigate('rest-api', `${category}/${endpointId}`);
    },
    [navigate],
  );

  const handleSelectCliCommand = useCallback(
    (commandId?: string) => {
      navigate('cli', commandId);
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
        onOpenAgent={() => setAgentOpen(true)}
        isDark={isDark}
        onToggleTheme={toggleThemeQuick}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
      />

      <div className="flex-1">
        {route.view === 'overview' && (
          <OverviewPage onNavigate={(view, slug) => navigate(view, slug)} />
        )}
        {route.view === 'studio' && <StudioPage portalIsDark={isDark} />}
        {route.view === 'docs' && (
          <DocsPage
            docSlug={route.docSlug}
            sectionId={route.sectionId}
            onSelectDoc={handleSelectDoc}
          />
        )}
        {route.view === 'rest-api' && (
          <RestApiPage
            apiPage={route.apiPage}
            apiCategory={route.apiCategory}
            apiEndpointId={route.apiEndpointId}
            onSelectPage={(page) =>
              navigate('rest-api', page === 'overview' ? undefined : page)
            }
            onSelectEndpoint={handleSelectApiEndpoint}
            onBackToDocs={() => navigate('docs', 'getting-started')}
            onOpenDeploy={() => navigate('deploy')}
          />
        )}
        {route.view === 'cli' && (
          <CliPage
            commandId={route.cliCommand}
            onSelectCommand={handleSelectCliCommand}
            onBackToDocs={() => navigate('docs', 'getting-started')}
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
        onSelectApiEndpoint={handleSelectApiEndpoint}
        onSelectCliCommand={handleSelectCliCommand}
        onAskAgent={(prompt) => {
          setPendingAgentPrompt(prompt ?? null);
          setAgentOpen(true);
        }}
        onToggleTheme={toggleThemeQuick}
      />

      <DocsAgentDrawer
        open={agentOpen}
        onClose={() => setAgentOpen(false)}
        onNavigate={navigate}
        pendingPrompt={pendingAgentPrompt}
        onClearPendingPrompt={() => setPendingAgentPrompt(null)}
      />
    </div>
  );
}
