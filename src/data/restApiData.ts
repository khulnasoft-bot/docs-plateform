import {
  ApiCategory,
  ApiEndpoint,
  ErrorCodeEntry,
  SimulatedApiState,
} from '../types/restApi';

export const API_CATEGORIES: ApiCategory[] = [
  {
    id: 'projects',
    name: 'Projects',
    group: 'Core',
    description: 'Create, inspect, update, and remove projects and their framework settings.',
  },
  {
    id: 'deployments',
    name: 'Deployments',
    group: 'Core',
    description: 'Trigger new builds, inspect deployment state, list events, and cancel runs.',
  },
  {
    id: 'environment',
    name: 'Environment Variables',
    group: 'Core',
    description: 'Manage encrypted environment variables across production, preview, and development.',
  },
  {
    id: 'domains',
    name: 'Domains',
    group: 'Infrastructure',
    description: 'Attach custom domains to projects, check configuration, and trigger verification.',
  },
  {
    id: 'dns',
    name: 'DNS',
    group: 'Infrastructure',
    description: 'List, create, and remove DNS records for domains managed on the nameserver.',
  },
  {
    id: 'aliases',
    name: 'Aliases',
    group: 'Infrastructure',
    description: 'List and assign custom alias hostnames to specific deployments.',
  },
  {
    id: 'teams',
    name: 'Teams',
    group: 'Account & Security',
    description: 'Inspect teams, membership lists, roles, and billing tier metadata.',
  },
  {
    id: 'user',
    name: 'User',
    group: 'Account & Security',
    description: 'Retrieve authenticated user details and recent audit activity events.',
  },
  {
    id: 'webhooks',
    name: 'Webhooks',
    group: 'Operations',
    description: 'Register, inspect, and remove webhooks for deployment and project events.',
  },
  {
    id: 'checks',
    name: 'Checks',
    group: 'Operations',
    description: 'Create and update deployment quality checks and runtime verification suites.',
  },
  {
    id: 'logs',
    name: 'Logs',
    group: 'Operations',
    description: 'Stream build events and query structured runtime logs across deployments.',
  },
  {
    id: 'storage',
    name: 'Storage',
    group: 'Infrastructure',
    description: 'Create and manage KV, Blob, Postgres, and Edge Config data stores.',
  },
  {
    id: 'security',
    name: 'Security',
    group: 'Account & Security',
    description: 'Configure WAF firewall rules, attack challenge mode, and IP blocklists.',
  },
];

