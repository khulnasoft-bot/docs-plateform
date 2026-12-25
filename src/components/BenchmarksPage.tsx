import { useMemo, useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import { BENCHMARKS, BenchmarkRow } from '../data/docsData';

type SuiteFilter = 'All' | BenchmarkRow['suite'];

export function BenchmarksPage() {
  const [suite, setSuite] = useState<SuiteFilter>('All');
  const [sortBy, setSortBy] = useState<'task' | 'eveScore'>('eveScore');
  const [sortAsc, setSortAsc] = useState(false);

  const rows = useMemo(() => {
    const filtered = BENCHMARKS.filter((row) => suite === 'All' || row.suite === suite);
    return [...filtered].sort((a, b) => {
      const factor = sortAsc ? 1 : -1;
      if (sortBy === 'task') return a.task.localeCompare(b.task) * factor;
      return (a.eveScore - b.eveScore) * factor;
    });
  }, [suite, sortBy, sortAsc]);

  const toggleSort = (col: 'task' | 'eveScore') => {
    if (sortBy === col) {
      setSortAsc((v) => !v);
    } else {
      setSortBy(col);
      setSortAsc(col === 'task');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(2rem,3.5vw,2.75rem)] font-medium tracking-[-0.03em] text-neutral-950 dark:text-white">
          Benchmarks
        </h1>
        <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
          Reference comparison between checkpointed durable execution and conventional stateless
          agent loops across durability, schema safety, and resume overhead.
        </p>
      </div>

      {/* Suite selector */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter benchmark suite"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-neutral-200/60 p-1 dark:bg-neutral-900"
        >
          {(['All', 'Durability', 'Tool Accuracy', 'Latency'] as const).map((item) => {
            const active = suite === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setSuite(item)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {rows.length} reference tasks · illustrative synthetic suite
        </span>
      </div>

      {/* Sortable table with tabular numbers */}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#101010]">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 bg-neutral-50/80 dark:border-neutral-800 dark:bg-[#161616]">
              <th className="px-5 py-3 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                <button
                  type="button"
                  onClick={() => toggleSort('task')}
                  className="inline-flex items-center gap-1.5 hover:text-neutral-950 dark:hover:text-white"
                >
                  <span>Benchmark task</span>
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </button>
              </th>
              <th className="px-5 py-3 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Suite
              </th>
              <th className="px-5 py-3 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Comparison
              </th>
              <th className="px-5 py-3 text-right text-xs font-medium text-neutral-600 dark:text-neutral-400">
                <button
                  type="button"
                  onClick={() => toggleSort('eveScore')}
                  className="inline-flex items-center gap-1.5 hover:text-neutral-950 dark:hover:text-white"
                >
                  <span>eve runtime</span>
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </button>
              </th>
              <th className="px-5 py-3 text-right text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Stateless loop
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800">
            {rows.map((row) => {
              const maxVal = Math.max(row.eveScore, row.statelessLoop, 100);
              const eveWidth = Math.max(4, Math.round((row.eveScore / maxVal) * 100));
              const loopWidth = Math.max(4, Math.round((row.statelessLoop / maxVal) * 100));
              return (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-neutral-50/70 dark:hover:bg-[#151515]"
                >
                  <td className="px-5 py-4 font-medium text-neutral-950 dark:text-white">
                    {row.task}
                  </td>
                  <td className="px-5 py-4 text-xs text-neutral-500 dark:text-neutral-400">
                    {row.suite}
                  </td>
                  <td className="w-56 px-5 py-4">
                    <div className="space-y-1.5" aria-hidden="true">
                      <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800">
                        <div
                          className="h-1.5 rounded-full bg-neutral-900 dark:bg-neutral-100"
                          style={{ width: `${eveWidth}%` }}
                        />
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800">
                        <div
                          className="h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-600"
                          style={{ width: `${loopWidth}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right font-mono text-sm font-medium tabular-nums text-neutral-950 dark:text-white">
                    {row.eveScore}
                    {row.unit === 'ms' ? ' ms' : row.unit}
                  </td>
                  <td className="px-5 py-4 text-right font-mono text-sm tabular-nums text-neutral-500 dark:text-neutral-400">
                    {row.statelessLoop}
                    {row.unit === 'ms' ? ' ms' : row.unit}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
