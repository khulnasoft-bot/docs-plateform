export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export type SnippetLanguage = 'typescript' | 'nextjs' | 'python' | 'curl';

export type ApiSubPage = 'overview' | 'getting-started' | 'errors' | 'sdk';

export type ApiExecutionMode = 'simulator' | 'live';

export interface ApiParam {
  name: string;
  in: 'path' | 'query' | 'body';
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required: boolean;
  description: string;
  example: string;
  enumValues?: string[];
}

export interface SchemaField {
  name: string;
  type: string;
  required?: boolean;
  description: string;
  children?: SchemaField[];
}

export interface ApiResponseDef {
  status: number;
  label: string;
  description: string;
  example: unknown;
  schema?: SchemaField[];
}

export interface ApiEndpoint {
  id: string;
  category: string;
  method: HttpMethod;
  path: string;
  title: string;
  summary: string;
  scopes: string[];
  rateLimit: string;
  params: ApiParam[];
  defaultBody?: Record<string, unknown>;
  responses: ApiResponseDef[];
}

export interface ApiCategory {
  id: string;
  name: string;
  description: string;
  group: 'Core' | 'Infrastructure' | 'Account & Security' | 'Operations' | 'Custom';
}

export interface SimulatedProject {
  id: string;
  name: string;
  accountId: string;
  framework: string | null;
  nodeVersion: string;
  createdAt: number;
  updatedAt: number;
  latestDeploymentUrl: string;
  targets: {
    production: {
      id: string;
      url: string;
      readyState: 'READY' | 'BUILDING' | 'ERROR';
      createdAt: number;
    };
  };
}

export interface SimulatedDeployment {
  uid: string;
  name: string;
  url: string;
  state: 'READY' | 'BUILDING' | 'QUEUED' | 'ERROR' | 'CANCELED';
  target: 'production' | 'preview' | null;
  created: number;
  creator: { username: string; email: string };
  meta: { githubCommitRef: string; githubCommitMessage: string };
}

export interface SimulatedDomain {
  name: string;
  projectId: string;
  verified: boolean;
  createdAt: number;
  redirect: string | null;
  gitBranch: string | null;
}

export interface SimulatedEnvVar {
  id: string;
  key: string;
  value: string;
  type: 'plain' | 'encrypted' | 'secret' | 'sensitive';
  target: string[];
  projectId: string;
  createdAt: number;
}

export interface SimulatedDnsRecord {
  id: string;
  domain: string;
  name: string;
  type: 'A' | 'AAAA' | 'CNAME' | 'TXT' | 'MX';
  value: string;
  ttl: number;
  createdAt: number;
}

export interface SimulatedWebhook {
  id: string;
  url: string;
  events: string[];
  projectIds: string[];
  createdAt: number;
}

export interface SimulatedTeam {
  id: string;
  slug: string;
  name: string;
  billingPlan: 'hobby' | 'pro' | 'enterprise';
  createdAt: number;
  membersCount: number;
}

export interface SimulatedStore {
  id: string;
  name: string;
  type: 'kv' | 'blob' | 'postgres' | 'edge-config';
  region: string;
  status: 'available' | 'initializing';
  createdAt: number;
  projectIds: string[];
}

export interface SimulatedFirewallConfig {
  projectId: string;
  firewallEnabled: boolean;
  attackChallengeMode: boolean;
  managedRules: {
    owasp: boolean;
    botFilter: boolean;
    aiBots: boolean;
  };
  updatedAt: number;
}

export interface SimulatedIpBlock {
  id: string;
  ip: string;
  hostname: string;
  notes: string;
  action: 'deny' | 'challenge';
  createdAt: number;
}

export interface SimulatedApiState {
  projects: SimulatedProject[];
  deployments: SimulatedDeployment[];
  domains: SimulatedDomain[];
  envVars: SimulatedEnvVar[];
  dnsRecords: SimulatedDnsRecord[];
  webhooks: SimulatedWebhook[];
  teams: SimulatedTeam[];
  stores: SimulatedStore[];
  firewallConfig: SimulatedFirewallConfig;
  ipBlocks: SimulatedIpBlock[];
  rateRemaining: number;
}

export interface RequestSimulationOptions {
  pathParams: Record<string, string>;
  queryParams: Record<string, string>;
  bodyText?: string;
  token?: string;
  baseUrl?: string;
  forceStatus?: number | null;
}

export interface SimulatedApiResponse {
  status: number;
  statusText: string;
  latencyMs: number;
  headers: Record<string, string>;
  body: unknown;
  url: string;
  mode: ApiExecutionMode;
  errorMessage?: string;
  nextState: SimulatedApiState;
}

export interface RequestHistoryItem {
  id: string;
  timestamp: number;
  source: 'builtin' | 'custom';
  mode: ApiExecutionMode;
  category: string;
  endpointId: string;
  method: HttpMethod;
  path: string;
  url: string;
  status: number;
  statusText: string;
  latencyMs: number;
  pathParams: Record<string, string>;
  queryParams: Record<string, string>;
  bodyText: string;
  headers: Record<string, string>;
  responseBody: unknown;
}

export interface CustomOpenApiSpec {
  title: string;
  version: string;
  description: string;
  baseUrl: string;
  categories: ApiCategory[];
  endpoints: ApiEndpoint[];
  importedAt: number;
}

export interface ErrorCodeEntry {
  status: number;
  code: string;
  category: '4xx' | '5xx';
  summary: string;
  resolution: string;
}

export interface OpenApiDocument {
  openapi: string;
  info: {
    title: string;
    version: string;
    description: string;
  };
  servers: { url: string; description: string }[];
  components: {
    securitySchemes: Record<string, unknown>;
  };
  security: Record<string, string[]>[];
  paths: Record<string, Record<string, unknown>>;
}

export const REST_API_BASE_URL = 'https://api.vercel.com';
