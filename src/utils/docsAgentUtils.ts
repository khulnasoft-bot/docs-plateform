import { CliCommand } from '../data/cliData';
import { DocPage } from '../data/docsData';
import { ApiEndpoint } from '../types/restApi';
import { TopRoute, formatHashRoute } from './docsUtils';

export type AgentSourceKind = 'doc' | 'api' | 'cli' | 'guide';

export interface AgentSource {
  id: string;
  kind: AgentSourceKind;
  title: string;
  subtitle: string;
  snippet: string;
  hash: string;
  route: {
    view: TopRoute;
    slug?: string;
    sectionId?: string;
  };
  keywords: string[];
}

export interface AgentSourceRef {
  id: string;
  kind: AgentSourceKind;
  title: string;
  subtitle: string;
  hash: string;
  route: {
    view: TopRoute;
    slug?: string;
    sectionId?: string;
  };
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: AgentSourceRef[];
  error?: boolean;
  timestamp: number;
}

export type AgentContentBlock =
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'code'; language: string; code: string };

export type InlineSegment =
  | { type: 'text'; value: string }
  | { type: 'code'; value: string }
  | { type: 'bold'; value: string };

export const SUGGESTED_AGENT_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: 'CLI profiles',
    prompt: 'How do I create and switch CLI config profiles with udr config and keep tokens safe?',
  },
  {
    label: 'REST API simulator',
    prompt: 'How do Simulator mode, Live fetch mode, and OpenAPI import work in the REST API reference?',
  },
  {
    label: 'Project structure',
    prompt: 'How should I organize a UDR filesystem workspace with tools, skills, and subagents?',
  },
  {
    label: 'GitHub Pages',
    prompt: 'What are the best practices for deploying this portal to GitHub Pages with SEO and sitemap?',
  },
];

const PORTAL_BEST_PRACTICE_GUIDES: AgentSource[] = [
  {
    id: 'guide-gh-pages',
    kind: 'guide',
    title: 'GitHub Pages Deployment & SEO',
    subtitle: 'Deploy · CI/CD',
    snippet:
      'Use hash routing (#/docs/..., #/rest-api/..., #/cli/...) so nested routes never 404 on GitHub Pages subpaths. Build with VITE_BASE_PATH=./ and SITE_URL set in .github/workflows/deploy.yml so scripts/generate-sitemap.mjs emits dist/sitemap.xml and dist/robots.txt for all docs, API endpoints, and CLI commands. Dynamic per-page title, OpenGraph, and canonical metadata update on every route change.',
    hash: '#/deploy',
    route: { view: 'deploy' },
    keywords: ['github', 'pages', 'deploy', 'ci', 'cd', 'actions', 'workflow', 'sitemap', 'robots', 'seo', 'vite_base_path', 'subpath', 'hash', 'routing'],
  },
  {
    id: 'guide-rest-api-modes',
    kind: 'guide',
    title: 'Simulator, Live Fetch & OpenAPI Import',
    subtitle: 'REST API · Debugging',
    snippet:
      'The REST API reference runs in Simulator mode by default with state persisted in localStorage (projects, deployments, domains, env vars, DNS, webhooks, stores, firewall rules, IP blocks). Switch to Live fetch mode to send requests directly to a custom API base URL (target server must allow browser CORS). Import any OpenAPI 3.0/3.1 JSON spec to browse and test endpoints, and replay previous requests from the Request History drawer.',
    hash: '#/rest-api',
    route: { view: 'rest-api' },
    keywords: ['simulator', 'live', 'fetch', 'cors', 'openapi', 'import', 'json', 'history', 'replay', 'drawer', 'localstorage', 'base url', 'rest'],
  },
  {
    id: 'guide-cli-security',
    kind: 'guide',
    title: 'CLI Profile & Token Best Practices',
    subtitle: 'CLI · Security',
    snippet:
      'Manage named environments (such as default, staging, or prod) using udr config ls, add, use, set-token, and rm. Pass tokens via scoped environment variables or udr config set-token; the interactive terminal masks tokens in echoed output and displays only redacted prefixes. Prefer --json output for CI scripts.',
    hash: '#/cli/config',
    route: { view: 'cli', slug: 'config' },
    keywords: ['token', 'mask', 'secret', 'security', 'credential', 'profile', 'config', 'ci', 'json', 'env', 'best practice'],
  },
  {
    id: 'guide-ui-studio',
    kind: 'guide',
    title: 'UI Studio — Idea to Web App',
    subtitle: 'UI Studio · Zero-CDN Renderer',
    snippet:
      'Open UI Studio (#/studio) to turn an idea prompt, starter blueprint, or built-in reusable UI component template (Navigation bars, Split/Waitlist Heroes, 3-column Feature grids, Workflow tabs, Monthly/Annual Pricing tables, Testimonials, FAQ accordions, Contact forms, Data tables, Multi-column Footers) into a lightweight single-file web application. Preview components live, insert them at top, below header, or appended to your canvas with Undo support, and export standalone HTML or React TSX.',
    hash: '#/studio',
    route: { view: 'studio' },
    keywords: ['studio', 'ui', 'render', 'builder', 'preview', 'tailwind', 'react', 'tsx', 'export', 'html', 'fast', 'streaming', 'blueprint', 'component', 'library', 'hero', 'pricing', 'feature', 'insert'],
  },
  {
    id: 'guide-design-system-md',
    kind: 'guide',
    title: 'DESIGN.md — AI-Readable Design System Layer',
    subtitle: 'UI Studio · Google Stitch Format',
    snippet:
      'UI Studio includes a Google Stitch-inspired DESIGN.md specification layer (#/docs/design-system and the DESIGN.md button in #/studio). It combines YAML front matter machine tokens (light/dark surface, primary, accent, typography, radius, motion) with 10 canonical Markdown sections, runs real-time WCAG 2.1 contrast auditing across 6 pairs, provides 4 WCAG-verified presets, compiles --udr-* CSS variables into live previews & standalone HTML exports, supports .md file import/export, and automatically grounds Gemini UI generation in /api/studio/render.',
    hash: '#/docs/design-system',
    route: { view: 'docs', slug: 'design-system' },
    keywords: ['design.md', 'design system', 'stitch', 'tokens', 'wcag', 'contrast', 'preset', 'css variables', 'typography', 'yaml', 'import', 'export'],
  },
];

