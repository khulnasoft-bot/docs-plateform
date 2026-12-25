import { ChangeEvent, useRef, useState } from 'react';
import { AlertCircle, FileJson, Upload, X } from 'lucide-react';
import { CustomOpenApiSpec } from '../../types/restApi';
import { SAMPLE_OPENAPI_SPEC, parseOpenApiSpec } from '../../utils/openApiImport';

interface OpenApiImportModalProps {
  open: boolean;
  activeSpec: CustomOpenApiSpec | null;
  onClose: () => void;
  onImport: (spec: CustomOpenApiSpec) => void;
  onRemoveCustom: () => void;
}

export function OpenApiImportModal({
  open,
  activeSpec,
  onClose,
  onImport,
  onRemoveCustom,
}: OpenApiImportModalProps) {
  const [rawText, setRawText] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawText(String(reader.result ?? ''));
      setError('');
    };
    reader.onerror = () => {
      setError('Could not read the selected file.');
    };
    reader.readAsText(file);
  };

  const handleSubmit = () => {
    const result = parseOpenApiSpec(rawText);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    onImport(result.spec);
    setRawText('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Import OpenAPI specification"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-[#121212]">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
          <div className="flex items-center gap-2.5">
            <FileJson className="h-4 w-4 text-neutral-600 dark:text-neutral-300" />
            <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
              Import OpenAPI JSON spec
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close OpenAPI import modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            Paste any OpenAPI 3.0 or 3.1 JSON document or upload a local file to generate
            interactive endpoint documentation, code snippets, and live request testing directly in
            your browser.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload .json file</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRawText(SAMPLE_OPENAPI_SPEC);
                setError('');
              }}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#181818] dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Load sample spec
            </button>

            {activeSpec && (
              <button
                type="button"
                onClick={() => {
                  onRemoveCustom();
                  onClose();
                }}
                className="ml-auto text-xs font-medium text-rose-600 transition-opacity hover:opacity-75 dark:text-rose-400"
              >
                Remove “{activeSpec.title}”
              </button>
            )}
          </div>

          <div>
            <label htmlFor="openapi-json-input" className="sr-only">
              OpenAPI JSON document
            </label>
            <textarea
              id="openapi-json-input"
              rows={10}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                if (error) setError('');
              }}
              spellCheck={false}
              placeholder='{"openapi": "3.1.0", "info": {"title": "My API", "version": "1.0.0"}, "paths": { ... }}'
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 font-mono text-xs leading-relaxed text-neutral-950 focus:border-neutral-400 focus:bg-white focus:outline-none dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-100"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-neutral-200 bg-neutral-50/70 px-5 py-3.5 dark:border-neutral-800 dark:bg-[#0e0e0e]">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-neutral-200 bg-white px-4 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="h-9 rounded-lg bg-neutral-950 px-4 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            Generate API reference
          </button>
        </div>
      </div>
    </div>
  );
}
