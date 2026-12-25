import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import {
  CornerDownLeft,
  FileCode2,
  FolderOpen,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import {
  CommandEntry,
  TenantPlan,
  VirtualFS,
  createInitialVirtualFS,
  executePlaygroundCommand,
} from '../utils/playgroundEngine';

const QUICK_COMMANDS = [
  'udr ls',
  'udr inspect',
  'udr add tool lookup_invoice',
  'udr run "Check SLA escalation policy"',
  'udr eval',
  'help',
];

export function ApiPlayground() {
  const [fs, setFs] = useState<VirtualFS>(() => createInitialVirtualFS());
  const [plan, setPlan] = useState<TenantPlan>('enterprise');
  const [input, setInput] = useState('udr inspect');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [entries, setEntries] = useState<CommandEntry[]>(() => {
    const initial = createInitialVirtualFS();
    const first = executePlaygroundCommand('udr ls agent', initial, 'enterprise');
    return [first.entry];
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fsRef = useRef<VirtualFS>(fs);
  const planRef = useRef<TenantPlan>(plan);

  useEffect(() => {
    fsRef.current = fs;
  }, [fs]);

  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  const sortedPaths = Object.keys(fs).sort((a, b) => a.localeCompare(b));
  const selectedFile = selectedPath ? fs[selectedPath] : null;

  const handleSetPlan = (nextPlan: TenantPlan) => {
    planRef.current = nextPlan;
    setPlan(nextPlan);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    const result = executePlaygroundCommand(trimmed, fsRef.current, planRef.current);
    fsRef.current = result.fs;
    setFs(result.fs);

    if (result.clear) {
      setEntries([]);
    } else if (result.reset) {
      setEntries([result.entry]);
      setSelectedPath(null);
    } else {
      setEntries((prev) => [...prev, result.entry]);
    }

    if (result.createdPath) {
      setSelectedPath(null);
    }

    if (selectedPath && !result.fs[selectedPath]) {
      setSelectedPath(null);
    }

    if (trimmed) {
      setHistory((prev) => [trimmed, ...prev.filter((c) => c !== trimmed)].slice(0, 20));
    }
    setHistoryIdx(-1);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  const handleResetAll = () => {
    const fresh = createInitialVirtualFS();
    fsRef.current = fresh;
    setFs(fresh);
    setSelectedPath(null);
    setHistory([]);
    setHistoryIdx(-1);
    setInput('udr inspect');
    const first = executePlaygroundCommand('udr ls agent', fresh, planRef.current);
    setEntries([first.entry]);
  };

  const handleUpdateFileContent = (path: string, content: string) => {
    setFs((prev) => {
      const existing = prev[path];
      if (!existing) return prev;
      const next = {
        ...prev,
        [path]: { ...existing, content },
      };
      fsRef.current = next;
      return next;
    });
  };

  return (
    <div
      data-testid="api-playground"
      className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#101010]"
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-neutral-50/80 px-4 py-2.5 dark:border-neutral-800 dark:bg-[#151515]">
        <div className="flex items-center gap-2 text-xs font-medium text-neutral-900 dark:text-neutral-100">
          <Terminal className="h-3.5 w-3.5 text-neutral-500" />
          <span>Browser sandbox</span>
          <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
            ·
          </span>
          <span className="font-mono font-normal text-neutral-500 dark:text-neutral-400 tabular-nums">
            {sortedPaths.length} files
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Simulated tenant plan"
            className="inline-flex items-center gap-0.5 rounded-lg bg-neutral-200/70 p-0.5 dark:bg-neutral-900"
          >
            {(['enterprise', 'pro'] as const).map((tier) => {
              const active = plan === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSetPlan(tier)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                      : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  {tier}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleResetAll}
            aria-label="Reset playground workspace"
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 whitespace-nowrap dark:border-neutral-800 dark:bg-[#1a1a1a] dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main split */}
      <div className="grid grid-cols-1 divide-y divide-neutral-200 md:grid-cols-12 md:divide-x md:divide-y-0 dark:divide-neutral-800">
        {/* Virtual Filesystem tree */}
        <div className="p-3 md:col-span-4">
          <div className="flex items-center justify-between px-2.5 py-1.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300">
              <FolderOpen className="h-3.5 w-3.5 text-neutral-400" />
              <span>Workspace</span>
            </div>
            {selectedPath && (
              <button
                type="button"
                onClick={() => setSelectedPath(null)}
                className="text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
              >
                Show terminal
              </button>
            )}
          </div>

          <ul className="mt-1 max-h-[280px] space-y-0.5 overflow-y-auto md:max-h-[340px]">
            {sortedPaths.map((path) => {
              const file = fs[path];
              const active = selectedPath === path;
              return (
                <li key={path}>
                  <button
                    type="button"
                    onClick={() => setSelectedPath(active ? null : path)}
                    aria-pressed={active}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                      active
                        ? 'bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white'
                        : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      <span className="truncate font-mono">{path}</span>
                    </span>
                    {file.dynamic && (
                      <span className="shrink-0 text-[11px] font-normal text-neutral-400 dark:text-neutral-500">
                        dynamic
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right panel: Terminal OR inline live file editor */}
        <div className="flex flex-col md:col-span-8">
          {selectedFile ? (
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2 text-xs dark:border-neutral-800">
                <span className="font-mono font-medium text-neutral-950 dark:text-white">
                  {selectedFile.path}
                </span>
                <span className="text-neutral-500 dark:text-neutral-400">
                  Live editable · changes reflect in commands
                </span>
              </div>
              <label htmlFor="playground-file-editor" className="sr-only">
                Edit {selectedFile.path}
              </label>
              <textarea
                id="playground-file-editor"
                value={selectedFile.content}
                onChange={(e) => handleUpdateFileContent(selectedFile.path, e.target.value)}
                spellCheck={false}
                className="min-h-[260px] flex-1 resize-none bg-white p-4 font-mono text-[12.5px] leading-[1.65] text-neutral-900 focus:outline-none dark:bg-[#0e0e0e] dark:text-neutral-100"
              />
            </div>
          ) : (
            <div className="flex h-full flex-col">
              {/* Quick-run command buttons */}
              <div className="flex flex-wrap items-center gap-1.5 border-b border-neutral-200/80 px-3.5 py-2 dark:border-neutral-800">
                {QUICK_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => {
                      runCommand(cmd);
                      inputRef.current?.focus();
                    }}
                    className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[11px] text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-950 whitespace-nowrap dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                  >
                    {cmd}
                  </button>
                ))}
              </div>

              {/* Output log */}
              <div
                ref={scrollRef}
                role="log"
                aria-live="polite"
                aria-label="Playground command output"
                className="h-[260px] space-y-4 overflow-y-auto bg-[#fafafa] p-4 font-mono text-[12.5px] leading-[1.6] dark:bg-[#0c0c0c]"
              >
                {entries.length === 0 ? (
                  <p className="text-neutral-500 dark:text-neutral-400">
                    Terminal cleared. Run a command below or click a preset above.
                  </p>
                ) : (
                  entries.map((entry) => (
                    <div key={entry.id} className="space-y-1">
                      <div className="flex items-center gap-2 text-neutral-950 dark:text-white">
                        <span aria-hidden="true" className="select-none text-neutral-400">
                          $
                        </span>
                        <span className="font-medium break-all">{entry.command}</span>
                      </div>
                      <pre
                        className={`overflow-x-auto whitespace-pre pl-4 ${
                          entry.status === 'error'
                            ? 'text-red-700 dark:text-red-400'
                            : entry.status === 'info'
                              ? 'text-neutral-600 dark:text-neutral-400'
                              : 'text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        {entry.lines.join('\n')}
                      </pre>
                    </div>
                  ))
                )}
              </div>

              {/* Command input form */}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 border-t border-neutral-200 bg-white px-3.5 py-2.5 transition-colors focus-within:bg-neutral-50/70 dark:border-neutral-800 dark:bg-[#101010] dark:focus-within:bg-[#151515]"
              >
                <span aria-hidden="true" className="select-none font-mono text-xs text-neutral-400">
                  $
                </span>
                <label htmlFor="playground-command-input" className="sr-only">
                  Enter a udr command
                </label>
                <input
                  ref={inputRef}
                  id="playground-command-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder='Try "udr inspect" or "udr add tool fetch_status"'
                  className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus-visible:outline-none dark:text-neutral-100"
                />
                <button
                  type="submit"
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-neutral-950 px-3 text-xs font-medium text-white transition-colors hover:bg-neutral-800 whitespace-nowrap dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                >
                  <span>Run</span>
                  <CornerDownLeft className="h-3 w-3" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
