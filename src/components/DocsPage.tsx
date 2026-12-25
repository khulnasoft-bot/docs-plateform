import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Link2,
  PanelLeft,
  X,
} from 'lucide-react';
import {
  DOC_PAGES,
  DocContentBlock,
  SIDEBAR_GROUPS,
  docPageToMarkdown,
} from '../data/docsData';
import { formatHashRoute } from '../utils/docsUtils';
import { ApiPlayground } from './ApiPlayground';
import { CodeBlock } from './CodeBlock';
import { WorkflowGenerator } from './WorkflowGenerator';

interface DocsPageProps {
  docSlug: string;
  sectionId?: string;
  onSelectDoc: (slug: string, sectionId?: string) => void;
}

const ORDERED_SLUGS = SIDEBAR_GROUPS.flatMap((g) => g.items.map((i) => i.slug));

function TabsBlock({ block }: { block: Extract<DocContentBlock, { type: 'tabs' }> }) {
  const [activeId, setActiveId] = useState(block.tabs[0]?.id || '');
  const active = block.tabs.find((t) => t.id === activeId) || block.tabs[0];

  if (!active) return null;

  return (
    <div className="my-5">
      <div
        role="tablist"
        aria-label={block.label}
        className="flex flex-wrap gap-5 border-b border-neutral-200 dark:border-neutral-800"
      >
        {block.tabs.map((tab) => {
          const selected = tab.id === active.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(tab.id)}
              className={`-mb-px border-b-2 pb-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                selected
                  ? 'border-neutral-950 text-neutral-950 dark:border-white dark:text-white'
                  : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 space-y-3" role="tabpanel">
        {active.description && (
          <p className="text-[15px] leading-[1.7] text-neutral-700 dark:text-neutral-300">
            {active.description}
          </p>
        )}
        <CodeBlock code={active.code} language={active.language} filename={active.filename} />
        {active.footnote && (
          <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            {active.footnote}
          </p>
        )}
      </div>
    </div>
  );
}

export function DocsPage({ docSlug, sectionId, onSelectDoc }: DocsPageProps) {
  const page = DOC_PAGES[docSlug] || DOC_PAGES['getting-started'];
  const [sidebarDrawerOpen, setSidebarDrawerOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [activeHeading, setActiveHeading] = useState<string>(page.sections[0]?.id || '');
  const [copiedPage, setCopiedPage] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showMarkdownSource, setShowMarkdownSource] = useState(false);

  const markdownSource = useMemo(() => docPageToMarkdown(page), [page]);

  const currentIdx = ORDERED_SLUGS.indexOf(page.slug);
  const prevPage = currentIdx > 0 ? DOC_PAGES[ORDERED_SLUGS[currentIdx - 1]] : null;
  const nextPage =
    currentIdx >= 0 && currentIdx < ORDERED_SLUGS.length - 1
      ? DOC_PAGES[ORDERED_SLUGS[currentIdx + 1]]
      : null;

  useEffect(() => {
    setShowMarkdownSource(false);
    setActiveHeading(sectionId || page.sections[0]?.id || '');
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [page.slug, sectionId, page.sections]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveHeading(visible[0].target.id);
        }
      },
      { rootMargin: '-80px 0px -65% 0px', threshold: 0.1 },
    );

    page.sections.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [page.sections]);

  const handleCopyPage = async () => {
    try {
      await navigator.clipboard.writeText(markdownSource);
    } catch {
      /* ignore */
    }
    setCopiedPage(true);
    window.setTimeout(() => setCopiedPage(false), 1800);
  };

  const handleCopyUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}${formatHashRoute('docs', page.slug, activeHeading)}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      /* ignore */
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const toggleGroup = (label: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const renderSidebarNav = (closeOnPick = false) => (
    <nav aria-label="Documentation navigation" className="space-y-6">
      {SIDEBAR_GROUPS.map((group) => {
        const collapsed = !!collapsedGroups[group.label];
        return (
          <div key={group.label}>
            <button
              type="button"
              onClick={() => toggleGroup(group.label)}
              aria-expanded={!collapsed}
              className="flex w-full items-center justify-between px-2.5 py-1 text-left text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
            >
              <span>{group.label}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${collapsed ? '-rotate-90' : ''}`}
              />
            </button>
            {!collapsed && (
              <ul className="mt-1 space-y-0.5">
                {group.items.map((item) => {
                  const active = item.slug === page.slug;
                  return (
                    <li key={item.slug}>
                      <a
                        href={formatHashRoute('docs', item.slug)}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectDoc(item.slug);
                          if (closeOnPick) setSidebarDrawerOpen(false);
                        }}
                        aria-current={active ? 'page' : undefined}
                        className={`block rounded-md px-2.5 py-1.5 text-[13.5px] transition-colors ${
                          active
                            ? 'bg-neutral-200/75 font-medium text-neutral-950 dark:bg-neutral-800 dark:text-white'
                            : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-100'
                        }`}
                      >
                        {item.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-6 lg:px-8">
      {/* Mobile sidebar toggle */}
      <div className="flex items-center justify-between border-b border-neutral-200/80 py-3 lg:hidden dark:border-neutral-800">
        <button
          type="button"
          onClick={() => setSidebarDrawerOpen(true)}
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-800 dark:text-neutral-200"
        >
          <PanelLeft className="h-4 w-4" />
          <span>Menu · {page.title}</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {sidebarDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Documentation menu"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col border-r border-neutral-200 bg-[#fafafa] p-5 overflow-y-auto dark:border-neutral-800 dark:bg-[#0e0e0e]">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-sm font-semibold text-neutral-950 dark:text-white">
                Documentation
              </span>
              <button
                type="button"
                onClick={() => setSidebarDrawerOpen(false)}
                aria-label="Close documentation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-200/60 dark:hover:bg-neutral-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderSidebarNav(true)}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_200px]">
        {/* Left Sticky Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto py-8 pr-4">
            {renderSidebarNav(false)}
          </div>
        </aside>

        {/* Center Prose Column */}
        <main className="min-w-0 py-8 lg:py-10">
          <article className="mx-auto max-w-3xl">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  {page.group}
                </p>
                <h1 className="mt-1.5 text-[clamp(2rem,3.5vw,2.5rem)] font-medium leading-[1.15] tracking-[-0.03em] text-neutral-950 dark:text-white">
                  {page.title}
                </h1>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyPage}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-100 whitespace-nowrap dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  {copiedPage ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedPage ? 'Copied' : 'Copy page'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowMarkdownSource((v) => !v)}
                  aria-pressed={showMarkdownSource}
                  aria-label="Toggle raw Markdown source"
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    showMarkdownSource
                      ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300 dark:hover:bg-neutral-800'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Markdown</span>
                </button>
              </div>
            </div>

            <p className="mt-4 text-[16px] leading-[1.65] text-neutral-600 dark:text-neutral-400">
              {page.description}
            </p>

            {showMarkdownSource ? (
              <div className="mt-8">
                <CodeBlock
                  code={markdownSource}
                  language="md"
                  filename={page.editPath}
                  showLineNumbers
                />
              </div>
            ) : (
              <div className="mt-10 space-y-10">
                {page.sections.map((section) => (
                  <section key={section.id} id={section.id} className="scroll-mt-20">
                    <h2 className="text-[22px] font-medium tracking-[-0.02em] text-neutral-950 dark:text-white">
                      <a
                        href={formatHashRoute('docs', page.slug, section.id)}
                        onClick={(e) => {
                          e.preventDefault();
                          setActiveHeading(section.id);
                          document
                            .getElementById(section.id)
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="hover:underline decoration-neutral-300 underline-offset-4 dark:decoration-neutral-700"
                      >
                        {section.heading}
                      </a>
                    </h2>

                    <div className="mt-4 space-y-4">
                      {section.blocks.map((block, bIdx) => {
                        if (block.type === 'paragraph') {
                          return (
                            <p
                              key={bIdx}
                              className="text-[15px] leading-[1.72] text-neutral-700 dark:text-neutral-300"
                            >
                              {block.text}
                            </p>
                          );
                        }
                        if (block.type === 'list') {
                          return (
                            <ul
                              key={bIdx}
                              className="space-y-2.5 pl-5 text-[15px] leading-[1.65] text-neutral-700 list-disc marker:text-neutral-400 dark:text-neutral-300 dark:marker:text-neutral-600"
                            >
                              {block.items.map((item, iIdx) => (
                                <li key={iIdx}>
                                  {item.lead && (
                                    <strong className="font-medium text-neutral-950 dark:text-white">
                                      {item.lead}.{' '}
                                    </strong>
                                  )}
                                  {item.text}
                                </li>
                              ))}
                            </ul>
                          );
                        }
                        if (block.type === 'code') {
                          return (
                            <CodeBlock
                              key={bIdx}
                              code={block.code}
                              language={block.language}
                              filename={block.filename}
                            />
                          );
                        }
                        if (block.type === 'tabs') {
                          return <TabsBlock key={bIdx} block={block} />;
                        }
                        if (block.type === 'callout') {
                          return (
                            <div
                              key={bIdx}
                              className="rounded-xl border border-neutral-200 bg-neutral-100/60 px-4 py-3.5 text-sm leading-relaxed text-neutral-700 dark:border-neutral-800 dark:bg-[#141414] dark:text-neutral-300"
                            >
                              <div className="font-medium text-neutral-950 dark:text-white">
                                {block.title}
                              </div>
                              <p className="mt-1">{block.body}</p>
                            </div>
                          );
                        }
                        if (block.type === 'table') {
                          return (
                            <div
                              key={bIdx}
                              className="overflow-x-auto rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#101010]"
                            >
                              <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                  <tr className="border-b border-neutral-200 bg-neutral-50/80 dark:border-neutral-800 dark:bg-[#161616]">
                                    {block.headers.map((h) => (
                                      <th
                                        key={h}
                                        className="px-4 py-2.5 text-xs font-medium text-neutral-600 dark:text-neutral-400"
                                      >
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-neutral-200/80 dark:divide-neutral-800">
                                  {block.rows.map((row, rIdx) => (
                                    <tr key={rIdx}>
                                      {row.map((cell, cIdx) => (
                                        <td
                                          key={cIdx}
                                          className={`px-4 py-2.5 ${
                                            cIdx === 0
                                              ? 'font-medium text-neutral-900 dark:text-neutral-100'
                                              : 'text-neutral-600 dark:text-neutral-400'
                                          }`}
                                        >
                                          {cell}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          );
                        }
                        if (block.type === 'workflow-widget') {
                          return <WorkflowGenerator key={bIdx} />;
                        }
                        if (block.type === 'playground-widget') {
                          return <ApiPlayground key={bIdx} />;
                        }
                        return null;
                      })}
                    </div>
                  </section>
                ))}
              </div>
            )}

            {/* Prev / Next pagination */}
            <div className="mt-14 grid grid-cols-1 gap-4 border-t border-neutral-200 pt-8 sm:grid-cols-2 dark:border-neutral-800">
              {prevPage ? (
                <a
                  href={formatHashRoute('docs', prevPage.slug)}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectDoc(prevPage.slug);
                  }}
                  className="group rounded-xl border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#101010] dark:hover:border-neutral-700"
                >
                  <div className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                    <span>Previous</span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-neutral-950 dark:text-white">
                    {prevPage.title}
                  </div>
                </a>
              ) : (
                <div />
              )}

              {nextPage && (
                <a
                  href={formatHashRoute('docs', nextPage.slug)}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectDoc(nextPage.slug);
                  }}
                  className="group rounded-xl border border-neutral-200 bg-white p-4 text-right transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-[#101010] dark:hover:border-neutral-700"
                >
                  <div className="flex items-center justify-end gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                    <span>Next</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <div className="mt-1 text-sm font-medium text-neutral-950 dark:text-white">
                    {nextPage.title}
                  </div>
                </a>
              )}
            </div>
          </article>
        </main>

        {/* Right Sticky Table of Contents */}
        <aside className="hidden xl:block">
          <div className="sticky top-14 py-10 pl-2">
            <p className="text-xs font-medium text-neutral-950 dark:text-white">On this page</p>
            <nav aria-label="On this page" className="mt-3 space-y-1 border-l border-neutral-200 dark:border-neutral-800">
              {page.sections.map((sec) => {
                const active = activeHeading === sec.id;
                return (
                  <a
                    key={sec.id}
                    href={formatHashRoute('docs', page.slug, sec.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveHeading(sec.id);
                      document
                        .getElementById(sec.id)
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className={`-ml-px block border-l py-1 pl-3 text-[13px] transition-colors ${
                      active
                        ? 'border-neutral-950 font-medium text-neutral-950 dark:border-white dark:text-white'
                        : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200'
                    }`}
                  >
                    {sec.heading}
                  </a>
                );
              })}
            </nav>

            <div className="mt-6 space-y-2 border-t border-neutral-200 pt-5 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex items-center gap-2 transition-colors hover:text-neutral-950 dark:hover:text-white"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
                <span>{copiedLink ? 'Section link copied' : 'Copy section link'}</span>
              </button>
              <div className="font-mono text-[11px] text-neutral-400 dark:text-neutral-500">
                {page.editPath}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
