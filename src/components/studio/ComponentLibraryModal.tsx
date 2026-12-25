import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  Check,
  Copy,
  Monitor,
  Moon,
  Replace,
  Search,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import {
  STUDIO_COMPONENTS,
  STUDIO_COMPONENT_CATEGORIES,
  StudioComponentCategory,
  StudioComponentTemplate,
} from '../../data/studioComponents';
import {
  StudioComponentInsertPosition,
  StudioPreviewTheme,
  assemblePreviewHtml,
  filterStudioComponents,
} from '../../utils/studioCompiler';

interface ComponentLibraryModalProps {
  isOpen: boolean;
  initialComponentId?: string | null;
  defaultPreviewTheme: StudioPreviewTheme;
  designMd?: string;
  onClose: () => void;
  onInsert: (component: StudioComponentTemplate, position: StudioComponentInsertPosition) => void;
}

const DESKTOP_PREVIEW_WIDTH = 1120;
const PREVIEW_STAGE_HEIGHT = 430;

export function ComponentLibraryModal({
  isOpen,
  initialComponentId,
  defaultPreviewTheme,
  designMd,
  onClose,
  onInsert,
}: ComponentLibraryModalProps) {
  const [category, setCategory] = useState<StudioComponentCategory>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(STUDIO_COMPONENTS[0].id);
  const [previewTheme, setPreviewTheme] = useState<StudioPreviewTheme>(defaultPreviewTheme);
  const [previewWidth, setPreviewWidth] = useState<'desktop' | 'mobile'>('desktop');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(720);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPreviewTheme(defaultPreviewTheme);
  }, [defaultPreviewTheme, isOpen]);

  useEffect(() => {
    if (isOpen && initialComponentId) {
      setSelectedId(initialComponentId);
      setCategory('All');
      setQuery('');
    }
  }, [isOpen, initialComponentId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !stageRef.current) return;
    const el = stageRef.current;
    const updateWidth = () => {
      if (el.clientWidth > 0) setContainerWidth(el.clientWidth);
    };
    updateWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isOpen]);

  const filteredComponents = useMemo(
    () => filterStudioComponents(STUDIO_COMPONENTS, category, query),
    [category, query],
  );

  const selected = useMemo(() => {
    return (
      filteredComponents.find((c) => c.id === selectedId) ??
      filteredComponents[0] ??
      STUDIO_COMPONENTS.find((c) => c.id === selectedId) ??
      STUDIO_COMPONENTS[0]
    );
  }, [filteredComponents, selectedId]);

  const previewCompiled = useMemo(() => {
    return assemblePreviewHtml({
      title: selected.name,
      html: `<div class="min-h-screen bg-white dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100">\n${selected.html}\n</div>`,
      css: selected.css,
      js: selected.js,
      theme: previewTheme,
      designMd,
    });
  }, [selected, previewTheme, designMd]);

  if (!isOpen) return null;

  const topInsertPosition: StudioComponentInsertPosition =
    selected.category === 'Hero' ? 'after-header' : 'prepend';
  const topInsertLabel =
    selected.category === 'Hero' ? 'Insert Below Header' : 'Insert at Top';

  const desktopScale = Math.min(1, Math.max(0.35, containerWidth / DESKTOP_PREVIEW_WIDTH));

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(selected.html);
      setCopiedId(selected.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      /* ignore clipboard error */
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/60 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="component-library-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-[#101010]">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-3.5 dark:border-neutral-800">
          <div className="min-w-0">
            <h2
              id="component-library-title"
              className="text-sm font-semibold tracking-tight text-neutral-950 dark:text-white"
            >
              UI Component Library
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {STUDIO_COMPONENTS.length} zero-CDN reusable sections · preview live and insert into your app
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
              <label htmlFor="component-library-search" className="sr-only">
                Filter component templates
              </label>
              <input
                id="component-library-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter components..."
                className="h-8 w-48 rounded-lg border border-neutral-200 bg-neutral-50 pl-8 pr-3 text-xs text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white focus:outline-none sm:w-56 dark:border-neutral-800 dark:bg-[#151515] dark:text-white dark:focus:border-neutral-600"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close component library"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Two-pane Workspace */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
          {/* Left Category + Component List */}
          <div className="flex min-h-0 flex-col border-b border-neutral-200 lg:col-span-4 lg:border-b-0 lg:border-r dark:border-neutral-800">
            <div className="flex flex-wrap gap-1 border-b border-neutral-200 p-3 dark:border-neutral-800">
              {STUDIO_COMPONENT_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950'
                        : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 space-y-1.5 overflow-y-auto p-3 max-h-[220px] lg:max-h-none">
              {filteredComponents.length === 0 ? (
                <div className="rounded-xl border border-dashed border-neutral-200 p-6 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                  No components match &ldquo;{query}&rdquo;.
                </div>
              ) : (
                filteredComponents.map((comp) => {
                  const isSelected = selected.id === comp.id;
                  return (
                    <button
                      key={comp.id}
                      type="button"
                      onClick={() => setSelectedId(comp.id)}
                      className={`w-full rounded-xl border p-3 text-left transition-colors ${
                        isSelected
                          ? 'border-neutral-900 bg-neutral-50 dark:border-neutral-200 dark:bg-[#181818]'
                          : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-neutral-950 dark:text-white">
                          {comp.name}
                        </span>
                        <span className="shrink-0 text-[10px] font-medium text-neutral-500 dark:text-neutral-400">
                          {comp.category}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                        {comp.summary}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Live Preview Pane */}
          <div className="flex min-h-0 flex-col bg-neutral-100/70 lg:col-span-8 dark:bg-[#080808]">
            {/* Preview Subheader */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-white px-4 py-2.5 dark:border-neutral-800 dark:bg-[#101010]">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="truncate font-semibold text-neutral-950 dark:text-white">
                    {selected.name}
                  </span>
                  <span aria-hidden="true" className="text-neutral-400">
                    ·
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
                    {previewCompiled.metrics.compileMs} ms · {previewCompiled.metrics.kbLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <div
                  role="group"
                  aria-label="Component preview width"
                  className="inline-flex items-center rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-900"
                >
                  <button
                    type="button"
                    aria-label="Desktop component preview"
                    aria-pressed={previewWidth === 'desktop'}
                    onClick={() => setPreviewWidth('desktop')}
                    className={`inline-flex h-6 w-7 items-center justify-center rounded-md transition-colors ${
                      previewWidth === 'desktop'
                        ? 'bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-500 hover:text-neutral-950 dark:text-neutral-400'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Mobile component preview"
                    aria-pressed={previewWidth === 'mobile'}
                    onClick={() => setPreviewWidth('mobile')}
                    className={`inline-flex h-6 w-7 items-center justify-center rounded-md transition-colors ${
                      previewWidth === 'mobile'
                        ? 'bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-500 hover:text-neutral-950 dark:text-neutral-400'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                  aria-label={`Switch preview to ${previewTheme === 'dark' ? 'light' : 'dark'} mode`}
                  className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 whitespace-nowrap"
                >
                  {previewTheme === 'dark' ? (
                    <Sun className="h-3 w-3" />
                  ) : (
                    <Moon className="h-3 w-3" />
                  )}
                  <span>{previewTheme === 'dark' ? 'Dark' : 'Light'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopySnippet}
                  className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 whitespace-nowrap"
                >
                  {copiedId === selected.id ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{copiedId === selected.id ? 'Copied' : 'Copy Snippet'}</span>
                </button>
              </div>
            </div>

            {/* Live Isolated Iframe */}
            <div className="flex flex-1 items-start justify-center overflow-auto p-3 sm:p-4">
              <div
                ref={stageRef}
                className={`${
                  previewWidth === 'mobile' ? 'w-[390px] max-w-full' : 'w-full'
                } overflow-hidden rounded-xl border border-neutral-200 shadow-xs transition-colors duration-150 dark:border-neutral-800 ${
                  previewTheme === 'dark' ? 'bg-[#0a0a0a]' : 'bg-white'
                }`}
                style={{ height: `${PREVIEW_STAGE_HEIGHT}px` }}
              >
                {previewWidth === 'desktop' ? (
                  <iframe
                    title={`${selected.name} live component preview`}
                    sandbox="allow-scripts"
                    srcDoc={previewCompiled.documentHtml}
                    className="border-0 bg-transparent"
                    style={{
                      width: `${DESKTOP_PREVIEW_WIDTH}px`,
                      height: `${Math.round(PREVIEW_STAGE_HEIGHT / desktopScale)}px`,
                      transform: `scale(${desktopScale})`,
                      transformOrigin: 'top left',
                    }}
                  />
                ) : (
                  <iframe
                    title={`${selected.name} live component preview`}
                    sandbox="allow-scripts"
                    srcDoc={previewCompiled.documentHtml}
                    className="h-full w-full border-0 bg-transparent"
                  />
                )}
              </div>
            </div>

            {/* Insertion Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-neutral-200 bg-white px-4 py-3 dark:border-neutral-800 dark:bg-[#101010]">
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Inserts scoped HTML{selected.js ? ' & interactive JS' : ''} directly into your active workspace.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onInsert(selected, 'replace');
                    onClose();
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 whitespace-nowrap"
                >
                  <Replace className="h-3.5 w-3.5" />
                  <span>Replace Canvas</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onInsert(selected, topInsertPosition);
                    onClose();
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap"
                >
                  <ArrowUpToLine className="h-3.5 w-3.5" />
                  <span>{topInsertLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onInsert(selected, 'append');
                    onClose();
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-neutral-950 px-3.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 whitespace-nowrap"
                >
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                  <span>Append Section</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
