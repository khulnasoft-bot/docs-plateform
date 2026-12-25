import {
  ApiCategory,
  ApiEndpoint,
  HttpMethod,
  OpenApiDocument,
  REST_API_BASE_URL,
  RequestSimulationOptions,
  SimulatedApiResponse,
  SimulatedApiState,
  SnippetLanguage,
} from '../types/restApi';
import { createInitialSimulatedApiState } from '../data/restApiData';

const STATUS_TEXT: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  422: 'Unprocessable Entity',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
};

/**
 * Interpolates path parameters and appends non-empty query parameters to build the full URL.
 */
export function buildRequestUrl(
  endpoint: ApiEndpoint,
  pathParams: Record<string, string>,
  queryParams: Record<string, string>,
  baseUrl?: string,
): string {
  const cleanBase = (baseUrl || REST_API_BASE_URL).trim().replace(/\/+$/, '');
  const interpolatedPath = endpoint.path.replace(/\{([^}]+)\}/g, (_match, rawKey: string) => {
    const val = (pathParams[rawKey] ?? '').trim();
    if (val) return encodeURIComponent(val);
    const paramDef = endpoint.params.find((p) => p.in === 'path' && p.name === rawKey);
    return encodeURIComponent(paramDef?.example || rawKey);
  });

  const search = new URLSearchParams();
  for (const param of endpoint.params) {
    if (param.in !== 'query') continue;
    const raw = (queryParams[param.name] ?? '').trim();
    if (raw) {
      search.set(param.name, raw);
    }
  }

  const queryString = search.toString();
  return `${cleanBase}${interpolatedPath}${queryString ? `?${queryString}` : ''}`;
}

/**
 * Generates syntax-ready client code snippets incorporating live parameter inputs.
 */
export function generateCodeSnippet(
  endpoint: ApiEndpoint,
  language: SnippetLanguage,
  options: {
    pathParams: Record<string, string>;
    queryParams: Record<string, string>;
    bodyText?: string;
    token?: string;
    baseUrl?: string;
  },
): string {
  const url = buildRequestUrl(endpoint, options.pathParams, options.queryParams, options.baseUrl);
  const token = (options.token ?? '').trim() || 'YOUR_ACCESS_TOKEN';
  const hasBody = endpoint.method === 'POST' || endpoint.method === 'PATCH' || endpoint.method === 'PUT';
  const trimmedBody = (options.bodyText ?? '').trim();

  if (language === 'curl') {
    const lines = [`curl -X ${endpoint.method} "${url}" \\`];
    lines.push(`  -H "Authorization: Bearer ${token}"${hasBody && trimmedBody ? ' \\' : ''}`);
    if (hasBody && trimmedBody) {
      const compact = safePrettyOrRaw(trimmedBody);
      lines.push(`  -H "Content-Type: application/json" \\`);
      lines.push(`  -d '${compact}'`);
    }
    return lines.join('\n');
  }

  if (language === 'python') {
    const lines = [
      'import requests',
      '',
      `url = "${url}"`,
      'headers = {',
      `    "Authorization": "Bearer ${token}",`,
      ...(hasBody && trimmedBody ? ['    "Content-Type": "application/json",'] : []),
      '}',
    ];
    if (hasBody && trimmedBody) {
      lines.push(`payload = ${toPythonDictHint(trimmedBody)}`);
      lines.push(
        `response = requests.${endpoint.method.toLowerCase()}(url, headers=headers, json=payload)`,
      );
    } else {
      lines.push(`response = requests.${endpoint.method.toLowerCase()}(url, headers=headers)`);
    }
    lines.push('print(response.status_code, response.json())');
    return lines.join('\n');
  }

  if (language === 'nextjs') {
    const lines = [
      `// app/api/${endpoint.category}/route.ts`,
      'export async function GET() {',
      `  const res = await fetch("${url}", {`,
      `    method: "${endpoint.method}",`,
      '    headers: {',
      `      Authorization: \`Bearer \${process.env.VERCEL_TOKEN}\`,`,
      ...(hasBody && trimmedBody ? ['      "Content-Type": "application/json",'] : []),
      '    },',
      ...(hasBody && trimmedBody ? [`    body: JSON.stringify(${safePrettyOrRaw(trimmedBody)}),`] : []),
      '    next: { revalidate: 60 },',
      '  });',
      '  const data = await res.json();',
      '  return Response.json(data, { status: res.status });',
      '}',
    ];
    return lines.join('\n');
  }

  // Default: TypeScript fetch
  const lines = [
    `const response = await fetch("${url}", {`,
    `  method: "${endpoint.method}",`,
    '  headers: {',
    `    Authorization: "Bearer ${token}",`,
    ...(hasBody && trimmedBody ? ['    "Content-Type": "application/json",'] : []),
    '  },',
    ...(hasBody && trimmedBody ? [`  body: JSON.stringify(${safePrettyOrRaw(trimmedBody)}),`] : []),
    '});',
    '',
    ...(endpoint.method === 'DELETE'
      ? ['if (response.status === 204) console.log("Deleted");']
      : ['const data = await response.json();', 'console.log(data);']),
  ];
  return lines.join('\n');
}

