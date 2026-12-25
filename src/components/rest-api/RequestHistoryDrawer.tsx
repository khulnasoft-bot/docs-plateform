import { useMemo, useState } from 'react';
import { Clock, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { HttpMethod, RequestHistoryItem } from '../../types/restApi';
import { MethodBadge } from './MethodBadge';

interface RequestHistoryDrawerProps {
  open: boolean;
  items: RequestHistoryItem[];
  onClose: () => void;
  onReplay: (item: RequestHistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function statusBadgeStyle(status: number): string {
  if (status >= 200 && status < 300) {
    return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300';
  }
  if (status >= 400 && status < 500) {
    return 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300';
  }
  return 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300';
}

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '';
  }
}

export function RequestHistoryDrawer({
  open,
  items,
  onClose,
  onReplay,
  onDelete,
  onClearAll,
}: RequestHistoryDrawerProps) {
  const [query, setQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState<HttpMethod | 'ALL'>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (methodFilter !== 'ALL' && item.method !== methodFilter) return false;
      if (!q) return true;
      return (
        item.path.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        String(item.status).includes(q) ||
        item.method.toLowerCase().includes(q)
      );
    });
  }, [items, query, methodFilter]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Request history"
    >
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-neutral-200 bg-[#fafafa] shadow-2xl dark:border-neutral-800 dark:bg-[#0e0e0e]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
          <div>
            <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
              Request history
            </h2>
            <p className="mt-0.5 text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
              {items.length} saved {items.length === 1 ? 'request' : 'requests'} in localStorage
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-rose-600 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close request history"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter bar */}
        {items.length > 0 && (
          <div className="border-b border-neutral-200/80 px-5 py-3 dark:border-neutral-800/80">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <label htmlFor="history-search-input" className="sr-only">
                Filter request history
              </label>
              <input
                id="history-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by path, status, or method..."
                className="h-8 w-full rounded-md border border-neutral-200 bg-white pl-8 pr-3 text-xs text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-100"
              />
            </div>

            <div className="mt-2 flex items-center gap-1 overflow-x-auto">
              {(['ALL', 'GET', 'POST', 'PATCH', 'DELETE'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={methodFilter === m}
                  onClick={() => setMethodFilter(m)}
                  className={`rounded px-2 py-0.5 font-mono text-[10px] font-medium transition-colors whitespace-nowrap ${
                    methodFilter === m
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                      : 'text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <Clock className="h-6 w-6 text-neutral-400" />
              <p className="mt-3 text-sm font-medium text-neutral-900 dark:text-neutral-100">
                No requests logged yet
              </p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                Send any simulated or live request from an endpoint page to save and replay it here.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-10 text-center text-xs text-neutral-500 dark:text-neutral-400">
              No saved requests match your filter.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {filtered.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-neutral-200 bg-white p-3.5 dark:border-neutral-800 dark:bg-[#141414]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <MethodBadge method={item.method} size="xs" />
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${statusBadgeStyle(item.status)}`}
                      >
                        {item.status === 0 ? 'ERR' : item.status}
                      </span>
                      <span className="font-mono text-[10px] text-neutral-500 dark:text-neutral-400">
                        {item.mode === 'live' ? 'Live' : 'Sim'}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] tabular-nums text-neutral-500 dark:text-neutral-400">
                      {item.latencyMs}ms · {formatTime(item.timestamp)}
                    </span>
                  </div>

                  <p className="mt-2 truncate font-mono text-xs text-neutral-900 dark:text-neutral-100">
                    {item.url}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-neutral-100 pt-2.5 dark:border-neutral-800/80">
                    <button
                      type="button"
                      onClick={() => {
                        onReplay(item);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-950 transition-opacity hover:opacity-75 dark:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Replay request</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`Remove ${item.method} ${item.path} from history`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-rose-600 dark:hover:bg-neutral-800 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
