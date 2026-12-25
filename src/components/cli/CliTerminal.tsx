import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, CornerDownLeft, RotateCcw, Terminal, Trash2 } from 'lucide-react';
import {
  CliLine,
  CliWorkspaceState,
  createInitialCliState,
  executeCliCommand,
  getCliSuggestions,
} from '../../utils/cliEngine';

interface CliTerminalProps {
  state: CliWorkspaceState;
  onUpdateState: (next: CliWorkspaceState) => void;
  starterCommand?: string;
  quickCommands?: string[];
  queuedCommand?: { id: number; text: string } | null;
  onQueuedHandled?: () => void;
  title?: string;
}

const DEFAULT_QUICK_COMMANDS = [
  'udr whoami',
  'udr inspect',
  'udr deploy --prod',
  'udr env ls',
  'udr logs --level error',
  'udr firewall status',
  'help',
];

function lineColorClass(kind: CliLine['kind']): string {
  switch (kind) {
    case 'cmd':
      return 'font-medium text-neutral-950 dark:text-white';
    case 'success':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'warn':
      return 'text-amber-700 dark:text-amber-400';
    case 'err':
      return 'text-rose-700 dark:text-rose-400';
    case 'muted':
      return 'text-neutral-500 dark:text-neutral-500';
    default:
      return 'text-neutral-700 dark:text-neutral-300';
  }
}

export function CliTerminal({
  state,
  onUpdateState,
  starterCommand = 'udr inspect',
  quickCommands = DEFAULT_QUICK_COMMANDS,
  queuedCommand,
  onQueuedHandled,
  title = 'Interactive CLI',
}: CliTerminalProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [copied, setCopied] = useState(false);
  const [lines, setLines] = useState<CliLine[]>(() => executeCliCommand(starterCommand, state).lines);

  const stateRef = useRef(state);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastQueuedId = useRef<number | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Refresh starter output smoothly when switching to a different command page
  useEffect(() => {
    setLines(executeCliCommand(starterCommand, stateRef.current).lines);
  }, [starterCommand]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const run = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const result = executeCliCommand(trimmed, stateRef.current);
    stateRef.current = result.nextState;
    onUpdateState(result.nextState);

    if (result.clear) {
      setLines([]);
    } else if (result.reset) {
      setLines(result.lines);
    } else {
      setLines((prev) => [...prev, ...result.lines]);
    }

    setHistory((prev) => [trimmed, ...prev.filter((c) => c !== trimmed)].slice(0, 30));
    setHistoryIdx(-1);
    setInput('');
  };

  useEffect(() => {
    if (!queuedCommand || lastQueuedId.current === queuedCommand.id) return;
    lastQueuedId.current = queuedCommand.id;
    run(queuedCommand.text);
    onQueuedHandled?.();
    inputRef.current?.focus();
  }, [queuedCommand]);

  const suggestions = useMemo(() => getCliSuggestions(input), [input]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      if (suggestions.length > 0) {
        e.preventDefault();
        setInput(suggestions[0]);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(historyIdx + 1, history.length - 1);
      setHistoryIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput('');
      } else {
        const next = historyIdx - 1;
        setHistoryIdx(next);
        setInput(history[next]);
      }
    }
  };

  const handleCopy = async () => {
    const transcript = lines.map((l) => l.text).join('\n');
    try {
      await navigator.clipboard.writeText(transcript);
    } catch {
      /* ignore */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleReset = () => {
    const fresh = createInitialCliState();
    stateRef.current = fresh;
    onUpdateState(fresh);
    setLines([{ kind: 'success', text: 'CLI workspace state reset to defaults.' }]);
    setInput('');
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#0e0e0e]">
      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 border-b border-neutral-200/80 bg-neutral-50/80 px-4 py-2.5 dark:border-neutral-800 dark:bg-[#141414]">
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200">
          <Terminal className="h-3.5 w-3.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
          <span className="truncate">{title}</span>
          <span className="hidden sm:inline font-mono text-[11px] font-normal text-neutral-500 dark:text-neutral-400">
            · [{state.activeProfile}] {state.teamSlug}/{state.linkedProject}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy terminal output"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setLines([])}
            aria-label="Clear terminal output"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset CLI workspace state"
            className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-neutral-500 transition-colors hover:bg-neutral-200/70 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Scrollback */}
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="h-[260px] cursor-text overflow-y-auto px-4 py-3.5 font-mono text-[12.5px] leading-[1.65]"
      >
        {lines.length === 0 ? (
          <p className="text-neutral-400 dark:text-neutral-500">
            Terminal cleared. Type a command or click one of the presets below.
          </p>
        ) : (
          lines.map((line, i) => (
            <pre
              key={`${i}-${line.kind}`}
              className={`whitespace-pre-wrap break-words font-mono ${lineColorClass(line.kind)}`}
            >
              {line.text || ' '}
            </pre>
          ))
        )}
      </div>

      {/* Prompt input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-neutral-200/80 bg-neutral-50/50 px-4 py-2.5 dark:border-neutral-800 dark:bg-[#121212]"
      >
        <span aria-hidden="true" className="font-mono text-xs font-semibold text-neutral-500 dark:text-neutral-400">
          $
        </span>
        <label htmlFor="cli-terminal-input" className="sr-only">
          Run CLI command
        </label>
        <input
          ref={inputRef}
          id="cli-terminal-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Try udr deploy --prod or press Tab to autocomplete"
          spellCheck={false}
          autoComplete="off"
          className="flex-1 bg-transparent font-mono text-[13px] text-neutral-950 placeholder:text-neutral-400 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500"
        />
        <button
          type="submit"
          aria-label="Run command"
          className="inline-flex h-7 items-center gap-1 rounded-md bg-neutral-950 px-2.5 text-xs font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
        >
          <span>Run</span>
          <CornerDownLeft className="h-3 w-3" />
        </button>
      </form>

      {/* Preset chips */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-neutral-200/70 bg-white px-4 py-2.5 dark:border-neutral-800/80 dark:bg-[#0e0e0e]">
        {quickCommands.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => run(cmd)}
            className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 font-mono text-[11px] text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#151515] dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:text-white"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
