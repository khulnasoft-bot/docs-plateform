import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, FileText, Hash, Search, X } from 'lucide-react';
import { SEARCHABLE_DOCS } from '../data/docsData';
import { searchDocs } from '../utils/docsUtils';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectDoc: (slug: string, sectionId?: string) => void;
  onToggleTheme: () => void;
}

export function SearchModal({
  open,
  onClose,
  onSelectDoc,
  onToggleTheme,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchDocs(SEARCHABLE_DOCS, query), [query]);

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
        const match = results[activeIndex];
        onSelectDoc(match.slug, match.matchedHeading?.id);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, results, activeIndex, onSelectDoc, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Search documentation"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-[#121212]">
        <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <Search className="h-4 w-4 shrink-0 text-neutral-400" />
          <label htmlFor="docs-search-input" className="sr-only">
            Search documentation
          </label>
          <input
            ref={inputRef}
            id="docs-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documentation, tools, GitHub Pages..."
            className="w-full bg-transparent text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none dark:text-neutral-100"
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

        <div className="max-h-[380px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                No matching docs for “{query}”
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Try searching for “tools”, “dynamic”, “sandbox”, or “workflow”.
              </p>
            </div>
          ) : (
            <ul className="space-y-0.5" role="listbox" aria-label="Search results">
              {results.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li key={item.slug} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onSelectDoc(item.slug, item.matchedHeading?.id);
                        onClose();
                      }}
                      className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'bg-neutral-100 dark:bg-neutral-800/80'
                          : 'hover:bg-neutral-50 dark:hover:bg-neutral-900'
                      }`}
                    >
                      <span className="mt-0.5 text-neutral-400 dark:text-neutral-500">
                        {item.matchedHeading ? (
                          <Hash className="h-4 w-4" />
                        ) : (
                          <FileText className="h-4 w-4" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-neutral-950 dark:text-neutral-100">
                            {item.title}
                          </span>
                          <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                            ·
                          </span>
                          <span className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                            {item.group}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
                          {item.matchedHeading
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
  );
}
