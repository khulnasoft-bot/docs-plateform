import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Globe,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ApiCategory,
  ApiEndpoint,
  ApiExecutionMode,
  RequestHistoryItem,
  SimulatedApiResponse,
  SimulatedApiState,
  SnippetLanguage,
} from '../../types/restApi';
import {
  buildRequestUrl,
  executeLiveRequest,
  generateCodeSnippet,
  simulateApiRequest,
} from '../../utils/restApiUtils';
import { CodeBlock } from '../CodeBlock';
import { MethodBadge } from './MethodBadge';
import { SchemaTree } from './SchemaTree';

interface RestApiEndpointViewProps {
  endpoint: ApiEndpoint;
  category: ApiCategory;
  source: 'builtin' | 'custom';
  prevEndpoint: ApiEndpoint | null;
  nextEndpoint: ApiEndpoint | null;
  simState: SimulatedApiState;
  token: string;
  baseUrl: string;
  executionMode: ApiExecutionMode;
  historyCount: number;
  replayItem: RequestHistoryItem | null;
  onChangeToken: (value: string) => void;
  onChangeBaseUrl: (value: string) => void;
  onChangeMode: (mode: ApiExecutionMode) => void;
  onOpenHistory: () => void;
  onLogHistory: (item: RequestHistoryItem) => void;
  onClearReplay: () => void;
  onUpdateSimState: (next: SimulatedApiState) => void;
  onResetSimState: () => void;
  onBackToOverview: () => void;
  onSelectEndpoint: (category: string, endpointId: string) => void;
}

const SNIPPET_TABS: { id: SnippetLanguage; label: string; lang: string }[] = [
  { id: 'typescript', label: 'TypeScript', lang: 'ts' },
  { id: 'nextjs', label: 'Next.js', lang: 'ts' },
  { id: 'python', label: 'Python', lang: 'py' },
  { id: 'curl', label: 'cURL', lang: 'bash' },
];

const SCENARIO_OPTIONS: { label: string; value: string; status: number | null }[] = [
  { label: 'Stateful simulator', value: 'live', status: null },
  { label: '401 Unauthorized', value: '401', status: 401 },
  { label: '404 Not Found', value: '404', status: 404 },
  { label: '429 Rate Limited', value: '429', status: 429 },
  { label: '500 Server Error', value: '500', status: 500 },
];

function getStatusClass(status: number): string {
  if (status >= 200 && status < 300) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/70';
  }
  if (status >= 400 && status < 500) {
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/70';
  }
  return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/70';
}

