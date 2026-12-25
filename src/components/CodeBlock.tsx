import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { tokenizeCodeLine } from '../utils/docsUtils';

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  borderless?: boolean;
  hideCopyButton?: boolean;
  className?: string;
}

const TOKEN_CLASS: Record<string, string> = {
  kw: 'tok-kw',
  str: 'tok-str',
  fn: 'tok-fn',
  type: 'tok-type',
  cm: 'tok-cm',
  num: 'tok-num',
  'yaml-key': 'tok-yaml-key',
  punct: 'tok-punct',
  plain: '',
};

export function CodeBlock({
  code,
  language = 'ts',
  filename,
  showLineNumbers = false,
  borderless = false,
  hideCopyButton = false,
  className = '',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, '').split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`group relative overflow-hidden ${
        borderless
          ? 'bg-transparent'
          : 'rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]'
      } ${className}`}
    >
      {filename ? (
        <div className="flex items-center justify-between border-b border-neutral-200/80 bg-neutral-50/70 px-4 py-2 text-xs text-neutral-600 dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-400">
          <span className="font-mono truncate">{filename}</span>
          {!hideCopyButton && (
            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? 'Copied code' : 'Copy code to clipboard'}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}
        </div>
      ) : (
        !hideCopyButton && (
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? 'Copied code' : 'Copy code to clipboard'}
            className="absolute right-2.5 top-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white/95 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#161616]/95 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        )
      )}

      <div className={`overflow-x-auto py-3.5 ${filename || hideCopyButton ? 'px-4' : 'pl-4 pr-12'}`}>
        <pre className="m-0 text-[12.5px] leading-[1.65] text-neutral-900 dark:text-neutral-100">
          <code className="block w-max min-w-full">
            {lines.map((line, lineIdx) => {
              const tokens = tokenizeCodeLine(line, language);
              return (
                <div key={lineIdx} className="flex">
                  {showLineNumbers && (
                    <span
                      aria-hidden="true"
                      className="w-8 shrink-0 select-none pr-3 text-right font-mono text-xs tabular-nums text-neutral-400 dark:text-neutral-600"
                    >
                      {lineIdx + 1}
                    </span>
                  )}
                  <span className="whitespace-pre font-mono">
                    {tokens.length === 0
                      ? '\u00A0'
                      : tokens.map((tok, tokIdx) =>
                          tok.kind === 'plain' ? (
                            <span key={tokIdx}>{tok.value}</span>
                          ) : (
                            <span key={tokIdx} className={TOKEN_CLASS[tok.kind]}>
                              {tok.value}
                            </span>
                          ),
                        )}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}
