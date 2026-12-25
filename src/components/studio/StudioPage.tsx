import { FormEvent, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Layers,
  LayoutGrid,
  Loader2,
  Monitor,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  Tablet,
  Trash2,
  Undo2,
} from 'lucide-react';
import { STUDIO_TEMPLATES } from '../../data/studioTemplates';
import { DESIGN_SYSTEM_PRESETS } from '../../data/designSystemPresets';
import {
  STUDIO_COMPONENTS,
  STUDIO_COMPONENT_CATEGORIES,
  StudioComponentCategory,
  StudioComponentTemplate,
} from '../../data/studioComponents';
import {
  formatDesignMdForAiPrompt,
  parseDesignMd,
} from '../../utils/designSystemMd';
import {
  StudioBlueprint,
  StudioComponentInsertPosition,
  StudioPreviewTheme,
  StudioProjectSnapshot,
  StudioStylePreset,
  StudioViewport,
  assemblePreviewHtml,
  exportAsReactComponent,
  extractGeneratedAppFromResponse,
  filterStudioComponents,
  insertComponentIntoApp,
} from '../../utils/studioCompiler';
import { ComponentLibraryModal } from './ComponentLibraryModal';
import { DesignSystemModal } from './DesignSystemModal';

const STORAGE_KEY = 'udr_studio_projects_v1';
const MAX_SAVED_PROJECTS = 15;

type StudioPaneMode = 'split' | 'preview' | 'code';
type StudioCodeTab = 'html' | 'css' | 'js' | 'tsx' | 'design';

function loadSavedProjects(): StudioProjectSnapshot[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (p): p is StudioProjectSnapshot =>
          Boolean(p) &&
          typeof p.id === 'string' &&
          typeof p.title === 'string' &&
          typeof p.html === 'string',
      )
      .slice(0, MAX_SAVED_PROJECTS);
  } catch {
    return [];
  }
}

function saveProjectsToStorage(projects: StudioProjectSnapshot[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects.slice(0, MAX_SAVED_PROJECTS)));
  } catch {
    /* ignore quota errors */
  }
}

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

const PRESETS: { id: StudioStylePreset; label: string }[] = [
  { id: 'minimal', label: 'Minimal' },
  { id: 'console', label: 'Console' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'storefront', label: 'Storefront' },
];

interface StudioPageProps {
  portalIsDark: boolean;
}

