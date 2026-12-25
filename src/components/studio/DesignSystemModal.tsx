import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Upload,
  X,
} from 'lucide-react';
import { DESIGN_SYSTEM_PRESETS } from '../../data/designSystemPresets';
import {
  CANONICAL_DESIGN_MD_SECTIONS,
  parseDesignMd,
} from '../../utils/designSystemMd';

interface DesignSystemModalProps {
  isOpen: boolean;
  designMd: string;
  applyTokens: boolean;
  onToggleApplyTokens: (apply: boolean) => void;
  onChangeDesignMd: (nextMarkdown: string) => void;
  onClose: () => void;
}

function downloadMarkdownFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function DesignSystemModal({
  isOpen,
  designMd,
  applyTokens,
  onToggleApplyTokens,
  onChangeDesignMd,
  onClose,
}: DesignSystemModalProps) {
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  const parsed = useMemo(() => parseDesignMd(designMd), [designMd]);

  if (!isOpen) return null;

  const detectedCanonicalSet = new Set(
    parsed.detectedSections
      .map((s) => s.canonicalName)
      .filter((s): s is NonNullable<typeof s> => s !== null),
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(designMd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore clipboard error */
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 200_000) {
      setImportError('File exceeds 200 KB limit.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      if (!text.trim()) {
        setImportError('Uploaded DESIGN.md file is empty.');
        return;
      }
      setImportError(null);
      onChangeDesignMd(text);
    };
    reader.onerror = () => {
      setImportError('Could not read uploaded file.');
    };
    reader.readAsText(file);
  };

  const swatches = [
    { label: 'Canvas', hex: parsed.spec.colors.surface },
    { label: 'Surface', hex: parsed.spec.colors.surfaceElevated },
    { label: 'Primary CTA', hex: parsed.spec.colors.primary },
    { label: 'Accent', hex: parsed.spec.colors.accent },
    { label: 'Dark Canvas', hex: parsed.spec.darkColors.surface },
    { label: 'Dark Accent', hex: parsed.spec.darkColors.accent },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/60 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="design-system-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-neutral-800 dark:bg-[#101010]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 px-5 py-3.5 dark:border-neutral-800">
          <div className="min-w-0">
            <h2
              id="design-system-modal-title"
              className="text-sm font-semibold tracking-tight text-neutral-950 dark:text-white"
            >
              AI-Readable Design System (DESIGN.md)
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Google Stitch open-standard format · compiled into CSS tokens &amp; synced to Gemini AI rendering
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown,.txt,text/markdown,text/plain"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import .md</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800 whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy DESIGN.md'}</span>
            </button>

            <button
              type="button"
              onClick={() => downloadMarkdownFile('DESIGN.md', designMd)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-neutral-950 px-3 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export DESIGN.md</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close design system modal"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Two-Pane Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
          {/* Left Pane: Presets, Token Swatches, WCAG Audit */}
          <div className="space-y-5 overflow-y-auto border-b border-neutral-200 p-5 lg:col-span-5 lg:border-b-0 lg:border-r dark:border-neutral-800">
            {/* Presets */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-semibold text-neutral-950 dark:text-white">
                  System Presets
                </h3>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {DESIGN_SYSTEM_PRESETS.length} verified systems
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {DESIGN_SYSTEM_PRESETS.map((preset) => {
                  const active = parsed.spec.name === preset.name;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setImportError(null);
                        onChangeDesignMd(preset.markdown);
                      }}
                      className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-neutral-900 bg-neutral-50 dark:border-neutral-200 dark:bg-[#181818]'
                          : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:hover:border-neutral-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-neutral-950 dark:text-white">
                          {preset.name}
                        </div>
                        <div className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                          {preset.domain} · {preset.spec.typography.displayFont}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 pt-0.5" aria-hidden="true">
                        <span
                          className="h-3.5 w-3.5 rounded-sm border border-neutral-300 dark:border-neutral-700"
                          style={{ backgroundColor: preset.spec.colors.surface }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-sm border border-neutral-300 dark:border-neutral-700"
                          style={{ backgroundColor: preset.spec.colors.primary }}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-sm border border-neutral-300 dark:border-neutral-700"
                          style={{ backgroundColor: preset.spec.colors.accent }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Token Binding Toggle */}
            <div className="border-t border-neutral-200 pt-4 dark:border-neutral-800">
              <label className="flex cursor-pointer items-start justify-between gap-3">
                <div>
                  <span className="block text-xs font-semibold text-neutral-950 dark:text-white">
                    Apply CSS tokens to live preview &amp; HTML export
                  </span>
                  <span className="mt-0.5 block text-[11px] text-neutral-500 dark:text-neutral-400">
                    Binds parsed colors, fonts, and corner radii via CSS variables with zero external overhead.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={applyTokens}
                  onChange={(e) => onToggleApplyTokens(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-neutral-300 accent-neutral-950 dark:accent-white"
                />
              </label>
            </div>

            {/* Parsed Token Swatches & Scale */}
            <div className="border-t border-neutral-200 pt-4 space-y-3 dark:border-neutral-800">
              <h3 className="text-xs font-semibold text-neutral-950 dark:text-white">
                Extracted Machine Tokens
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {swatches.map((sw) => (
                  <div
                    key={sw.label}
                    className="rounded-lg border border-neutral-200 p-2 dark:border-neutral-800"
                  >
                    <div
                      className="h-5 w-full rounded border border-neutral-200 dark:border-neutral-700"
                      style={{ backgroundColor: sw.hex }}
                    />
                    <div className="mt-1.5 truncate text-[10px] font-medium text-neutral-700 dark:text-neutral-300">
                      {sw.label}
                    </div>
                    <div className="font-mono text-[10px] tabular-nums text-neutral-500 dark:text-neutral-400">
                      {sw.hex}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                <span>Fonts: {parsed.spec.typography.displayFont} / {parsed.spec.typography.bodyFont}</span>
                <span aria-hidden="true"> · </span>
                <span>Radius: {parsed.spec.shape.radiusCard} / {parsed.spec.shape.radiusControl}</span>
                <span aria-hidden="true"> · </span>
                <span>Density: {parsed.spec.spacing.density}</span>
              </div>
            </div>

            {/* WCAG 2.1 Contrast & Spec Validation */}
            <div className="border-t border-neutral-200 pt-4 space-y-2.5 dark:border-neutral-800">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-neutral-950 dark:text-white">
                  WCAG AA Contrast &amp; Spec Audit
                </h3>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                    parsed.isValid
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {parsed.isValid ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {parsed.isValid
                      ? `Pass · ${detectedCanonicalSet.size}/${CANONICAL_DESIGN_MD_SECTIONS.length} sections`
                      : `${parsed.diagnostics.filter((d) => d.severity === 'error').length} error(s)`}
                  </span>
                </span>
              </div>

              <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
                {parsed.contrastChecks.map((check) => (
                  <div
                    key={check.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border border-neutral-300 text-[9px] font-semibold dark:border-neutral-700"
                        style={{
                          backgroundColor: check.background,
                          color: check.foreground,
                        }}
                      >
                        Aa
                      </span>
                      <span className="truncate text-neutral-700 dark:text-neutral-300">
                        {check.label}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 font-mono tabular-nums font-medium ${
                        check.grade === 'Fail'
                          ? 'text-rose-600 dark:text-rose-400'
                          : check.grade === 'AA Large'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {check.ratio}:1 · {check.grade}
                    </span>
                  </div>
                ))}
              </div>

              {(importError || parsed.diagnostics.length > 0) && (
                <div className="space-y-1.5 pt-1">
                  {importError && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">{importError}</p>
                  )}
                  {parsed.diagnostics.map((diag, idx) => (
                    <div
                      key={`${diag.code}-${idx}`}
                      className={`rounded-lg border px-3 py-2 text-[11px] ${
                        diag.severity === 'error'
                          ? 'border-rose-200 bg-rose-50/70 text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-200'
                          : 'border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200'
                      }`}
                    >
                      <span className="font-mono font-semibold">{diag.code}: </span>
                      <span>{diag.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Pane: Canonical DESIGN.md Editor */}
          <div className="flex min-h-0 flex-col bg-[#fafafa] lg:col-span-7 dark:bg-[#0b0b0b]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-white px-4 py-2.5 dark:border-neutral-800 dark:bg-[#101010]">
              <span className="font-mono text-xs font-medium text-neutral-950 dark:text-white">
                DESIGN.md
              </span>
              <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                YAML token front matter + canonical 1–10 Stitch sections · edits sync live
              </span>
            </div>

            <label htmlFor="design-md-modal-editor" className="sr-only">
              Edit DESIGN.md specification
            </label>
            <textarea
              id="design-md-modal-editor"
              value={designMd}
              onChange={(e) => onChangeDesignMd(e.target.value)}
              spellCheck={false}
              className="flex-1 min-h-[340px] w-full resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-neutral-900 focus:outline-none dark:text-neutral-100"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
