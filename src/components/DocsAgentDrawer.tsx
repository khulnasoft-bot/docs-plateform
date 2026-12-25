import { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  BookOpen,
  Code2,
  Compass,
  Loader2,
  RotateCcw,
  Sparkles,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { CLI_COMMANDS } from '../data/cliData';
import { DOC_PAGES } from '../data/docsData';
import { API_ENDPOINTS } from '../data/restApiData';
import {
  AgentMessage,
  AgentSourceKind,
  AgentSourceRef,
  SUGGESTED_AGENT_PROMPTS,
  buildKnowledgeBase,
  parseAgentBlocks,
  parseInlineSegments,
  retrieveRelevantSources,
  toSourceRefs,
} from '../utils/docsAgentUtils';
import { TopRoute } from '../utils/docsUtils';
import { CodeBlock } from './CodeBlock';

const STORAGE_KEY = 'udr_portal_agent_history_v1';
const MAX_MESSAGES = 24;

interface DocsAgentDrawerProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (view: TopRoute, docSlug?: string, sectionId?: string) => void;
  pendingPrompt?: string | null;
  onClearPendingPrompt?: () => void;
}

function loadHistory(): AgentMessage[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (m): m is AgentMessage =>
          Boolean(m) &&
          typeof m.id === 'string' &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string',
      )
      .slice(-MAX_MESSAGES);
  } catch {
    return [];
  }
}

function saveHistory(messages: AgentMessage[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES)));
  } catch {
    /* ignore storage quota errors */
  }
}

function SourceIcon({ kind }: { kind: AgentSourceKind }) {
  if (kind === 'api') return <Code2 className="h-3 w-3 shrink-0" />;
  if (kind === 'cli') return <Terminal className="h-3 w-3 shrink-0" />;
  if (kind === 'guide') return <Compass className="h-3 w-3 shrink-0" />;
  return <BookOpen className="h-3 w-3 shrink-0" />;
}

function InlineText({ text }: { text: string }) {
  const segments = parseInlineSegments(text);
  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.type === 'code') {
          return (
            <code
              key={idx}
              className="rounded border border-neutral-200/80 bg-neutral-100 px-1 py-0.5 font-mono text-[12px] text-neutral-900 dark:border-neutral-700/80 dark:bg-neutral-800/90 dark:text-neutral-100"
            >
              {seg.value}
            </code>
          );
        }
        if (seg.type === 'bold') {
          return (
            <strong key={idx} className="font-semibold text-neutral-950 dark:text-white">
              {seg.value}
            </strong>
          );
        }
        return <span key={idx}>{seg.value}</span>;
      })}
    </>
  );
}

function AssistantMarkdown({ content }: { content: string }) {
  const blocks = useMemo(() => parseAgentBlocks(content), [content]);

  return (
    <div className="space-y-3 text-[13.5px] leading-[1.6] text-neutral-800 dark:text-neutral-200">
      {blocks.map((block, idx) => {
        if (block.type === 'heading') {
          return (
            <h4
              key={idx}
              className={`font-semibold tracking-tight text-neutral-950 dark:text-white ${
                block.level === 1 ? 'text-[15px] pt-1' : 'text-[13.5px] pt-0.5'
              }`}
            >
              <InlineText text={block.text} />
            </h4>
          );
        }
        if (block.type === 'code') {
          return (
            <CodeBlock
              key={idx}
              code={block.code}
              language={block.language}
              filename={block.language && block.language !== 'text' ? block.language : undefined}
              className="text-[12px]"
            />
          );
        }
        if (block.type === 'list') {
          const ListTag = block.ordered ? 'ol' : 'ul';
          return (
            <ListTag
              key={idx}
              className={`space-y-1.5 pl-5 ${block.ordered ? 'list-decimal' : 'list-disc'}`}
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="pl-0.5">
                  <InlineText text={item} />
                </li>
              ))}
            </ListTag>
          );
        }
        return (
          <p key={idx}>
            <InlineText text={block.text} />
          </p>
        );
      })}
    </div>
  );
}

