export type TopRoute = 'overview' | 'studio' | 'docs' | 'rest-api' | 'cli' | 'integrations' | 'benchmarks' | 'deploy';

export interface ParsedRoute {
  view: TopRoute;
  docSlug: string;
  sectionId: string;
  apiCategory?: string;
  apiEndpointId?: string;
  apiPage?: 'overview' | 'getting-started' | 'errors' | 'sdk';
  cliCommand?: string;
}

export interface SearchableDocItem {
  slug: string;
  title: string;
  group: string;
  description: string;
  headings: { id: string; text: string }[];
  keywords: string[];
}

export interface SearchResult {
  slug: string;
  title: string;
  group: string;
  description: string;
  matchedHeading?: { id: string; text: string };
  score: number;
}

export interface WorkflowConfig {
  repoName: string;
  branch: string;
  nodeVersion: '20' | '22' | '24';
  packageManager: 'npm' | 'pnpm' | 'bun';
  customDomain: string;
  useRelativeBase: boolean;
  includePrPreviewCheck: boolean;
}

/**
 * Parses a URL hash (e.g. "#/docs/tools#defining-a-tool") into a structured route.
 * Hash routing ensures every nested route works reliably on GitHub Pages without 404s.
 */
export function parseHashRoute(hash: string): ParsedRoute {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === '/') {
    return { view: 'overview', docSlug: 'getting-started', sectionId: '' };
  }

  const [pathPart, sectionPart = ''] = cleaned.split('#');
  const segments = pathPart.split('/').filter(Boolean);

  if (segments.length === 0) {
    return { view: 'overview', docSlug: 'getting-started', sectionId: '' };
  }

  const head = segments[0];
  if (head === 'studio') {
    return { view: 'studio', docSlug: 'getting-started', sectionId: sectionPart };
  }
  if (head === 'docs') {
    const docSlug = segments.slice(1).join('/') || 'getting-started';
    return { view: 'docs', docSlug, sectionId: sectionPart };
  }
  if (head === 'rest-api') {
    const second = segments[1] || '';
    const third = segments[2] || '';
    if (!second) {
      return { view: 'rest-api', docSlug: 'getting-started', sectionId: sectionPart, apiPage: 'overview' };
    }
    if (second === 'getting-started' || second === 'errors' || second === 'sdk') {
      return { view: 'rest-api', docSlug: 'getting-started', sectionId: sectionPart, apiPage: second };
    }
    return {
      view: 'rest-api',
      docSlug: 'getting-started',
      sectionId: sectionPart,
      apiCategory: second,
      apiEndpointId: third || undefined,
    };
  }
  if (head === 'cli') {
    const cliCommand = segments[1] || undefined;
    return { view: 'cli', docSlug: 'getting-started', sectionId: sectionPart, cliCommand };
  }
  if (head === 'integrations') {
    return { view: 'integrations', docSlug: 'getting-started', sectionId: sectionPart };
  }
  if (head === 'benchmarks') {
    return { view: 'benchmarks', docSlug: 'getting-started', sectionId: sectionPart };
  }
  if (head === 'deploy') {
    return { view: 'deploy', docSlug: 'getting-started', sectionId: sectionPart };
  }

  return { view: 'overview', docSlug: 'getting-started', sectionId: '' };
}

/**
 * Formats a structured route back into a hash URL string.
 */
export function formatHashRoute(view: TopRoute, docSlug?: string, sectionId?: string): string {
  if (view === 'overview') return '#/';
  if (view === 'docs') {
    const slug = (docSlug || 'getting-started').replace(/^\/+/, '');
    return sectionId ? `#/docs/${slug}#${sectionId}` : `#/docs/${slug}`;
  }
  if (view === 'rest-api') {
    const sub = (docSlug || '').replace(/^\/+/, '');
    const base = sub ? `#/rest-api/${sub}` : '#/rest-api';
    return sectionId ? `${base}#${sectionId}` : base;
  }
  if (view === 'cli') {
    const sub = (docSlug || '').replace(/^\/+/, '');
    const base = sub ? `#/cli/${sub}` : '#/cli';
    return sectionId ? `${base}#${sectionId}` : base;
  }
  return sectionId ? `#/${view}#${sectionId}` : `#/${view}`;
}

/**
 * Normalizes a GitHub Pages base path ensuring leading and trailing slashes,
 * or returning "./" for relative portable builds.
 */
export function normalizeBasePath(repoName: string, useRelativeBase: boolean): string {
  if (useRelativeBase) return './';
  const trimmed = repoName.trim().replace(/^\/+|\/+$/g, '');
  if (!trimmed) return '/';
  return `/${trimmed}/`;
}

/**
 * Generates a production-ready GitHub Actions workflow YAML for deploying
 * a Vite React application automatically to GitHub Pages.
 */