export const API_ENDPOINTS: ApiEndpoint[] = [
  // ======================== PROJECTS ========================
  {
    id: 'list-projects',
    category: 'projects',
    method: 'GET',
    path: '/v10/projects',
    title: 'Retrieve a list of projects',
    summary:
      'Allows to retrieve the list of projects of the authenticated user or team. The list is paginated and the provided query parameters allow filtering the returned projects.',
    scopes: ['project:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'teamId',
        in: 'query',
        type: 'string',
        required: false,
        description: 'The Team identifier to perform the request on behalf of.',
        example: 'team_nLlpyC6REAqxydlFKbrMDlud',
      },
      {
        name: 'slug',
        in: 'query',
        type: 'string',
        required: false,
        description: 'The Team slug to perform the request on behalf of.',
        example: 'acme-cloud',
      },
      {
        name: 'limit',
        in: 'query',
        type: 'number',
        required: false,
        description: 'Maximum number of projects returned per page (1–100).',
        example: '20',
      },
      {
        name: 'search',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Search projects by name substring.',
        example: 'web',
      },
      {
        name: 'from',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Query only projects updated after the given timestamp or continuation token.',
        example: '',
      },
      {
        name: 'gitForkProtection',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Filter projects by whether PRs from forks require approval before deploying.',
        example: '',
        enumValues: ['0', '1'],
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Returns a paginated list of project objects.',
        schema: [
          {
            name: 'projects',
            type: 'array<object>',
            required: true,
            description: 'Collection of projects visible to the token.',
            children: [
              { name: 'id', type: 'string', required: true, description: 'Unique project ID (prj_...).' },
              { name: 'name', type: 'string', required: true, description: 'URL-safe project name.' },
              { name: 'accountId', type: 'string', required: true, description: 'Owning team or user ID.' },
              { name: 'framework', type: 'string | null', description: 'Detected framework preset (e.g. nextjs, vite).' },
              { name: 'nodeVersion', type: 'string', description: 'Configured Node.js runtime major version.' },
              {
                name: 'targets',
                type: 'object',
                description: 'Latest deployment pointers keyed by environment target.',
                children: [
                  { name: 'production.id', type: 'string', description: 'Deployment UID serving production.' },
                  { name: 'production.url', type: 'string', description: 'Canonical deployment hostname.' },
                  { name: 'production.readyState', type: 'enum', description: 'READY | BUILDING | ERROR' },
                ],
              },
            ],
          },
          {
            name: 'pagination',
            type: 'object',
            required: true,
            description: 'Cursor metadata for fetching the next page.',
            children: [
              { name: 'count', type: 'number', required: true, description: 'Number of records returned.' },
              { name: 'next', type: 'number | null', description: 'Timestamp cursor for the next page.' },
              { name: 'prev', type: 'number | null', description: 'Timestamp cursor for the previous page.' },
            ],
          },
        ],
        example: {
          projects: [
            {
              id: 'prj_9f81c2b0a4d2',
              name: 'web-docs-portal',
              accountId: 'team_nLlpyC6REAqxydlFKbrMDlud',
              framework: 'vite',
              nodeVersion: '22.x',
              updatedAt: 1766619600000,
              targets: {
                production: {
                  id: 'dpl_4a8b7c9e1f',
                  url: 'web-docs-portal.vercel.app',
                  readyState: 'READY',
                },
              },
            },
          ],
          pagination: { count: 1, next: null, prev: 1766619600000 },
        },
      },
      {
        status: 401,
        label: '401 Unauthorized',
        description: 'Missing or invalid Bearer access token.',
        example: {
          error: {
            code: 'unauthorized',
            message: 'The request is missing an authentication token.',
          },
        },
      },
      {
        status: 429,
        label: '429 Too Many Requests',
        description: 'Rate limit exceeded. Check X-RateLimit-Reset before retrying.',
        example: {
          error: {
            code: 'too_many_requests',
            message: 'API rate limit exceeded. Retry after 60 seconds.',
          },
        },
      },
    ],
  },
  {
    id: 'create-project',
    category: 'projects',
    method: 'POST',
    path: '/v10/projects',
    title: 'Create a new project',
    summary:
      'Create a new project with the specified name, framework preset, and optional Node.js runtime configuration. Newly created projects appear immediately in GET /v10/projects.',
    scopes: ['project:write'],
    rateLimit: '60 requests / min',
    params: [
      {
        name: 'teamId',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Optional Team identifier to own the new project.',
        example: 'team_nLlpyC6REAqxydlFKbrMDlud',
      },
      {
        name: 'name',
        in: 'body',
        type: 'string',
        required: true,
        description: 'Desired lowercase alphanumeric project name.',
        example: 'edge-api-docs',
      },
      {
        name: 'framework',
        in: 'body',
        type: 'string',
        required: false,
        description: 'Framework preset identifier (nextjs, vite, astro, remix, nuxtjs).',
        example: 'vite',
      },
      {
        name: 'nodeVersion',
        in: 'body',
        type: 'string',
        required: false,
        description: 'Node.js runtime version for builds.',
        example: '22.x',
      },
    ],
    defaultBody: {
      name: 'edge-api-docs',
      framework: 'vite',
      nodeVersion: '22.x',
    },
    responses: [
      {
        status: 201,
        label: '201 Created',
        description: 'Project created successfully.',
        schema: [
          { name: 'id', type: 'string', required: true, description: 'Generated project ID.' },
          { name: 'name', type: 'string', required: true, description: 'Assigned project name.' },
          { name: 'framework', type: 'string | null', description: 'Selected framework preset.' },
          { name: 'nodeVersion', type: 'string', description: 'Runtime major version.' },
          { name: 'createdAt', type: 'number', required: true, description: 'Unix epoch timestamp (ms).' },
        ],
        example: {
          id: 'prj_edge_8291',
          name: 'edge-api-docs',
          accountId: 'team_nLlpyC6REAqxydlFKbrMDlud',
          framework: 'vite',
          nodeVersion: '22.x',
          createdAt: 1766620800000,
        },
      },
      {
        status: 400,
        label: '400 Bad Request',
        description: 'Project name is missing or invalid.',
        example: {
          error: {
            code: 'bad_request',
            message: 'Missing required body field: name.',
          },
        },
      },
      {
        status: 409,
        label: '409 Conflict',
        description: 'A project with the same name already exists under this account.',
        example: {
          error: {
            code: 'conflict',
            message: 'Project "edge-api-docs" already exists.',
          },
        },
      },
    ],
  },
  {
    id: 'get-project',
    category: 'projects',
    method: 'GET',
    path: '/v9/projects/{idOrName}',
    title: 'Find a project by ID or name',
    summary:
      'Retrieve full configuration metadata for a single project using either its unique project ID (`prj_...`) or its slug name.',
    scopes: ['project:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'idOrName',
        in: 'path',
        type: 'string',
        required: true,
        description: 'The unique project ID or project name.',
        example: 'web-docs-portal',
      },
      {
        name: 'teamId',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Optional Team identifier.',
        example: '',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Returns the requested project configuration.',
        example: {
          id: 'prj_9f81c2b0a4d2',
          name: 'web-docs-portal',
          framework: 'vite',
          nodeVersion: '22.x',
          latestDeploymentUrl: 'web-docs-portal.vercel.app',
        },
      },
      {
        status: 404,
        label: '404 Not Found',
        description: 'No project matches the supplied ID or name.',
        example: {
          error: { code: 'not_found', message: 'Project not found.' },
        },
      },
    ],
  },
  {
    id: 'update-project',
    category: 'projects',
    method: 'PATCH',
    path: '/v9/projects/{idOrName}',
    title: 'Update an existing project',
    summary:
      'Update configuration fields such as the framework preset or Node.js runtime version on an existing project.',
    scopes: ['project:write'],
    rateLimit: '60 requests / min',
    params: [
      {
        name: 'idOrName',
        in: 'path',
        type: 'string',
        required: true,
        description: 'The unique project ID or name to update.',
        example: 'web-docs-portal',
      },
      {
        name: 'framework',
        in: 'body',
        type: 'string',
        required: false,
        description: 'New framework preset.',
        example: 'nextjs',
      },
      {
        name: 'nodeVersion',
        in: 'body',
        type: 'string',
        required: false,
        description: 'Target Node.js runtime version.',
        example: '24.x',
      },
    ],
    defaultBody: {
      framework: 'nextjs',
      nodeVersion: '24.x',
    },
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Updated project object.',
        example: {
          id: 'prj_9f81c2b0a4d2',
          name: 'web-docs-portal',
          framework: 'nextjs',
          nodeVersion: '24.x',
        },
      },
      {
        status: 404,
        label: '404 Not Found',
        description: 'Project does not exist.',
        example: {
          error: { code: 'not_found', message: 'Project not found.' },
        },
      },
    ],
  },
  {
    id: 'delete-project',
    category: 'projects',
    method: 'DELETE',
    path: '/v9/projects/{idOrName}',
    title: 'Delete a project',
    summary:
      'Permanently delete a project along with its associated deployments, domains, and environment variables. Returns 204 No Content on success.',
    scopes: ['project:write'],
    rateLimit: '30 requests / min',
    params: [
      {
        name: 'idOrName',
        in: 'path',
        type: 'string',
        required: true,
        description: 'The unique project ID or name to delete.',
        example: 'sandbox-experiment',
      },
    ],
    responses: [
      {
        status: 204,
        label: '204 No Content',
        description: 'The project was permanently deleted.',
        example: null,
      },
      {
        status: 404,
        label: '404 Not Found',
        description: 'Project not found.',
        example: {
          error: { code: 'not_found', message: 'Project not found.' },
        },
      },
    ],
  },

  // ======================== DEPLOYMENTS ========================
  {
    id: 'list-deployments',
    category: 'deployments',
    method: 'GET',
    path: '/v6/deployments',
    title: 'List deployments',
    summary:
      'List deployments under the authenticated user or team. Optionally filter by project name, environment target, or build state.',
    scopes: ['deployment:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'projectId',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Filter deployments belonging to a specific project ID or name.',
        example: '',
      },
      {
        name: 'target',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Filter by deployment target environment.',
        example: '',
        enumValues: ['production', 'preview'],
      },
      {
        name: 'state',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Filter by current build state.',
        example: '',
        enumValues: ['READY', 'BUILDING', 'QUEUED', 'ERROR', 'CANCELED'],
      },
      {
        name: 'limit',
        in: 'query',
        type: 'number',
        required: false,
        description: 'Maximum number of deployments to return.',
        example: '20',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Paginated collection of deployments.',
        schema: [
          {
            name: 'deployments',
            type: 'array<object>',
            required: true,
            description: 'Matching deployment records ordered newest first.',
            children: [
              { name: 'uid', type: 'string', required: true, description: 'Unique deployment identifier (dpl_...).' },
              { name: 'name', type: 'string', required: true, description: 'Project name.' },
              { name: 'url', type: 'string', required: true, description: 'Immutable deployment URL.' },
              { name: 'state', type: 'enum', required: true, description: 'READY | BUILDING | QUEUED | ERROR | CANCELED' },
              { name: 'target', type: 'string | null', description: 'production or preview.' },
            ],
          },
          { name: 'pagination', type: 'object', required: true, description: 'Cursor metadata.' },
        ],
        example: {
          deployments: [
            {
              uid: 'dpl_4a8b7c9e1f',
              name: 'web-docs-portal',
              url: 'web-docs-portal-8f12a.vercel.app',
              state: 'READY',
              target: 'production',
            },
          ],
          pagination: { count: 1, next: null, prev: 1766619600000 },
        },
      },
      {
        status: 401,
        label: '401 Unauthorized',
        description: 'Missing or invalid access token.',
        example: { error: { code: 'unauthorized', message: 'Invalid access token.' } },
      },
    ],
  },
  {
    id: 'create-deployment',
    category: 'deployments',
    method: 'POST',
    path: '/v13/deployments',
    title: 'Create a new deployment',
    summary:
      'Create a new deployment for a project. You can target either preview or production environments and attach Git commit metadata.',
    scopes: ['deployment:write'],
    rateLimit: '60 requests / min',
    params: [
      {
        name: 'name',
        in: 'body',
        type: 'string',
        required: true,
        description: 'Project name to deploy.',
        example: 'web-docs-portal',
      },
      {
        name: 'target',
        in: 'body',
        type: 'string',
        required: false,
        description: 'Target environment (production or preview).',
        example: 'production',
        enumValues: ['production', 'preview'],
      },
      {
        name: 'gitBranch',
        in: 'body',
        type: 'string',
        required: false,
        description: 'Source branch name for commit metadata.',
        example: 'main',
      },
    ],
    defaultBody: {
      name: 'web-docs-portal',
      target: 'production',
      meta: {
        githubCommitRef: 'main',
        githubCommitMessage: 'chore: update REST API docs schema',
      },
    },
    responses: [
      {
        status: 201,
        label: '201 Created',
        description: 'Deployment queued and building.',
        example: {
          uid: 'dpl_new_7c3d1a',
          name: 'web-docs-portal',
          url: 'web-docs-portal-7c3d1a.vercel.app',
          state: 'BUILDING',
          target: 'production',
        },
      },
      {
        status: 400,
        label: '400 Bad Request',
        description: 'Missing required deployment name.',
        example: { error: { code: 'bad_request', message: 'Missing required body field: name.' } },
      },
    ],
  },
  {
    id: 'get-deployment',
    category: 'deployments',
    method: 'GET',
    path: '/v13/deployments/{idOrUrl}',
    title: 'Get a deployment by ID or URL',
    summary:
      'Retrieve build status, target environment, creator details, and Git metadata for a specific deployment.',
    scopes: ['deployment:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'idOrUrl',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Unique deployment UID or immutable deployment URL.',
        example: 'dpl_4a8b7c9e1f',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Deployment details returned.',
        example: {
          uid: 'dpl_4a8b7c9e1f',
          name: 'web-docs-portal',
          state: 'READY',
          target: 'production',
        },
      },
      {
        status: 404,
        label: '404 Not Found',
        description: 'Deployment not found.',
        example: { error: { code: 'not_found', message: 'Deployment not found.' } },
      },
    ],
  },
  {
    id: 'cancel-deployment',
    category: 'deployments',
    method: 'PATCH',
    path: '/v12/deployments/{id}/cancel',
    title: 'Cancel a deployment',
    summary:
      'Cancel a deployment that is currently queued or building. Once canceled, the build stops and transitions to the CANCELED state.',
    scopes: ['deployment:write'],
    rateLimit: '60 requests / min',
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        description: 'The unique identifier of the deployment to cancel.',
        example: 'dpl_9e22b4f8aa',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Deployment canceled successfully.',
        example: {
          uid: 'dpl_9e22b4f8aa',
          state: 'CANCELED',
        },
      },
      {
        status: 404,
        label: '404 Not Found',
        description: 'Deployment ID not found.',
        example: { error: { code: 'not_found', message: 'Deployment not found.' } },
      },
    ],
  },

  // ======================== ENVIRONMENT VARIABLES ========================
  {
    id: 'list-env-vars',
    category: 'environment',
    method: 'GET',
    path: '/v9/projects/{idOrName}/env',
    title: 'Retrieve project environment variables',
    summary:
      'List all environment variables configured for a given project. Secret values are masked by default when returned over the API.',
    scopes: ['env:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'idOrName',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Unique project ID or name.',
        example: 'web-docs-portal',
      },
      {
        name: 'target',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Filter variables scoped to a specific target.',
        example: '',
        enumValues: ['production', 'preview', 'development'],
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'List of environment variable definitions.',
        example: {
          envs: [
            {
              id: 'env_101',
              key: 'NEXT_PUBLIC_SITE_URL',
              value: 'https://docs.example.com',
              type: 'plain',
              target: ['production', 'preview'],
            },
          ],
        },
      },
    ],
  },
  {
    id: 'create-env-var',
    category: 'environment',
    method: 'POST',
    path: '/v10/projects/{idOrName}/env',
    title: 'Create an environment variable',
    summary:
      'Add a new plain, encrypted, or sensitive environment variable to a project for one or more deployment targets.',
    scopes: ['env:write'],
    rateLimit: '60 requests / min',
    params: [
      {
        name: 'idOrName',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Unique project ID or name.',
        example: 'web-docs-portal',
      },
      {
        name: 'key',
        in: 'body',
        type: 'string',
        required: true,
        description: 'Uppercase environment variable name.',
        example: 'API_BASE_URL',
      },
      {
        name: 'value',
        in: 'body',
        type: 'string',
        required: true,
        description: 'Value to store for the variable.',
        example: 'https://api.example.com/v2',
      },
      {
        name: 'type',
        in: 'body',
        type: 'string',
        required: false,
        description: 'Storage mode (plain, encrypted, sensitive).',
        example: 'encrypted',
        enumValues: ['plain', 'encrypted', 'sensitive'],
      },
    ],
    defaultBody: {
      key: 'API_BASE_URL',
      value: 'https://api.example.com/v2',
      type: 'encrypted',
      target: ['production', 'preview'],
    },
    responses: [
      {
        status: 201,
        label: '201 Created',
        description: 'Environment variable created.',
        example: {
          id: 'env_new_552',
          key: 'API_BASE_URL',
          type: 'encrypted',
          target: ['production', 'preview'],
        },
      },
    ],
  },
  {
    id: 'delete-env-var',
    category: 'environment',
    method: 'DELETE',
    path: '/v9/projects/{idOrName}/env/{id}',
    title: 'Remove an environment variable',
    summary: 'Delete an environment variable from a project by its unique ID.',
    scopes: ['env:write'],
    rateLimit: '60 requests / min',
    params: [
      {
        name: 'idOrName',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Project ID or name.',
        example: 'web-docs-portal',
      },
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Environment variable ID.',
        example: 'env_101',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Deleted variable confirmation.',
        example: { id: 'env_101', deleted: true },
      },
      {
        status: 404,
        label: '404 Not Found',
        description: 'Environment variable not found.',
        example: { error: { code: 'not_found', message: 'Environment variable not found.' } },
      },
    ],
  },

  // ======================== DOMAINS ========================
  {
    id: 'list-project-domains',
    category: 'domains',
    method: 'GET',
    path: '/v9/projects/{idOrName}/domains',
    title: 'List project domains',
    summary: 'Retrieve all custom domains attached to a project along with DNS verification status.',
    scopes: ['domain:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'idOrName',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Unique project ID or name.',
        example: 'web-docs-portal',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Array of configured domains.',
        example: {
          domains: [
            { name: 'docs.acme.dev', verified: true, gitBranch: null, redirect: null },
          ],
          pagination: { count: 1, next: null, prev: null },
        },
      },
    ],
  },
  {
    id: 'add-project-domain',
    category: 'domains',
    method: 'POST',
    path: '/v10/projects/{idOrName}/domains',
    title: 'Add a domain to a project',
    summary: 'Attach a custom apex domain or subdomain to a project and optionally pin it to a Git branch.',
    scopes: ['domain:write'],
    rateLimit: '30 requests / min',
    params: [
      {
        name: 'idOrName',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Unique project ID or name.',
        example: 'web-docs-portal',
      },
      {
        name: 'name',
        in: 'body',
        type: 'string',
        required: true,
        description: 'Domain hostname to attach.',
        example: 'api.acme.dev',
      },
    ],
    defaultBody: {
      name: 'api.acme.dev',
      gitBranch: null,
    },
    responses: [
      {
        status: 201,
        label: '201 Created',
        description: 'Domain attached to project.',
        example: {
          name: 'api.acme.dev',
          verified: false,
          projectId: 'prj_9f81c2b0a4d2',
        },
      },
    ],
  },

  // ======================== DNS ========================
  {
    id: 'list-dns-records',
    category: 'dns',
    method: 'GET',
    path: '/v4/domains/{domain}/records',
    title: 'List existing DNS records',
    summary: 'Retrieve all DNS records configured for a domain managed by the nameserver.',
    scopes: ['dns:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'domain',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Managed domain name.',
        example: 'acme.dev',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'List of DNS record entries.',
        example: {
          records: [
            { id: 'rec_a1', name: '@', type: 'A', value: '76.76.21.21', ttl: 60 },
            { id: 'rec_cname2', name: 'docs', type: 'CNAME', value: 'cname.vercel-dns.com', ttl: 300 },
          ],
        },
      },
    ],
  },
  {
    id: 'create-dns-record',
    category: 'dns',
    method: 'POST',
    path: '/v2/domains/{domain}/records',
    title: 'Create a DNS record',
    summary: 'Create a new A, AAAA, CNAME, TXT, or MX record for a managed domain.',
    scopes: ['dns:write'],
    rateLimit: '60 requests / min',
    params: [
      {
        name: 'domain',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Managed domain name.',
        example: 'acme.dev',
      },
      {
        name: 'name',
        in: 'body',
        type: 'string',
        required: true,
        description: 'Subdomain label or @ for apex.',
        example: 'status',
      },
      {
        name: 'type',
        in: 'body',
        type: 'string',
        required: true,
        description: 'DNS record type.',
        example: 'CNAME',
        enumValues: ['A', 'AAAA', 'CNAME', 'TXT', 'MX'],
      },
      {
        name: 'value',
        in: 'body',
        type: 'string',
        required: true,
        description: 'Record target value.',
        example: 'cname.vercel-dns.com',
      },
    ],
    defaultBody: {
      name: 'status',
      type: 'CNAME',
      value: 'cname.vercel-dns.com',
      ttl: 300,
    },
    responses: [
      {
        status: 201,
        label: '201 Created',
        description: 'DNS record added.',
        example: { uid: 'rec_new_88', name: 'status', type: 'CNAME', ttl: 300 },
      },
    ],
  },

  // ======================== ALIASES ========================
  {
    id: 'list-aliases',
    category: 'aliases',
    method: 'GET',
    path: '/v4/aliases',
    title: 'List aliases',
    summary: 'List all hostname aliases pointing to deployments under the authenticated user or team.',
    scopes: ['deployment:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'limit',
        in: 'query',
        type: 'number',
        required: false,
        description: 'Maximum number of aliases to return.',
        example: '20',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'List of active deployment aliases.',
        example: {
          aliases: [
            {
              uid: 'als_01',
              alias: 'docs.acme.dev',
              deploymentId: 'dpl_4a8b7c9e1f',
              projectId: 'prj_9f81c2b0a4d2',
            },
          ],
        },
      },
    ],
  },

  // ======================== TEAMS ========================
  {
    id: 'list-teams',
    category: 'teams',
    method: 'GET',
    path: '/v2/teams',
    title: 'List all teams',
    summary: 'Retrieve all teams the authenticated user belongs to along with billing plan metadata.',
    scopes: ['team:read'],
    rateLimit: '60 requests / min',
    params: [
      {
        name: 'limit',
        in: 'query',
        type: 'number',
        required: false,
        description: 'Maximum number of teams to return.',
        example: '10',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Teams accessible by the current token.',
        example: {
          teams: [
            {
              id: 'team_nLlpyC6REAqxydlFKbrMDlud',
              slug: 'acme-cloud',
              name: 'Acme Cloud Engineering',
              billingPlan: 'enterprise',
              membersCount: 18,
            },
          ],
        },
      },
    ],
  },

  // ======================== USER ========================
  {
    id: 'get-auth-user',
    category: 'user',
    method: 'GET',
    path: '/v2/user',
    title: 'Get the authenticated user',
    summary: 'Retrieve profile metadata and default team settings for the token owner.',
    scopes: ['user:read'],
    rateLimit: '120 requests / min',
    params: [],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Current user account object.',
        example: {
          user: {
            id: 'usr_9821ad',
            username: 'alex-rivera',
            name: 'Alex Rivera',
            email: 'alex@acme.dev',
            defaultTeamId: 'team_nLlpyC6REAqxydlFKbrMDlud',
          },
        },
      },
    ],
  },
  {
    id: 'list-user-events',
    category: 'user',
    method: 'GET',
    path: '/v3/events',
    title: 'List user events',
    summary: 'Return chronological audit log events for deployments, project updates, and team changes.',
    scopes: ['user:read'],
    rateLimit: '60 requests / min',
    params: [
      {
        name: 'limit',
        in: 'query',
        type: 'number',
        required: false,
        description: 'Maximum number of events to return.',
        example: '15',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'List of recent account events.',
        example: {
          events: [
            { id: 'evt_1', type: 'deployment', text: 'Deployed web-docs-portal to production' },
            { id: 'evt_2', type: 'domain', text: 'Verified docs.acme.dev DNS configuration' },
          ],
        },
      },
    ],
  },

  // ======================== WEBHOOKS ========================
  {
    id: 'list-webhooks',
    category: 'webhooks',
    method: 'GET',
    path: '/v1/webhooks',
    title: 'Get a list of webhooks',
    summary: 'List all webhooks registered for deployment, project, and domain lifecycle events.',
    scopes: ['webhook:read'],
    rateLimit: '120 requests / min',
    params: [],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Array of webhook subscriptions.',
        example: {
          webhooks: [
            {
              id: 'wh_9f1a',
              url: 'https://hooks.acme.dev/vercel-events',
              events: ['deployment.succeeded', 'deployment.error'],
              projectIds: ['prj_9f81c2b0a4d2'],
            },
          ],
        },
      },
    ],
  },
  {
    id: 'create-webhook',
    category: 'webhooks',
    method: 'POST',
    path: '/v1/webhooks',
    title: 'Create a webhook',
    summary: 'Register a target HTTPS endpoint to receive signed JSON event payloads.',
    scopes: ['webhook:write'],
    rateLimit: '30 requests / min',
    params: [
      {
        name: 'url',
        in: 'body',
        type: 'string',
        required: true,
        description: 'HTTPS destination URL for webhook deliveries.',
        example: 'https://hooks.acme.dev/deploys',
      },
    ],
    defaultBody: {
      url: 'https://hooks.acme.dev/deploys',
      events: ['deployment.created', 'deployment.succeeded'],
      projectIds: ['prj_9f81c2b0a4d2'],
    },
    responses: [
      {
        status: 201,
        label: '201 Created',
        description: 'Webhook created successfully.',
        example: {
          id: 'wh_new_22',
          url: 'https://hooks.acme.dev/deploys',
          events: ['deployment.created', 'deployment.succeeded'],
        },
      },
    ],
  },
  {
    id: 'delete-webhook',
    category: 'webhooks',
    method: 'DELETE',
    path: '/v1/webhooks/{id}',
    title: 'Delete a webhook',
    summary: 'Remove an existing webhook subscription so it stops receiving event deliveries.',
    scopes: ['webhook:write'],
    rateLimit: '30 requests / min',
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Unique webhook identifier.',
        example: 'wh_9f1a',
      },
    ],
    responses: [
      {
        status: 204,
        label: '204 No Content',
        description: 'Webhook deleted.',
        example: null,
      },
    ],
  },

  // ======================== CHECKS ========================
  {
    id: 'list-checks',
    category: 'checks',
    method: 'GET',
    path: '/v1/deployments/{deploymentId}/checks',
    title: 'Retrieve deployment checks',
    summary: 'List all automated quality checks (Lighthouse, e2e suites, security scans) attached to a deployment.',
    scopes: ['deployment:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'deploymentId',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Deployment UID to inspect checks for.',
        example: 'dpl_4a8b7c9e1f',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Check results for the deployment.',
        example: {
          checks: [
            { id: 'chk_perf', name: 'Performance Budget', status: 'completed', conclusion: 'succeeded' },
            { id: 'chk_a11y', name: 'Accessibility Audit', status: 'completed', conclusion: 'succeeded' },
          ],
        },
      },
    ],
  },

  // ======================== LOGS ========================
  {
    id: 'get-deployment-events',
    category: 'logs',
    method: 'GET',
    path: '/v3/deployments/{idOrUrl}/events',
    title: 'Get deployment build logs',
    summary:
      'Retrieve chronological build output events (stdout, stderr, and lifecycle markers) for a specific deployment.',
    scopes: ['deployment:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'idOrUrl',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Deployment UID or immutable deployment URL.',
        example: 'dpl_4a8b7c9e1f',
      },
      {
        name: 'limit',
        in: 'query',
        type: 'number',
        required: false,
        description: 'Maximum number of log lines to return.',
        example: '50',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Array of timestamped build log events.',
        example: {
          events: [
            { type: 'command', created: 1766619601000, text: 'npm run build' },
            { type: 'stdout', created: 1766619604500, text: 'vite v8.3.0 building for production...' },
            { type: 'stdout', created: 1766619605200, text: 'dist/index.html built in 689ms' },
          ],
        },
      },
    ],
  },
  {
    id: 'get-runtime-logs',
    category: 'logs',
    method: 'GET',
    path: '/v1/projects/{idOrName}/logs',
    title: 'Query runtime logs',
    summary:
      'Filter structured edge and serverless function runtime logs by severity level and project identifier.',
    scopes: ['logs:read'],
    rateLimit: '60 requests / min',
    params: [
      {
        name: 'idOrName',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Unique project ID or name.',
        example: 'web-docs-portal',
      },
      {
        name: 'level',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Filter log entries by severity level.',
        example: '',
        enumValues: ['info', 'warning', 'error'],
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Matching structured runtime log entries.',
        example: {
          logs: [
            {
              id: 'log_91a',
              level: 'info',
              path: '/api/search',
              statusCode: 200,
              message: 'Served 8 results from edge index',
            },
          ],
        },
      },
    ],
  },

  // ======================== STORAGE ========================
  {
    id: 'list-stores',
    category: 'storage',
    method: 'GET',
    path: '/v1/storage/stores',
    title: 'List storage stores',
    summary:
      'Retrieve all KV, Blob, Postgres, and Edge Config stores provisioned under the authenticated team.',
    scopes: ['storage:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'type',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Filter stores by storage engine type.',
        example: '',
        enumValues: ['kv', 'blob', 'postgres', 'edge-config'],
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Collection of provisioned stores.',
        schema: [
          {
            name: 'stores',
            type: 'array<object>',
            required: true,
            description: 'Storage instances linked to your account.',
            children: [
              { name: 'id', type: 'string', required: true, description: 'Unique store identifier (store_...).' },
              { name: 'name', type: 'string', required: true, description: 'Human-readable store name.' },
              { name: 'type', type: 'enum', required: true, description: 'kv | blob | postgres | edge-config' },
              { name: 'region', type: 'string', description: 'Primary hosting region (e.g. iad1).' },
              { name: 'status', type: 'enum', description: 'available | initializing' },
            ],
          },
        ],
        example: {
          stores: [
            {
              id: 'store_kv_docs01',
              name: 'docs-search-cache',
              type: 'kv',
              region: 'iad1',
              status: 'available',
            },
          ],
        },
      },
    ],
  },
  {
    id: 'create-store',
    category: 'storage',
    method: 'POST',
    path: '/v1/storage/stores',
    title: 'Create a storage store',
    summary:
      'Provision a new KV, Blob, Postgres, or Edge Config store. Newly created stores appear immediately in GET /v1/storage/stores.',
    scopes: ['storage:write'],
    rateLimit: '30 requests / min',
    params: [
      {
        name: 'name',
        in: 'body',
        type: 'string',
        required: true,
        description: 'Unique name for the new store.',
        example: 'api-rate-limits',
      },
      {
        name: 'type',
        in: 'body',
        type: 'string',
        required: true,
        description: 'Storage engine type.',
        example: 'kv',
        enumValues: ['kv', 'blob', 'postgres', 'edge-config'],
      },
      {
        name: 'region',
        in: 'body',
        type: 'string',
        required: false,
        description: 'Primary region code (default iad1).',
        example: 'iad1',
      },
    ],
    defaultBody: {
      name: 'api-rate-limits',
      type: 'kv',
      region: 'iad1',
    },
    responses: [
      {
        status: 201,
        label: '201 Created',
        description: 'Storage store provisioned.',
        example: {
          id: 'store_new_42',
          name: 'api-rate-limits',
          type: 'kv',
          region: 'iad1',
          status: 'available',
        },
      },
    ],
  },
  {
    id: 'delete-store',
    category: 'storage',
    method: 'DELETE',
    path: '/v1/storage/stores/{id}',
    title: 'Delete a storage store',
    summary: 'Permanently delete a storage store and detach it from connected projects.',
    scopes: ['storage:write'],
    rateLimit: '30 requests / min',
    params: [
      {
        name: 'id',
        in: 'path',
        type: 'string',
        required: true,
        description: 'Store identifier to delete.',
        example: 'store_blob_assets',
      },
    ],
    responses: [
      {
        status: 204,
        label: '204 No Content',
        description: 'Store deleted successfully.',
        example: null,
      },
      {
        status: 404,
        label: '404 Not Found',
        description: 'Store not found.',
        example: { error: { code: 'not_found', message: 'Store not found.' } },
      },
    ],
  },

  // ======================== SECURITY ========================
  {
    id: 'get-firewall-config',
    category: 'security',
    method: 'GET',
    path: '/v1/security/firewall/config',
    title: 'Get firewall configuration',
    summary:
      'Retrieve active WAF managed rulesets, Attack Challenge Mode status, and firewall settings for a project.',
    scopes: ['security:read'],
    rateLimit: '120 requests / min',
    params: [
      {
        name: 'projectId',
        in: 'query',
        type: 'string',
        required: false,
        description: 'Target project ID.',
        example: 'prj_9f81c2b0a4d2',
      },
    ],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Active WAF and firewall policy.',
        example: {
          projectId: 'prj_9f81c2b0a4d2',
          firewallEnabled: true,
          attackChallengeMode: false,
          managedRules: { owasp: true, botFilter: true, aiBots: false },
        },
      },
    ],
  },
  {
    id: 'update-attack-challenge-mode',
    category: 'security',
    method: 'PATCH',
    path: '/v1/security/attack-challenge-mode',
    title: 'Update Attack Challenge Mode',
    summary:
      'Enable or disable Attack Challenge Mode to mitigate traffic spikes and automated abuse at the edge.',
    scopes: ['security:write'],
    rateLimit: '30 requests / min',
    params: [
      {
        name: 'attackModeEnabled',
        in: 'body',
        type: 'boolean',
        required: true,
        description: 'Turn Attack Challenge Mode on or off.',
        example: 'true',
      },
    ],
    defaultBody: {
      attackModeEnabled: true,
    },
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Updated firewall challenge mode state.',
        example: {
          projectId: 'prj_9f81c2b0a4d2',
          attackChallengeMode: true,
        },
      },
    ],
  },
  {
    id: 'list-ip-blocks',
    category: 'security',
    method: 'GET',
    path: '/v1/security/ip-blocks',
    title: 'List IP block rules',
    summary:
      'Return all IP addresses and CIDR blocks currently denied or challenged by the edge firewall.',
    scopes: ['security:read'],
    rateLimit: '120 requests / min',
    params: [],
    responses: [
      {
        status: 200,
        label: '200 OK',
        description: 'Active IP blocklist entries.',
        example: {
          blocks: [
            {
              id: 'ipb_101',
              ip: '198.51.100.42',
              hostname: 'docs.acme.dev',
              action: 'deny',
              notes: 'Automated scraping spike',
            },
          ],
        },
      },
    ],
  },
];