export function DocsAgentDrawer({
  open,
  onClose,
  onNavigate,
  pendingPrompt,
  onClearPendingPrompt,
}: DocsAgentDrawerProps) {
  const [messages, setMessages] = useState<AgentMessage[]>(() =>
    typeof window !== 'undefined' ? loadHistory() : [],
  );
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const submittingRef = useRef(false);

  const knowledgeBase = useMemo(
    () =>
      buildKnowledgeBase({
        docPages: DOC_PAGES,
        apiEndpoints: API_ENDPOINTS,
        cliCommands: CLI_COMMANDS,
      }),
    [],
  );

  useEffect(() => {
    saveHistory(messages);
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoading, open]);

  const askQuestion = async (rawQuestion: string, appendUserMessage = true) => {
    const question = rawQuestion.trim();
    if (!question || submittingRef.current) return;

    submittingRef.current = true;
    setIsLoading(true);
    setLastFailedQuestion(null);

    const priorHistory = messages
      .filter((m) => !m.error)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    const matchedSources = retrieveRelevantSources(knowledgeBase, question, 6);
    const sourceRefs = toSourceRefs(matchedSources);

    if (appendUserMessage) {
      const userMsg: AgentMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: 'user',
        content: question,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, userMsg].slice(-MAX_MESSAGES));
      setInput('');
    }

    try {
      const response = await fetch('/api/agent/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          history: priorHistory,
          sources: matchedSources.map((s) => ({
            title: s.title,
            subtitle: s.subtitle,
            hash: s.hash,
            snippet: s.snippet,
          })),
          currentPath: window.location.hash || '#/',
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const payload = contentType.includes('application/json') ? await response.json() : null;

      if (!response.ok) {
        const errorText =
          payload && typeof payload.error === 'string'
            ? payload.error
            : response.status === 404 || response.status === 405
              ? 'The AI agent server route (/api/agent/ask) is unavailable on this host.'
              : `Request failed with status ${response.status}.`;
        throw new Error(errorText);
      }

      const answerText =
        payload && typeof payload.answer === 'string' ? payload.answer.trim() : '';
      if (!answerText) {
        throw new Error('The AI agent returned an empty response. Please try again.');
      }

      const assistantMsg: AgentMessage = {
        id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: 'assistant',
        content: answerText,
        sources: sourceRefs,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg].slice(-MAX_MESSAGES));
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach the AI agent right now. Please try again.';
      setLastFailedQuestion(question);
      const errMsg: AgentMessage = {
        id: `e-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: 'assistant',
        content: message,
        sources: sourceRefs,
        error: true,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errMsg].slice(-MAX_MESSAGES));
    } finally {
      setIsLoading(false);
      submittingRef.current = false;
    }
  };

  useEffect(() => {
    if (open && pendingPrompt && pendingPrompt.trim()) {
      const prompt = pendingPrompt.trim();
      onClearPendingPrompt?.();
      void askQuestion(prompt, true);
    }
  }, [open, pendingPrompt]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void askQuestion(input, true);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void askQuestion(input, true);
    }
  };

  const handleSourceClick = (source: AgentSourceRef) => {
    onNavigate(source.route.view, source.route.slug, source.route.sectionId);
    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  const handleClear = () => {
    setMessages([]);
    setLastFailedQuestion(null);
    inputRef.current?.focus();
  };

  const handleRetry = () => {
    if (!lastFailedQuestion) return;
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      return last?.error ? prev.slice(0, -1) : prev;
    });
    void askQuestion(lastFailedQuestion, false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Ask AI Agent"
    >
      <aside className="flex h-full w-full max-w-lg flex-col border-l border-neutral-200 bg-[#fafafa] shadow-2xl dark:border-neutral-800 dark:bg-[#0e0e0e]">
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-neutral-200 px-5 dark:border-neutral-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-900 dark:border-neutral-700 dark:bg-[#161616] dark:text-neutral-100">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-neutral-950 dark:text-white">
                Ask AI
              </h2>
              <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                Grounded in docs, REST API &amp; CLI
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear conversation"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-200/60 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Ask AI drawer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-200/60 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Message thread */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col justify-center gap-6 py-4">
              <div className="space-y-2">
                <p className="text-base font-semibold tracking-tight text-neutral-950 dark:text-white">
                  Ask anything about UDR
                </p>
                <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                  Get concise answers, code snippets, and best practices backed directly by this
                  portal&apos;s docs, REST API reference, and CLI commands.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  Try asking
                </p>
                <div className="grid gap-2">
                  {SUGGESTED_AGENT_PROMPTS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => void askQuestion(item.prompt, true)}
                      disabled={isLoading}
                      className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-left transition-colors hover:border-neutral-300 hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-800 dark:bg-[#141414] dark:hover:border-neutral-700 dark:hover:bg-[#1a1a1a]"
                    >
                      <span className="block text-xs font-medium text-neutral-900 dark:text-neutral-100">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-neutral-500 dark:text-neutral-400">
                        {item.prompt}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {messages.map((msg, idx) => {
                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-neutral-900 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white dark:bg-neutral-100 dark:text-neutral-950">
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                if (msg.error) {
                  const isLast = idx === messages.length - 1;
                  return (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 dark:border-rose-900/70 dark:bg-rose-950/30"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-rose-900 dark:text-rose-200">
                            {msg.content}
                          </p>
                          {isLast && lastFailedQuestion && (
                            <button
                              type="button"
                              onClick={handleRetry}
                              disabled={isLoading}
                              className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 dark:border-rose-800 dark:bg-[#1a1112] dark:text-rose-300 dark:hover:bg-rose-950/60"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Retry
                            </button>
                          )}
                        </div>
                      </div>
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 border-t border-rose-200/70 pt-2.5 dark:border-rose-900/60">
                          <p className="mb-1.5 text-[11px] font-medium text-rose-800/80 dark:text-rose-300/80">
                            Related portal pages
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.sources.slice(0, 4).map((source) => (
                              <button
                                key={source.id}
                                type="button"
                                onClick={() => handleSourceClick(source)}
                                className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:text-white"
                              >
                                <SourceIcon kind={source.kind} />
                                <span className="truncate">{source.title}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <div
                    key={msg.id}
                    className="rounded-2xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#141414]"
                  >
                    <AssistantMarkdown content={msg.content} />
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-4 border-t border-neutral-200/80 pt-3 dark:border-neutral-800">
                        <p className="mb-2 text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                          Sources
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.sources.slice(0, 4).map((source) => (
                            <button
                              key={source.id}
                              type="button"
                              onClick={() => handleSourceClick(source)}
                              title={source.subtitle}
                              className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-950 dark:border-neutral-800 dark:bg-[#1a1a1a] dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white"
                            >
                              <SourceIcon kind={source.kind} />
                              <span className="truncate">{source.title}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-center gap-2.5 rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-xs text-neutral-600 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                  <span>Searching docs and drafting an answer…</span>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="shrink-0 border-t border-neutral-200 bg-[#fafafa] p-4 dark:border-neutral-800 dark:bg-[#0e0e0e]"
        >
          <div className="flex items-end gap-2 rounded-xl border border-neutral-300 bg-white p-2 transition-colors focus-within:border-neutral-900 focus-within:ring-1 focus-within:ring-neutral-900/15 dark:border-neutral-700 dark:bg-[#141414] dark:focus-within:border-neutral-300 dark:focus-within:ring-neutral-100/15">
            <label htmlFor="docs-agent-input" className="sr-only">
              Ask a question about UDR documentation, API, or CLI
            </label>
            <textarea
              ref={inputRef}
              id="docs-agent-input"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about docs, endpoints, CLI, or best practices…"
              disabled={isLoading}
              className="max-h-28 min-h-[36px] flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-neutral-950 placeholder:text-neutral-400 focus:outline-none focus-visible:outline-none disabled:opacity-60 dark:text-neutral-100"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send question"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-neutral-100 dark:text-neutral-950 dark:hover:bg-neutral-200"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowUp className="h-4 w-4" />
              )}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
            Enter to send · Shift+Enter for newline · Verify commands before running in production
          </p>
        </form>
      </aside>
    </div>
  );
}
