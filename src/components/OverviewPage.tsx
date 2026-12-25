import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  FileCode2,
  FolderOpen,
  GitPullRequest,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import {
  CHANNEL_SIMULATIONS,
  EXPLORER_FILES,
  USE_CASES,
} from '../data/docsData';
import { TopRoute } from '../utils/docsUtils';
import { CodeBlock } from './CodeBlock';

interface OverviewPageProps {
  onNavigate: (view: TopRoute, docSlug?: string) => void;
}

export function OverviewPage({ onNavigate }: OverviewPageProps) {
  const [installMode, setInstallMode] = useState<'human' | 'agent'>('human');
  const [copiedCmd, setCopiedCmd] = useState(false);

  // Hero interactive channel simulator
  const [activeChannelId, setActiveChannelId] = useState(CHANNEL_SIMULATIONS[0].id);
  const [visibleCount, setVisibleCount] = useState(4);
  const [isReplaying, setIsReplaying] = useState(false);
  const [reactions, setReactions] = useState<Record<string, number>>({
    'software-factory': 1,
    operations: 2,
    'customer-support': 1,
  });
  const timerRef = useRef<number | null>(null);

  // Use cases showcase
  const [activeUseCaseId, setActiveUseCaseId] = useState(USE_CASES[0].id);
  const [showFollowUp, setShowFollowUp] = useState(false);

  // Interactive filesystem explorer
  const [selectedTenant, setSelectedTenant] = useState<'enterprise' | 'pro'>('enterprise');
  const [selectedFilePath, setSelectedFilePath] = useState('instructions/sla.ts');

  // Architecture stack toggle
  const [deployTarget, setDeployTarget] = useState<'managed' | 'self-hosted'>('managed');

  const activeChannel =
    CHANNEL_SIMULATIONS.find((c) => c.id === activeChannelId) || CHANNEL_SIMULATIONS[0];
  const activeUseCase =
    USE_CASES.find((u) => u.id === activeUseCaseId) || USE_CASES[0];
  const activeFile =
    EXPLORER_FILES.find((f) => f.path === selectedFilePath) || EXPLORER_FILES[1];

  const installCommand =
    installMode === 'human'
      ? 'npx @udr/cli@latest init my-workspace'
      : 'curl -fsSL https://udr.dev/install.sh | sh && udr init --non-interactive';

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(installCommand);
    } catch {
      /* ignore clipboard fallback errors */
    }
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
  };

  const handleSelectChannel = (id: string) => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsReplaying(false);
    setActiveChannelId(id);
    const target = CHANNEL_SIMULATIONS.find((c) => c.id === id);
    setVisibleCount(target ? Math.min(3, target.messages.length) : 3);
  };

  const handleReplay = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsReplaying(true);
    setVisibleCount(1);
    let step = 1;
    timerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= activeChannel.messages.length) {
        setVisibleCount(activeChannel.messages.length);
        setIsReplaying(false);
        if (timerRef.current) window.clearInterval(timerRef.current);
      } else {
        setVisibleCount(step);
      }
    }, 650);
  };

  return (
    <div className="bg-[#fafafa] dark:bg-[#0a0a0a]">
      {/* Hero Split */}
      <section className="mx-auto max-w-[1440px] px-5 pb-20 pt-14 sm:px-6 lg:px-8 lg:pb-28 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left hero column */}
          <div className="lg:col-span-5">
            <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
              UDR · Unified Document Representation
            </p>
            <h1 className="text-[clamp(2.5rem,4.5vw,4rem)] font-medium leading-[1.06] tracking-[-0.035em] text-neutral-950 dark:text-white">
              Build production AI agents
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-[1.6] text-neutral-600 dark:text-neutral-400">
              UDR (Unified Document Representation) is an open-source framework for durable,
              long-running work. Build, govern, and evolve enterprise-grade workspaces that scale.
            </p>

            {/* Interactive command toggle */}
            <div className="mt-9 max-w-md">
              <div
                className="flex items-center gap-4 text-xs"
                role="group"
                aria-label="Installation audience"
              >
                <button
                  type="button"
                  aria-pressed={installMode === 'human'}
                  onClick={() => setInstallMode('human')}
                  className={`pb-1 transition-colors whitespace-nowrap ${
                    installMode === 'human'
                      ? 'font-semibold text-neutral-950 dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                  }`}
                >
                  For you
                </button>
                <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                  |
                </span>
                <button
                  type="button"
                  aria-pressed={installMode === 'agent'}
                  onClick={() => setInstallMode('agent')}
                  className={`pb-1 transition-colors whitespace-nowrap ${
                    installMode === 'agent'
                      ? 'font-semibold text-neutral-950 dark:text-white'
                      : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                  }`}
                >
                  For your agent
                </button>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-3 rounded-full border border-neutral-200 bg-white px-4 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-neutral-800 dark:bg-[#121212]">
                <div className="flex min-w-0 items-center gap-2 font-mono text-[13px]">
                  <span className="select-none text-neutral-400">$</span>
                  <span className="truncate text-neutral-900 dark:text-neutral-100">
                    {installCommand}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyInstall}
                  aria-label={copiedCmd ? 'Command copied' : 'Copy install command'}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  {copiedCmd ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
                <span className="tabular-nums">v1.27.0</span>
                <span aria-hidden="true">·</span>
                <span>Apache-2.0</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('docs', 'getting-started')}
                  className="inline-flex items-center gap-1 font-medium text-neutral-900 transition-colors hover:underline dark:text-neutral-200"
                >
                  Read the docs
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Right interactive session simulator */}
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-neutral-800 dark:bg-[#101010]">
              {/* Subtle window chrome */}
              <div className="flex items-center justify-between border-b border-neutral-200/80 px-4 py-2.5 dark:border-neutral-800">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
                  <span className="h-2.5 w-2.5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
                </div>
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  {activeChannel.label}
                </span>
                <div className="w-12" />
              </div>

              {/* Channel messages */}
              <div className="min-h-[340px] space-y-5 p-5 sm:p-6">
                {activeChannel.messages.slice(0, visibleCount).map((msg) => (
                  <div key={msg.id} className="flex items-start gap-3">
                    <div
                      aria-hidden="true"
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-semibold text-white ${
                        msg.accent || 'bg-neutral-800'
                      }`}
                    >
                      {msg.sender[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2 text-xs">
                        <span className="font-semibold text-neutral-950 dark:text-white">
                          {msg.sender}
                        </span>
                        <span className="text-neutral-500 dark:text-neutral-400">{msg.role}</span>
                        <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                          ·
                        </span>
                        <span className="tabular-nums text-neutral-500 dark:text-neutral-400">
                          {msg.time}
                        </span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
                        {msg.text}
                      </p>

                      {msg.cardTitle && (
                        <div className="mt-2.5 rounded-lg border border-neutral-200/90 bg-neutral-50/70 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-[#171717]">
                          <div className="flex items-center gap-2 text-xs font-medium text-neutral-950 dark:text-neutral-100">
                            <GitPullRequest className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                            <span className="truncate">{msg.cardTitle}</span>
                          </div>
                          {msg.cardMeta && (
                            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                              {msg.cardMeta}
                            </p>
                          )}
                          {msg.checks && (
                            <ul className="mt-2 space-y-1 border-t border-neutral-200/70 pt-2 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                              {msg.checks.map((chk) => (
                                <li key={chk} className="flex items-center gap-1.5">
                                  <Check className="h-3 w-3 shrink-0 text-neutral-500" />
                                  <span>{chk}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      {msg.command && (
                        <div className="mt-2 inline-flex max-w-full items-center gap-2 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-xs text-neutral-700 dark:border-neutral-800 dark:bg-[#171717] dark:text-neutral-300">
                          <Terminal className="h-3 w-3 shrink-0 text-neutral-400" />
                          <span className="truncate">{msg.command}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setReactions((prev) => ({
                        ...prev,
                        [activeChannel.id]: (prev[activeChannel.id] || 0) + 1,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-100 tabular-nums dark:border-neutral-800 dark:bg-[#171717] dark:text-neutral-300 dark:hover:bg-neutral-800"
                  >
                    <span>{activeChannel.reactionLabel}</span>
                    <span className="text-neutral-500 dark:text-neutral-400">
                      {reactions[activeChannel.id] || 1}
                    </span>
                  </button>
                </div>
              </div>

              {/* Channel selector & replay bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200/80 bg-neutral-50/70 px-4 py-3 dark:border-neutral-800 dark:bg-[#141414]">
                <div
                  role="radiogroup"
                  aria-label="Session channel"
                  className="flex flex-wrap items-center gap-1"
                >
                  {CHANNEL_SIMULATIONS.map((ch) => {
                    const checked = ch.id === activeChannel.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => handleSelectChannel(ch.id)}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          checked
                            ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                            : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                        }`}
                      >
                        {ch.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 transition-colors hover:bg-neutral-100 whitespace-nowrap dark:border-neutral-700 dark:bg-[#1c1c1c] dark:text-neutral-100 dark:hover:bg-neutral-800"
                >
                  {isReplaying ? (
                    <RotateCcw className="h-3 w-3 animate-spin" />
                  ) : (
                    <Play className="h-3 w-3" />
                  )}
                  <span>{activeChannel.triggerLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="border-t border-neutral-200/80 py-20 lg:py-24 dark:border-neutral-800/80">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.03em] text-neutral-950 dark:text-white">
                Agents that run your company, power your product, or work alongside you
              </h2>
              <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400">
                Start from a focused template or compose capabilities directly inside your repo.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('docs', 'use-cases')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 transition-colors hover:underline whitespace-nowrap dark:text-neutral-100"
            >
              Explore use cases
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10">
            <div
              role="tablist"
              aria-label="Use cases"
              className="flex flex-wrap gap-6 border-b border-neutral-200 dark:border-neutral-800"
            >
              {USE_CASES.map((uc) => {
                const selected = uc.id === activeUseCase.id;
                return (
                  <button
                    key={uc.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => {
                      setActiveUseCaseId(uc.id);
                      setShowFollowUp(false);
                    }}
                    className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-neutral-950 text-neutral-950 dark:border-white dark:text-white'
                        : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                    }`}
                  >
                    {uc.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              <div className="space-y-6 lg:col-span-5">
                <p className="text-[15px] leading-[1.65] text-neutral-700 dark:text-neutral-300">
                  {activeUseCase.summary}
                </p>

                <dl className="space-y-5 border-t border-neutral-200/80 pt-5 dark:border-neutral-800">
                  {activeUseCase.bullets.map((b) => (
                    <div key={b.title}>
                      <dt className="text-sm font-medium text-neutral-950 dark:text-white">
                        {b.title}
                      </dt>
                      <dd className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                        {b.detail}
                      </dd>
                    </div>
                  ))}
                </dl>

                <button
                  type="button"
                  onClick={() => setShowFollowUp((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-100 dark:hover:bg-neutral-800"
                >
                  <span>{showFollowUp ? 'Hide follow-up trace' : activeUseCase.promptButton}</span>
                </button>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-6 lg:col-span-7 dark:border-neutral-800 dark:bg-[#101010]">
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-medium text-neutral-950 dark:text-white">
                      {activeUseCase.userName}
                    </div>
                    <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-300">
                      {activeUseCase.userMessage}
                    </p>
                  </div>

                  <div className="border-t border-neutral-200/80 pt-5 dark:border-neutral-800">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-neutral-950 dark:text-white">
                        {activeUseCase.agentName}
                      </span>
                      <span aria-hidden="true" className="text-neutral-300 dark:text-neutral-700">
                        ·
                      </span>
                      <span className="text-neutral-500 dark:text-neutral-400">Agent</span>
                    </div>

                    <ul className="mt-3 space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
                      {activeUseCase.toolTrace.map((t) => (
                        <li key={t.tool} className="flex items-center gap-2">
                          <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200">
                            {t.tool}
                          </code>
                          <span>{t.note}</span>
                        </li>
                      ))}
                    </ul>

                    <p className="mt-4 text-sm leading-relaxed text-neutral-900 dark:text-neutral-100">
                      {activeUseCase.agentReply}
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {activeUseCase.sources.map((src) => (
                        <div
                          key={src.title}
                          className="rounded-lg border border-neutral-200 bg-neutral-50/70 px-3.5 py-2.5 dark:border-neutral-800 dark:bg-[#161616]"
                        >
                          <div className="text-xs font-medium text-neutral-950 dark:text-neutral-100">
                            {src.title}
                          </div>
                          <div className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                            {src.meta}
                          </div>
                        </div>
                      ))}
                    </div>

                    {showFollowUp && (
                      <div className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-700 dark:border-neutral-800 dark:bg-[#181818] dark:text-neutral-300">
                        Follow-up trace verified: checkpoint saved with 0 retried tool calls and
                        full evidence citations attached to session history.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Filesystem Explorer: Dynamic where you need it */}
      <section className="border-t border-neutral-200/80 py-20 lg:py-24 dark:border-neutral-800/80">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.03em] text-neutral-950 dark:text-white">
              Dynamic where you need it
            </h2>
            <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400">
              Write your agent as plain files. When it needs to behave differently per customer,
              wrap any module in <code className="font-mono text-sm">defineDynamic</code>.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
            <span className="text-neutral-600 dark:text-neutral-400">
              When the support agent serves
            </span>
            <div
              role="tablist"
              aria-label="Customer context"
              className="inline-flex items-center gap-1 rounded-lg bg-neutral-200/60 p-1 dark:bg-neutral-900"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedTenant === 'enterprise'}
                onClick={() => setSelectedTenant('enterprise')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedTenant === 'enterprise'
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                Acme Org · Enterprise
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={selectedTenant === 'pro'}
                onClick={() => setSelectedTenant('pro')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedTenant === 'pro'
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                Jamie · Pro
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Explorer box */}
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white lg:col-span-9 dark:border-neutral-800 dark:bg-[#101010]">
              <div className="grid grid-cols-1 divide-y divide-neutral-200 md:grid-cols-12 md:divide-x md:divide-y-0 dark:divide-neutral-800">
                {/* File tree */}
                <div className="p-3 md:col-span-4">
                  <div className="flex items-center gap-2 px-3 py-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span className="font-mono font-medium text-neutral-950 dark:text-white">
                      agent/
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>example</span>
                  </div>

                  <div className="mt-1 space-y-0.5">
                    {EXPLORER_FILES.map((file) => {
                      const active = file.path === activeFile.path;
                      return (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => setSelectedFilePath(file.path)}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? 'bg-neutral-100 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white'
                              : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-60" />
                            <span className="truncate font-mono">{file.path}</span>
                          </span>
                          {file.tag && (
                            <span className="shrink-0 text-[11px] font-normal text-neutral-400 dark:text-neutral-500">
                              {file.tag}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Code + Resolved runtime preview */}
                <div className="flex flex-col md:col-span-8">
                  <div className="border-b border-neutral-200 px-5 py-3 dark:border-neutral-800">
                    <div className="font-mono text-xs font-medium text-neutral-950 dark:text-white">
                      {activeFile.path}
                    </div>
                  </div>
                  <div className="border-b border-neutral-200 px-5 py-3 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                    {activeFile.description}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50/80 px-5 py-2.5 text-xs dark:border-neutral-800 dark:bg-[#151515]">
                    <span className="font-medium text-neutral-950 dark:text-white">
                      {selectedTenant === 'enterprise' ? 'Acme Org · Enterprise' : 'Jamie · Pro'}
                    </span>
                    <span className="text-neutral-600 dark:text-neutral-400">
                      {activeFile.outcome[selectedTenant]}
                    </span>
                  </div>
                  <div className="flex-1 bg-white dark:bg-[#101010]">
                    <CodeBlock
                      code={activeFile.code[selectedTenant]}
                      language={activeFile.language}
                      showLineNumbers
                      borderless
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Companion concept links */}
            <div className="flex flex-col justify-center space-y-6 lg:col-span-3">
              {[
                {
                  title: 'Static',
                  desc: 'Build agents from files in a directory, and each file path determines how UDR loads it.',
                  slug: 'concepts/project-structure',
                },
                {
                  title: 'Dynamic',
                  desc: 'Instructions, skills, tools, subagents, connections, and models resolve per session.',
                  slug: 'guides/dynamic-capabilities',
                },
                {
                  title: 'Multi-tenant',
                  desc: 'One deployed agent serves every customer with the plan, data, and access that fits them.',
                  slug: 'guides/auth-and-security',
                },
              ].map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onNavigate('docs', item.slug)}
                  className="group block text-left"
                >
                  <div className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 dark:text-white">
                    <span>{item.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-neutral-400 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {item.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Open-source SDK stack */}
      <section className="border-t border-neutral-200/80 py-20 lg:py-24 dark:border-neutral-800/80">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.03em] text-neutral-950 dark:text-white">
                Built on open-source SDKs, yours to self-host
              </h2>
              <p className="mt-3 text-base text-neutral-600 dark:text-neutral-400">
                Swap any runtime backend or deploy this documentation clone automatically via GitHub
                Actions.
              </p>
            </div>

            <div
              role="group"
              aria-label="Deployment target"
              className="inline-flex w-fit items-center gap-1 rounded-lg bg-neutral-200/60 p-1 dark:bg-neutral-900"
            >
              <button
                type="button"
                aria-pressed={deployTarget === 'managed'}
                onClick={() => setDeployTarget('managed')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  deployTarget === 'managed'
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                Managed
              </button>
              <button
                type="button"
                aria-pressed={deployTarget === 'self-hosted'}
                onClick={() => setDeployTarget('self-hosted')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  deployTarget === 'self-hosted'
                    ? 'bg-white text-neutral-950 shadow-sm dark:bg-neutral-800 dark:text-white'
                    : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                Self-hosted
              </button>
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                layer: 'Durable Workflow',
                desc: 'Checkpointed steps, park between messages, resume cleanly on delivery.',
                backend: deployTarget === 'managed' ? 'Managed Workflows' : 'PostgreSQL Workflow Store',
              },
              {
                layer: 'Isolated Sandboxes',
                desc: 'Per-session filesystem and command execution with scoped credentials.',
                backend: deployTarget === 'managed' ? 'Cloud MicroVM Sandbox' : 'Docker / Firecracker',
              },
              {
                layer: 'Docs Hosting',
                desc: 'Hash-routed static Vite bundle with automated build and deploy.',
                backend: deployTarget === 'managed' ? 'GitHub Pages + Actions' : 'Static Nginx / Caddy',
              },
            ].map((item) => (
              <div
                key={item.layer}
                className="flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#101010]"
              >
                <div>
                  <h3 className="text-base font-medium text-neutral-950 dark:text-white">
                    {item.layer}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-6 border-t border-neutral-200/80 pt-3.5 font-mono text-xs text-neutral-700 dark:border-neutral-800 dark:text-neutral-300">
                  {item.backend}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Unified Developer Portal Bridge & Final CTA */}
      <section className="border-t border-neutral-200/80 py-20 dark:border-neutral-800/80">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 mb-14">
            {[
              {
                title: 'REST API Reference',
                description:
                  'Explore 13 categories including Logs, Storage, and Security with stateful simulation and Live fetch mode.',
                actionLabel: 'Browse REST API',
                onClick: () => onNavigate('rest-api'),
              },
              {
                title: 'CLI Reference',
                description:
                  'Run 15 udr CLI commands interactively in the browser—from init and config to deploy, logs, env, and firewall.',
                actionLabel: 'Open CLI Terminal',
                onClick: () => onNavigate('cli'),
              },
              {
                title: 'OpenAPI 3.1 Import',
                description:
                  'Paste or upload any OpenAPI JSON spec in the browser to generate an interactive API reference immediately.',
                actionLabel: 'Open API Explorer',
                onClick: () => onNavigate('rest-api', 'getting-started'),
              },
              {
                title: 'Automated GitHub Pages',
                description:
                  'Auto-deploy docs, API reference, and CLI docs on push to main with generated sitemap.xml and SEO tags.',
                actionLabel: 'Configure Deploy',
                onClick: () => onNavigate('deploy'),
              },
            ].map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-6 text-left transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#101010] dark:hover:border-neutral-700"
              >
                <div>
                  <h3 className="text-base font-medium text-neutral-950 dark:text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {card.description}
                  </p>
                </div>
                <span className="mt-6 text-xs font-medium text-neutral-950 underline-offset-4 group-hover:underline dark:text-white">
                  {card.actionLabel} →
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-col items-start justify-between gap-6 border-t border-neutral-200/80 pt-12 sm:flex-row sm:items-center dark:border-neutral-800/80">
            <div>
              <h2 className="text-[clamp(1.75rem,3vw,2.25rem)] font-medium tracking-[-0.03em] text-neutral-950 dark:text-white">
                One developer portal. Zero server setup.
              </h2>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                Switch effortlessly between filesystem agent docs, the live REST API reference, and automated Pages deployment.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="rounded-lg bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 whitespace-nowrap dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
              >
                Open UI Studio
              </button>
              <button
                type="button"
                onClick={() => onNavigate('rest-api')}
                className="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100 whitespace-nowrap dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-100 dark:hover:bg-neutral-800"
              >
                Explore REST API
              </button>
              <button
                type="button"
                onClick={() => onNavigate('docs', 'getting-started')}
                className="rounded-lg border border-neutral-200 bg-white px-5 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100 whitespace-nowrap dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-100 dark:hover:bg-neutral-800"
              >
                Open documentation
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
