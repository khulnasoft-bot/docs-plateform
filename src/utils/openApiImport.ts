import {
  ApiCategory,
  ApiEndpoint,
  ApiParam,
  ApiResponseDef,
  CustomOpenApiSpec,
  HttpMethod,
  REST_API_BASE_URL,
} from '../types/restApi';

const SUPPORTED_METHODS: HttpMethod[] = ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'general';
}

function mapSchemaType(schemaType: unknown): ApiParam['type'] {
  if (schemaType === 'integer' || schemaType === 'number') return 'number';
  if (schemaType === 'boolean') return 'boolean';
  if (schemaType === 'array') return 'array';
  if (schemaType === 'object') return 'object';
  return 'string';
}

function extractExampleFromSchema(schema: Record<string, unknown> | undefined): unknown {
  if (!schema || typeof schema !== 'object') return null;
  if ('example' in schema) return schema.example;
  if ('default' in schema) return schema.default;
  if (schema.type === 'object' && schema.properties && typeof schema.properties === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(schema.properties as Record<string, unknown>)) {
      if (v && typeof v === 'object') {
        out[k] = extractExampleFromSchema(v as Record<string, unknown>);
      }
    }
    return out;
  }
  if (schema.type === 'array' && schema.items && typeof schema.items === 'object') {
    return [extractExampleFromSchema(schema.items as Record<string, unknown>)];
  }
  if (schema.type === 'integer' || schema.type === 'number') return 1;
  if (schema.type === 'boolean') return true;
  if (Array.isArray(schema.enum) && schema.enum.length > 0) return schema.enum[0];
  return 'string';
}

export type ParseOpenApiResult =
  | { ok: true; spec: CustomOpenApiSpec }
  | { ok: false; error: string };

/**
 * Parses an OpenAPI 3.0 / 3.1 JSON string into our interactive API reference model.
 */