function extractDocSnippet(page: DocPage, maxChars = 620): string {
  const parts: string[] = [page.description];
  for (const section of page.sections) {
    parts.push(`Section: ${section.heading}.`);
    for (const block of section.blocks) {
      if (block.type === 'paragraph') {
        parts.push(block.text);
      } else if (block.type === 'callout') {
        parts.push(`${block.title}: ${block.body}`);
      } else if (block.type === 'list') {
        const itemsText = block.items
          .map((item) => (item.lead ? `${item.lead}: ${item.text}` : item.text))
          .join(' ');
        parts.push(itemsText);
      }
      if (parts.join(' ').length >= maxChars) break;
    }
    if (parts.join(' ').length >= maxChars) break;
  }
  const joined = parts.join(' ').replace(/\s+/g, ' ').trim();
  return joined.length > maxChars ? `${joined.slice(0, maxChars - 1)}…` : joined;
}

export function buildKnowledgeBase(params: {
  docPages: Record<string, DocPage>;
  apiEndpoints: ApiEndpoint[];
  cliCommands: CliCommand[];
}): AgentSource[] {
  const sources: AgentSource[] = [...PORTAL_BEST_PRACTICE_GUIDES];

  for (const page of Object.values(params.docPages)) {
    const headingWords = page.sections.map((s) => s.heading);
    sources.push({
      id: `doc-${page.slug}`,
      kind: 'doc',
      title: page.title,
      subtitle: `Docs · ${page.group}`,
      snippet: extractDocSnippet(page),
      hash: formatHashRoute('docs', page.slug),
      route: { view: 'docs', slug: page.slug },
      keywords: [
        page.slug,
        page.title,
        page.group,
        ...page.keywords,
        ...headingWords,
      ],
    });
  }

  for (const ep of params.apiEndpoints) {
    const paramNames = ep.params.map((p) => `${p.name} (${p.in}:${p.type})`).join(', ');
    const statusList = ep.responses.map((r) => `${r.status} ${r.label}`).join(', ');
    const snippet = [
      `${ep.method} ${ep.path} — ${ep.summary}`,
      ep.scopes.length ? `Scopes: ${ep.scopes.join(', ')}.` : '',
      ep.rateLimit ? `Rate limit: ${ep.rateLimit}.` : '',
      paramNames ? `Params: ${paramNames}.` : '',
      statusList ? `Responses: ${statusList}.` : '',
    ]
      .filter(Boolean)
      .join(' ');

    sources.push({
      id: `api-${ep.id}`,
      kind: 'api',
      title: `${ep.method} ${ep.path}`,
      subtitle: `REST API · ${ep.title}`,
      snippet: snippet.length > 560 ? `${snippet.slice(0, 559)}…` : snippet,
      hash: formatHashRoute('rest-api', `${ep.category}/${ep.id}`),
      route: { view: 'rest-api', slug: `${ep.category}/${ep.id}` },
      keywords: [
        ep.id,
        ep.category,
        ep.method,
        ep.path,
        ep.title,
        ...ep.scopes,
        ...ep.params.map((p) => p.name),
      ],
    });
  }

  for (const cmd of params.cliCommands) {
    const flags = cmd.options.map((o) => o.flag).join(', ');
    const subs = cmd.subcommands?.map((s) => `${s.name}: ${s.description}`).join(' | ') ?? '';
    const examples = cmd.examples.map((e) => e.command).join('; ');
    const snippet = [
      `${cmd.name} — Usage: ${cmd.usage}. ${cmd.summary}`,
      cmd.aliases?.length ? `Aliases: ${cmd.aliases.join(', ')}.` : '',
      subs ? `Subcommands: ${subs}.` : '',
      flags ? `Flags: ${flags}.` : '',
      examples ? `Examples: ${examples}.` : '',
    ]
      .filter(Boolean)
      .join(' ');

    sources.push({
      id: `cli-${cmd.id}`,
      kind: 'cli',
      title: cmd.name,
      subtitle: `CLI · ${cmd.usage}`,
      snippet: snippet.length > 600 ? `${snippet.slice(0, 599)}…` : snippet,
      hash: formatHashRoute('cli', cmd.id),
      route: { view: 'cli', slug: cmd.id },
      keywords: [
        cmd.id,
        cmd.name,
        cmd.category,
        ...(cmd.aliases ?? []),
        ...(cmd.subcommands?.map((s) => s.name) ?? []),
        ...cmd.options.map((o) => o.flag),
      ],
    });
  }

  return sources;
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'what', 'how', 'does',
  'can', 'you', 'your', 'are', 'about', 'into', 'have', 'when', 'where', 'use',
  'using', 'best', 'good', 'make', 'tell', 'show', 'give', 'need', 'want',
]);

