import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Clock,
  FileJson,
  Search,
  X,
} from 'lucide-react';
import {
  ApiCategory,
  ApiEndpoint,
  ApiSubPage,
  CustomOpenApiSpec,
  HttpMethod,
} from '../../types/restApi';
import { formatHashRoute } from '../../utils/docsUtils';
import { filterApiEndpoints } from '../../utils/restApiUtils';
import { MethodBadge } from './MethodBadge';

interface RestApiSidebarProps {
  categories: ApiCategory[];
  endpoints: ApiEndpoint[];
  source: 'builtin' | 'custom';
  customSpec: CustomOpenApiSpec | null;
  historyCount: number;
  activePage?: ApiSubPage;
  activeCategory?: string;
  activeEndpointId?: string;
  onChangeSource: (source: 'builtin' | 'custom') => void;
  onOpenImport: () => void;
  onOpenHistory: () => void;
  onSelectPage: (page: ApiSubPage) => void;
  onSelectEndpoint: (category: string, endpointId: string) => void;
  onBackToDocs: () => void;
  onCloseMobile?: () => void;
}

const GUIDE_LINKS: { id: ApiSubPage; label: string }[] = [
  { id: 'overview', label: 'REST API' },
  { id: 'getting-started', label: 'Getting Started' },
  { id: 'errors', label: 'Errors' },
  { id: 'sdk', label: 'REST SDK' },
];

const METHOD_FILTERS: (HttpMethod | 'ALL')[] = ['ALL', 'GET', 'POST', 'PATCH', 'DELETE'];