export function parseOpenApiSpec(rawJson: string): ParseOpenApiResult {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste an OpenAPI JSON document or upload a .json file.' };
  }

  let doc: unknown;
  try {
    doc = JSON.parse(trimmed);
  } catch (err) {
    return {
      ok: false,
      error: `Invalid JSON syntax: ${err instanceof Error ? err.message : 'parse error'}.`,
    };
  }

  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { ok: false, error: 'OpenAPI specification must be a JSON object.' };
  }

  const root = doc as Record<string, unknown>;
  const pathsObj = root.paths;
  if (!pathsObj || typeof pathsObj !== 'object' || Array.isArray(pathsObj)) {
    return {
      ok: false,
      error: 'Missing required "paths" object. Provide a valid OpenAPI 3.0 or 3.1 JSON document.',
    };
  }

  const infoObj = (root.info && typeof root.info === 'object' ? root.info : {}) as Record<
    string,
    unknown
  >;
  const serversArr = Array.isArray(root.servers) ? root.servers : [];
  const firstServer =
    serversArr[0] && typeof serversArr[0] === 'object'
      ? (serversArr[0] as Record<string, unknown>)
      : null;
  const baseUrl =
    typeof firstServer?.url === 'string' && firstServer.url.trim()
      ? firstServer.url.trim().replace(/\/+$/, '')
      : REST_API_BASE_URL;

  const categoryMap = new Map<string, ApiCategory>();
  const endpoints: ApiEndpoint[] = [];

  for (const [pathKey, pathItemRaw] of Object.entries(pathsObj as Record<string, unknown>)) {
    if (!pathItemRaw || typeof pathItemRaw !== 'object') continue;
    const pathItem = pathItemRaw as Record<string, unknown>;

    for (const method of SUPPORTED_METHODS) {
      const opRaw = pathItem[method.toLowerCase()];
      if (!opRaw || typeof opRaw !== 'object') continue;
      const op = opRaw as Record<string, unknown>;

      const tags = Array.isArray(op.tags)
        ? op.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        : [];
      const primaryTag = tags[0] || pathKey.split('/').filter(Boolean)[0] || 'General';
      const categoryId = slugify(primaryTag);

      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          id: categoryId,
          name: primaryTag,
          group: 'Custom',
          description: `Imported endpoints tagged under ${primaryTag}.`,
        });
      }

      const params: ApiParam[] = [];
      const rawParams = [
        ...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []),
        ...(Array.isArray(op.parameters) ? op.parameters : []),
      ];

      for (const pRaw of rawParams) {
        if (!pRaw || typeof pRaw !== 'object') continue;
        const p = pRaw as Record<string, unknown>;
        const location = p.in === 'path' || p.in === 'query' ? p.in : null;
        if (!location || typeof p.name !== 'string') continue;
        const schema = (p.schema && typeof p.schema === 'object' ? p.schema : {}) as Record<
          string,
          unknown
        >;
        const enumValues = Array.isArray(schema.enum)
          ? schema.enum.map((v) => String(v))
          : undefined;
        const exampleRaw = p.example ?? schema.example ?? schema.default ?? '';

        params.push({
          name: p.name,
          in: location,
          type: mapSchemaType(schema.type),
          required: Boolean(p.required) || location === 'path',
          description: typeof p.description === 'string' ? p.description : '',
          example: exampleRaw === null || exampleRaw === undefined ? '' : String(exampleRaw),
          ...(enumValues ? { enumValues } : {}),
        });
      }

      // Extract requestBody JSON example if present
      let defaultBody: Record<string, unknown> | undefined;
      if (op.requestBody && typeof op.requestBody === 'object') {
        const rb = op.requestBody as Record<string, unknown>;
        const content = (rb.content && typeof rb.content === 'object' ? rb.content : {}) as Record<
          string,
          unknown
        >;
        const jsonMedia = (content['application/json'] &&
        typeof content['application/json'] === 'object'
          ? content['application/json']
          : null) as Record<string, unknown> | null;
        if (jsonMedia) {
          const ex =
            jsonMedia.example ??
            (jsonMedia.schema && typeof jsonMedia.schema === 'object'
              ? extractExampleFromSchema(jsonMedia.schema as Record<string, unknown>)
              : undefined);
          if (ex && typeof ex === 'object' && !Array.isArray(ex)) {
            defaultBody = ex as Record<string, unknown>;
          }
        }
      }

      // Extract responses
      const responses: ApiResponseDef[] = [];
      if (op.responses && typeof op.responses === 'object') {
        for (const [statusStr, resRaw] of Object.entries(op.responses as Record<string, unknown>)) {
          const status = Number(statusStr);
          if (!Number.isFinite(status) || !resRaw || typeof resRaw !== 'object') continue;
          const res = resRaw as Record<string, unknown>;
          const content = (res.content && typeof res.content === 'object'
            ? res.content
            : {}) as Record<string, unknown>;
          const jsonMedia = (content['application/json'] &&
          typeof content['application/json'] === 'object'
            ? content['application/json']
            : null) as Record<string, unknown> | null;
          const example =
            status === 204
              ? null
              : jsonMedia?.example ??
                (jsonMedia?.schema && typeof jsonMedia.schema === 'object'
                  ? extractExampleFromSchema(jsonMedia.schema as Record<string, unknown>)
                  : { status: 'ok' });

          responses.push({
            status,
            label: `${status} ${typeof res.description === 'string' && res.description.length < 26 ? res.description : 'Response'}`,
            description:
              typeof res.description === 'string' ? res.description : `HTTP ${status} response`,
            example,
          });
        }
      }

      if (responses.length === 0) {
        responses.push({
          status: 200,
          label: '200 OK',
          description: 'Successful response.',
          example: { ok: true },
        });
      }

      const rawId =
        typeof op.operationId === 'string' && op.operationId.trim()
          ? op.operationId
          : `${method}-${pathKey}`;

      endpoints.push({
        id: slugify(rawId),
        category: categoryId,
        method,
        path: pathKey,
        title:
          typeof op.summary === 'string' && op.summary.trim()
            ? op.summary.trim()
            : `${method} ${pathKey}`,
        summary:
          typeof op.description === 'string' && op.description.trim()
            ? op.description.trim()
            : typeof op.summary === 'string'
              ? op.summary.trim()
              : `Imported ${method} endpoint for ${pathKey}.`,
        scopes: tags.length > 0 ? tags : ['api:access'],
        rateLimit: 'Custom spec',
        params,
        ...(defaultBody ? { defaultBody } : {}),
        responses: responses.sort((a, b) => a.status - b.status),
      });
    }
  }

  if (endpoints.length === 0) {
    return {
      ok: false,
      error: 'No valid HTTP operations (GET, POST, PATCH, PUT, DELETE) were found inside "paths".',
    };
  }

  return {
    ok: true,
    spec: {
      title:
        typeof infoObj.title === 'string' && infoObj.title.trim()
          ? infoObj.title.trim()
          : 'Imported OpenAPI Spec',
      version:
        typeof infoObj.version === 'string' && infoObj.version.trim()
          ? infoObj.version.trim()
          : '1.0.0',
      description:
        typeof infoObj.description === 'string'
          ? infoObj.description.trim()
          : 'Custom OpenAPI specification imported in the browser.',
      baseUrl,
      categories: Array.from(categoryMap.values()),
      endpoints,
      importedAt: Date.now(),
    },
  };
}