export function generateGitHubPagesWorkflow(config: WorkflowConfig): string {
  const branch = config.branch.trim() || 'main';
  const repoName = config.repoName.trim().replace(/^\/+|\/+$/g, '') || 'udr-docs';
  const basePathEnv = config.customDomain.trim()
    ? '/'
    : config.useRelativeBase
      ? './'
      : `/${repoName}/`;

  const installCmd =
    config.packageManager === 'pnpm'
      ? 'pnpm install --frozen-lockfile'
      : config.packageManager === 'bun'
        ? 'bun install --frozen-lockfile'
        : 'npm ci';

  const buildCmd =
    config.packageManager === 'pnpm'
      ? 'pnpm build'
      : config.packageManager === 'bun'
        ? 'bun run build'
        : 'npm run build';

  const setupPkgStep =
    config.packageManager === 'pnpm'
      ? `      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 9

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${config.nodeVersion}
          cache: "pnpm"`
      : config.packageManager === 'bun'
        ? `      - name: Setup Bun
        uses: oven-sh/setup-bun@v2`
        : `      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${config.nodeVersion}
          cache: "npm"`;

  const prTrigger = config.includePrPreviewCheck
    ? `\n  pull_request:\n    branches: ["${branch}"]`
    : '';

  const cnameStep = config.customDomain.trim()
    ? `\n      - name: Write CNAME file
        run: echo "${config.customDomain.trim()}" > ./dist/CNAME`
    : '';

  const deployCondition = config.includePrPreviewCheck
    ? `\n    if: github.event_name != 'pull_request'`
    : '';

  return `name: Deploy UDR Docs to GitHub Pages

on:
  push:
    branches: ["${branch}"]${prTrigger}
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

${setupPkgStep}

      - name: Install dependencies
        run: ${installCmd}

      - name: Build static site
        env:
          VITE_BASE_PATH: "${basePathEnv}"
        run: ${buildCmd}${cnameStep}

      - name: Setup GitHub Pages
        uses: actions/configure-pages@v5

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:${deployCondition}
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`;
}

/**
 * Generates a matching vite.config.ts snippet for GitHub Pages.
 */
export function generateViteConfigSnippet(config: WorkflowConfig): string {
  const baseValue = config.customDomain.trim()
    ? `'/'`
    : config.useRelativeBase
      ? `'./'`
      : `'/${config.repoName.trim().replace(/^\/+|\/+$/g, '') || 'udr-docs'}/'`;

  return `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || ${baseValue},
  plugins: [react(), tailwindcss()],
});`;
}

/**
 * Fuzzy-scores and filters documentation pages & headings for the Cmd+K search modal.
 */