export const RATE_LIMIT_HEADERS = [
  {
    header: 'X-RateLimit-Limit',
    type: 'number',
    description: 'Maximum number of requests permitted in the current rolling window.',
    example: '120',
  },
  {
    header: 'X-RateLimit-Remaining',
    type: 'number',
    description: 'Remaining requests left before hitting a 429 response.',
    example: '118',
  },
  {
    header: 'X-RateLimit-Reset',
    type: 'number',
    description: 'Unix timestamp (seconds) when the current quota window resets.',
    example: '1766620860',
  },
  {
    header: 'X-Vercel-Id',
    type: 'string',
    description: 'Unique edge trace ID useful when reporting issues to support.',
    example: 'iad1::sfo1::9f1b2-1766620800',
  },
];

export const ERROR_CODES: ErrorCodeEntry[] = [
  {
    status: 400,
    code: 'bad_request',
    category: '4xx',
    summary: 'Malformed JSON body, invalid query parameter, or missing required field.',
    resolution: 'Validate request payload types and required fields against the endpoint schema.',
  },
  {
    status: 401,
    code: 'unauthorized',
    category: '4xx',
    summary: 'Missing, expired, or revoked Bearer access token in Authorization header.',
    resolution: 'Pass a valid token in `Authorization: Bearer <TOKEN>` and check expiration.',
  },
  {
    status: 403,
    code: 'forbidden',
    category: '4xx',
    summary: 'Token lacks the required scope or team permission for the target resource.',
    resolution: 'Regenerate a scoped token with access to the target team and permission scope.',
  },
  {
    status: 404,
    code: 'not_found',
    category: '4xx',
    summary: 'Requested project, deployment, domain, or webhook does not exist.',
    resolution: 'Verify the resource ID/name and confirm the correct `teamId` query parameter.',
  },
  {
    status: 409,
    code: 'conflict',
    category: '4xx',
    summary: 'A resource with the same unique name or domain already exists.',
    resolution: 'Choose a distinct resource name or issue a PATCH request to update the existing item.',
  },
  {
    status: 422,
    code: 'unprocessable_entity',
    category: '4xx',
    summary: 'Request syntax is valid JSON, but fails domain validation rules.',
    resolution: 'Check enum values, hostname syntax, and branch constraints in the error message.',
  },
  {
    status: 429,
    code: 'too_many_requests',
    category: '4xx',
    summary: 'Client exceeded the rolling rate limit for the endpoint.',
    resolution: 'Inspect `X-RateLimit-Reset` and apply exponential backoff with jitter.',
  },
  {
    status: 500,
    code: 'internal_server_error',
    category: '5xx',
    summary: 'Unexpected upstream failure while processing the request.',
    resolution: 'Retry idempotent requests with backoff and record the `X-Vercel-Id` header.',
  },
  {
    status: 503,
    code: 'service_unavailable',
    category: '5xx',
    summary: 'Temporary maintenance or regional capacity degradation.',
    resolution: 'Back off exponentially and monitor platform status before retrying writes.',
  },
];