export function RestApiEndpointView({
  endpoint,
  category,
  source,
  prevEndpoint,
  nextEndpoint,
  simState,
  token,
  baseUrl,
  executionMode,
  historyCount,
  replayItem,
  onChangeToken,
  onChangeBaseUrl,
  onChangeMode,
  onOpenHistory,
  onLogHistory,
  onClearReplay,
  onUpdateSimState,
  onResetSimState,
  onBackToOverview,
  onSelectEndpoint,
}: RestApiEndpointViewProps) {
  const [language, setLanguage] = useState<SnippetLanguage>('typescript');
  const [pathParams, setPathParams] = useState<Record<string, string>>({});
  const [queryParams, setQueryParams] = useState<Record<string, string>>({});
  const [bodyText, setBodyText] = useState('');
  const [scenario, setScenario] = useState<string>('live');
  const [selectedResponseIdx, setSelectedResponseIdx] = useState(0);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedResponse, setCopiedResponse] = useState(false);

  const [isSending, setIsSending] = useState(false);
  const [liveResponse, setLiveResponse] = useState<SimulatedApiResponse | null>(null);
  const [responseTab, setResponseTab] = useState<'body' | 'headers'>('body');

  // Re-initialize form defaults whenever user navigates to a different endpoint
  useEffect(() => {
    const initPath: Record<string, string> = {};
    const initQuery: Record<string, string> = {};
    for (const p of endpoint.params) {
      if (p.in === 'path') initPath[p.name] = p.example;
      if (p.in === 'query' && p.name === 'limit') initQuery[p.name] = p.example;
    }
    setPathParams(initPath);
    setQueryParams(initQuery);
    setBodyText(endpoint.defaultBody ? JSON.stringify(endpoint.defaultBody, null, 2) : '');
    setSelectedResponseIdx(0);
    setLiveResponse(null);
    setResponseTab('body');
    setScenario('live');
  }, [endpoint]);

  // Hydrate form inputs and response snapshot when replaying a history entry
  useEffect(() => {
    if (!replayItem || replayItem.endpointId !== endpoint.id) return;
    setPathParams({ ...replayItem.pathParams });
    setQueryParams({ ...replayItem.queryParams });
    setBodyText(replayItem.bodyText);
    onChangeMode(replayItem.mode);
    setLiveResponse({
      status: replayItem.status,
      statusText: replayItem.statusText,
      latencyMs: replayItem.latencyMs,
      headers: replayItem.headers,
      body: replayItem.responseBody,
      url: replayItem.url,
      mode: replayItem.mode,
      nextState: simState,
    });
    setResponseTab('body');
    onClearReplay();
  }, [replayItem, endpoint.id, onChangeMode, onClearReplay, simState]);

  const pathDefs = endpoint.params.filter((p) => p.in === 'path');
  const queryDefs = endpoint.params.filter((p) => p.in === 'query');
  const hasBody =
    endpoint.method === 'POST' || endpoint.method === 'PATCH' || endpoint.method === 'PUT';

  const requestUrl = useMemo(
    () => buildRequestUrl(endpoint, pathParams, queryParams, baseUrl),
    [endpoint, pathParams, queryParams, baseUrl],
  );

  const snippetCode = useMemo(
    () =>
      generateCodeSnippet(endpoint, language, {
        pathParams,
        queryParams,
        bodyText,
        token,
        baseUrl,
      }),
    [endpoint, language, pathParams, queryParams, bodyText, token, baseUrl],
  );

  const activeSnippetLang = SNIPPET_TABS.find((t) => t.id === language)?.lang ?? 'ts';
  const selectedResponseDef = endpoint.responses[selectedResponseIdx] ?? endpoint.responses[0];

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(requestUrl);
    } catch {
      /* ignore */
    }
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1600);
  };

  const handleCopyResponse = async () => {
    try {
      await navigator.clipboard.writeText(displayResponseJson);
    } catch {
      /* ignore */
    }
    setCopiedResponse(true);
    window.setTimeout(() => setCopiedResponse(false), 1600);
  };

  const logResult = (result: SimulatedApiResponse) => {
    const item: RequestHistoryItem = {
      id: `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      source,
      mode: result.mode,
      category: endpoint.category,
      endpointId: endpoint.id,
      method: endpoint.method,
      path: endpoint.path,
      url: result.url,
      status: result.status,
      statusText: result.statusText,
      latencyMs: result.latencyMs,
      pathParams: { ...pathParams },
      queryParams: { ...queryParams },
      bodyText,
      headers: { ...result.headers },
      responseBody: result.body,
    };
    onLogHistory(item);
  };

  const handleSendRequest = async () => {
    setIsSending(true);
    if (executionMode === 'live') {
      const result = await executeLiveRequest(simState, endpoint, {
        pathParams,
        queryParams,
        bodyText,
        token,
        baseUrl,
      });
      setLiveResponse(result);
      logResult(result);
      setIsSending(false);
      return;
    }

    const forced = SCENARIO_OPTIONS.find((o) => o.value === scenario)?.status ?? null;
    window.setTimeout(() => {
      const result = simulateApiRequest(simState, endpoint, {
        pathParams,
        queryParams,
        bodyText,
        token,
        baseUrl,
        forceStatus: forced,
      });
      setLiveResponse(result);
      onUpdateSimState(result.nextState);
      logResult(result);
      setIsSending(false);
    }, 100);
  };

  const displayResponseStatus = liveResponse?.status ?? selectedResponseDef?.status ?? 200;
  const displayResponseStatusLabel =
    displayResponseStatus === 0 ? 'ERR' : String(displayResponseStatus);
  const displayResponseJson = liveResponse
    ? liveResponse.body === null
      ? '// 204 No Content'
      : typeof liveResponse.body === 'string'
        ? liveResponse.body
        : JSON.stringify(liveResponse.body, null, 2)
    : selectedResponseDef?.example === null
      ? '// 204 No Content'
      : JSON.stringify(selectedResponseDef?.example ?? {}, null, 2);

  return (
    <div className="w-full">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4 flex items-center justify-between gap-3 text-xs text-neutral-500 dark:text-neutral-400"
      >
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackToOverview}
            className="transition-colors hover:text-neutral-950 dark:hover:text-white"
          >
            REST API
          </button>
          <span aria-hidden="true">/</span>
          <span className="truncate text-neutral-800 dark:text-neutral-200">{category.name}</span>
        </div>

        <button
          type="button"
          onClick={onOpenHistory}
          className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
        >
          <Clock className="h-3.5 w-3.5" />
          <span className="tabular-nums">History ({historyCount})</span>
        </button>
      </nav>

      {/* Main 2-column split matching Vercel REST API docs */}
      <div className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_440px] xl:gap-12">
        {/* LEFT COLUMN: Spec & Interactive Parameters */}
        <article className="min-w-0">
          <h1 className="text-[clamp(1.85rem,3vw,2.5rem)] font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
            {endpoint.title}
          </h1>

          {/* Method + Endpoint Path Bar */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <MethodBadge method={endpoint.method} />
            <code className="rounded-md bg-neutral-100 px-2.5 py-1 font-mono text-[13px] text-neutral-900 dark:bg-neutral-800/80 dark:text-neutral-100 break-all">
              {endpoint.path}
            </code>
            <button
              type="button"
              onClick={handleCopyUrl}
              aria-label="Copy full endpoint URL"
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2 text-xs text-neutral-600 transition-colors hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:text-white"
            >
              {copiedUrl ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              <span>{copiedUrl ? 'Copied' : 'Copy URL'}</span>
            </button>
          </div>

          <p className="mt-5 text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
            {endpoint.summary}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span>Scope:</span>
            <code className="font-mono text-neutral-700 dark:text-neutral-300">
              {endpoint.scopes.join(', ')}
            </code>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Rate limit: {endpoint.rateLimit}</span>
          </div>

          {/* Authentication & Target Base URL */}
          <section className="mt-10">
            <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
              Authentication &amp; base URL
            </h2>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
              Send your access token in the{' '}
              <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
                Authorization: Bearer &lt;TOKEN&gt;
              </code>{' '}
              header. Settings persist locally across endpoints.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`token-${endpoint.id}`}
                  className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400"
                >
                  Bearer token
                </label>
                <input
                  id={`token-${endpoint.id}`}
                  type="text"
                  value={token}
                  onChange={(e) => onChangeToken(e.target.value)}
                  placeholder="YOUR_ACCESS_TOKEN"
                  className="h-9 w-full rounded-lg border border-neutral-200 bg-white px-3 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-100 dark:focus:border-neutral-600"
                />
              </div>
              <div>
                <label
                  htmlFor={`base-url-${endpoint.id}`}
                  className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400"
                >
                  API base URL
                </label>
                <input
                  id={`base-url-${endpoint.id}`}
                  type="url"
                  value={baseUrl}
                  onChange={(e) => onChangeBaseUrl(e.target.value)}
                  placeholder="https://api.vercel.com"
                  className="h-9 w-full rounded-lg border border-neutral-200 bg-white px-3 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-100 dark:focus:border-neutral-600"
                />
              </div>
            </div>
          </section>

          {/* Path parameters */}
          {pathDefs.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
                Path parameters
              </h2>
              <div className="mt-3 overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-neutral-200 bg-neutral-50/70 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-400">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Name</th>
                      <th className="px-4 py-2.5 font-medium">Type</th>
                      <th className="px-4 py-2.5 font-medium">Description</th>
                      <th className="px-4 py-2.5 font-medium">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
                    {pathDefs.map((p) => (
                      <tr key={p.name}>
                        <td className="whitespace-nowrap px-4 py-3 align-top">
                          <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white">
                            {p.name}
                          </code>
                          {p.required && (
                            <span className="mt-1 block text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              required
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 align-top font-mono text-xs text-neutral-500 dark:text-neutral-400">
                          {p.type}
                        </td>
                        <td className="px-4 py-3 align-top text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-300">
                          {p.description}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <label htmlFor={`path-${endpoint.id}-${p.name}`} className="sr-only">
                            {p.name} path parameter
                          </label>
                          <input
                            id={`path-${endpoint.id}-${p.name}`}
                            type="text"
                            value={pathParams[p.name] ?? ''}
                            onChange={(e) =>
                              setPathParams((prev) => ({ ...prev, [p.name]: e.target.value }))
                            }
                            placeholder={p.example || p.name}
                            className="h-8 w-40 rounded-md border border-neutral-200 bg-neutral-50/70 px-2.5 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-700 dark:bg-[#171717] dark:text-neutral-100"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Query parameters */}
          {queryDefs.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
                Query parameters
              </h2>
              <div className="mt-3 overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-neutral-200 bg-neutral-50/70 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-400">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Name</th>
                      <th className="px-4 py-2.5 font-medium">Type</th>
                      <th className="px-4 py-2.5 font-medium">Description</th>
                      <th className="px-4 py-2.5 font-medium">Try value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
                    {queryDefs.map((p) => (
                      <tr key={p.name}>
                        <td className="whitespace-nowrap px-4 py-3 align-top">
                          <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-xs font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white">
                            {p.name}
                          </code>
                          <span className="mt-1 block text-[11px] text-neutral-500 dark:text-neutral-400">
                            {p.required ? 'Required' : 'Optional'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 align-top font-mono text-xs text-neutral-500 dark:text-neutral-400">
                          {p.type}
                        </td>
                        <td className="px-4 py-3 align-top text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-300">
                          {p.description}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <label htmlFor={`query-${endpoint.id}-${p.name}`} className="sr-only">
                            {p.name} query parameter
                          </label>
                          {p.enumValues ? (
                            <select
                              id={`query-${endpoint.id}-${p.name}`}
                              value={queryParams[p.name] ?? ''}
                              onChange={(e) =>
                                setQueryParams((prev) => ({ ...prev, [p.name]: e.target.value }))
                              }
                              className="h-8 w-36 rounded-md border border-neutral-200 bg-neutral-50/70 px-2 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-700 dark:bg-[#171717] dark:text-neutral-100"
                            >
                              <option value="">Any</option>
                              {p.enumValues.map((val) => (
                                <option key={val} value={val}>
                                  {val}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              id={`query-${endpoint.id}-${p.name}`}
                              type="text"
                              value={queryParams[p.name] ?? ''}
                              onChange={(e) =>
                                setQueryParams((prev) => ({ ...prev, [p.name]: e.target.value }))
                              }
                              placeholder={p.example || 'value'}
                              className="h-8 w-36 rounded-md border border-neutral-200 bg-neutral-50/70 px-2.5 font-mono text-xs text-neutral-950 focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-700 dark:bg-[#171717] dark:text-neutral-100"
                            />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Editable JSON Request Body */}
          {hasBody && (
            <section className="mt-10">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
                  Request body
                </h2>
                <span className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
                  application/json
                </span>
              </div>
              <label htmlFor={`body-${endpoint.id}`} className="sr-only">
                JSON request body
              </label>
              <textarea
                id={`body-${endpoint.id}`}
                rows={7}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                spellCheck={false}
                className="mt-3 w-full rounded-xl border border-neutral-200 bg-white p-4 font-mono text-[13px] leading-relaxed text-neutral-950 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#111111] dark:text-neutral-100 dark:focus:border-neutral-600"
              />
            </section>
          )}

          {/* Responses & Expandable Schema */}
          <section className="mt-10">
            <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
              Responses
            </h2>

            <div
              role="tablist"
              aria-label="Response status codes"
              className="mt-3 flex flex-wrap gap-2"
            >
              {endpoint.responses.map((res, idx) => {
                const active = idx === selectedResponseIdx;
                return (
                  <button
                    key={res.status}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setSelectedResponseIdx(idx);
                      setLiveResponse(null);
                    }}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                      active
                        ? getStatusClass(res.status)
                        : 'border-neutral-200 bg-white text-neutral-600 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-400 dark:hover:text-white'
                    }`}
                  >
                    {res.label}
                  </button>
                );
              })}
            </div>

            {selectedResponseDef && (
              <div className="mt-4">
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  {selectedResponseDef.description}
                </p>

                {selectedResponseDef.schema && selectedResponseDef.schema.length > 0 && (
                  <div className="mt-4 rounded-xl border border-neutral-200 bg-white px-4 dark:border-neutral-800 dark:bg-[#111111]">
                    <SchemaTree fields={selectedResponseDef.schema} />
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Previous / Next Navigation */}
          <div className="mt-14 flex items-center justify-between gap-4 border-t border-neutral-200 pt-6 dark:border-neutral-800">
            {prevEndpoint ? (
              <button
                type="button"
                onClick={() => onSelectEndpoint(prevEndpoint.category, prevEndpoint.id)}
                className="inline-flex min-w-0 flex-col items-start rounded-xl px-3 py-2 text-left transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900"
              >
                <span className="text-xs text-neutral-500 dark:text-neutral-400">Previous</span>
                <span className="mt-0.5 inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white">
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{prevEndpoint.title}</span>
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextEndpoint && (
              <button
                type="button"
                onClick={() => onSelectEndpoint(nextEndpoint.category, nextEndpoint.id)}
                className="inline-flex min-w-0 flex-col items-end rounded-xl px-3 py-2 text-right transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900"
              >
                <span className="text-xs text-neutral-500 dark:text-neutral-400">Next</span>
                <span className="mt-0.5 inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white">
                  <span className="truncate">{nextEndpoint.title}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </span>
              </button>
            )}
          </div>
        </article>

        {/* RIGHT COLUMN: Sticky Request Code + Try-It Console + Response */}
        <aside
          aria-label="Request builder and response inspector"
          className="min-w-0 xl:sticky xl:top-20 xl:self-start"
        >
          <div className="space-y-4">
            {/* Language switcher tabs */}
            <div className="flex items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label="Code snippet language"
                className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-100/70 p-0.5 dark:border-neutral-800 dark:bg-[#141414]"
              >
                {SNIPPET_TABS.map((tab) => {
                  const active = language === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setLanguage(tab.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                          : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  onResetSimState();
                  setLiveResponse(null);
                }}
                aria-label="Reset simulated workspace state"
                title="Reset simulated workspace state"
                className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset data</span>
              </button>
            </div>

            {/* Live Request Snippet Card */}
            <CodeBlock
              filename="Request"
              language={activeSnippetLang}
              code={snippetCode}
              className="max-h-[300px]"
            />

            {/* Interactive Try-It Runner */}
            <div className="space-y-2.5 rounded-xl border border-neutral-200 bg-white p-3 dark:border-neutral-800 dark:bg-[#111111]">
              {/* Execution mode toggle */}
              <div className="flex items-center justify-between gap-2">
                <div
                  role="tablist"
                  aria-label="Request execution mode"
                  className="inline-flex items-center gap-0.5 rounded-lg bg-neutral-100 p-0.5 dark:bg-[#1a1a1a]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={executionMode === 'simulator'}
                    onClick={() => onChangeMode('simulator')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      executionMode === 'simulator'
                        ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Simulator</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={executionMode === 'live'}
                    onClick={() => onChangeMode('live')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      executionMode === 'live'
                        ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                    }`}
                  >
                    <Globe className="h-3 w-3" />
                    <span>Live fetch</span>
                  </button>
                </div>

                <span className="truncate font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                  {executionMode === 'live' ? baseUrl.replace(/^https?:\/\//, '') : 'Local state'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {executionMode === 'simulator' ? (
                  <>
                    <label htmlFor={`scenario-${endpoint.id}`} className="sr-only">
                      Simulation scenario
                    </label>
                    <select
                      id={`scenario-${endpoint.id}`}
                      value={scenario}
                      onChange={(e) => setScenario(e.target.value)}
                      className="h-9 flex-1 min-w-[140px] rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 text-xs font-medium text-neutral-800 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-200"
                    >
                      {SCENARIO_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </>
                ) : (
                  <input
                    type="url"
                    aria-label="Live fetch base URL"
                    value={baseUrl}
                    onChange={(e) => onChangeBaseUrl(e.target.value)}
                    placeholder="https://api.example.com"
                    className="h-9 flex-1 min-w-[160px] rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 font-mono text-xs text-neutral-900 focus:border-neutral-400 focus:outline-none dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-100"
                  />
                )}

                <button
                  type="button"
                  onClick={handleSendRequest}
                  disabled={isSending}
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-neutral-950 px-4 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-60 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 whitespace-nowrap shrink-0"
                >
                  <Play className="h-3 w-3 fill-current" />
                  <span>{isSending ? 'Sending…' : 'Send request'}</span>
                </button>
              </div>
            </div>

            {/* Response Inspector Card */}
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]">
              <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 bg-neutral-50/70 px-4 py-2 dark:border-neutral-800 dark:bg-[#161616]">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    Response
                  </span>
                  <span
                    className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${getStatusClass(displayResponseStatus)}`}
                  >
                    {displayResponseStatusLabel}
                  </span>
                  {liveResponse && (
                    <span className="font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
                      {liveResponse.latencyMs}ms
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {liveResponse && (
                    <div className="inline-flex items-center gap-1 text-xs">
                      <button
                        type="button"
                        onClick={() => setResponseTab('body')}
                        className={`rounded px-2 py-0.5 font-medium ${
                          responseTab === 'body'
                            ? 'bg-neutral-200/80 text-neutral-950 dark:bg-neutral-800 dark:text-white'
                            : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                        }`}
                      >
                        Body
                      </button>
                      <button
                        type="button"
                        onClick={() => setResponseTab('headers')}
                        className={`rounded px-2 py-0.5 font-medium ${
                          responseTab === 'headers'
                            ? 'bg-neutral-200/80 text-neutral-950 dark:bg-neutral-800 dark:text-white'
                            : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
                        }`}
                      >
                        Headers
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyResponse}
                    aria-label={copiedResponse ? 'Copied response' : 'Copy response JSON'}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                  >
                    {copiedResponse ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {responseTab === 'headers' && liveResponse ? (
                <div className="max-h-[360px] overflow-y-auto px-4 py-3">
                  {Object.keys(liveResponse.headers).length === 0 ? (
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      No response headers exposed.
                    </p>
                  ) : (
                    <dl className="divide-y divide-neutral-200/70 font-mono text-xs dark:divide-neutral-800/70">
                      {Object.entries(liveResponse.headers).map(([key, value]) => (
                        <div
                          key={key}
                          className="flex flex-col gap-0.5 py-2 sm:flex-row sm:justify-between sm:gap-4"
                        >
                          <dt className="text-neutral-500 dark:text-neutral-400">{key}</dt>
                          <dd className="break-all text-neutral-900 dark:text-neutral-100">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              ) : (
                <div className="max-h-[420px] overflow-y-auto">
                  <CodeBlock
                    borderless
                    hideCopyButton
                    language="json"
                    code={displayResponseJson}
                  />
                </div>
              )}

              {liveResponse && (
                <div className="border-t border-neutral-200/80 bg-neutral-50/50 px-4 py-2 font-mono text-[11px] tabular-nums text-neutral-500 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-400">
                  {liveResponse.mode === 'live'
                    ? `Live fetch · ${liveResponse.statusText}`
                    : `Simulated live · ${liveResponse.headers['x-ratelimit-remaining'] ?? '—'} / ${liveResponse.headers['x-ratelimit-limit'] ?? '—'} quota remaining`}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