function safePrettyOrRaw(text: string): string {
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

function toPythonDictHint(text: string): string {
  try {
    const parsed = JSON.parse(text);
    return JSON.stringify(parsed, null, 2)
      .replace(/\btrue\b/g, 'True')
      .replace(/\bfalse\b/g, 'False')
      .replace(/\bnull\b/g, 'None');
  } catch {
    return '{}';
  }
}

function makeHeaders(remaining: number, limit = 120): Record<string, string> {
  const safeRemaining = Math.max(0, remaining);
  return {
    'content-type': 'application/json; charset=utf-8',
    'x-ratelimit-limit': String(limit),
    'x-ratelimit-remaining': String(safeRemaining),
    'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 60),
    'x-vercel-id': `iad1::sfo1::${Math.abs(hashString(String(safeRemaining))).toString(16).padStart(5, '0')}`,
    'cache-control': 'no-store',
  };
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash;
}

/**
 * Safely merges persisted simulator state from localStorage with fresh seed defaults
 * so newly added collections (like stores, firewallConfig, ipBlocks) never crash.
 */
export function hydrateSimulatedState(raw: unknown): SimulatedApiState {
  const seed = createInitialSimulatedApiState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return seed;
  const parsed = raw as Partial<SimulatedApiState>;
  return {
    projects: Array.isArray(parsed.projects) ? parsed.projects : seed.projects,
    deployments: Array.isArray(parsed.deployments) ? parsed.deployments : seed.deployments,
    domains: Array.isArray(parsed.domains) ? parsed.domains : seed.domains,
    envVars: Array.isArray(parsed.envVars) ? parsed.envVars : seed.envVars,
    dnsRecords: Array.isArray(parsed.dnsRecords) ? parsed.dnsRecords : seed.dnsRecords,
    webhooks: Array.isArray(parsed.webhooks) ? parsed.webhooks : seed.webhooks,
    teams: Array.isArray(parsed.teams) ? parsed.teams : seed.teams,
    stores: Array.isArray(parsed.stores) ? parsed.stores : seed.stores,
    firewallConfig:
      parsed.firewallConfig && typeof parsed.firewallConfig === 'object'
        ? parsed.firewallConfig
        : seed.firewallConfig,
    ipBlocks: Array.isArray(parsed.ipBlocks) ? parsed.ipBlocks : seed.ipBlocks,
    rateRemaining:
      typeof parsed.rateRemaining === 'number' ? parsed.rateRemaining : seed.rateRemaining,
  };
}

function cloneState(state: SimulatedApiState): SimulatedApiState {
  return {
    ...state,
    projects: state.projects.map((p) => ({
      ...p,
      targets: { production: { ...p.targets.production } },
    })),
    deployments: state.deployments.map((d) => ({
      ...d,
      creator: { ...d.creator },
      meta: { ...d.meta },
    })),
    domains: state.domains.map((d) => ({ ...d })),
    envVars: state.envVars.map((e) => ({ ...e, target: [...e.target] })),
    dnsRecords: state.dnsRecords.map((r) => ({ ...r })),
    webhooks: state.webhooks.map((w) => ({
      ...w,
      events: [...w.events],
      projectIds: [...w.projectIds],
    })),
    teams: state.teams.map((t) => ({ ...t })),
    stores: state.stores.map((s) => ({ ...s, projectIds: [...s.projectIds] })),
    firewallConfig: {
      ...state.firewallConfig,
      managedRules: { ...state.firewallConfig.managedRules },
    },
    ipBlocks: state.ipBlocks.map((b) => ({ ...b })),
  };
}

function parseBodyJson(raw?: string): { ok: true; data: Record<string, unknown> } | { ok: false } {
  const text = (raw ?? '').trim();
  if (!text) return { ok: true, data: {} };
  try {
    const parsed = JSON.parse(text);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ok: true, data: parsed as Record<string, unknown> };
    }
    return { ok: false };
  } catch {
    return { ok: false };
  }
}