function tokenizeQuery(raw: string): string[] {
  const words = raw
    .toLowerCase()
    .replace(/[^a-z0-9/_-]+/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);
  const meaningful = words.filter((w) => !STOP_WORDS.has(w));
  return meaningful.length > 0 ? meaningful : words;
}

export function retrieveRelevantSources(
  kb: AgentSource[],
  query: string,
  limit = 6,
): AgentSource[] {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) {
    return kb.slice(0, limit);
  }

  const normalizedQuery = query.toLowerCase().trim();
  const scored: { source: AgentSource; score: number }[] = [];

  for (const source of kb) {
    const titleLower = source.title.toLowerCase();
    const subtitleLower = source.subtitle.toLowerCase();
    const snippetLower = source.snippet.toLowerCase();
    const keywordsLower = source.keywords.join(' ').toLowerCase();

    let score = 0;

    if (normalizedQuery.length >= 3 && titleLower.includes(normalizedQuery)) {
      score += 80;
    }

    for (const token of tokens) {
      if (titleLower === token || titleLower.includes(` ${token}`) || titleLower.startsWith(token)) {
        score += 36;
      } else if (titleLower.includes(token)) {
        score += 24;
      }

      if (keywordsLower.includes(token)) {
        score += 18;
      }

      if (subtitleLower.includes(token)) {
        score += 12;
      }

      if (snippetLower.includes(token)) {
        score += 8;
      }
    }

    if (normalizedQuery.includes('cli') && source.kind === 'cli') score += 10;
    if ((normalizedQuery.includes('api') || normalizedQuery.includes('endpoint')) && source.kind === 'api') score += 10;
    if ((normalizedQuery.includes('best practice') || normalizedQuery.includes('github pages') || normalizedQuery.includes('seo')) && source.kind === 'guide') score += 14;
    if ((normalizedQuery.includes('doc') || normalizedQuery.includes('agent')) && source.kind === 'doc') score += 6;

    if (score > 0) {
      scored.push({ source, score });
    }
  }

  if (scored.length === 0) {
    return kb.slice(0, Math.min(limit, 4));
  }

  scored.sort((a, b) => b.score - a.score || a.source.title.localeCompare(b.source.title));
  return scored.slice(0, limit).map((entry) => entry.source);
}

export function toSourceRefs(sources: AgentSource[]): AgentSourceRef[] {
  return sources.map((s) => ({
    id: s.id,
    kind: s.kind,
    title: s.title,
    subtitle: s.subtitle,
    hash: s.hash,
    route: s.route,
  }));
}

/**
 * Safely parses assistant markdown into structured renderable blocks without raw HTML.
 */
export function parseAgentBlocks(markdown: string): AgentContentBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: AgentContentBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim() || 'text';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      continue;
    }

    // Heading
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3;
      blocks.push({ type: 'heading', level, text: headingMatch[2].trim() });
      i++;
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', ordered: false, items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', ordered: true, items });
      continue;
    }

    // Paragraph (combine consecutive plain lines)
    const paraLines: string[] = [trimmed];
    i++;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        next.startsWith('```') ||
        /^#{1,3}\s+/.test(next) ||
        /^[-*]\s+/.test(next) ||
        /^\d+\.\s+/.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i++;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  return blocks;
}

/**
 * Splits a single line of prose into plain text, **bold**, and `inline code` segments.
 */
export function parseInlineSegments(text: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      segments.push({ type: 'code', value: token.slice(1, -1) });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ type: 'bold', value: token.slice(2, -2) });
    } else {
      segments.push({ type: 'text', value: token });
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: 'text', value: text }];
}
