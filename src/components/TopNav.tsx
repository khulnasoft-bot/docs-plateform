import { Menu, Moon, Search, Sparkles, Sun, X } from 'lucide-react';
import { TopRoute, formatHashRoute } from '../utils/docsUtils';
import { UdrLogo } from './UdrLogo';

interface TopNavProps {
  currentView: TopRoute;
  onNavigate: (view: TopRoute, docSlug?: string) => void;
  onOpenSearch: () => void;
  onOpenAgent: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

const NAV_ITEMS: { id: TopRoute; label: string; docSlug?: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'studio', label: 'UI Studio' },
  { id: 'docs', label: 'Docs', docSlug: 'getting-started' },
  { id: 'rest-api', label: 'REST API' },
  { id: 'cli', label: 'CLI' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'benchmarks', label: 'Benchmarks' },
  { id: 'deploy', label: 'Deploy' },
];

export function TopNav({
  currentView,
  onNavigate,
  onOpenSearch,
  onOpenAgent,
  isDark,
  onToggleTheme,
  mobileMenuOpen,
  onToggleMobileMenu,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-[#fafafa]/90 backdrop-blur-md dark:border-neutral-800/80 dark:bg-[#0a0a0a]/90">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-5 sm:px-6 lg:px-8">
        {/* Zone 1: Single brand wordmark */}
        <a
          href={formatHashRoute('overview')}
          onClick={(e) => {
            e.preventDefault();
            onNavigate('overview');
          }}
          aria-label="UDR — Unified Document Representation home"
          className="flex shrink-0 items-center text-neutral-950 transition-opacity hover:opacity-75 whitespace-nowrap dark:text-white"
        >
          <UdrLogo className="h-[15px] w-auto" />
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = currentView === item.id;
            return (
              <a
                key={item.id}
                href={formatHashRoute(item.id, item.docSlug)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.id, item.docSlug);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`text-sm transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'font-medium text-neutral-950 dark:text-white'
                    : 'font-normal text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary search action (+ mobile menu toggle) */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search documentation"
            className="inline-flex h-9 items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-500 transition-colors hover:border-neutral-300 hover:text-neutral-900 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-neutral-100 whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden lg:inline">Search…</span>
            <kbd className="hidden lg:inline rounded border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-mono leading-none text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenAgent}
            aria-label="Ask AI Agent"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-900 bg-neutral-900 px-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white shrink-0"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-100 md:hidden dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-neutral-200 bg-[#fafafa] px-5 py-3 md:hidden dark:border-neutral-800 dark:bg-[#0a0a0a]"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = currentView === item.id;
              return (
                <a
                  key={item.id}
                  href={formatHashRoute(item.id, item.docSlug)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id, item.docSlug);
                    onToggleMobileMenu();
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-neutral-200/70 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                onToggleMobileMenu();
                onOpenAgent();
              }}
              className="mt-1 flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-left text-sm font-medium text-neutral-950 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-white dark:hover:bg-neutral-800"
            >
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>Ask AI Agent</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