export function StudioPage({ portalIsDark }: StudioPageProps) {
  const starter = STUDIO_TEMPLATES[0];

  const [title, setTitle] = useState(starter.title);
  const [prompt, setPrompt] = useState(starter.prompt);
  const [preset, setPreset] = useState<StudioStylePreset>(starter.preset);
  const [previewTheme, setPreviewTheme] = useState<StudioPreviewTheme>(portalIsDark ? 'dark' : 'light');
  const [viewport, setViewport] = useState<StudioViewport>('desktop');
  const [paneMode, setPaneMode] = useState<StudioPaneMode>('split');
  const [codeTab, setCodeTab] = useState<StudioCodeTab>('html');
  const [refineExisting, setRefineExisting] = useState(false);

  const [htmlCode, setHtmlCode] = useState(starter.html);
  const [cssCode, setCssCode] = useState(starter.css);
  const [jsCode, setJsCode] = useState(starter.js);
  const [designMd, setDesignMd] = useState(DESIGN_SYSTEM_PRESETS[0].markdown);
  const [applyDesignTokens, setApplyDesignTokens] = useState(true);

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamElapsedMs, setStreamElapsedMs] = useState<number | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [libraryTab, setLibraryTab] = useState<'blueprints' | 'components'>('blueprints');
  const [componentCategory, setComponentCategory] = useState<StudioComponentCategory>('All');
  const [componentQuery, setComponentQuery] = useState('');
  const [componentModalOpen, setComponentModalOpen] = useState(false);
  const [componentModalInitialId, setComponentModalInitialId] = useState<string | null>(null);
  const [designModalOpen, setDesignModalOpen] = useState(false);
  const [recentInsertedId, setRecentInsertedId] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<
    Array<{ title: string; html: string; css: string; js: string; designMd: string }>
  >([]);

  const [savedProjects, setSavedProjects] = useState<StudioProjectSnapshot[]>(() =>
    typeof window !== 'undefined' ? loadSavedProjects() : [],
  );

  const abortRef = useRef<AbortController | null>(null);
  const streamBufferRef = useRef('');
  const flushTimerRef = useRef<number | null>(null);

  // Sync initial theme preference if user hasn't manually overridden during session
  useEffect(() => {
    setPreviewTheme(portalIsDark ? 'dark' : 'light');
  }, [portalIsDark]);

  useEffect(() => {
    saveProjectsToStorage(savedProjects);
  }, [savedProjects]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (flushTimerRef.current) window.clearTimeout(flushTimerRef.current);
    };
  }, []);

  // Defer live compilation slightly so manual code editing stays 60fps
  const deferredHtml = useDeferredValue(htmlCode);
  const deferredCss = useDeferredValue(cssCode);
  const deferredJs = useDeferredValue(jsCode);
  const deferredTitle = useDeferredValue(title);
  const deferredDesignMd = useDeferredValue(designMd);

  const parsedDesign = useMemo(() => parseDesignMd(deferredDesignMd), [deferredDesignMd]);

  const compiled = useMemo(
    () =>
      assemblePreviewHtml({
        title: deferredTitle,
        html: deferredHtml,
        css: deferredCss,
        js: deferredJs,
        theme: previewTheme,
        designMd: applyDesignTokens ? deferredDesignMd : undefined,
      }),
    [deferredTitle, deferredHtml, deferredCss, deferredJs, previewTheme, applyDesignTokens, deferredDesignMd],
  );

  const reactTsx = useMemo(
    () => exportAsReactComponent(title, htmlCode, cssCode),
    [title, htmlCode, cssCode],
  );

  const filteredSidebarComponents = useMemo(
    () => filterStudioComponents(STUDIO_COMPONENTS, componentCategory, componentQuery),
    [componentCategory, componentQuery],
  );

  const pushUndoSnapshot = () => {
    setUndoStack((prev) =>
      [{ title, html: htmlCode, css: cssCode, js: jsCode, designMd }, ...prev].slice(0, 15),
    );
  };

  const handleUndo = () => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const [latest, ...rest] = prev;
      setTitle(latest.title);
      setHtmlCode(latest.html);
      setCssCode(latest.css);
      setJsCode(latest.js);
      setDesignMd(latest.designMd);
      return rest;
    });
  };

  const handleChangeDesignMd = (nextMarkdown: string) => {
    setDesignMd(nextMarkdown);
  };

  const handleInsertComponent = (
    component: StudioComponentTemplate,
    position?: StudioComponentInsertPosition,
  ) => {
    pushUndoSnapshot();
    const next = insertComponentIntoApp({
      currentTitle: title,
      currentHtml: htmlCode,
      currentCss: cssCode,
      currentJs: jsCode,
      component,
      position,
    });
    setTitle(next.title);
    setHtmlCode(next.html);
    setCssCode(next.css);
    setJsCode(next.js);
    setRefineExisting(true);
    setRecentInsertedId(component.id);
    window.setTimeout(() => {
      setRecentInsertedId((curr) => (curr === component.id ? null : curr));
    }, 1600);
  };

  const applyBlueprint = (bp: StudioBlueprint) => {
    abortRef.current?.abort();
    pushUndoSnapshot();
    setIsStreaming(false);
    setRenderError(null);
    setStreamElapsedMs(null);
    setTitle(bp.title);
    setPrompt(bp.prompt);
    setPreset(bp.preset);
    setHtmlCode(bp.html);
    setCssCode(bp.css);
    setJsCode(bp.js);
    setRefineExisting(true);
  };

  const handleStopStream = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (flushTimerRef.current) {
      window.clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    setIsStreaming(false);
  };

  const flushStreamBuffer = (isFinal = false) => {
    const extracted = extractGeneratedAppFromResponse(streamBufferRef.current);
    if (extracted.title) setTitle(extracted.title);
    if (extracted.html) setHtmlCode(extracted.html);
    if (extracted.css || isFinal) setCssCode(extracted.css);
    if (extracted.js || isFinal) setJsCode(extracted.js);
  };

  const handleGenerate = async (e?: FormEvent) => {
    e?.preventDefault();
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || isStreaming) return;

    setRenderError(null);
    setStreamElapsedMs(null);
    setIsStreaming(true);
    streamBufferRef.current = '';

    const controller = new AbortController();
    abortRef.current = controller;

    const scheduleFlush = () => {
      if (flushTimerRef.current !== null) return;
      flushTimerRef.current = window.setTimeout(() => {
        flushTimerRef.current = null;
        flushStreamBuffer(false);
      }, 110);
    };

    try {
      const response = await fetch('/api/studio/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: trimmedPrompt,
          preset,
          theme: previewTheme,
          currentHtml: refineExisting ? htmlCode : undefined,
          currentCss: refineExisting ? cssCode : undefined,
          currentJs: refineExisting ? jsCode : undefined,
          designMd: applyDesignTokens ? formatDesignMdForAiPrompt(designMd) : undefined,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok) {
        const errPayload = contentType.includes('application/json') ? await response.json() : null;
        const errMessage =
          errPayload && typeof errPayload.error === 'string'
            ? errPayload.error
            : response.status === 404 || response.status === 405
              ? 'Live AI rendering (/api/studio/render) requires the Node server. On static hosts, select or edit any starter blueprint instantly.'
              : `Render request failed (${response.status}).`;
        throw new Error(errMessage);
      }

      if (!response.body) {
        throw new Error('Streaming response body unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let sseRemainder = '';
      let currentEvent = 'message';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        sseRemainder += decoder.decode(value, { stream: true });
        const lines = sseRemainder.split('\n');
        sseRemainder = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trimEnd();
          if (!line) {
            currentEvent = 'message';
            continue;
          }
          if (line.startsWith('event:')) {
            currentEvent = line.slice(6).trim();
            continue;
          }
          if (line.startsWith('data:')) {
            const rawJson = line.slice(5).trim();
            if (!rawJson) continue;
            try {
              const payload = JSON.parse(rawJson) as {
                text?: string;
                elapsedMs?: number;
                error?: string;
              };
              if (currentEvent === 'delta' && typeof payload.text === 'string') {
                streamBufferRef.current += payload.text;
                scheduleFlush();
              } else if (currentEvent === 'done') {
                if (typeof payload.elapsedMs === 'number') {
                  setStreamElapsedMs(payload.elapsedMs);
                }
              } else if (currentEvent === 'error') {
                throw new Error(payload.error || 'AI rendering failed.');
              }
            } catch (parseErr) {
              if (currentEvent === 'error') throw parseErr;
            }
          }
        }
      }

      if (flushTimerRef.current !== null) {
        window.clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      flushStreamBuffer(true);
      setRefineExisting(true);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setRenderError(
        err instanceof Error ? err.message : 'Unable to generate UI right now. Please try again.',
      );
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleCopyHtml = async () => {
    try {
      await navigator.clipboard.writeText(compiled.documentHtml);
      setCopiedHtml(true);
      window.setTimeout(() => setCopiedHtml(false), 1800);
    } catch {
      /* ignore clipboard error */
    }
  };

  const handleSaveSnapshot = () => {
    const snapshot: StudioProjectSnapshot = {
      id: `proj-${Date.now().toString(36)}`,
      title: title.trim() || 'Untitled UI',
      prompt: prompt.trim(),
      preset,
      theme: previewTheme,
      html: htmlCode,
      css: cssCode,
      js: jsCode,
      designMd,
      updatedAt: Date.now(),
    };
    setSavedProjects((prev) => [snapshot, ...prev].slice(0, MAX_SAVED_PROJECTS));
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1600);
  };

  const handleLoadSnapshot = (snap: StudioProjectSnapshot) => {
    pushUndoSnapshot();
    setTitle(snap.title);
    setPrompt(snap.prompt);
    setPreset(snap.preset);
    setPreviewTheme(snap.theme);
    setHtmlCode(snap.html);
    setCssCode(snap.css);
    setJsCode(snap.js);
    if (typeof snap.designMd === 'string' && snap.designMd.trim()) {
      setDesignMd(snap.designMd);
    }
    setRefineExisting(true);
    setSavedDrawerOpen(false);
  };

  const handleDeleteSnapshot = (id: string) => {
    setSavedProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleResetToStarter = () => {
    applyBlueprint(STUDIO_TEMPLATES[0]);
    setRefineExisting(false);
  };

  const viewportFrameClass =
    viewport === 'mobile'
      ? 'w-[390px] max-w-full'
      : viewport === 'tablet'
        ? 'w-[768px] max-w-full'
        : 'w-full';

  return (
    <div className="bg-[#fafafa] dark:bg-[#0a0a0a]">
      {/* Studio Workspace Toolbar */}
      <div className="border-b border-neutral-200/80 bg-white/80 backdrop-blur-sm dark:border-neutral-800/80 dark:bg-[#0f0f0f]/90">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
              <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
              <span>UI Studio</span>
            </div>
            <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
              /
            </span>
            <label htmlFor="studio-project-title" className="sr-only">
              App title
            </label>
            <input
              id="studio-project-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-w-[160px] max-w-[260px] truncate rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-neutral-950 transition-colors hover:border-neutral-200 focus:border-neutral-300 focus:bg-white focus:outline-none dark:text-white dark:hover:border-neutral-800 dark:focus:border-neutral-700 dark:focus:bg-[#141414]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Pane Mode Switch */}
            <div
              role="group"
              aria-label="Workspace view mode"
              className="inline-flex items-center rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-900"
            >
              {(
                [
                  { id: 'split', label: 'Split', icon: LayoutGrid },
                  { id: 'preview', label: 'Preview', icon: Eye },
                  { id: 'code', label: 'Code', icon: Code2 },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = paneMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setPaneMode(id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Viewport Switch */}
            {paneMode !== 'code' && (
              <div
                role="group"
                aria-label="Preview viewport size"
                className="hidden sm:inline-flex items-center rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-900"
              >
                {(
                  [
                    { id: 'desktop', label: 'Desktop viewport', icon: Monitor },
                    { id: 'tablet', label: 'Tablet viewport', icon: Tablet },
                    { id: 'mobile', label: 'Mobile viewport', icon: Smartphone },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = viewport === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-label={label}
                      aria-pressed={active}
                      onClick={() => setViewport(id)}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                        active
                          ? 'bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white'
                          : 'text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Preview Theme Toggle */}
            <button
              type="button"
              onClick={() => setPreviewTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={`Switch preview to ${previewTheme === 'dark' ? 'light' : 'dark'} theme`}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
            >
              {previewTheme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
              <span className="hidden md:inline">
                {previewTheme === 'dark' ? 'Dark app' : 'Light app'}
              </span>
            </button>

            {/* DESIGN.md & Components Library & Undo */}
            <button
              type="button"
              onClick={() => setDesignModalOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
            >
              <Palette className="h-3.5 w-3.5" />
              <span>DESIGN.md</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setComponentModalInitialId(null);
                setComponentModalOpen(true);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Components ({STUDIO_COMPONENTS.length})</span>
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              title={undoStack.length > 0 ? 'Undo last change' : 'Nothing to undo'}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 disabled:opacity-40 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Undo</span>
            </button>

            {/* Save / Saved */}
            <button
              type="button"
              onClick={handleSaveSnapshot}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
            >
              {savedNotice ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
              <span>{savedNotice ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={() => setSavedDrawerOpen((v) => !v)}
              aria-expanded={savedDrawerOpen}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 tabular-nums transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
            >
              <span>Saved ({savedProjects.length})</span>
            </button>

            {/* Copy & Export */}
            <button
              type="button"
              onClick={handleCopyHtml}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200 dark:hover:bg-neutral-800 whitespace-nowrap shrink-0"
            >
              {copiedHtml ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span className="hidden lg:inline">{copiedHtml ? 'Copied' : 'Copy HTML'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadTextFile(
                  `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'app'}.html`,
                  compiled.documentHtml,
                  'text/html;charset=utf-8',
                )
              }
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-neutral-950 px-3 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export HTML</span>
            </button>
          </div>
        </div>
      </div>

      {/* Saved Snapshots Bar */}
      {savedDrawerOpen && (
        <div className="border-b border-neutral-200 bg-neutral-100/70 dark:border-neutral-800 dark:bg-[#121212]">
          <div className="mx-auto max-w-[1440px] px-5 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-neutral-950 dark:text-white">
                Saved Browser Snapshots
              </h2>
              <button
                type="button"
                onClick={() => setSavedDrawerOpen(false)}
                className="text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
              >
                Close
              </button>
            </div>
            {savedProjects.length === 0 ? (
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                No saved apps yet. Click Save to store the current UI locally in your browser.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {savedProjects.map((snap) => (
                  <div
                    key={snap.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-800 dark:bg-[#181818]"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadSnapshot(snap)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-xs font-medium text-neutral-950 dark:text-white">
                        {snap.title}
                      </div>
                      <div className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                        {snap.preset} · {new Date(snap.updatedAt).toLocaleTimeString()}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSnapshot(snap.id)}
                      aria-label={`Delete ${snap.title}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-neutral-400 hover:bg-neutral-100 hover:text-rose-600 dark:hover:bg-neutral-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Studio Grid */}
      <div className="mx-auto max-w-[1440px] px-5 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Prompt + Starter Blueprints + Source Editor */}
          {paneMode !== 'preview' && (
            <div
              className={`space-y-5 ${
                paneMode === 'code' ? 'lg:col-span-12' : 'lg:col-span-5 xl:col-span-4'
              }`}
            >
              {/* Prompt Composer Card */}
              <form
                onSubmit={handleGenerate}
                className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#101010]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h1 className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white">
                      Idea to Live Web App
                    </h1>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Zero-CDN atomic CSS compiler · instant client preview + streaming AI
                    </p>
                  </div>

                  <div
                    role="group"
                    aria-label="Generation mode"
                    className="inline-flex items-center rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-900"
                  >
                    <button
                      type="button"
                      aria-pressed={!refineExisting}
                      onClick={() => setRefineExisting(false)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        !refineExisting
                          ? 'bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      New App
                    </button>
                    <button
                      type="button"
                      aria-pressed={refineExisting}
                      onClick={() => setRefineExisting(true)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                        refineExisting
                          ? 'bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white'
                          : 'text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      Refine Current
                    </button>
                  </div>
                </div>

                <label htmlFor="studio-prompt-input" className="sr-only">
                  Describe the UI you want to render
                </label>
                <textarea
                  id="studio-prompt-input"
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your web app idea (e.g. Subscription analytics dashboard with MRR chart and CSV export)..."
                  className="w-full resize-y rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-[#151515] dark:text-neutral-100 dark:focus:border-neutral-600 dark:focus:bg-[#181818]"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div
                    role="group"
                    aria-label="Visual style preset"
                    className="flex flex-wrap items-center gap-1"
                  >
                    {PRESETS.map((p) => {
                      const active = preset === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPreset(p.id)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950'
                              : 'border border-neutral-200 bg-white text-neutral-600 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#151515] dark:text-neutral-400 dark:hover:text-white'
                          }`}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetToStarter}
                      title="Reset to starter blueprint"
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </button>

                    {isStreaming ? (
                      <button
                        type="button"
                        onClick={handleStopStream}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-rose-600 px-4 text-xs font-medium text-white transition-colors hover:bg-rose-700 whitespace-nowrap"
                      >
                        <Square className="h-3 w-3 fill-current" />
                        <span>Stop</span>
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={!prompt.trim()}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-neutral-950 px-4 text-xs font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-45 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 whitespace-nowrap"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{refineExisting ? 'Refine UI' : 'Render UI'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {renderError && (
                  <div
                    role="alert"
                    className="mt-3 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
                  >
                    {renderError}
                  </div>
                )}
              </form>

              {/* Instant Blueprints & Reusable Component Library */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#101010]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div
                    role="tablist"
                    aria-label="Template and component library tabs"
                    className="inline-flex items-center rounded-lg bg-neutral-100 p-0.5 dark:bg-neutral-900"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={libraryTab === 'blueprints'}
                      onClick={() => setLibraryTab('blueprints')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        libraryTab === 'blueprints'
                          ? 'bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white'
                          : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                      }`}
                    >
                      Blueprints ({STUDIO_TEMPLATES.length})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={libraryTab === 'components'}
                      onClick={() => setLibraryTab('components')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        libraryTab === 'components'
                          ? 'bg-white text-neutral-950 shadow-xs dark:bg-neutral-800 dark:text-white'
                          : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                      }`}
                    >
                      Components ({STUDIO_COMPONENTS.length})
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setComponentModalInitialId(null);
                      setComponentModalOpen(true);
                    }}
                    className="text-xs font-medium text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white whitespace-nowrap"
                  >
                    Live Preview Gallery
                  </button>
                </div>

                {libraryTab === 'blueprints' ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {STUDIO_TEMPLATES.map((bp) => {
                      const isCurrent = title === bp.title && htmlCode === bp.html;
                      return (
                        <button
                          key={bp.id}
                          type="button"
                          onClick={() => applyBlueprint(bp)}
                          className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                            isCurrent
                              ? 'border-neutral-900 bg-neutral-50 dark:border-neutral-200 dark:bg-[#181818]'
                              : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:hover:border-neutral-700'
                          }`}
                        >
                          <div className="text-xs font-medium text-neutral-950 dark:text-white">
                            {bp.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                            {bp.category}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <label htmlFor="sidebar-component-search" className="sr-only">
                        Search component templates
                      </label>
                      <input
                        id="sidebar-component-search"
                        type="search"
                        value={componentQuery}
                        onChange={(e) => setComponentQuery(e.target.value)}
                        placeholder="Search Hero, Pricing, FAQ..."
                        className="h-8 flex-1 min-w-[140px] rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 text-xs text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-[#151515] dark:text-white"
                      />
                      <label htmlFor="sidebar-component-category" className="sr-only">
                        Component category filter
                      </label>
                      <select
                        id="sidebar-component-category"
                        value={componentCategory}
                        onChange={(e) =>
                          setComponentCategory(e.target.value as StudioComponentCategory)
                        }
                        className="h-8 rounded-lg border border-neutral-200 bg-neutral-50 px-2 text-xs text-neutral-800 focus:outline-none dark:border-neutral-800 dark:bg-[#151515] dark:text-neutral-200"
                      >
                        {STUDIO_COMPONENT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="max-h-[260px] space-y-2 overflow-y-auto pr-0.5">
                      {filteredSidebarComponents.length === 0 ? (
                        <p className="py-4 text-center text-xs text-neutral-500 dark:text-neutral-400">
                          No matching components found.
                        </p>
                      ) : (
                        filteredSidebarComponents.map((comp) => {
                          const justInserted = recentInsertedId === comp.id;
                          return (
                            <div
                              key={comp.id}
                              className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 dark:border-neutral-800 dark:bg-[#141414]"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="truncate text-xs font-medium text-neutral-950 dark:text-white">
                                  {comp.name}
                                </div>
                                <div className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                                  {comp.category} · {comp.defaultPosition === 'after-header' ? 'below header' : comp.defaultPosition}
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setComponentModalInitialId(comp.id);
                                    setComponentModalOpen(true);
                                  }}
                                  className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#181818] dark:text-neutral-300 dark:hover:bg-neutral-800"
                                >
                                  Preview
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleInsertComponent(comp)}
                                  className="inline-flex items-center gap-1 rounded-md bg-neutral-950 px-2 py-1 text-[11px] font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                                >
                                  {justInserted ? (
                                    <>
                                      <Check className="h-3 w-3" />
                                      <span>Added</span>
                                    </>
                                  ) : (
                                    <>
                                      <Plus className="h-3 w-3" />
                                      <span>Insert</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Live Editable Source, React TSX & DESIGN.md */}
              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#101010]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 px-4 py-2.5 dark:border-neutral-800">
                  <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Source code tabs">
                    {(
                      [
                        { id: 'html', label: 'HTML' },
                        { id: 'css', label: 'CSS' },
                        { id: 'js', label: 'JS' },
                        { id: 'tsx', label: 'React TSX' },
                        { id: 'design', label: 'DESIGN.md' },
                      ] as const
                    ).map((tab) => {
                      const active = codeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setCodeTab(tab.id)}
                          className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950'
                              : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {codeTab === 'tsx' && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadTextFile(
                          `${title.replace(/[^A-Za-z0-9]+/g, '') || 'GeneratedApp'}.tsx`,
                          reactTsx,
                          'text/plain;charset=utf-8',
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                    >
                      <Download className="h-3 w-3" />
                      <span>Download .tsx</span>
                    </button>
                  )}

                  {codeTab === 'design' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDesignModalOpen(true)}
                        className="text-xs font-medium text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white whitespace-nowrap"
                      >
                        Presets &amp; Audit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            'DESIGN.md',
                            designMd,
                            'text/markdown;charset=utf-8',
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white whitespace-nowrap"
                      >
                        <Download className="h-3 w-3" />
                        <span>Download</span>
                      </button>
                    </div>
                  )}
                </div>

                {codeTab === 'design' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/80 px-4 py-2 text-[11px] dark:border-neutral-800 dark:bg-[#141414]">
                    <span className="truncate text-neutral-700 dark:text-neutral-300">
                      <span className="font-semibold text-neutral-950 dark:text-white">
                        {parsedDesign.spec.name}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className={parsedDesign.isValid ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                        {parsedDesign.isValid ? 'WCAG AA verified' : 'Check contrast'}
                      </span>
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
                      <input
                        type="checkbox"
                        checked={applyDesignTokens}
                        onChange={(e) => setApplyDesignTokens(e.target.checked)}
                        className="h-3.5 w-3.5 accent-neutral-950 dark:accent-white"
                      />
                      <span>Apply tokens</span>
                    </label>
                  </div>
                )}

                {codeTab === 'tsx' ? (
                  <textarea
                    readOnly
                    aria-label="Generated React TSX component"
                    value={reactTsx}
                    rows={paneMode === 'code' ? 22 : 12}
                    className="w-full resize-y bg-[#fafafa] p-4 font-mono text-xs leading-relaxed text-neutral-800 focus:outline-none dark:bg-[#0d0d0d] dark:text-neutral-200"
                  />
                ) : (
                  <textarea
                    aria-label={`Edit ${codeTab === 'design' ? 'DESIGN.md' : codeTab.toUpperCase()} source`}
                    value={
                      codeTab === 'html'
                        ? htmlCode
                        : codeTab === 'css'
                          ? cssCode
                          : codeTab === 'js'
                            ? jsCode
                            : designMd
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (codeTab === 'html') setHtmlCode(val);
                      else if (codeTab === 'css') setCssCode(val);
                      else if (codeTab === 'js') setJsCode(val);
                      else handleChangeDesignMd(val);
                    }}
                    rows={paneMode === 'code' ? 22 : 12}
                    spellCheck={false}
                    className="w-full resize-y bg-[#fafafa] p-4 font-mono text-xs leading-relaxed text-neutral-900 focus:outline-none dark:bg-[#0d0d0d] dark:text-neutral-100"
                  />
                )}
              </div>
            </div>
          )}

          {/* Live Sandboxed Preview Stage */}
          {paneMode !== 'code' && (
            <div
              className={`flex flex-col ${
                paneMode === 'preview' ? 'lg:col-span-12' : 'lg:col-span-7 xl:col-span-8'
              }`}
            >
              <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#101010]">
                {/* Window Chrome + Measured Output Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-4 py-2.5 dark:border-neutral-800">
                  <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
                    {isStreaming && <Loader2 className="h-3.5 w-3.5 animate-spin text-neutral-900 dark:text-white" />}
                    <span className="font-medium text-neutral-950 dark:text-white">
                      {isStreaming ? 'Streaming live UI…' : 'Live Preview'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{viewport}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums text-neutral-500 dark:text-neutral-400">
                    <span>Compile {compiled.metrics.compileMs} ms</span>
                    <span aria-hidden="true">·</span>
                    <span>{compiled.metrics.kbLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{compiled.metrics.elementCount} nodes</span>
                    {streamElapsedMs !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>AI {(streamElapsedMs / 1000).toFixed(1)}s</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Responsive Iframe Container */}
                <div className="flex flex-1 justify-center overflow-auto bg-neutral-100/70 p-3 sm:p-4 dark:bg-[#080808]">
                  <div
                    className={`${viewportFrameClass} min-h-[640px] overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs transition-all duration-150 dark:border-neutral-800 dark:bg-[#0a0a0a]`}
                  >
                    <iframe
                      title={`${title} live preview`}
                      sandbox="allow-scripts"
                      srcDoc={compiled.documentHtml}
                      className="h-[680px] w-full border-0 bg-transparent"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ComponentLibraryModal
        isOpen={componentModalOpen}
        initialComponentId={componentModalInitialId}
        defaultPreviewTheme={previewTheme}
        designMd={applyDesignTokens ? deferredDesignMd : undefined}
        onClose={() => setComponentModalOpen(false)}
        onInsert={handleInsertComponent}
      />

      <DesignSystemModal
        isOpen={designModalOpen}
        designMd={designMd}
        applyTokens={applyDesignTokens}
        onToggleApplyTokens={setApplyDesignTokens}
        onChangeDesignMd={(next) => {
          pushUndoSnapshot();
          handleChangeDesignMd(next);
        }}
        onClose={() => setDesignModalOpen(false)}
      />
    </div>
  );
}