/**
 * Deterministic stateful simulator for Vercel REST API endpoints so developers
 * can run live CRUD operations directly in the browser without external keys.
 */
export function simulateApiRequest(
  currentState: SimulatedApiState,
  endpoint: ApiEndpoint,
  options: RequestSimulationOptions,
): SimulatedApiResponse {
  const url = buildRequestUrl(endpoint, options.pathParams, options.queryParams, options.baseUrl);
  const nextState = cloneState(currentState);
  nextState.rateRemaining = Math.max(0, currentState.rateRemaining - 1);
  const latencyMs = 88 + (Math.abs(hashString(endpoint.id + url)) % 140);

  const respond = (status: number, body: unknown, remainingOverride?: number): SimulatedApiResponse => ({
    status,
    statusText: STATUS_TEXT[status] || 'OK',
    latencyMs,
    headers: makeHeaders(remainingOverride ?? nextState.rateRemaining),
    body,
    url,
    mode: 'simulator',
    nextState,
  });

  // Forced diagnostic scenarios (401, 404, 429, 500)
  if (options.forceStatus === 401) {
    return respond(401, {
      error: {
        code: 'unauthorized',
        message: 'The request is missing a valid Bearer authentication token.',
      },
    });
  }
  if (options.forceStatus === 404) {
    return respond(404, {
      error: {
        code: 'not_found',
        message: `Requested resource for ${endpoint.path} could not be found.`,
      },
    });
  }
  if (options.forceStatus === 429) {
    return respond(
      429,
      {
        error: {
          code: 'too_many_requests',
          message: 'API rate limit exceeded. Wait until X-RateLimit-Reset before retrying.',
        },
      },
      0,
    );
  }
  if (options.forceStatus === 500) {
    return respond(500, {
      error: {
        code: 'internal_server_error',
        message: 'Upstream edge service encountered an unexpected error.',
      },
    });
  }

  const parsedBody = parseBodyJson(options.bodyText);
  if (
    (endpoint.method === 'POST' || endpoint.method === 'PATCH' || endpoint.method === 'PUT') &&
    !parsedBody.ok
  ) {
    return respond(400, {
      error: {
        code: 'bad_request',
        message: 'Request body must be valid JSON.',
      },
    });
  }
  const body = parsedBody.ok ? parsedBody.data : {};

  // -------- Endpoint Handlers --------
  switch (endpoint.id) {
    case 'list-projects': {
      const search = (options.queryParams.search ?? '').trim().toLowerCase();
      const limit = Number(options.queryParams.limit) || 20;
      const filtered = nextState.projects
        .filter((p) => !search || p.name.toLowerCase().includes(search))
        .slice(0, Math.max(1, Math.min(100, limit)));
      return respond(200, {
        projects: filtered,
        pagination: {
          count: filtered.length,
          next: null,
          prev: filtered[0]?.updatedAt ?? null,
        },
      });
    }

    case 'create-project': {
      const name = String(body.name ?? '').trim();
      if (!name) {
        return respond(400, {
          error: { code: 'bad_request', message: 'Missing required body field: name.' },
        });
      }
      if (nextState.projects.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
        return respond(409, {
          error: { code: 'conflict', message: `Project "${name}" already exists.` },
        });
      }
      const now = Date.now();
      const id = `prj_${Math.abs(hashString(name + now)).toString(16).slice(0, 10)}`;
      const newProject = {
        id,
        name,
        accountId: options.queryParams.teamId?.trim() || 'team_nLlpyC6REAqxydlFKbrMDlud',
        framework: typeof body.framework === 'string' ? body.framework : null,
        nodeVersion: typeof body.nodeVersion === 'string' ? body.nodeVersion : '22.x',
        createdAt: now,
        updatedAt: now,
        latestDeploymentUrl: `${name}.vercel.app`,
        targets: {
          production: {
            id: `dpl_${id.slice(4, 12)}`,
            url: `${name}.vercel.app`,
            readyState: 'READY' as const,
            createdAt: now,
          },
        },
      };
      nextState.projects.unshift(newProject);
      return respond(201, newProject);
    }

    case 'get-project': {
      const target = (options.pathParams.idOrName || 'web-docs-portal').trim();
      const found = nextState.projects.find((p) => p.id === target || p.name === target);
      if (!found) {
        return respond(404, {
          error: { code: 'not_found', message: `Project "${target}" not found.` },
        });
      }
      return respond(200, found);
    }

    case 'update-project': {
      const target = (options.pathParams.idOrName || 'web-docs-portal').trim();
      const idx = nextState.projects.findIndex((p) => p.id === target || p.name === target);
      if (idx === -1) {
        return respond(404, {
          error: { code: 'not_found', message: `Project "${target}" not found.` },
        });
      }
      const updated = {
        ...nextState.projects[idx],
        ...(typeof body.framework === 'string' ? { framework: body.framework } : {}),
        ...(typeof body.nodeVersion === 'string' ? { nodeVersion: body.nodeVersion } : {}),
        updatedAt: Date.now(),
      };
      nextState.projects[idx] = updated;
      return respond(200, updated);
    }

    case 'delete-project': {
      const target = (options.pathParams.idOrName || 'sandbox-experiment').trim();
      const idx = nextState.projects.findIndex((p) => p.id === target || p.name === target);
      if (idx === -1) {
        return respond(404, {
          error: { code: 'not_found', message: `Project "${target}" not found.` },
        });
      }
      nextState.projects.splice(idx, 1);
      return respond(204, null);
    }

    case 'list-deployments': {
      const projectId = (options.queryParams.projectId ?? '').trim().toLowerCase();
      const targetEnv = (options.queryParams.target ?? '').trim().toLowerCase();
      const stateFilter = (options.queryParams.state ?? '').trim().toUpperCase();
      const limit = Number(options.queryParams.limit) || 20;
      const filtered = nextState.deployments
        .filter((d) => !projectId || d.name.toLowerCase().includes(projectId))
        .filter((d) => !targetEnv || (d.target ?? '') === targetEnv)
        .filter((d) => !stateFilter || d.state === stateFilter)
        .slice(0, Math.max(1, Math.min(100, limit)));
      return respond(200, {
        deployments: filtered,
        pagination: { count: filtered.length, next: null, prev: filtered[0]?.created ?? null },
      });
    }

    case 'create-deployment': {
      const name = String(body.name ?? '').trim();
      if (!name) {
        return respond(400, {
          error: { code: 'bad_request', message: 'Missing required body field: name.' },
        });
      }
      const now = Date.now();
      const uid = `dpl_${Math.abs(hashString(name + now)).toString(16).slice(0, 10)}`;
      const metaRaw = (body.meta && typeof body.meta === 'object' ? body.meta : {}) as Record<string, unknown>;
      const targetVal = body.target === 'preview' ? 'preview' : 'production';
      const dep = {
        uid,
        name,
        url: `${name}-${uid.slice(4, 10)}.vercel.app`,
        state: 'BUILDING' as const,
        target: targetVal as 'production' | 'preview',
        created: now,
        creator: { username: 'alex-rivera', email: 'alex@acme.dev' },
        meta: {
          githubCommitRef: String(metaRaw.githubCommitRef ?? body.gitBranch ?? 'main'),
          githubCommitMessage: String(metaRaw.githubCommitMessage ?? 'Manual API deployment'),
        },
      };
      nextState.deployments.unshift(dep);
      return respond(201, dep);
    }

    case 'get-deployment': {
      const key = (options.pathParams.idOrUrl || 'dpl_4a8b7c9e1f').trim();
      const found = nextState.deployments.find((d) => d.uid === key || d.url === key);
      if (!found) {
        return respond(404, {
          error: { code: 'not_found', message: `Deployment "${key}" not found.` },
        });
      }
      return respond(200, found);
    }

    case 'cancel-deployment': {
      const key = (options.pathParams.id || 'dpl_9e22b4f8aa').trim();
      const idx = nextState.deployments.findIndex((d) => d.uid === key);
      if (idx === -1) {
        return respond(404, {
          error: { code: 'not_found', message: `Deployment "${key}" not found.` },
        });
      }
      nextState.deployments[idx] = { ...nextState.deployments[idx], state: 'CANCELED' };
      return respond(200, nextState.deployments[idx]);
    }

    case 'list-env-vars': {
      const projectKey = (options.pathParams.idOrName || 'web-docs-portal').trim();
      const project = nextState.projects.find((p) => p.id === projectKey || p.name === projectKey);
      const targetFilter = (options.queryParams.target ?? '').trim().toLowerCase();
      const envs = nextState.envVars
        .filter((e) => !project || e.projectId === project.id)
        .filter((e) => !targetFilter || e.target.includes(targetFilter));
      return respond(200, { envs });
    }

    case 'create-env-var': {
      const key = String(body.key ?? '').trim();
      if (!key) {
        return respond(400, {
          error: { code: 'bad_request', message: 'Missing required body field: key.' },
        });
      }
      const projectKey = (options.pathParams.idOrName || 'web-docs-portal').trim();
      const project = nextState.projects.find((p) => p.id === projectKey || p.name === projectKey);
      const envType =
        body.type === 'plain' || body.type === 'sensitive' || body.type === 'secret'
          ? body.type
          : 'encrypted';
      const entry = {
        id: `env_${Math.abs(hashString(key + Date.now())).toString(16).slice(0, 6)}`,
        key,
        value: envType === 'sensitive' ? '••••••••••••••••' : String(body.value ?? ''),
        type: envType as 'plain' | 'encrypted' | 'secret' | 'sensitive',
        target: Array.isArray(body.target) ? body.target.map(String) : ['production', 'preview'],
        projectId: project?.id ?? 'prj_9f81c2b0a4d2',
        createdAt: Date.now(),
      };
      nextState.envVars.unshift(entry);
      return respond(201, entry);
    }

    case 'delete-env-var': {
      const id = (options.pathParams.id || 'env_101').trim();
      const idx = nextState.envVars.findIndex((e) => e.id === id);
      if (idx === -1) {
        return respond(404, {
          error: { code: 'not_found', message: `Environment variable "${id}" not found.` },
        });
      }
      nextState.envVars.splice(idx, 1);
      return respond(200, { id, deleted: true });
    }

    case 'list-project-domains': {
      return respond(200, {
        domains: nextState.domains,
        pagination: { count: nextState.domains.length, next: null, prev: null },
      });
    }

    case 'add-project-domain': {
      const name = String(body.name ?? '').trim();
      if (!name) {
        return respond(400, {
          error: { code: 'bad_request', message: 'Missing required body field: name.' },
        });
      }
      const dom = {
        name,
        projectId: 'prj_9f81c2b0a4d2',
        verified: false,
        createdAt: Date.now(),
        redirect: null,
        gitBranch: typeof body.gitBranch === 'string' ? body.gitBranch : null,
      };
      nextState.domains.unshift(dom);
      return respond(201, dom);
    }

    case 'list-dns-records': {
      return respond(200, { records: nextState.dnsRecords });
    }

    case 'create-dns-record': {
      const name = String(body.name ?? '').trim();
      const value = String(body.value ?? '').trim();
      if (!name || !value) {
        return respond(400, {
          error: { code: 'bad_request', message: 'Missing required fields: name and value.' },
        });
      }
      const typeRaw = String(body.type ?? 'CNAME').toUpperCase();
      const rec = {
        id: `rec_${Math.abs(hashString(name + value)).toString(16).slice(0, 6)}`,
        domain: options.pathParams.domain || 'acme.dev',
        name,
        type: (['A', 'AAAA', 'CNAME', 'TXT', 'MX'].includes(typeRaw) ? typeRaw : 'CNAME') as
          | 'A'
          | 'AAAA'
          | 'CNAME'
          | 'TXT'
          | 'MX',
        value,
        ttl: Number(body.ttl) || 300,
        createdAt: Date.now(),
      };
      nextState.dnsRecords.unshift(rec);
      return respond(201, rec);
    }

    case 'list-aliases': {
      return respond(200, {
        aliases: nextState.domains.map((d, idx) => ({
          uid: `als_0${idx + 1}`,
          alias: d.name,
          deploymentId: 'dpl_4a8b7c9e1f',
          projectId: d.projectId,
        })),
      });
    }

    case 'list-teams': {
      return respond(200, { teams: nextState.teams });
    }

    case 'get-auth-user': {
      return respond(200, {
        user: {
          id: 'usr_9821ad',
          username: 'alex-rivera',
          name: 'Alex Rivera',
          email: 'alex@acme.dev',
          defaultTeamId: nextState.teams[0]?.id ?? null,
        },
      });
    }

    case 'list-user-events': {
      return respond(200, {
        events: nextState.deployments.slice(0, 3).map((d, i) => ({
          id: `evt_${i + 1}`,
          type: 'deployment',
          text: `Deployed ${d.name} (${d.state})`,
          createdAt: d.created,
        })),
      });
    }

    case 'list-webhooks': {
      return respond(200, { webhooks: nextState.webhooks });
    }

    case 'create-webhook': {
      const targetUrl = String(body.url ?? '').trim();
      if (!targetUrl.startsWith('https://')) {
        return respond(400, {
          error: { code: 'bad_request', message: 'Webhook URL must begin with https://.' },
        });
      }
      const wh = {
        id: `wh_${Math.abs(hashString(targetUrl + Date.now())).toString(16).slice(0, 6)}`,
        url: targetUrl,
        events: Array.isArray(body.events) ? body.events.map(String) : ['deployment.succeeded'],
        projectIds: Array.isArray(body.projectIds) ? body.projectIds.map(String) : [],
        createdAt: Date.now(),
      };
      nextState.webhooks.unshift(wh);
      return respond(201, wh);
    }

    case 'delete-webhook': {
      const id = (options.pathParams.id || 'wh_9f1a').trim();
      const idx = nextState.webhooks.findIndex((w) => w.id === id);
      if (idx === -1) {
        return respond(404, {
          error: { code: 'not_found', message: `Webhook "${id}" not found.` },
        });
      }
      nextState.webhooks.splice(idx, 1);
      return respond(204, null);
    }

    case 'list-checks': {
      return respond(200, {
        checks: [
          {
            id: 'chk_perf',
            name: 'Performance Budget',
            deploymentId: options.pathParams.deploymentId || 'dpl_4a8b7c9e1f',
            status: 'completed',
            conclusion: 'succeeded',
          },
          {
            id: 'chk_a11y',
            name: 'Accessibility Audit',
            deploymentId: options.pathParams.deploymentId || 'dpl_4a8b7c9e1f',
            status: 'completed',
            conclusion: 'succeeded',
          },
        ],
      });
    }

    case 'get-deployment-events': {
      const target = options.pathParams.idOrUrl || 'dpl_4a8b7c9e1f';
      const limit = Number(options.queryParams.limit) || 50;
      const events = [
        { type: 'command', created: 1766619601000, text: `Deploying ${target}` },
        { type: 'stdout', created: 1766619602400, text: 'Installing dependencies (npm ci)...' },
        { type: 'stdout', created: 1766619604100, text: 'vite v8.3.0 building for production...' },
        { type: 'stdout', created: 1766619604950, text: 'Generated sitemap.xml and robots.txt' },
        { type: 'stdout', created: 1766619605200, text: 'Deployment ready across global edge nodes' },
      ].slice(0, Math.max(1, limit));
      return respond(200, { deploymentId: target, events });
    }

    case 'get-runtime-logs': {
      const level = (options.queryParams.level ?? '').trim().toLowerCase();
      const allLogs = [
        {
          id: 'log_91a',
          level: 'info',
          path: '/api/search',
          statusCode: 200,
          message: 'Served 8 results from edge index',
        },
        {
          id: 'log_92b',
          level: 'warning',
          path: '/v10/projects',
          statusCode: 200,
          message: 'Deprecated query parameter "from" detected; prefer cursor pagination',
        },
        {
          id: 'log_93c',
          level: 'error',
          path: '/api/webhooks/sync',
          statusCode: 502,
          message: 'Upstream endpoint timed out after 5000ms',
        },
      ];
      return respond(200, {
        logs: allLogs.filter((l) => !level || l.level === level),
      });
    }

    case 'list-stores': {
      const typeFilter = (options.queryParams.type ?? '').trim().toLowerCase();
      return respond(200, {
        stores: nextState.stores.filter((s) => !typeFilter || s.type === typeFilter),
      });
    }

    case 'create-store': {
      const name = String(body.name ?? '').trim();
      if (!name) {
        return respond(400, {
          error: { code: 'bad_request', message: 'Missing required body field: name.' },
        });
      }
      const allowed = ['kv', 'blob', 'postgres', 'edge-config'];
      const storeType = allowed.includes(String(body.type))
        ? (String(body.type) as 'kv' | 'blob' | 'postgres' | 'edge-config')
        : 'kv';
      const newStore = {
        id: `store_${Math.abs(hashString(name + Date.now())).toString(16).slice(0, 8)}`,
        name,
        type: storeType,
        region: typeof body.region === 'string' && body.region.trim() ? body.region.trim() : 'iad1',
        status: 'available' as const,
        createdAt: Date.now(),
        projectIds: ['prj_9f81c2b0a4d2'],
      };
      nextState.stores.unshift(newStore);
      return respond(201, newStore);
    }

    case 'delete-store': {
      const id = (options.pathParams.id || 'store_blob_assets').trim();
      const idx = nextState.stores.findIndex((s) => s.id === id);
      if (idx === -1) {
        return respond(404, {
          error: { code: 'not_found', message: `Store "${id}" not found.` },
        });
      }
      nextState.stores.splice(idx, 1);
      return respond(204, null);
    }

    case 'get-firewall-config': {
      return respond(200, nextState.firewallConfig);
    }

    case 'update-attack-challenge-mode': {
      const enabled = Boolean(body.attackModeEnabled);
      nextState.firewallConfig = {
        ...nextState.firewallConfig,
        attackChallengeMode: enabled,
        updatedAt: Date.now(),
      };
      return respond(200, nextState.firewallConfig);
    }

    case 'list-ip-blocks': {
      return respond(200, { blocks: nextState.ipBlocks });
    }

    default: {
      const def = endpoint.responses[0];
      return respond(def?.status ?? 200, def?.example ?? {});
    }
  }
}

