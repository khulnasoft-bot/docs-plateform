import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CLI_COMMANDS } from '../data/cliData.ts';
import { DOC_PAGES } from '../data/docsData.ts';
import { API_ENDPOINTS } from '../data/restApiData.ts';
import {
  buildKnowledgeBase,
  parseAgentBlocks,
  parseInlineSegments,
  retrieveRelevantSources,
} from './docsAgentUtils.ts';

const kb = buildKnowledgeBase({
  docPages: DOC_PAGES,
  apiEndpoints: API_ENDPOINTS,
  cliCommands: CLI_COMMANDS,
});

describe('docsAgentUtils', () => {
  it('indexes docs pages, REST API endpoints, CLI commands, and guides', () => {
    const kinds = new Set(kb.map((s) => s.kind));
    assert.ok(kinds.has('doc'));
    assert.ok(kinds.has('api'));
    assert.ok(kinds.has('cli'));
    assert.ok(kinds.has('guide'));
    assert.ok(kb.length >= Object.keys(DOC_PAGES).length + API_ENDPOINTS.length + CLI_COMMANDS.length);
  });

  it('retrieves udr config for CLI profile queries', () => {
    const results = retrieveRelevantSources(kb, 'How do I switch CLI profiles with udr config set-token?');
    assert.ok(results.length > 0);
    assert.equal(results[0].hash, '#/cli/config');
  });

  it('retrieves REST API endpoint for endpoint-specific queries', () => {
    const results = retrieveRelevantSources(kb, 'firewall rules IP block security endpoint');
    assert.ok(results.some((s) => s.kind === 'api' && s.route.slug?.startsWith('security/')));
  });

  it('retrieves GitHub Pages guide for deployment & SEO queries', () => {
    const results = retrieveRelevantSources(kb, 'best practices for github pages sitemap seo deployment');
    assert.ok(results.some((s) => s.id === 'guide-gh-pages'));
  });

  it('parses headings, paragraphs, lists, and fenced code blocks safely', () => {
    const md = [
      '## Quick setup',
      'Use `udr config` to manage **named** profiles.',
      '',
      '- Create a staging profile',
      '- Set your scoped token',
      '',
      '```bash',
      'udr config add staging',
      '```',
      '',
      '1. Run `udr whoami`',
      '2. Verify the active team',
    ].join('\n');

    const blocks = parseAgentBlocks(md);
    assert.equal(blocks.length, 5);
    assert.deepEqual(blocks[0], { type: 'heading', level: 2, text: 'Quick setup' });
    assert.equal(blocks[1].type, 'paragraph');
    assert.deepEqual(blocks[2], {
      type: 'list',
      ordered: false,
      items: ['Create a staging profile', 'Set your scoped token'],
    });
    assert.deepEqual(blocks[3], {
      type: 'code',
      language: 'bash',
      code: 'udr config add staging',
    });
    assert.deepEqual(blocks[4], {
      type: 'list',
      ordered: true,
      items: ['Run `udr whoami`', 'Verify the active team'],
    });
  });

  it('parses inline code and bold segments', () => {
    const segments = parseInlineSegments('Run `udr dev` with **hot reload** enabled.');
    assert.deepEqual(segments, [
      { type: 'text', value: 'Run ' },
      { type: 'code', value: 'udr dev' },
      { type: 'text', value: ' with ' },
      { type: 'bold', value: 'hot reload' },
      { type: 'text', value: ' enabled.' },
    ]);
  });
});