export function createInitialSimulatedApiState(): SimulatedApiState {
  const now = 1766620800000;
  return {
    rateRemaining: 120,
    projects: [
      {
        id: 'prj_9f81c2b0a4d2',
        name: 'web-docs-portal',
        accountId: 'team_nLlpyC6REAqxydlFKbrMDlud',
        framework: 'vite',
        nodeVersion: '22.x',
        createdAt: now - 1000 * 60 * 60 * 24 * 14,
        updatedAt: now - 1000 * 60 * 18,
        latestDeploymentUrl: 'web-docs-portal.vercel.app',
        targets: {
          production: {
            id: 'dpl_4a8b7c9e1f',
            url: 'web-docs-portal.vercel.app',
            readyState: 'READY',
            createdAt: now - 1000 * 60 * 18,
          },
        },
      },
      {
        id: 'prj_3d74e91f88ab',
        name: 'sandbox-experiment',
        accountId: 'team_nLlpyC6REAqxydlFKbrMDlud',
        framework: 'nextjs',
        nodeVersion: '22.x',
        createdAt: now - 1000 * 60 * 60 * 24 * 6,
        updatedAt: now - 1000 * 60 * 120,
        latestDeploymentUrl: 'sandbox-experiment.vercel.app',
        targets: {
          production: {
            id: 'dpl_9e22b4f8aa',
            url: 'sandbox-experiment.vercel.app',
            readyState: 'BUILDING',
            createdAt: now - 1000 * 60 * 5,
          },
        },
      },
      {
        id: 'prj_7c05b32d11e0',
        name: 'billing-webhooks',
        accountId: 'team_nLlpyC6REAqxydlFKbrMDlud',
        framework: 'nitro',
        nodeVersion: '20.x',
        createdAt: now - 1000 * 60 * 60 * 24 * 31,
        updatedAt: now - 1000 * 60 * 60 * 7,
        latestDeploymentUrl: 'billing-webhooks.vercel.app',
        targets: {
          production: {
            id: 'dpl_11aa40bc9d',
            url: 'billing-webhooks.vercel.app',
            readyState: 'READY',
            createdAt: now - 1000 * 60 * 60 * 7,
          },
        },
      },
    ],
    deployments: [
      {
        uid: 'dpl_4a8b7c9e1f',
        name: 'web-docs-portal',
        url: 'web-docs-portal-8f12a.vercel.app',
        state: 'READY',
        target: 'production',
        created: now - 1000 * 60 * 18,
        creator: { username: 'alex-rivera', email: 'alex@acme.dev' },
        meta: { githubCommitRef: 'main', githubCommitMessage: 'docs: add REST API reference clone' },
      },
      {
        uid: 'dpl_9e22b4f8aa',
        name: 'sandbox-experiment',
        url: 'sandbox-experiment-3b09c.vercel.app',
        state: 'BUILDING',
        target: 'preview',
        created: now - 1000 * 60 * 5,
        creator: { username: 'maya-chen', email: 'maya@acme.dev' },
        meta: { githubCommitRef: 'feat/edge-cache', githubCommitMessage: 'perf: tune stale-while-revalidate' },
      },
      {
        uid: 'dpl_11aa40bc9d',
        name: 'billing-webhooks',
        url: 'billing-webhooks-52d7e.vercel.app',
        state: 'READY',
        target: 'production',
        created: now - 1000 * 60 * 60 * 7,
        creator: { username: 'alex-rivera', email: 'alex@acme.dev' },
        meta: { githubCommitRef: 'main', githubCommitMessage: 'fix: verify HMAC webhook signatures' },
      },
    ],
    domains: [
      {
        name: 'docs.acme.dev',
        projectId: 'prj_9f81c2b0a4d2',
        verified: true,
        createdAt: now - 1000 * 60 * 60 * 24 * 12,
        redirect: null,
        gitBranch: null,
      },
      {
        name: 'staging-docs.acme.dev',
        projectId: 'prj_9f81c2b0a4d2',
        verified: true,
        createdAt: now - 1000 * 60 * 60 * 24 * 4,
        redirect: null,
        gitBranch: 'staging',
      },
    ],
    envVars: [
      {
        id: 'env_101',
        key: 'NEXT_PUBLIC_SITE_URL',
        value: 'https://docs.acme.dev',
        type: 'plain',
        target: ['production', 'preview'],
        projectId: 'prj_9f81c2b0a4d2',
        createdAt: now - 1000 * 60 * 60 * 24 * 10,
      },
      {
        id: 'env_102',
        key: 'WEBHOOK_SIGNING_SECRET',
        value: '••••••••••••••••',
        type: 'sensitive',
        target: ['production'],
        projectId: 'prj_9f81c2b0a4d2',
        createdAt: now - 1000 * 60 * 60 * 24 * 8,
      },
    ],
    dnsRecords: [
      {
        id: 'rec_a1',
        domain: 'acme.dev',
        name: '@',
        type: 'A',
        value: '76.76.21.21',
        ttl: 60,
        createdAt: now - 1000 * 60 * 60 * 24 * 20,
      },
      {
        id: 'rec_cname2',
        domain: 'acme.dev',
        name: 'docs',
        type: 'CNAME',
        value: 'cname.vercel-dns.com',
        ttl: 300,
        createdAt: now - 1000 * 60 * 60 * 24 * 12,
      },
    ],
    webhooks: [
      {
        id: 'wh_9f1a',
        url: 'https://hooks.acme.dev/vercel-events',
        events: ['deployment.succeeded', 'deployment.error'],
        projectIds: ['prj_9f81c2b0a4d2'],
        createdAt: now - 1000 * 60 * 60 * 24 * 9,
      },
    ],
    teams: [
      {
        id: 'team_nLlpyC6REAqxydlFKbrMDlud',
        slug: 'acme-cloud',
        name: 'Acme Cloud Engineering',
        billingPlan: 'enterprise',
        createdAt: now - 1000 * 60 * 60 * 24 * 180,
        membersCount: 18,
      },
      {
        id: 'team_pQ82xM1kLzR4vT9nW6bJ',
        slug: 'acme-labs',
        name: 'Acme Labs',
        billingPlan: 'pro',
        createdAt: now - 1000 * 60 * 60 * 24 * 75,
        membersCount: 5,
      },
    ],
    stores: [
      {
        id: 'store_kv_docs01',
        name: 'docs-search-cache',
        type: 'kv',
        region: 'iad1',
        status: 'available',
        createdAt: now - 1000 * 60 * 60 * 24 * 25,
        projectIds: ['prj_9f81c2b0a4d2'],
      },
      {
        id: 'store_blob_assets',
        name: 'release-artifacts',
        type: 'blob',
        region: 'sfo1',
        status: 'available',
        createdAt: now - 1000 * 60 * 60 * 24 * 14,
        projectIds: ['prj_9f81c2b0a4d2'],
      },
    ],
    firewallConfig: {
      projectId: 'prj_9f81c2b0a4d2',
      firewallEnabled: true,
      attackChallengeMode: false,
      managedRules: {
        owasp: true,
        botFilter: true,
        aiBots: false,
      },
      updatedAt: now - 1000 * 60 * 60 * 3,
    },
    ipBlocks: [
      {
        id: 'ipb_101',
        ip: '198.51.100.42',
        hostname: 'docs.acme.dev',
        action: 'deny',
        notes: 'Automated scraping spike',
        createdAt: now - 1000 * 60 * 60 * 12,
      },
      {
        id: 'ipb_102',
        ip: '203.0.113.0/24',
        hostname: 'api.acme.dev',
        action: 'challenge',
        notes: 'Unusual burst on search endpoint',
        createdAt: now - 1000 * 60 * 60 * 48,
      },
    ],
  };
}
