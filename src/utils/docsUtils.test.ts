import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatHashRoute,
  generateGitHubPagesWorkflow,
  normalizeBasePath,
  parseHashRoute,
  searchDocs,
  tokenizeCodeLine,
} from './docsUtils';

test('parseHashRoute handles overview, docs slugs, anchors, and top-level views', () => {
  assert.deepEqual(parseHashRoute(''), {
    view: 'overview',
    docSlug: 'getting-started',
    sectionId: '',
  });
  assert.deepEqual(parseHashRoute('#/'), {
    view: 'overview',
    docSlug: 'getting-started',
    sectionId: '',
  });
  assert.deepEqual(parseHashRoute('#/docs/tools#defining-a-tool'), {
    view: 'docs',
    docSlug: 'tools',
    sectionId: 'defining-a-tool',
  });
  assert.deepEqual(parseHashRoute('#/integrations'), {
    view: 'integrations',
    docSlug: 'getting-started',
    sectionId: '',
  });
  assert.deepEqual(parseHashRoute('#/deploy'), {
    view: 'deploy',
    docSlug: 'getting-started',
    sectionId: '',
  });
  assert.deepEqual(parseHashRoute('#/rest-api'), {
    view: 'rest-api',
    docSlug: 'getting-started',
    sectionId: '',
    apiPage: 'overview',
  });
  assert.deepEqual(parseHashRoute('#/rest-api/errors'), {
    view: 'rest-api',
    docSlug: 'getting-started',
    sectionId: '',
    apiPage: 'errors',
  });
  assert.deepEqual(parseHashRoute('#/studio'), {
    view: 'studio',
    docSlug: 'getting-started',
    sectionId: '',
  });
  assert.deepEqual(parseHashRoute('#/rest-api/projects/list-projects'), {
    view: 'rest-api',
    docSlug: 'getting-started',
    sectionId: '',
    apiCategory: 'projects',
    apiEndpointId: 'list-projects',
  });
});

test('formatHashRoute builds clean gh-pages safe hash URLs', () => {
  assert.equal(formatHashRoute('overview'), '#/');
  assert.equal(formatHashRoute('studio'), '#/studio');
  assert.equal(formatHashRoute('docs', 'tools'), '#/docs/tools');
  assert.equal(formatHashRoute('docs', 'tools', 'schema'), '#/docs/tools#schema');
  assert.equal(formatHashRoute('rest-api'), '#/rest-api');
  assert.equal(formatHashRoute('rest-api', 'projects/list-projects'), '#/rest-api/projects/list-projects');
  assert.equal(formatHashRoute('benchmarks'), '#/benchmarks');
});

test('normalizeBasePath handles relative, subpath, and root custom domains', () => {
  assert.equal(normalizeBasePath('my-docs', true), './');
  assert.equal(normalizeBasePath('/my-docs/', false), '/my-docs/');
  assert.equal(normalizeBasePath('', false), '/');
});

test('generateGitHubPagesWorkflow outputs valid branch, base path, and CNAME settings', () => {
  const yaml = generateGitHubPagesWorkflow({
    repoName: 'udr-docs-clone',
    branch: 'main',
    nodeVersion: '22',
    packageManager: 'npm',
    customDomain: '',
    useRelativeBase: false,
    includePrPreviewCheck: true,
  });

  assert.match(yaml, /branches: \["main"\]/);
  assert.match(yaml, /VITE_BASE_PATH: "\/udr-docs-clone\/"/);
  assert.match(yaml, /pull_request:/);
  assert.match(yaml, /actions\/deploy-pages@v4/);

  const customDomainYaml = generateGitHubPagesWorkflow({
    repoName: 'udr-docs-clone',
    branch: 'production',
    nodeVersion: '24',
    packageManager: 'pnpm',
    customDomain: 'docs.example.com',
    useRelativeBase: true,
    includePrPreviewCheck: false,
  });

  assert.match(customDomainYaml, /branches: \["production"\]/);
  assert.match(customDomainYaml, /VITE_BASE_PATH: "\/"/);
  assert.match(customDomainYaml, /docs\.example\.com/);
  assert.match(customDomainYaml, /pnpm install --frozen-lockfile/);
});

test('searchDocs ranks title matches higher and returns matched headings', () => {
  const docs = [
    {
      slug: 'getting-started',
      title: 'Getting Started',
      group: 'Introduction',
      description: 'Scaffold your first agent project.',
      headings: [{ id: 'install', text: 'Install manually' }],
      keywords: ['init', 'cli'],
    },
    {
      slug: 'tools',
      title: 'Tools',
      group: 'Build',
      description: 'Give models safe functions to call.',
      headings: [{ id: 'approval', text: 'Human approval gates' }],
      keywords: ['zod', 'actions'],
    },
  ];

  const byTitle = searchDocs(docs, 'tools');
  assert.equal(byTitle[0]?.slug, 'tools');

  const byHeading = searchDocs(docs, 'approval');
  assert.equal(byHeading.length, 1);
  assert.equal(byHeading[0]?.matchedHeading?.id, 'approval');

  const empty = searchDocs(docs, 'nonexistent-xyz');
  assert.equal(empty.length, 0);
});

test('tokenizeCodeLine safely classifies keywords, strings, and comments', () => {
  const tsTokens = tokenizeCodeLine('import { defineAgent } from "udr"; // entry', 'ts');
  assert.equal(tsTokens[0]?.kind, 'kw');
  assert.equal(tsTokens[0]?.value, 'import');
  assert.ok(tsTokens.some((t) => t.kind === 'str' && t.value === '"udr"'));
  assert.ok(tsTokens.some((t) => t.kind === 'cm' && t.value === '// entry'));

  const yamlTokens = tokenizeCodeLine('  node-version: "22"', 'yaml');
  assert.ok(yamlTokens.some((t) => t.kind === 'yaml-key' && t.value === 'node-version'));
  assert.ok(yamlTokens.some((t) => t.kind === 'str' && t.value.includes('22')));
});