/**
 * Executes a real browser fetch() against a custom API base URL, gracefully
 * surfacing CORS or network failures with clear diagnostic details.
 */
export async function executeLiveRequest(
  currentState: SimulatedApiState,
  endpoint: ApiEndpoint,
  options: RequestSimulationOptions,
): Promise<SimulatedApiResponse> {
  const url = buildRequestUrl(endpoint, options.pathParams, options.queryParams, options.baseUrl);
  const hasBody =
    endpoint.method === 'POST' || endpoint.method === 'PATCH' || endpoint.method === 'PUT';
  const headers: Record<string, string> = {};
  const token = (options.token ?? '').trim();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (hasBody && (options.bodyText ?? '').trim()) {
    headers['Content-Type'] = 'application/json';
  }

  const startedAt = performance.now();
  try {
    const response = await fetch(url, {
      method: endpoint.method,
      headers,
      body: hasBody && (options.bodyText ?? '').trim() ? options.bodyText : undefined,
    });
    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    const responseHeaders: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    let body: unknown = null;
    if (response.status !== 204) {
      const text = await response.text();
      try {
        body = text ? JSON.parse(text) : null;
      } catch {
        body = text;
      }
    }

    return {
      status: response.status,
      statusText: response.statusText || STATUS_TEXT[response.status] || 'Response',
      latencyMs,
      headers: responseHeaders,
      body,
      url,
      mode: 'live',
      nextState: currentState,
    };
  } catch (err) {
    const latencyMs = Math.max(1, Math.round(performance.now() - startedAt));
    const message =
      err instanceof Error ? err.message : 'Network error or CORS policy blocked the request.';
    return {
      status: 0,
      statusText: 'Network / CORS Error',
      latencyMs,
      headers: {},
      body: {
        error: {
          code: 'network_error',
          message,
          hint: 'Browser requests require the target API to return Access-Control-Allow-Origin headers, or switch back to Simulator mode.',
        },
      },
      url,
      mode: 'live',
      errorMessage: message,
      nextState: currentState,
    };
  }
}

