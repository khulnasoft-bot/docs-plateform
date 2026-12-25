import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Download,
  FileJson,
  GitBranch,
  Terminal,
  Upload,
} from 'lucide-react';
import { RATE_LIMIT_HEADERS } from '../../data/restApiData';
import { ApiCategory, ApiEndpoint, ApiSubPage } from '../../types/restApi';
import { CodeBlock } from '../CodeBlock';

interface RestApiOverviewProps {
  title?: string;
  description?: string;
  baseUrl: string;
  categories: ApiCategory[];
  endpoints: ApiEndpoint[];
  historyCount: number;
  onSelectEndpoint: (category: string, endpointId: string) => void;
  onSelectPage: (page: ApiSubPage) => void;
  onDownloadOpenApi: () => void;
  onOpenImport: () => void;
  onOpenHistory: () => void;
  onOpenDeploy: () => void;
}

const TOC_ITEMS = [
  { id: 'api-basics', label: 'API basics' },
  { id: 'authentication', label: 'Authentication' },
  { id: 'accessing-team-resources', label: 'Accessing team resources' },
  { id: 'rate-limits', label: 'Rate limits' },
  { id: 'endpoints', label: 'Endpoints' },
];

export function RestApiOverview({
  title = 'Using the REST API',
  description,
  baseUrl,
  categories,
  endpoints,
  historyCount,
  onSelectEndpoint,
  onSelectPage,
  onDownloadOpenApi,
  onOpenImport,
  onOpenHistory,
  onOpenDeploy,
}: RestApiOverviewProps) {
  const [copiedPage, setCopiedPage] = useState(false);

  const handleCopyPage = async () => {
    const md = `# ${title}

Base URL: ${baseUrl}

## Authentication
Authorization: Bearer <TOKEN>

## Categories
${categories.map((c) => `- ${c.name}: ${c.description}`).join('\n')}
`;
    try {
      await navigator.clipboard.writeText(md);
    } catch {
      /* ignore */
    }
    setCopiedPage(true);
    window.setTimeout(() => setCopiedPage(false), 1800);
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex w-full gap-10 xl:gap-14">
      <article className="min-w-0 flex-1 max-w-3xl">
        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          REST API
        </p>

        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-[clamp(2rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
            {title}
          </h1>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenImport}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import OpenAPI</span>
            </button>

            <button
              type="button"
              onClick={handleCopyPage}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white whitespace-nowrap shrink-0"
            >
              {copiedPage ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedPage ? 'Copied' : 'Copy page'}</span>
            </button>
          </div>
        </div>

        <p className="mt-5 text-[15.5px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
          {description ||
            'Interact programmatically with your cloud account using the typed SDK or direct HTTP requests. Deploy new versions of web applications, manage custom domains, inspect logs, provision storage, and tune edge firewall security.'}
        </p>
        <p className="mt-3 text-[15.5px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
          Every endpoint includes editable parameters, multi-language snippets, expandable response
          schemas, persistent request history with replay, and both stateful simulation and live
          HTTPS fetch modes.
        </p>

        {/* API basics */}
        <section id="api-basics" className="mt-12 scroll-mt-20">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
            API basics
          </h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
            The API is exposed as an HTTP/1.1 and HTTP/2 service over SSL. All endpoints live under{' '}
            <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
              {baseUrl}
            </code>{' '}
            and follow standard REST conventions with JSON request and response payloads.
          </p>
        </section>

        {/* Authentication */}
        <section id="authentication" className="mt-10 scroll-mt-20">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
            Authentication
          </h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
            Access Tokens are required to authenticate requests. Include the token in the{' '}
            <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
              Authorization
            </code>{' '}
            HTTP header:
          </p>
          <div className="mt-4">
            <CodeBlock language="bash" code="Authorization: Bearer <TOKEN>" />
          </div>
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
            New to token scoping and pagination? Read the{' '}
            <button
              type="button"
              onClick={() => onSelectPage('getting-started')}
              className="font-medium text-neutral-950 underline underline-offset-2 hover:opacity-75 dark:text-white"
            >
              Getting Started guide
            </button>
            .
          </p>
        </section>

        {/* Accessing team resources */}
        <section id="accessing-team-resources" className="mt-10 scroll-mt-20">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
            Accessing team resources
          </h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
            By default, requests made with a full-account token target your default team. To scope
            any request to another team, append the Team ID as a query parameter:
          </p>
          <div className="mt-4">
            <CodeBlock
              language="bash"
              code={`${baseUrl.replace(/\/+$/, '')}${endpoints[0]?.path ?? '/v6/deployments'}?teamId=[teamID]`}
            />
          </div>
        </section>

        {/* Rate limits */}
        <section id="rate-limits" className="mt-10 scroll-mt-20">
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
            Rate limits
          </h2>
          <p className="mt-3 text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
            Rate limits are communicated on every response via standard HTTP headers. Monitor these
            values and apply exponential backoff whenever you receive a{' '}
            <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] text-neutral-900 dark:bg-neutral-800 dark:text-neutral-100">
              429
            </code>{' '}
            response.
          </p>

          <div className="mt-4 overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50/70 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Header</th>
                  <th className="px-4 py-2.5 font-medium">Type</th>
                  <th className="px-4 py-2.5 font-medium">Description</th>
                  <th className="px-4 py-2.5 text-right font-medium">Example</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
                {RATE_LIMIT_HEADERS.map((item) => (
                  <tr key={item.header}>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-neutral-950 dark:text-white">
                      {item.header}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                      {item.type}
                    </td>
                    <td className="px-4 py-3 text-[13px] text-neutral-600 dark:text-neutral-300">
                      {item.description}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                      {item.example}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Endpoints directory grid */}
        <section id="endpoints" className="mt-12 scroll-mt-20">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
              Endpoints
            </h2>
            <span className="text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
              {categories.length} categories · {endpoints.length} endpoints
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {categories.map((category) => {
              const catEndpoints = endpoints.filter((ep) => ep.category === category.id);
              const first = catEndpoints[0];
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => first && onSelectEndpoint(category.id, first.id)}
                  className="group flex flex-col items-start rounded-xl border border-neutral-200 bg-white p-4 text-left transition-colors hover:border-neutral-300 hover:bg-neutral-50/70 dark:border-neutral-800 dark:bg-[#111111] dark:hover:border-neutral-700 dark:hover:bg-[#161616]"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-neutral-950 dark:text-white">
                      {category.name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                      {catEndpoints.length} {catEndpoints.length === 1 ? 'endpoint' : 'endpoints'}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {category.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Bottom Prev/Next navigation */}
        <div className="mt-14 flex items-center justify-end border-t border-neutral-200 pt-6 dark:border-neutral-800">
          <button
            type="button"
            onClick={() => onSelectPage('getting-started')}
            className="group inline-flex flex-col items-end rounded-xl px-3 py-2 text-right transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900"
          >
            <span className="text-xs text-neutral-500 dark:text-neutral-400">Next</span>
            <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white">
              Getting Started
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
        </div>
      </article>

      {/* Right Rail: On this page + Page actions */}
      <aside aria-label="On this page" className="hidden w-56 shrink-0 xl:block">
        <div className="sticky top-20 space-y-6">
          <div>
            <p className="text-xs font-semibold text-neutral-950 dark:text-white">On this page</p>
            <ul className="mt-3 space-y-2 border-l border-neutral-200 dark:border-neutral-800">
              {TOC_ITEMS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="-ml-px block w-full border-l border-transparent pl-3 text-left text-[13px] text-neutral-600 transition-colors hover:border-neutral-950 hover:text-neutral-950 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 border-t border-neutral-200 pt-5 text-[13px] dark:border-neutral-800">
            <button
              type="button"
              onClick={onOpenImport}
              className="flex w-full items-center gap-2 text-left text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" />
              <span>Import OpenAPI JSON</span>
            </button>

            <button
              type="button"
              onClick={onDownloadOpenApi}
              className="flex w-full items-center gap-2 text-left text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            >
              <FileJson className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Export OpenAPI 3.1</span>
              <Download className="ml-auto h-3 w-3 shrink-0 opacity-60" />
            </button>

            <button
              type="button"
              onClick={onOpenHistory}
              className="flex w-full items-center gap-2 text-left text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white tabular-nums"
            >
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>Request history ({historyCount})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const first = endpoints[0];
                if (first) onSelectEndpoint(first.category, first.id);
              }}
              className="flex w-full items-center gap-2 text-left text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            >
              <Terminal className="h-3.5 w-3.5 shrink-0" />
              <span>Try live endpoints</span>
            </button>

            <button
              type="button"
              onClick={onOpenDeploy}
              className="flex w-full items-center gap-2 text-left text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
            >
              <GitBranch className="h-3.5 w-3.5 shrink-0" />
              <span>GitHub Pages deploy</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
