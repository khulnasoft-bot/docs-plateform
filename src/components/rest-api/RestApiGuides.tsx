import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { ERROR_CODES } from '../../data/restApiData';
import { ApiSubPage, REST_API_BASE_URL } from '../../types/restApi';
import { CodeBlock } from '../CodeBlock';

interface RestApiGuideProps {
  page: Exclude<ApiSubPage, 'overview'>;
  onSelectPage: (page: ApiSubPage) => void;
  onSelectEndpoint: (category: string, endpointId: string) => void;
}

export function RestApiGuides({ page, onSelectPage, onSelectEndpoint }: RestApiGuideProps) {
  const [errorQuery, setErrorQuery] = useState('');
  const [errorCategory, setErrorCategory] = useState<'all' | '4xx' | '5xx'>('all');

  const filteredErrors = useMemo(() => {
    const q = errorQuery.trim().toLowerCase();
    return ERROR_CODES.filter((item) => {
      if (errorCategory !== 'all' && item.category !== errorCategory) return false;
      if (!q) return true;
      return (
        String(item.status).includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.resolution.toLowerCase().includes(q)
      );
    });
  }, [errorQuery, errorCategory]);

  if (page === 'getting-started') {
    return (
      <article className="max-w-3xl">
        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          REST API / Getting Started
        </p>
        <h1 className="mt-2 text-[clamp(2rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
          Getting Started
        </h1>
        <p className="mt-4 text-[15.5px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
          Authenticate with a scoped access token, make your first HTTPS call, and paginate cleanly
          through projects, deployments, and environment variables.
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-neutral-950 dark:text-white">
            1. Make your first request
          </h2>
          <p className="mt-2 text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
            Pass your token in the <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] dark:bg-neutral-800">Authorization</code> header.
            Replace <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] dark:bg-neutral-800">YOUR_TOKEN</code> with an active Bearer token:
          </p>
          <div className="mt-4">
            <CodeBlock
              language="bash"
              code={`curl -X GET "${REST_API_BASE_URL}/v10/projects?limit=20" \\\n  -H "Authorization: Bearer YOUR_TOKEN"`}
            />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-neutral-950 dark:text-white">
            2. Paginate large collections
          </h2>
          <p className="mt-2 text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
            Collection endpoints return a <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] dark:bg-neutral-800">pagination</code> object containing a cursor timestamp in <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] dark:bg-neutral-800">next</code>. Keep requesting until <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] dark:bg-neutral-800">next</code> is <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] dark:bg-neutral-800">null</code>:
          </p>
          <div className="mt-4">
            <CodeBlock
              language="ts"
              filename="listAllProjects.ts"
              code={`async function listAllProjects(token: string) {\n  const all = [];\n  let until: number | null = null;\n\n  do {\n    const params = new URLSearchParams({ limit: "100" });\n    if (until) params.set("from", String(until));\n\n    const res = await fetch(\`${REST_API_BASE_URL}/v10/projects?\${params}\`, {\n      headers: { Authorization: \`Bearer \${token}\` },\n    });\n    const page = await res.json();\n    all.push(...page.projects);\n    until = page.pagination.next;\n  } while (until !== null);\n\n  return all;\n}`}
            />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-neutral-950 dark:text-white">
            3. Automatic GitHub Pages deployment
          </h2>
          <p className="mt-2 text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
            This API reference uses hash routing (<code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] dark:bg-neutral-800">#/rest-api/...</code>) and ships with a GitHub Actions workflow that builds and publishes automatically whenever you push to <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] dark:bg-neutral-800">main</code>.
          </p>
          <button
            type="button"
            onClick={() => onSelectEndpoint('projects', 'list-projects')}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-neutral-950 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            <span>Open interactive Projects endpoint</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>

        <div className="mt-14 flex items-center justify-between border-t border-neutral-200 pt-6 dark:border-neutral-800">
          <button
            type="button"
            onClick={() => onSelectPage('overview')}
            className="inline-flex flex-col items-start rounded-xl px-3 py-2 text-left hover:bg-neutral-100 dark:hover:bg-neutral-900"
          >
            <span className="text-xs text-neutral-500">Previous</span>
            <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
              REST API Overview
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('errors')}
            className="inline-flex flex-col items-end rounded-xl px-3 py-2 text-right hover:bg-neutral-100 dark:hover:bg-neutral-900"
          >
            <span className="text-xs text-neutral-500">Next</span>
            <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white">
              Errors
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </article>
    );
  }

  if (page === 'errors') {
    return (
      <article className="max-w-4xl">
        <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
          REST API / Errors
        </p>
        <h1 className="mt-2 text-[clamp(2rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
          Errors
        </h1>
        <p className="mt-4 max-w-2xl text-[15.5px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
          Failed requests return a consistent JSON envelope containing a machine-readable error{' '}
          <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] dark:bg-neutral-800">code</code>{' '}
          and human-readable{' '}
          <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-[13px] dark:bg-neutral-800">message</code>.
        </p>

        <div className="mt-6 max-w-2xl">
          <CodeBlock
            language="json"
            filename="Error response envelope"
            code={`{\n  "error": {\n    "code": "not_found",\n    "message": "Project not found."\n  }\n}`}
          />
        </div>

        <section className="mt-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-semibold text-neutral-950 dark:text-white">
              HTTP Status Codes
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                <label htmlFor="error-table-search" className="sr-only">
                  Filter error codes
                </label>
                <input
                  id="error-table-search"
                  type="text"
                  value={errorQuery}
                  onChange={(e) => setErrorQuery(e.target.value)}
                  placeholder="Filter status or code..."
                  className="h-9 rounded-lg border border-neutral-200 bg-white pl-8 pr-3 text-xs text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-100"
                />
              </div>

              <div
                role="group"
                aria-label="Filter error category"
                className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 dark:border-neutral-800 dark:bg-[#141414]"
              >
                {(['all', '4xx', '5xx'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={errorCategory === cat}
                    onClick={() => setErrorCategory(cat)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      errorCategory === cat
                        ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                    }`}
                  >
                    {cat === 'all' ? 'All' : `${cat} errors`}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50/70 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-400">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium">Code</th>
                  <th className="px-4 py-2.5 font-medium">Summary</th>
                  <th className="px-4 py-2.5 font-medium">Recommended action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
                {filteredErrors.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-neutral-500">
                      No status codes match “{errorQuery}”.
                    </td>
                  </tr>
                ) : (
                  filteredErrors.map((err) => (
                    <tr key={err.status}>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold tabular-nums text-neutral-950 dark:text-white">
                        {err.status}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-neutral-700 dark:text-neutral-300">
                        {err.code}
                      </td>
                      <td className="px-4 py-3 text-[13px] text-neutral-600 dark:text-neutral-300">
                        {err.summary}
                      </td>
                      <td className="px-4 py-3 text-[13px] text-neutral-500 dark:text-neutral-400">
                        {err.resolution}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-14 flex items-center justify-between border-t border-neutral-200 pt-6 dark:border-neutral-800">
          <button
            type="button"
            onClick={() => onSelectPage('getting-started')}
            className="inline-flex flex-col items-start rounded-xl px-3 py-2 text-left hover:bg-neutral-100 dark:hover:bg-neutral-900"
          >
            <span className="text-xs text-neutral-500">Previous</span>
            <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
              Getting Started
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectPage('sdk')}
            className="inline-flex flex-col items-end rounded-xl px-3 py-2 text-right hover:bg-neutral-100 dark:hover:bg-neutral-900"
          >
            <span className="text-xs text-neutral-500">Next</span>
            <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white">
              REST SDK
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </article>
    );
  }

  // SDK guide
  return (
    <article className="max-w-3xl">
      <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
        REST API / SDK
      </p>
      <h1 className="mt-2 text-[clamp(2rem,3.4vw,2.75rem)] font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
        Typed REST SDK
      </h1>
      <p className="mt-4 text-[15.5px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
        Use the official typed TypeScript SDK for full autocomplete across every project,
        deployment, domain, and environment variable endpoint.
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">Install</h2>
        <div className="mt-3">
          <CodeBlock language="bash" code="npm install @vercel/sdk" />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
          Initialize client and list projects
        </h2>
        <div className="mt-3">
          <CodeBlock
            language="ts"
            filename="sdk-example.ts"
            code={`import { Vercel } from "@vercel/sdk";\n\nconst vercel = new Vercel({\n  bearerToken: process.env.VERCEL_TOKEN,\n});\n\nconst result = await vercel.projects.getProjects({\n  teamId: "team_nLlpyC6REAqxydlFKbrMDlud",\n  limit: "20",\n});\n\nconsole.log(result.projects);`}
          />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-neutral-950 dark:text-white">
          Create a production deployment
        </h2>
        <div className="mt-3">
          <CodeBlock
            language="ts"
            filename="deploy.ts"
            code={`const deployment = await vercel.deployments.createDeployment({\n  requestBody: {\n    name: "web-docs-portal",\n    target: "production",\n    meta: {\n      githubCommitRef: "main",\n    },\n  },\n});\n\nconsole.log(deployment.url);`}
          />
        </div>
      </section>

      <div className="mt-14 flex items-center justify-between border-t border-neutral-200 pt-6 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => onSelectPage('errors')}
          className="inline-flex flex-col items-start rounded-xl px-3 py-2 text-left hover:bg-neutral-100 dark:hover:bg-neutral-900"
        >
          <span className="text-xs text-neutral-500">Previous</span>
          <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white">
            <ArrowLeft className="h-3.5 w-3.5" />
            Errors
          </span>
        </button>
        <button
          type="button"
          onClick={() => onSelectEndpoint('projects', 'list-projects')}
          className="inline-flex flex-col items-end rounded-xl px-3 py-2 text-right hover:bg-neutral-100 dark:hover:bg-neutral-900"
        >
          <span className="text-xs text-neutral-500">Next</span>
          <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white">
            Projects: Retrieve a list of projects
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>
    </article>
  );
}
