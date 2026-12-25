import test from 'node:test';
import assert from 'node:assert/strict';
import {
  API_CATEGORIES,
  API_ENDPOINTS,
  createInitialSimulatedApiState,
} from '../data/restApiData';
import {
  buildRequestUrl,
  filterApiEndpoints,
  generateCodeSnippet,
  generateOpenApiSpec,
  hydrateSimulatedState,
  simulateApiRequest,
} from './restApiUtils';

test('buildRequestUrl interpolates path params and strips empty query params', () => {
  const getProject = API_ENDPOINTS.find((e) => e.id === 'get-project')!;
  const url = buildRequestUrl(
    getProject,
    { idOrName: 'my web app' },
    { teamId: 'team_abc123', unused: '' },
  );
  assert.equal(url, 'https://api.vercel.com/v9/projects/my%20web%20app?teamId=team_abc123');

  const listProjects = API_ENDPOINTS.find((e) => e.id === 'list-projects')!;
  const listUrl = buildRequestUrl(listProjects, {}, { limit: '10', search: 'docs', from: '   ' });
  assert.equal(listUrl, 'https://api.vercel.com/v10/projects?limit=10&search=docs');
});

test('generateCodeSnippet produces accurate curl, typescript, nextjs, and python snippets', () => {
  const createProj = API_ENDPOINTS.find((e) => e.id === 'create-project')!;
  const opts = {
    pathParams: {},
    queryParams: { teamId: 'team_1' },
    bodyText: JSON.stringify({ name: 'alpha', framework: 'vite' }),
    token: 'tok_demo',
  };

  const curl = generateCodeSnippet(createProj, 'curl', opts);
  assert.match(curl, /curl -X POST "https:\/\/api\.vercel\.com\/v10\/projects\?teamId=team_1"/);
  assert.match(curl, /Authorization: Bearer tok_demo/);
  assert.match(curl, /"name": "alpha"/);

  const ts = generateCodeSnippet(createProj, 'typescript', opts);
  assert.match(ts, /await fetch\("https:\/\/api\.vercel\.com\/v10\/projects\?teamId=team_1"/);
  assert.match(ts, /method: "POST"/);

  const py = generateCodeSnippet(createProj, 'python', opts);
  assert.match(py, /import requests/);
  assert.match(py, /requests\.post\(url, headers=headers, json=payload\)/);

  const next = generateCodeSnippet(createProj, 'nextjs', opts);
  assert.match(next, /process\.env\.VERCEL_TOKEN/);
});

test('simulateApiRequest handles CRUD state mutations across projects', () => {
  let state = createInitialSimulatedApiState();
  const initialCount = state.projects.length;

  const createProj = API_ENDPOINTS.find((e) => e.id === 'create-project')!;
  const created = simulateApiRequest(state, createProj, {
    pathParams: {},
    queryParams: {},
    bodyText: JSON.stringify({ name: 'gamma-api', framework: 'vite' }),
  });
  assert.equal(created.status, 201);
  state = created.nextState;
  assert.equal(state.projects.length, initialCount + 1);
  assert.equal(state.projects[0]?.name, 'gamma-api');

  const duplicate = simulateApiRequest(state, createProj, {
    pathParams: {},
    queryParams: {},
    bodyText: JSON.stringify({ name: 'gamma-api' }),
  });
  assert.equal(duplicate.status, 409);

  const listProj = API_ENDPOINTS.find((e) => e.id === 'list-projects')!;
  const listed = simulateApiRequest(state, listProj, {
    pathParams: {},
    queryParams: { search: 'gamma' },
  });
  assert.equal(listed.status, 200);
  const listedBody = listed.body as { projects: { name: string }[]; pagination: { count: number } };
  assert.equal(listedBody.pagination.count, 1);
  assert.equal(listedBody.projects[0]?.name, 'gamma-api');

  const delProj = API_ENDPOINTS.find((e) => e.id === 'delete-project')!;
  const deleted = simulateApiRequest(state, delProj, {
    pathParams: { idOrName: 'gamma-api' },
    queryParams: {},
  });
  assert.equal(deleted.status, 204);
  state = deleted.nextState;
  assert.equal(state.projects.length, initialCount);
});

test('simulateApiRequest handles forced error statuses and rate limit headers', () => {
  const state = createInitialSimulatedApiState();
  const listProj = API_ENDPOINTS.find((e) => e.id === 'list-projects')!;

  const unauth = simulateApiRequest(state, listProj, {
    pathParams: {},
    queryParams: {},
    forceStatus: 401,
  });
  assert.equal(unauth.status, 401);
  assert.match(JSON.stringify(unauth.body), /unauthorized/);

  const rateLimited = simulateApiRequest(state, listProj, {
    pathParams: {},
    queryParams: {},
    forceStatus: 429,
  });
  assert.equal(rateLimited.status, 429);
  assert.equal(rateLimited.headers['x-ratelimit-remaining'], '0');
});

test('filterApiEndpoints filters by method and search query', () => {
  const deletes = filterApiEndpoints(API_ENDPOINTS, '', 'DELETE');
  assert.ok(deletes.length >= 2);
  assert.ok(deletes.every((e) => e.method === 'DELETE'));

  const deploys = filterApiEndpoints(API_ENDPOINTS, 'deployments', 'ALL');
  assert.ok(deploys.length >= 3);
});

test('generateOpenApiSpec exports valid OpenAPI 3.1 document', () => {
  const spec = generateOpenApiSpec(API_CATEGORIES, API_ENDPOINTS);
  assert.equal(spec.openapi, '3.1.0');
  assert.equal(spec.servers[0]?.url, 'https://api.vercel.com');
  assert.ok('/v10/projects' in spec.paths);
  assert.ok('get' in spec.paths['/v10/projects']!);
  assert.ok('post' in spec.paths['/v10/projects']!);
});

test('buildRequestUrl and generateCodeSnippet respect custom baseUrl', () => {
  const listProjects = API_ENDPOINTS.find((e) => e.id === 'list-projects')!;
  const url = buildRequestUrl(listProjects, {}, { limit: '5' }, 'https://staging.example.com/');
  assert.equal(url, 'https://staging.example.com/v10/projects?limit=5');

  const curl = generateCodeSnippet(listProjects, 'curl', {
    pathParams: {},
    queryParams: { limit: '5' },
    token: 'tok_custom',
    baseUrl: 'https://staging.example.com',
  });
  assert.match(curl, /https:\/\/staging\.example\.com\/v10\/projects\?limit=5/);
});

test('hydrateSimulatedState safely merges missing fields from legacy saved state', () => {
  const hydrated = hydrateSimulatedState({ projects: [], rateRemaining: 42 });
  assert.equal(Array.isArray(hydrated.projects), true);
  assert.equal(hydrated.rateRemaining, 42);
  assert.ok(Array.isArray(hydrated.stores) && hydrated.stores.length > 0);
  assert.ok(hydrated.firewallConfig && typeof hydrated.firewallConfig.attackChallengeMode === 'boolean');
  assert.ok(Array.isArray(hydrated.ipBlocks) && hydrated.ipBlocks.length > 0);
});

test('simulateApiRequest supports Logs, Storage CRUD, and Security firewall toggles', () => {
  let state = createInitialSimulatedApiState();

  const runtimeLogs = API_ENDPOINTS.find((e) => e.id === 'get-runtime-logs')!;
  const logsRes = simulateApiRequest(state, runtimeLogs, {
    pathParams: {},
    queryParams: { level: 'error' },
  });
  assert.equal(logsRes.status, 200);
  assert.equal(logsRes.mode, 'simulator');
  const logsBody = logsRes.body as { logs: { level: string }[] };
  assert.ok(logsBody.logs.length >= 1);
  assert.ok(logsBody.logs.every((l) => l.level === 'error'));

  const createStore = API_ENDPOINTS.find((e) => e.id === 'create-store')!;
  const createdStore = simulateApiRequest(state, createStore, {
    pathParams: {},
    queryParams: {},
    bodyText: JSON.stringify({ name: 'session-kv', type: 'kv', region: 'sfo1' }),
  });
  assert.equal(createdStore.status, 201);
  state = createdStore.nextState;
  const newStoreId = (createdStore.body as { id: string }).id;
  assert.ok(state.stores.some((s) => s.id === newStoreId));

  const deleteStore = API_ENDPOINTS.find((e) => e.id === 'delete-store')!;
  const deletedStore = simulateApiRequest(state, deleteStore, {
    pathParams: { id: newStoreId },
    queryParams: {},
  });
  assert.equal(deletedStore.status, 204);
  state = deletedStore.nextState;
  assert.equal(state.stores.some((s) => s.id === newStoreId), false);

  const toggleAttack = API_ENDPOINTS.find((e) => e.id === 'update-attack-challenge-mode')!;
  const toggled = simulateApiRequest(state, toggleAttack, {
    pathParams: { projectId: 'prj_9f81c2b0a4d2' },
    queryParams: {},
    bodyText: JSON.stringify({ attackModeEnabled: true }),
  });
  assert.equal(toggled.status, 200);
  assert.equal(toggled.nextState.firewallConfig.attackChallengeMode, true);
});