/**
 * Filters REST API endpoints by search string and optional HTTP method.
 */
export function filterApiEndpoints(
  endpoints: ApiEndpoint[],
  rawQuery: string,
  methodFilter: HttpMethod | 'ALL' = 'ALL',
): ApiEndpoint[] {
  const query = rawQuery.trim().toLowerCase();
  return endpoints.filter((ep) => {
    if (methodFilter !== 'ALL' && ep.method !== methodFilter) return false;
    if (!query) return true;
    return (
      ep.title.toLowerCase().includes(query) ||
      ep.path.toLowerCase().includes(query) ||
      ep.method.toLowerCase().includes(query) ||
      ep.category.toLowerCase().includes(query) ||
      ep.summary.toLowerCase().includes(query)
    );
  });
}

/**
 * Generates a downloadable OpenAPI 3.1 JSON specification from the reference dataset.
 */
export function generateOpenApiSpec(
  categories: ApiCategory[],
  endpoints: ApiEndpoint[],
): OpenApiDocument {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const ep of endpoints) {
    if (!paths[ep.path]) paths[ep.path] = {};
    const categoryName = categories.find((c) => c.id === ep.category)?.name ?? ep.category;
    const parameters = ep.params
      .filter((p) => p.in === 'path' || p.in === 'query')
      .map((p) => ({
        name: p.name,
        in: p.in,
        required: p.required,
        description: p.description,
        schema: {
          type: p.type,
          ...(p.enumValues ? { enum: p.enumValues } : {}),
        },
      }));

    const responsesObj: Record<string, unknown> = {};
    for (const r of ep.responses) {
      responsesObj[String(r.status)] = {
        description: r.description,
        ...(r.example !== null
          ? {
              content: {
                'application/json': {
                  example: r.example,
                },
              },
            }
          : {}),
      };
    }

    paths[ep.path][ep.method.toLowerCase()] = {
      operationId: ep.id,
      summary: ep.title,
      description: ep.summary,
      tags: [categoryName],
      parameters,
      ...(ep.defaultBody
        ? {
            requestBody: {
              required: true,
              content: {
                'application/json': {
                  example: ep.defaultBody,
                },
              },
            },
          }
        : {}),
      responses: responsesObj,
    };
  }

  return {
    openapi: '3.1.0',
    info: {
      title: 'Vercel-Style REST API Reference',
      version: '1.0.0',
      description:
        'Interactive OpenAPI 3.1 specification powering the static REST API documentation site.',
    },
    servers: [{ url: REST_API_BASE_URL, description: 'Production REST API' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'Token',
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths,
  };
}