export function searchDocs(items: SearchableDocItem[], rawQuery: string): SearchResult[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return items.slice(0, 7).map((item, idx) => ({
      slug: item.slug,
      title: item.title,
      group: item.group,
      description: item.description,
      score: 100 - idx,
    }));
  }

  const tokens = query.split(/\s+/).filter(Boolean);
  const results: SearchResult[] = [];

  for (const item of items) {
    const titleLower = item.title.toLowerCase();
    const descLower = item.description.toLowerCase();
    const groupLower = item.group.toLowerCase();
    const keywordsLower = item.keywords.join(' ').toLowerCase();

    let score = 0;
    let matchedHeading: { id: string; text: string } | undefined;

    for (const token of tokens) {
      let tokenMatched = false;

      if (titleLower === token) {
        score += 120;
        tokenMatched = true;
      } else if (titleLower.startsWith(token)) {
        score += 80;
        tokenMatched = true;
      } else if (titleLower.includes(token)) {
        score += 50;
        tokenMatched = true;
      }

      if (groupLower.includes(token)) {
        score += 20;
        tokenMatched = true;
      }

      if (keywordsLower.includes(token)) {
        score += 35;
        tokenMatched = true;
      }

      if (descLower.includes(token)) {
        score += 25;
        tokenMatched = true;
      }

      for (const heading of item.headings) {
        if (heading.text.toLowerCase().includes(token)) {
          score += 40;
          tokenMatched = true;
          if (!matchedHeading) {
            matchedHeading = heading;
          }
        }
      }

      if (!tokenMatched) {
        score = -1;
        break;
      }
    }

    if (score > 0) {
      results.push({
        slug: item.slug,
        title: item.title,
        group: item.group,
        description: item.description,
        matchedHeading,
        score,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

export type CodeTokenKind = 'plain' | 'kw' | 'str' | 'fn' | 'type' | 'cm' | 'num' | 'yaml-key' | 'punct';

export interface CodeToken {
  kind: CodeTokenKind;
  value: string;
}

const TS_KEYWORDS = new Set([
  'import', 'export', 'from', 'default', 'const', 'let', 'var', 'return',
  'async', 'await', 'function', 'if', 'else', 'new', 'type', 'interface',
  'true', 'false', 'null', 'undefined', 'throw', 'try', 'catch', 'for', 'of',
  'as', 'typeof', 'satisfies',
]);

const BASH_KEYWORDS = new Set([
  'npx', 'npm', 'pnpm', 'bun', 'git', 'cd', 'mkdir', 'echo', 'run', 'install',
  'ci', 'add', 'init', 'dev', 'build', 'push', 'commit',
]);

/**
 * Lightweight, safe syntax tokenizer (no innerHTML / dangerouslySetInnerHTML).
 */
export function tokenizeCodeLine(line: string, language: string): CodeToken[] {
  const lang = language.toLowerCase();

  if (lang === 'yaml' || lang === 'yml') {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('#')) {
      return [{ kind: 'cm', value: line }];
    }
    const match = line.match(/^(\s*-?\s*)([A-Za-z0-9_.-]+)(:)(\s.*)?$/);
    if (match) {
      const tokens: CodeToken[] = [
        { kind: 'plain', value: match[1] },
        { kind: 'yaml-key', value: match[2] },
        { kind: 'punct', value: match[3] },
      ];
      if (match[4]) {
        const rest = match[4];
        if (rest.trim().startsWith('"') || rest.trim().startsWith("'")) {
          tokens.push({ kind: 'str', value: rest });
        } else {
          tokens.push({ kind: 'plain', value: rest });
        }
      }
      return tokens;
    }
    return [{ kind: 'plain', value: line }];
  }

  if (lang === 'bash' || lang === 'sh' || lang === 'shell') {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('#')) {
      return [{ kind: 'cm', value: line }];
    }
    const parts = line.split(/(\s+|"[^"]*"|'[^']*')/);
    return parts
      .filter((p) => p.length > 0)
      .map((part) => {
        if ((part.startsWith('"') && part.endsWith('"')) || (part.startsWith("'") && part.endsWith("'"))) {
          return { kind: 'str', value: part };
        }
        if (part.startsWith('--') || part.startsWith('-')) {
          return { kind: 'fn', value: part };
        }
        if (BASH_KEYWORDS.has(part)) {
          return { kind: 'kw', value: part };
        }
        if (part === '$') {
          return { kind: 'punct', value: part };
        }
        return { kind: 'plain', value: part };
      });
  }

  if (lang === 'md' || lang === 'markdown') {
    if (line.trimStart().startsWith('#')) {
      return [{ kind: 'kw', value: line }];
    }
    if (line.trimStart().startsWith('-') || line.trimStart().startsWith('*')) {
      return [{ kind: 'str', value: line }];
    }
    return [{ kind: 'plain', value: line }];
  }

  // TypeScript / JavaScript / JSON tokenizer
  const tokens: CodeToken[] = [];
  let i = 0;
  while (i < line.length) {
    // Line comment
    if (line[i] === '/' && line[i + 1] === '/') {
      tokens.push({ kind: 'cm', value: line.slice(i) });
      break;
    }

    // String literal
    if (line[i] === '"' || line[i] === "'" || line[i] === '`') {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j++;
        j++;
      }
      j = Math.min(j + 1, line.length);
      tokens.push({ kind: 'str', value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Identifier or keyword
    if (/[A-Za-z_$]/.test(line[i])) {
      let j = i + 1;
      while (j < line.length && /[A-Za-z0-9_$]/.test(line[j])) j++;
      const word = line.slice(i, j);
      const nextNonSpace = line.slice(j).trimStart()[0];

      if (TS_KEYWORDS.has(word)) {
        tokens.push({ kind: 'kw', value: word });
      } else if (nextNonSpace === '(') {
        tokens.push({ kind: 'fn', value: word });
      } else if (/^[A-Z]/.test(word)) {
        tokens.push({ kind: 'type', value: word });
      } else {
        tokens.push({ kind: 'plain', value: word });
      }
      i = j;
      continue;
    }

    // Number
    if (/[0-9]/.test(line[i])) {
      let j = i + 1;
      while (j < line.length && /[0-9.]/.test(line[j])) j++;
      tokens.push({ kind: 'num', value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Punctuation
    if (/[{}()[\];,.:=<>?!&|+-]/.test(line[i])) {
      tokens.push({ kind: 'punct', value: line[i] });
      i++;
      continue;
    }

    // Whitespace / other
    let j = i + 1;
    while (j < line.length && !/[/"'`A-Za-z_$0-9{}()[\];,.:=<>?!&|+-]/.test(line[j])) j++;
    tokens.push({ kind: 'plain', value: line.slice(i, j) });
    i = j;
  }

  return tokens;
}
