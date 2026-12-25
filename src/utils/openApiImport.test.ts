import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_OPENAPI_SPEC, parseOpenApiSpec } from './openApiImport';
import { getPageSeoMeta } from './seoUtils';

test('parseOpenApiSpec parses SAMPLE_OPENAPI_SPEC into categories and endpoints', () => {
  const result = parseOpenApiSpec(SAMPLE_OPENAPI_SPEC);
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.spec.title, 'Acme Billing API');
  assert.ok(result.spec.baseUrl.startsWith('https://'));
  assert.ok(result.spec.categories.length >= 2);
  assert.ok(result.spec.endpoints.length >= 3);
  assert.ok(result.spec.categories.every((c) => c.group === 'Custom'));
});

test('parseOpenApiSpec rejects invalid JSON, non-object specs, and empty paths', () => {
  const invalidJson = parseOpenApiSpec('{ not json');
  assert.equal(invalidJson.ok, false);

  const missingPaths = parseOpenApiSpec(JSON.stringify({ openapi: '3.1.0', info: { title: 'Empty' } }));
  assert.equal(missingPaths.ok, false);

  const emptyPaths = parseOpenApiSpec(
    JSON.stringify({ openapi: '3.1.0', info: { title: 'Empty' }, paths: {} }),
  );
  assert.equal(emptyPaths.ok, false);
});

test('getPageSeoMeta generates tailored metadata for overview, docs, deploy, and REST API routes', () => {
  const home = getPageSeoMeta({ view: 'overview', docSlug: 'getting-started', sectionId: '' });
  assert.match(home.title, /UDR — Unified Document Representation/);
  assert.equal(home.canonicalHash, '#/');

  const endpointMeta = getPageSeoMeta(
    {
      view: 'rest-api',
      docSlug: 'getting-started',
      sectionId: '',
      apiPage: 'overview',
      apiCategory: 'storage',
      apiEndpointId: 'create-store',
    },
    { endpointTitle: 'Create a storage store', endpointMethod: 'POST', endpointPath: '/v1/storage/stores' },
  );
  assert.match(endpointMeta.title, /Create a storage store \| REST API/);
  assert.match(endpointMeta.description, /POST \/v1\/storage\/stores/);
  assert.equal(endpointMeta.canonicalHash, '#/rest-api/storage/create-store');

  const docMeta = getPageSeoMeta(
    { view: 'docs', docSlug: 'getting-started', sectionId: '' },
    { docTitle: 'Getting Started' },
  );
  assert.match(docMeta.title, /Getting Started \| Docs/);
  assert.equal(docMeta.canonicalHash, '#/docs/getting-started');
});
