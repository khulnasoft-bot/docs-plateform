import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { INTEGRATIONS, IntegrationEntry } from '../data/docsData';
import { CodeBlock } from './CodeBlock';

type CategoryFilter = 'All' | IntegrationEntry['category'];

export function IntegrationsPage() {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<IntegrationEntry | null>(INTEGRATIONS[0]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INTEGRATIONS.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.packageName.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(2rem,3.5vw,2.75rem)] font-medium tracking-[-0.03em] text-neutral-950 dark:text-white">
          Integrations
        </h1>
        <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
          Connect your agent to messaging channels, MCP servers, OpenAPI specifications, and
          self-hosted runtime adapters.
        </p>
      </div>

      {/* Filter & search bar */}
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter integrations by category"
          className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg bg-neutral-200/60 p-1 dark:bg-neutral-900"
        >
          {(['All', 'Channels', 'MCP & API', 'Runtime'] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <label htmlFor="integrations-search" className="sr-only">
            Filter integrations
          </label>
          <input
            id="integrations-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name or package..."
            className="w-full rounded-lg border border-neutral-200 bg-white py-2 pl-9 pr-3 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#121212] dark:text-neutral-100"
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {filtered.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-neutral-200 bg-white px-6 py-12 text-center dark:border-neutral-800 dark:bg-[#101010]">
              <p className="text-sm font-medium text-neutral-900 dark:text-white">
                No integrations match “{query}”
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
                className="mt-3 text-xs font-medium text-neutral-600 underline hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              >
                Clear filters
              </button>
            </div>
          ) : (
            filtered.map((item) => {
              const isSelected = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className={`flex flex-col justify-between rounded-xl border p-5 text-left transition-colors ${
                    isSelected
                      ? 'border-neutral-900 bg-white dark:border-neutral-300 dark:bg-[#141414]'
                      : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#101010] dark:hover:border-neutral-700'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-medium text-neutral-950 dark:text-white">
                        {item.name}
                      </h2>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-400" />
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                      {item.summary}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate font-mono">{item.packageName}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selected integration snippet inspector */}
        <div className="lg:col-span-5">
          {selected && (
            <div className="sticky top-20 rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#101010]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">
                    {selected.category} · <span className="font-mono">{selected.packageName}</span>
                  </div>
                  <h2 className="mt-1 text-xl font-medium text-neutral-950 dark:text-white">
                    {selected.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Clear selected integration"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                {selected.summary}
              </p>

              <div className="mt-5">
                <div className="mb-2 text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  Configuration snippet
                </div>
                <CodeBlock
                  code={selected.snippet}
                  language={selected.id === 'gh-pages' ? 'yaml' : 'ts'}
                  filename={
                    selected.id === 'gh-pages'
                      ? '.github/workflows/deploy.yml'
                      : `agent/${selected.category === 'Channels' ? 'channels' : 'connections'}/${selected.id}.ts`
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