export const SAMPLE_OPENAPI_SPEC = JSON.stringify(
  {
    openapi: '3.1.0',
    info: {
      title: 'Acme Billing API',
      version: '2.1.0',
      description: 'Sample OpenAPI 3.1 spec demonstrating browser import.',
    },
    servers: [{ url: 'https://api.acme-billing.example/v2' }],
    paths: {
      '/invoices': {
        get: {
          operationId: 'list-invoices',
          summary: 'List invoices',
          description: 'Returns paginated invoices for the authenticated workspace.',
          tags: ['Invoices'],
          parameters: [
            {
              name: 'status',
              in: 'query',
              description: 'Filter invoices by payment status.',
              schema: { type: 'string', enum: ['paid', 'open', 'void'] },
              example: 'open',
            },
            {
              name: 'limit',
              in: 'query',
              description: 'Maximum rows returned per request.',
              schema: { type: 'integer', default: 25 },
            },
          ],
          responses: {
            '200': {
              description: 'OK',
              content: {
                'application/json': {
                  example: {
                    data: [
                      { id: 'inv_9012', amount: 4900, currency: 'usd', status: 'open' },
                    ],
                    has_more: false,
                  },
                },
              },
            },
          },
        },
        post: {
          operationId: 'create-invoice',
          summary: 'Create an invoice',
          description: 'Creates a draft invoice for a customer.',
          tags: ['Invoices'],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                example: { customerId: 'cus_4481', amount: 9900, currency: 'usd' },
              },
            },
          },
          responses: {
            '201': {
              description: 'Created',
              content: {
                'application/json': {
                  example: { id: 'inv_9013', status: 'draft', amount: 9900 },
                },
              },
            },
          },
        },
      },
      '/customers/{customerId}': {
        get: {
          operationId: 'get-customer',
          summary: 'Get customer details',
          description: 'Retrieve billing profile and active subscription tier.',
          tags: ['Customers'],
          parameters: [
            {
              name: 'customerId',
              in: 'path',
              required: true,
              description: 'Unique customer ID.',
              schema: { type: 'string' },
              example: 'cus_4481',
            },
          ],
          responses: {
            '200': {
              description: 'OK',
              content: {
                'application/json': {
                  example: { id: 'cus_4481', email: 'ops@acme.dev', plan: 'pro' },
                },
              },
            },
          },
        },
      },
    },
  },
  null,
  2,
);
