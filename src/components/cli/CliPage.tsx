import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Menu,
  Play,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import {
  CLI_CATEGORIES,
  CLI_COMMANDS,
  CLI_GLOBAL_OPTIONS,
  CLI_INSTALL_TABS,
  filterCliCommands,
} from '../../data/cliData';
import { CliWorkspaceState, hydrateCliState } from '../../utils/cliEngine';
import { formatHashRoute } from '../../utils/docsUtils';
import { CodeBlock } from '../CodeBlock';
import { CliProfilesPanel } from './CliProfilesPanel';
import { CliTerminal } from './CliTerminal';

const CLI_STATE_STORAGE_KEY = 'udr_portal_cli_state_v1';

interface CliPageProps {
  commandId?: string;
  onSelectCommand: (commandId?: string) => void;
  onBackToDocs: () => void;
}

export function CliPage({ commandId, onSelectCommand, onBackToDocs }: CliPageProps) {
  const [query, setQuery] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [installTab, setInstallTab] = useState<'npm' | 'pnpm' | 'bun' | 'npx'>('npm');
  const [queuedCommand, setQueuedCommand] = useState<{ id: number; text: string } | null>(null);
  const queueSeq = useRef(0);

  const [cliState, setCliState] = useState<CliWorkspaceState>(() => {
    try {
      const saved = window.localStorage.getItem(CLI_STATE_STORAGE_KEY);
      return hydrateCliState(saved ? JSON.parse(saved) : null);
    } catch {
      return hydrateCliState(null);
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CLI_STATE_STORAGE_KEY, JSON.stringify(cliState));
    } catch {
      /* ignore */
    }
  }, [cliState]);

  const filteredCommands = useMemo(() => filterCliCommands(CLI_COMMANDS, query), [query]);

  const activeIdx = commandId ? CLI_COMMANDS.findIndex((c) => c.id === commandId) : -1;
  const activeCommand = activeIdx >= 0 ? CLI_COMMANDS[activeIdx] : null;
  const prevCommand = activeIdx > 0 ? CLI_COMMANDS[activeIdx - 1] : null;
  const nextCommand =
    activeIdx >= 0 && activeIdx < CLI_COMMANDS.length - 1 ? CLI_COMMANDS[activeIdx + 1] : null;

  const activeInstall = CLI_INSTALL_TABS.find((t) => t.id === installTab) ?? CLI_INSTALL_TABS[0];

  const triggerRun = (cmd: string) => {
    queueSeq.current += 1;
    setQueuedCommand({ id: queueSeq.current, text: cmd });
  };

  const renderSidebar = (closeOnNav?: boolean) => (
    <nav aria-label="CLI navigation" className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            onBackToDocs();
            if (closeOnNav) setMobileSidebarOpen(false);
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-950 transition-opacity hover:opacity-75 dark:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>CLI Reference</span>
        </button>
        {closeOnNav && (
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close CLI menu"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-200/70 dark:hover:bg-neutral-800"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Overview link */}
      <a
        href={formatHashRoute('cli')}
        onClick={(e) => {
          e.preventDefault();
          onSelectCommand(undefined);
          if (closeOnNav) setMobileSidebarOpen(false);
        }}
        className={`mb-4 rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
          !activeCommand
            ? 'bg-neutral-200/70 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white'
            : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white'
        }`}
      >
        Overview &amp; Terminal
      </a>

      {/* Search filter */}
      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
        <label htmlFor={closeOnNav ? 'cli-filter-mobile' : 'cli-filter-desktop'} className="sr-only">
          Filter CLI commands
        </label>
        <input
          id={closeOnNav ? 'cli-filter-mobile' : 'cli-filter-desktop'}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter commands..."
          className="h-8 w-full rounded-lg border border-neutral-200 bg-white pl-8 pr-2.5 text-xs text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-400 focus:outline-none dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-100"
        />
      </div>

      {/* Command groups */}
      <div className="flex-1 space-y-5 overflow-y-auto pr-1">
        {CLI_CATEGORIES.map((cat) => {
          const items = filteredCommands.filter((c) => c.category === cat.id);
          if (items.length === 0) return null;
          return (
            <div key={cat.id}>
              <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {cat.name}
              </p>
              <ul className="space-y-0.5">
                {items.map((cmd) => {
                  const active = activeCommand?.id === cmd.id;
                  return (
                    <li key={cmd.id}>
                      <a
                        href={formatHashRoute('cli', cmd.id)}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectCommand(cmd.id);
                          if (closeOnNav) setMobileSidebarOpen(false);
                        }}
                        className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 font-mono text-[12.5px] transition-colors ${
                          active
                            ? 'bg-neutral-200/70 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white'
                            : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white'
                        }`}
                      >
                        <span>{cmd.name}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}

        {filteredCommands.length === 0 && (
          <p className="px-2.5 text-xs text-neutral-500 dark:text-neutral-400">
            No commands match “{query}”.
          </p>
        )}
      </div>
    </nav>
  );

  return (
    <div className="mx-auto flex max-w-[1440px] px-5 sm:px-6 lg:px-8">
      {/* Desktop sidebar */}
      <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[248px] shrink-0 border-r border-neutral-200/80 py-6 pr-5 lg:block dark:border-neutral-800/80">
        {renderSidebar(false)}
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="CLI command menu"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative z-10 h-full w-[280px] max-w-[85vw] bg-[#fafafa] px-5 py-6 shadow-2xl dark:bg-[#0e0e0e]">
            {renderSidebar(true)}
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="min-w-0 flex-1 py-8 lg:py-10 lg:pl-10">
        <div className="mb-6 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-200"
          >
            <Menu className="h-4 w-4" />
            <span>Commands menu</span>
          </button>
        </div>

        {activeCommand ? (
          <article className="max-w-4xl">
            <nav
              aria-label="Breadcrumb"
              className="mb-4 flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400"
            >
              <button
                type="button"
                onClick={() => onSelectCommand(undefined)}
                className="transition-colors hover:text-neutral-950 dark:hover:text-white"
              >
                CLI
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-mono text-neutral-800 dark:text-neutral-200">
                {activeCommand.id}
              </span>
            </nav>

            <h1 className="font-mono text-[clamp(1.85rem,3vw,2.4rem)] font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
              {activeCommand.name}
            </h1>
            <p className="mt-3 text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
              {activeCommand.summary}
            </p>

            {/* Usage block */}
            <section className="mt-8">
              <h2 className="text-base font-semibold text-neutral-950 dark:text-white">Usage</h2>
              <div className="mt-2.5">
                <CodeBlock language="bash" code={activeCommand.usage} />
              </div>
            </section>

            {/* Interactive terminal pre-loaded for this command */}
            <section className="mt-8">
              <h2 className="mb-2.5 text-base font-semibold text-neutral-950 dark:text-white">
                Try it in the browser
              </h2>
              <CliTerminal
                state={cliState}
                onUpdateState={setCliState}
                starterCommand={activeCommand.examples[0]?.command ?? activeCommand.name}
                quickCommands={activeCommand.examples.map((e) => e.command)}
                queuedCommand={queuedCommand}
                onQueuedHandled={() => setQueuedCommand(null)}
                title={`${activeCommand.name} simulator`}
              />
            </section>

            {/* Interactive profile & credential manager for udr config */}
            {activeCommand.id === 'config' && (
              <CliProfilesPanel state={cliState} onRunCommand={triggerRun} />
            )}

            {/* Subcommands table */}
            {activeCommand.subcommands && activeCommand.subcommands.length > 0 && (
              <section className="mt-10">
                <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
                  Subcommands
                </h2>
                <div className="mt-3 overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-neutral-200 bg-neutral-50/70 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-400">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Command</th>
                        <th className="px-4 py-2.5 font-medium">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
                      {activeCommand.subcommands.map((sub) => (
                        <tr key={sub.name}>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-neutral-950 dark:text-white">
                            {sub.usage}
                          </td>
                          <td className="px-4 py-3 text-[13px] text-neutral-600 dark:text-neutral-300">
                            {sub.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Options table */}
            <section className="mt-10">
              <h2 className="text-base font-semibold text-neutral-950 dark:text-white">Options</h2>
              <div className="mt-3 overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-neutral-200 bg-neutral-50/70 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-400">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Flag</th>
                      <th className="px-4 py-2.5 font-medium">Type</th>
                      <th className="px-4 py-2.5 font-medium">Default</th>
                      <th className="px-4 py-2.5 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
                    {activeCommand.options.map((opt) => (
                      <tr key={opt.flag}>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-neutral-950 dark:text-white">
                          {opt.alias ? `${opt.alias}, ` : ''}
                          {opt.flag}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                          {opt.type}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                          {opt.defaultValue ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-[13px] text-neutral-600 dark:text-neutral-300">
                          {opt.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Examples */}
            <section className="mt-10">
              <h2 className="text-base font-semibold text-neutral-950 dark:text-white">Examples</h2>
              <div className="mt-3 space-y-3">
                {activeCommand.examples.map((ex) => (
                  <div
                    key={ex.command}
                    className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#111111]"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                        {ex.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => triggerRun(ex.command)}
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 dark:border-neutral-700 dark:bg-[#1a1a1a] dark:text-neutral-200 dark:hover:bg-neutral-800"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>Run</span>
                      </button>
                    </div>
                    <CodeBlock language="bash" code={ex.command} />
                  </div>
                ))}
              </div>
            </section>

            {/* Prev / Next */}
            <div className="mt-12 flex items-center justify-between gap-4 border-t border-neutral-200 pt-6 dark:border-neutral-800">
              {prevCommand ? (
                <button
                  type="button"
                  onClick={() => onSelectCommand(prevCommand.id)}
                  className="inline-flex flex-col items-start rounded-xl px-3 py-2 text-left transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900"
                >
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">Previous</span>
                  <span className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-medium text-neutral-950 dark:text-white">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{prevCommand.name}</span>
                  </span>
                </button>
              ) : (
                <div />
              )}

              {nextCommand && (
                <button
                  type="button"
                  onClick={() => onSelectCommand(nextCommand.id)}
                  className="inline-flex flex-col items-end rounded-xl px-3 py-2 text-right transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-900"
                >
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">Next</span>
                  <span className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-medium text-neutral-950 dark:text-white">
                    <span>{nextCommand.name}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              )}
            </div>
          </article>
        ) : (
          <div className="max-w-4xl">
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Command Line Interface
            </p>
            <h1 className="mt-2 text-[clamp(2rem,3.5vw,2.75rem)] font-semibold tracking-[-0.03em] text-neutral-950 dark:text-white">
              UDR CLI
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
              Scaffold agent workspaces, run local dev servers, deploy to preview or production,
              stream logs, sync environment variables, and toggle firewall protections directly from
              your terminal.
            </p>

            {/* Install switcher */}
            <section className="mt-8">
              <div className="mb-2.5 flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
                  Install
                </h2>
                <div
                  role="tablist"
                  aria-label="Package manager"
                  className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-100/70 p-0.5 dark:border-neutral-800 dark:bg-[#141414]"
                >
                  {CLI_INSTALL_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={installTab === tab.id}
                      onClick={() => setInstallTab(tab.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        installTab === tab.id
                          ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                          : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              <CodeBlock language="bash" code={activeInstall.command} />
            </section>

            {/* Interactive CLI terminal */}
            <section className="mt-10">
              <div className="mb-2.5 flex items-center gap-2">
                <Terminal className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                <h2 className="text-base font-semibold text-neutral-950 dark:text-white">
                  Interactive terminal
                </h2>
              </div>
              <CliTerminal
                state={cliState}
                onUpdateState={setCliState}
                starterCommand="udr inspect"
                queuedCommand={queuedCommand}
                onQueuedHandled={() => setQueuedCommand(null)}
              />
            </section>

            {/* Command directory */}
            <section className="mt-12">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-xl font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
                  Commands
                </h2>
                <span className="text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                  {CLI_COMMANDS.length} commands
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {CLI_COMMANDS.map((cmd) => (
                  <button
                    key={cmd.id}
                    type="button"
                    onClick={() => onSelectCommand(cmd.id)}
                    className="group flex flex-col items-start rounded-xl border border-neutral-200 bg-white p-4 text-left transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#111111] dark:hover:border-neutral-700"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-neutral-950 dark:text-white">
                        {cmd.name}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-neutral-900 dark:group-hover:text-white" />
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                      {cmd.summary}
                    </p>
                  </button>
                ))}
              </div>
            </section>

            {/* Global options */}
            <section className="mt-12">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-neutral-950 dark:text-white">
                Global options
              </h2>
              <div className="mt-4 overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#111111]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-neutral-200 bg-neutral-50/70 text-xs text-neutral-500 dark:border-neutral-800 dark:bg-[#161616] dark:text-neutral-400">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Flag</th>
                      <th className="px-4 py-2.5 font-medium">Type</th>
                      <th className="px-4 py-2.5 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800/80">
                    {CLI_GLOBAL_OPTIONS.map((opt) => (
                      <tr key={opt.flag}>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-neutral-950 dark:text-white">
                          {opt.alias ? `${opt.alias}, ` : ''}
                          {opt.flag}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-neutral-500 dark:text-neutral-400">
                          {opt.type}
                        </td>
                        <td className="px-4 py-3 text-[13px] text-neutral-600 dark:text-neutral-300">
                          {opt.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