export function RestApiSidebar({
  categories,
  endpoints,
  source,
  customSpec,
  historyCount,
  activePage,
  activeCategory,
  activeEndpointId,
  onChangeSource,
  onOpenImport,
  onOpenHistory,
  onSelectPage,
  onSelectEndpoint,
  onBackToDocs,
  onCloseMobile,
}: RestApiSidebarProps) {
  const [filterText, setFilterText] = useState('');
  const [methodFilter, setMethodFilter] = useState<HttpMethod | 'ALL'>('ALL');
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(() => ({
    projects: true,
    deployments: true,
    logs: true,
    storage: true,
    security: true,
    ...(activeCategory ? { [activeCategory]: true } : {}),
  }));

  const filteredEndpoints = useMemo(
    () => filterApiEndpoints(endpoints, filterText, methodFilter),
    [endpoints, filterText, methodFilter],
  );

  const isFiltering = filterText.trim().length > 0 || methodFilter !== 'ALL';

  const groupedCategories = useMemo(() => {
    return categories
      .map((category) => ({
        category,
        endpoints: filteredEndpoints.filter((ep) => ep.category === category.id),
      }))
      .filter((entry) => !isFiltering || entry.endpoints.length > 0);
  }, [categories, filteredEndpoints, isFiltering]);

  const toggleCategory = (id: string) => {
    setOpenCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <nav aria-label="REST API navigation" className="flex h-full flex-col">
      {/* Header link */}
      <div className="mb-3 flex items-center justify-between border-b border-neutral-200/80 pb-3 dark:border-neutral-800/80">
        <button
          type="button"
          onClick={() => {
            onBackToDocs();
            onCloseMobile?.();
          }}
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-900 transition-colors hover:text-neutral-600 dark:text-neutral-100 dark:hover:text-neutral-300"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-neutral-500" />
          <span>REST API</span>
        </button>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close API sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Built-in vs Imported Spec Switcher */}
      {customSpec && (
        <div
          role="group"
          aria-label="API specification source"
          className="mb-3 grid grid-cols-2 rounded-lg border border-neutral-200 bg-neutral-100/70 p-0.5 text-[11px] font-medium dark:border-neutral-800 dark:bg-[#141414]"
        >
          <button
            type="button"
            aria-pressed={source === 'builtin'}
            onClick={() => onChangeSource('builtin')}
            className={`rounded-md px-2 py-1 transition-colors ${
              source === 'builtin'
                ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
            }`}
          >
            Built-in
          </button>
          <button
            type="button"
            aria-pressed={source === 'custom'}
            onClick={() => onChangeSource('custom')}
            className={`truncate rounded-md px-2 py-1 transition-colors ${
              source === 'custom'
                ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
            }`}
            title={customSpec.title}
          >
            Custom
          </button>
        </div>
      )}

      {/* Quick Tools */}
      <div className="mb-3 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => {
            onOpenImport();
            onCloseMobile?.();
          }}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2 text-[11px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white whitespace-nowrap"
        >
          <FileJson className="h-3 w-3 shrink-0" />
          <span>Import JSON</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onOpenHistory();
            onCloseMobile?.();
          }}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2 text-[11px] font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white whitespace-nowrap tabular-nums"
        >
          <Clock className="h-3 w-3 shrink-0" />
          <span>History ({historyCount})</span>
        </button>
      </div>

      {/* Top guide links (built-in catalog) */}
      {source === 'builtin' && (
        <ul className="space-y-0.5">
          {GUIDE_LINKS.map((link) => {
            const isActive = !activeEndpointId && activePage === link.id;
            return (
              <li key={link.id}>
                <a
                  href={link.id === 'overview' ? '#/rest-api' : `#/rest-api/${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectPage(link.id);
                    onCloseMobile?.();
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`block rounded-md px-2.5 py-1.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-neutral-200/75 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>
      )}

      {/* Live Endpoint Filter */}
      <div className="mt-4 border-t border-neutral-200/80 pt-3.5 dark:border-neutral-800/80">
        <label htmlFor="api-sidebar-filter" className="sr-only">
          Filter API endpoints
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <input
            id="api-sidebar-filter"
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter endpoints..."
            className="h-8 w-full rounded-md border border-neutral-200 bg-white pl-8 pr-7 text-xs text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-100 dark:focus:border-neutral-600"
          />
          {filterText && (
            <button
              type="button"
              onClick={() => setFilterText('')}
              aria-label="Clear endpoint filter"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter by HTTP method"
          className="mt-2 flex items-center gap-1 overflow-x-auto pb-0.5"
        >
          {METHOD_FILTERS.map((method) => {
            const active = methodFilter === method;
            return (
              <button
                key={method}
                type="button"
                aria-pressed={active}
                onClick={() => setMethodFilter(method)}
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
                }`}
              >
                {method}
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Endpoints Tree */}
      <div className="mt-3.5 flex-1 overflow-y-auto pr-1">
        <p className="px-2.5 pb-1.5 text-xs font-medium text-neutral-950 dark:text-white">
          {source === 'custom' && customSpec ? customSpec.title : 'Endpoints'}
        </p>

        {groupedCategories.length === 0 ? (
          <p className="px-2.5 py-4 text-xs text-neutral-500 dark:text-neutral-400">
            No endpoints match “{filterText || methodFilter}”.
          </p>
        ) : (
          <ul className="space-y-0.5">
            {groupedCategories.map(({ category, endpoints: catEndpoints }) => {
              const isOpen =
                source === 'custom' ||
                isFiltering ||
                activeCategory === category.id ||
                !!openCategories[category.id];
              return (
                <li key={category.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleCategory(category.id)}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-900 dark:hover:text-white"
                  >
                    <span className="truncate">{category.name}</span>
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                    )}
                  </button>

                  {isOpen && (
                    <ul className="ml-2 mt-0.5 space-y-0.5 border-l border-neutral-200/80 pl-2 dark:border-neutral-800/80">
                      {catEndpoints.map((ep) => {
                        const isActive = activeEndpointId === ep.id;
                        return (
                          <li key={ep.id}>
                            <a
                              href={formatHashRoute('rest-api', `${ep.category}/${ep.id}`)}
                              onClick={(e) => {
                                e.preventDefault();
                                onSelectEndpoint(ep.category, ep.id);
                                onCloseMobile?.();
                              }}
                              aria-current={isActive ? 'page' : undefined}
                              className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[12.5px] transition-colors ${
                                isActive
                                  ? 'bg-neutral-200/75 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white'
                                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100'
                              }`}
                            >
                              <MethodBadge method={ep.method} size="xs" />
                              <span className="truncate">{ep.title}</span>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </nav>
  );
}
