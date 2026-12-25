import { useCallback, useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import {
  API_CATEGORIES,
  API_ENDPOINTS,
  createInitialSimulatedApiState,
} from '../../data/restApiData';
import {
  ApiExecutionMode,
  ApiSubPage,
  CustomOpenApiSpec,
  REST_API_BASE_URL,
  RequestHistoryItem,
  SimulatedApiState,
} from '../../types/restApi';
import { generateOpenApiSpec, hydrateSimulatedState } from '../../utils/restApiUtils';
import { OpenApiImportModal } from './OpenApiImportModal';
import { RequestHistoryDrawer } from './RequestHistoryDrawer';
import { RestApiEndpointView } from './RestApiEndpointView';
import { RestApiGuides } from './RestApiGuides';
import { RestApiOverview } from './RestApiOverview';
import { RestApiSidebar } from './RestApiSidebar';

const SIM_STATE_KEY = 'udr_portal_sim_state_v1';
const HISTORY_KEY = 'udr_portal_req_history_v1';
const CUSTOM_SPEC_KEY = 'udr_portal_custom_openapi_v1';
const API_CONFIG_KEY = 'udr_portal_api_config_v1';
const MAX_HISTORY_ITEMS = 40;

interface ApiConfig {
  token: string;
  baseUrl: string;
  executionMode: ApiExecutionMode;
}

const DEFAULT_CONFIG: ApiConfig = {
  token: 'vrc_demo_token_8a9f',
  baseUrl: REST_API_BASE_URL,
  executionMode: 'simulator',
};

interface RestApiPageProps {
  apiPage?: ApiSubPage;
  apiCategory?: string;
  apiEndpointId?: string;
  onSelectPage: (page: ApiSubPage) => void;
  onSelectEndpoint: (category: string, endpointId: string) => void;
  onBackToDocs: () => void;
  onOpenDeploy: () => void;
}

function readJsonStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function RestApiPage({
  apiPage = 'overview',
  apiCategory,
  apiEndpointId,
  onSelectPage,
  onSelectEndpoint,
  onBackToDocs,
  onOpenDeploy,
}: RestApiPageProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [replayItem, setReplayItem] = useState<RequestHistoryItem | null>(null);

  const [simState, setSimState] = useState<SimulatedApiState>(() => {
    const saved = readJsonStorage<unknown>(SIM_STATE_KEY);
    return hydrateSimulatedState(saved);
  });

  const [history, setHistory] = useState<RequestHistoryItem[]>(() => {
    const saved = readJsonStorage<RequestHistoryItem[]>(HISTORY_KEY);
    return Array.isArray(saved) ? saved.slice(0, MAX_HISTORY_ITEMS) : [];
  });

  const [customSpec, setCustomSpec] = useState<CustomOpenApiSpec | null>(() => {
    const saved = readJsonStorage<CustomOpenApiSpec>(CUSTOM_SPEC_KEY);
    if (saved && Array.isArray(saved.endpoints) && saved.endpoints.length > 0) {
      return saved;
    }
    return null;
  });

  const [source, setSource] = useState<'builtin' | 'custom'>(() => {
    const saved = readJsonStorage<CustomOpenApiSpec>(CUSTOM_SPEC_KEY);
    return saved && apiEndpointId && saved.endpoints.some((e) => e.id === apiEndpointId)
      ? 'custom'
      : 'builtin';
  });

  const [apiConfig, setApiConfig] = useState<ApiConfig>(() => {
    const saved = readJsonStorage<Partial<ApiConfig>>(API_CONFIG_KEY);
    return {
      token: typeof saved?.token === 'string' ? saved.token : DEFAULT_CONFIG.token,
      baseUrl: typeof saved?.baseUrl === 'string' && saved.baseUrl.trim() ? saved.baseUrl : DEFAULT_CONFIG.baseUrl,
      executionMode: saved?.executionMode === 'live' ? 'live' : 'simulator',
    };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(SIM_STATE_KEY, JSON.stringify(simState));
    } catch {
      /* ignore quota errors */
    }
  }, [simState]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      /* ignore quota errors */
    }
  }, [history]);

  useEffect(() => {
    try {
      if (customSpec) {
        window.localStorage.setItem(CUSTOM_SPEC_KEY, JSON.stringify(customSpec));
      } else {
        window.localStorage.removeItem(CUSTOM_SPEC_KEY);
      }
    } catch {
      /* ignore quota errors */
    }
  }, [customSpec]);

  useEffect(() => {
    try {
      window.localStorage.setItem(API_CONFIG_KEY, JSON.stringify(apiConfig));
    } catch {
      /* ignore quota errors */
    }
  }, [apiConfig]);

  const activeCategories = source === 'custom' && customSpec ? customSpec.categories : API_CATEGORIES;
  const activeEndpoints = source === 'custom' && customSpec ? customSpec.endpoints : API_ENDPOINTS;
  const effectiveBaseUrl =
    source === 'custom' && customSpec && apiConfig.baseUrl === REST_API_BASE_URL
      ? customSpec.baseUrl
      : apiConfig.baseUrl;

  const activeEndpointIndex = apiEndpointId
    ? activeEndpoints.findIndex((ep) => ep.id === apiEndpointId)
    : apiCategory
      ? activeEndpoints.findIndex((ep) => ep.category === apiCategory)
      : -1;

  const activeEndpoint = activeEndpointIndex >= 0 ? activeEndpoints[activeEndpointIndex] : null;
  const activeCat = activeEndpoint
    ? activeCategories.find((c) => c.id === activeEndpoint.category) ?? activeCategories[0]
    : null;
  const prevEndpoint = activeEndpointIndex > 0 ? activeEndpoints[activeEndpointIndex - 1] : null;
  const nextEndpoint =
    activeEndpointIndex >= 0 && activeEndpointIndex < activeEndpoints.length - 1
      ? activeEndpoints[activeEndpointIndex + 1]
      : null;

  const handleLogHistory = useCallback((item: RequestHistoryItem) => {
    setHistory((prev) => [item, ...prev].slice(0, MAX_HISTORY_ITEMS));
  }, []);

  const handleReplay = useCallback(
    (item: RequestHistoryItem) => {
      if (item.source === 'custom' && customSpec) {
        setSource('custom');
      } else {
        setSource('builtin');
      }
      setReplayItem(item);
      setHistoryOpen(false);
      onSelectEndpoint(item.category, item.endpointId);
    },
    [customSpec, onSelectEndpoint],
  );

  const handleClearReplay = useCallback(() => {
    setReplayItem(null);
  }, []);

  const handleImportSpec = useCallback(
    (spec: CustomOpenApiSpec) => {
      setCustomSpec(spec);
      setSource('custom');
      setApiConfig((prev) => ({ ...prev, baseUrl: spec.baseUrl || prev.baseUrl }));
      setImportOpen(false);
      onSelectPage('overview');
    },
    [onSelectPage],
  );

  const handleRemoveCustomSpec = useCallback(() => {
    setCustomSpec(null);
    setSource('builtin');
    setApiConfig((prev) => ({ ...prev, baseUrl: REST_API_BASE_URL }));
    setImportOpen(false);
    onSelectPage('overview');
  }, [onSelectPage]);

  const handleChangeSource = useCallback(
    (nextSource: 'builtin' | 'custom') => {
      setSource(nextSource);
      if (nextSource === 'custom' && customSpec) {
        setApiConfig((prev) => ({ ...prev, baseUrl: customSpec.baseUrl }));
      } else if (nextSource === 'builtin') {
        setApiConfig((prev) => ({ ...prev, baseUrl: REST_API_BASE_URL }));
      }
      onSelectPage('overview');
    },
    [customSpec, onSelectPage],
  );

  const handleDownloadOpenApi = () => {
    const spec = generateOpenApiSpec(activeCategories, activeEndpoints);
    if (source === 'custom' && customSpec) {
      spec.info.title = customSpec.title;
      spec.info.version = customSpec.version;
      spec.info.description = customSpec.description;
      spec.servers = [{ url: customSpec.baseUrl, description: 'Imported API Server' }];
    }
    const blob = new Blob([JSON.stringify(spec, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      source === 'custom' && customSpec
        ? `${customSpec.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-openapi.json`
        : 'openapi-rest-api-3.1.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const sidebarProps = {
    categories: activeCategories,
    endpoints: activeEndpoints,
    source,
    customSpec,
    historyCount: history.length,
    activePage: apiPage,
    activeCategory: activeEndpoint?.category ?? apiCategory,
    activeEndpointId: activeEndpoint?.id,
    onChangeSource: handleChangeSource,
    onOpenImport: () => setImportOpen(true),
    onOpenHistory: () => setHistoryOpen(true),
    onSelectPage,
    onSelectEndpoint,
    onBackToDocs,
  };

  return (
    <div className="mx-auto flex max-w-[1440px] px-5 sm:px-6 lg:px-8">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[264px] shrink-0 border-r border-neutral-200/80 py-6 pr-5 lg:block dark:border-neutral-800/80">
        <RestApiSidebar {...sidebarProps} />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="REST API navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 flex h-full w-[290px] max-w-[85vw] flex-col bg-[#fafafa] px-5 py-6 shadow-2xl dark:bg-[#0e0e0e]">
            <RestApiSidebar {...sidebarProps} onCloseMobile={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="min-w-0 flex-1 py-8 lg:py-10 lg:pl-10">
        {/* Mobile Sidebar Trigger */}
        <div className="mb-6 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200"
          >
            <Menu className="h-4 w-4" />
            <span>Endpoints menu</span>
          </button>
        </div>

        {activeEndpoint && activeCat ? (
          <RestApiEndpointView
            endpoint={activeEndpoint}
            category={activeCat}
            source={source}
            prevEndpoint={prevEndpoint}
            nextEndpoint={nextEndpoint}
            simState={simState}
            token={apiConfig.token}
            baseUrl={effectiveBaseUrl}
            executionMode={apiConfig.executionMode}
            historyCount={history.length}
            replayItem={replayItem}
            onChangeToken={(token) => setApiConfig((prev) => ({ ...prev, token }))}
            onChangeBaseUrl={(baseUrl) => setApiConfig((prev) => ({ ...prev, baseUrl }))}
            onChangeMode={(executionMode) => setApiConfig((prev) => ({ ...prev, executionMode }))}
            onOpenHistory={() => setHistoryOpen(true)}
            onLogHistory={handleLogHistory}
            onClearReplay={handleClearReplay}
            onUpdateSimState={setSimState}
            onResetSimState={() => setSimState(createInitialSimulatedApiState())}
            onBackToOverview={() => onSelectPage('overview')}
            onSelectEndpoint={onSelectEndpoint}
          />
        ) : apiPage === 'overview' ? (
          <RestApiOverview
            title={source === 'custom' && customSpec ? customSpec.title : 'Using the REST API'}
            description={source === 'custom' && customSpec ? customSpec.description : undefined}
            baseUrl={effectiveBaseUrl}
            categories={activeCategories}
            endpoints={activeEndpoints}
            historyCount={history.length}
            onSelectEndpoint={onSelectEndpoint}
            onSelectPage={onSelectPage}
            onDownloadOpenApi={handleDownloadOpenApi}
            onOpenImport={() => setImportOpen(true)}
            onOpenHistory={() => setHistoryOpen(true)}
            onOpenDeploy={onOpenDeploy}
          />
        ) : (
          <RestApiGuides
            page={apiPage}
            onSelectPage={onSelectPage}
            onSelectEndpoint={onSelectEndpoint}
          />
        )}
      </main>

      <OpenApiImportModal
        open={importOpen}
        activeSpec={customSpec}
        onClose={() => setImportOpen(false)}
        onImport={handleImportSpec}
        onRemoveCustom={handleRemoveCustomSpec}
      />

      <RequestHistoryDrawer
        open={historyOpen}
        items={history}
        onClose={() => setHistoryOpen(false)}
        onReplay={handleReplay}
        onDelete={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
        onClearAll={() => setHistory([])}
      />
    </div>
  );
}
