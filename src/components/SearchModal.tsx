import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, FileText, Hash, Search, Sparkles, Terminal, X } from 'lucide-react';
import { CLI_COMMANDS, filterCliCommands } from '../data/cliData';
import { SEARCHABLE_DOCS } from '../data/docsData';
import { API_ENDPOINTS } from '../data/restApiData';
import { searchDocs } from '../utils/docsUtils';
import { filterApiEndpoints } from '../utils/restApiUtils';
import { HttpMethod } from '../types/restApi';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectDoc: (slug: string, sectionId?: string) => void;
  onSelectApiEndpoint: (category: string, endpointId: string) => void;
  onSelectCliCommand: (commandId?: string) => void;
  onAskAgent: (prompt?: string) => void;
  onToggleTheme: () => void;
}

type UnifiedSearchEntry =
  | {
      kind: 'doc';
      key: string;
      slug: string;
      title: string;
      group: string;
      description: string;
      matchedHeading?: { id: string; text: string };
    }
  | {
      kind: 'api';
      key: string;
      category: string;
      endpointId: string;
      method: HttpMethod;
      path: string;
      title: string;
      description: string;
    }
  | {
      kind: 'cli';
      key: string;
      commandId: string;
      name: string;
      usage: string;
      description: string;
    };

const METHOD_BADGE_CLASSES: Record<HttpMethod, string> = {
  GET: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  POST: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  PATCH: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  PUT: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  DELETE: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
};

export function SearchModal({
  open,
  onClose,
  onSelectDoc,
  onSelectApiEndpoint,
  onSelectCliCommand,
  onAskAgent,
  onToggleTheme,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo<UnifiedSearchEntry[]>(() => {
    const docMatches: UnifiedSearchEntry[] = searchDocs(SEARCHABLE_DOCS, query)
      .slice(0, query.trim() ? 6 : 4)
      .map((item) => ({
        kind: 'doc',
        key: `doc-${item.slug}`,
        slug: item.slug,
        title: item.title,
        group: item.group,
        description: item.description,
        matchedHeading: item.matchedHeading,
      }));

    const apiMatches: UnifiedSearchEntry[] = filterApiEndpoints(API_ENDPOINTS, query, 'ALL')
      .slice(0, query.trim() ? 6 : 4)
      .map((ep) => ({
        kind: 'api',
        key: `api-${ep.id}`,
        category: ep.category,
        endpointId: ep.id,
        method: ep.method,
        path: ep.path,
        title: ep.title,
        description: ep.summary,
      }));

    const cliMatches: UnifiedSearchEntry[] = filterCliCommands(CLI_COMMANDS, query)
      .slice(0, query.trim() ? 5 : 3)
      .map((cmd) => ({
        kind: 'cli',
        key: `cli-${cmd.id}`,
        commandId: cmd.id,
        name: cmd.name,
        usage: cmd.usage,
        description: cmd.summary,
      }));

    return [...cliMatches, ...apiMatches, ...docMatches];
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const openEntry = (entry: UnifiedSearchEntry) => {
    if (entry.kind === 'cli') {
      onSelectCliCommand(entry.commandId);
    } else if (entry.kind === 'api') {
      onSelectApiEndpoint(entry.category, entry.endpointId);
    } else {
      onSelectDoc(entry.slug, entry.matchedHeading?.id);
    }
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length === 0 ? 0 : (prev - 1 + results.length) % results.length,
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        openEntry(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, results, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Search documentation and REST API"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-[#121212]">
        <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <Search className="h-4 w-4 shrink-0 text-neutral-400" />
          <label htmlFor="docs-search-input" className="sr-only">
            Search documentation and API endpoints
          </label>
          <input
            ref={inputRef}
            id="docs-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search endpoints (/v10/projects), docs, tools..."
            className="w-full bg-transparent text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus-visible:outline-none dark:text-neutral-100"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[400px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                No matching docs or endpoints for “{query}”
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Try searching for “projects”, “deployments”, “DELETE”, or “workflow”.
              </p>
            </div>
          ) : (
            <ul className="space-y-0.5" role="listbox" aria-label="Search results">
              {results.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.key} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => openEntry(item)}
                      className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-neutral-100 dark:bg-neutral-800/80'
                          : 'hover:bg-neutral-50 dark:hover:bg-neutral-900'
                      }`}
                    >
                      {item.kind === 'api' ? (
                        <span
                          className={`mt-0.5 inline-flex w-14 shrink-0 justify-center rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide ${METHOD_BADGE_CLASSES[item.method]}`}
                        >
                          {item.method}
                        </span>
                      ) : item.kind === 'cli' ? (
                        <span className="mt-0.5 inline-flex w-14 shrink-0 items-center justify-center gap-1 rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                          <Terminal className="h-3 w-3" />
                          <span>CLI</span>
                        </span>
                      ) : (
                        <span className="mt-0.5 flex w-14 shrink-0 justify-center text-neutral-400 dark:text-neutral-500">
                          {item.matchedHeading ? (
                            <Hash className="h-4 w-4" />
                          ) : (
                            <FileText className="h-4 w-4" />
                          )}
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-neutral-950 dark:text-neutral-100">
                            {item.kind === 'cli' ? item.name : item.title}
                          </span>
                          <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                            ·
                          </span>
                          <span className="truncate font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                            {item.kind === 'api'
                              ? item.path
                              : item.kind === 'cli'
                                ? item.usage
                                : item.group}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
                          {item.kind === 'doc' && item.matchedHeading
                            ? `Jump to section: ${item.matchedHeading.text}`
                            : item.description}
                        </p>
                      </div>
                      <ArrowRight
                        className={`mt-1 h-3.5 w-3.5 shrink-0 transition-opacity ${
                          isActive ? 'opacity-100 text-neutral-600 dark:text-neutral-300' : 'opacity-0'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-neutral-200 bg-neutral-50/70 px-4 py-2.5 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-[#0e0e0e] dark:text-neutral-400">
          <div className="flex items-center gap-3">
            <span>↑↓ navigate</span>
            <span>↵ open</span>
            <span>esc close</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const prompt = query.trim() || undefined;
                onClose();
                onAskAgent(prompt);
              }}
              className="inline-flex items-center gap-1 font-medium text-neutral-900 transition-colors hover:text-neutral-600 dark:text-neutral-100 dark:hover:text-neutral-300"
            >
              <Sparkles className="h-3 w-3" />
              <span>Ask AI</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleTheme();
                onClose();
              }}
              className="font-medium text-neutral-700 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
            >
              Switch theme
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
