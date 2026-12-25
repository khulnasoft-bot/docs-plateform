import { ParsedRoute } from './docsUtils';

export interface SeoMeta {
  title: string;
  description: string;
  canonicalHash: string;
}

const PORTAL_NAME = 'UDR — Unified Document Representation';

/**
 * Resolves tailored <title> and <meta name="description"> for each portal route.
 */
export function getPageSeoMeta(
  route: ParsedRoute,
  context?: {
    endpointTitle?: string;
    endpointMethod?: string;
    endpointPath?: string;
    docTitle?: string;
    cliCommandName?: string;
  },
): SeoMeta {
  if (route.view === 'studio') {
    return {
      title: `UI Studio | ${PORTAL_NAME}`,
      description:
        'Render ideas into lightweight, zero-CDN web apps in seconds with live preview, atomic CSS JIT compilation, React TSX export, and streaming AI refinement.',
      canonicalHash: '#/studio',
    };
  }

  if (route.view === 'cli') {
    if (route.cliCommand && context?.cliCommandName) {
      return {
        title: `${context.cliCommandName} | CLI | ${PORTAL_NAME}`,
        description: `Command reference, options, copyable examples, and interactive browser terminal for ${context.cliCommandName}.`,
        canonicalHash: `#/cli/${route.cliCommand}`,
      };
    }
    return {
      title: `CLI Reference | ${PORTAL_NAME}`,
      description:
        'Install the udr CLI and run commands interactively in the browser to scaffold workspaces, deploy, inspect logs, manage env vars, and configure security.',
      canonicalHash: '#/cli',
    };
  }

  if (route.view === 'rest-api') {
    if (route.apiEndpointId && context?.endpointTitle) {
      return {
        title: `${context.endpointTitle} | REST API | ${PORTAL_NAME}`,
        description: `Interactive reference for ${context.endpointMethod ?? 'HTTP'} ${context.endpointPath ?? ''}. Edit parameters, switch SDK snippets, and test live or simulated responses.`,
        canonicalHash: `#/rest-api/${route.apiCategory}/${route.apiEndpointId}`,
      };
    }
    if (route.apiPage === 'getting-started') {
      return {
        title: `REST API Getting Started | ${PORTAL_NAME}`,
        description:
          'Authenticate with Bearer tokens, paginate API collections, and deploy your static API docs to GitHub Pages.',
        canonicalHash: '#/rest-api/getting-started',
      };
    }
    if (route.apiPage === 'errors') {
      return {
        title: `REST API Error Codes | ${PORTAL_NAME}`,
        description:
          'Searchable HTTP status code and JSON error envelope reference covering 4xx client and 5xx upstream failures.',
        canonicalHash: '#/rest-api/errors',
      };
    }
    if (route.apiPage === 'sdk') {
      return {
        title: `Typed REST SDK | ${PORTAL_NAME}`,
        description:
          'Install and configure the typed TypeScript SDK for projects, deployments, storage, and security endpoints.',
        canonicalHash: '#/rest-api/sdk',
      };
    }
    return {
      title: `REST API Reference | ${PORTAL_NAME}`,
      description:
        'Browse 13 API categories with interactive request builders, live fetch mode, OpenAPI 3.1 import/export, and request history replay.',
      canonicalHash: '#/rest-api',
    };
  }

  if (route.view === 'docs') {
    const label = context?.docTitle || route.docSlug;
    return {
      title: `${label} | Docs | ${PORTAL_NAME}`,
      description: `Read the ${label} guide inside ${PORTAL_NAME}, including runnable code snippets and the interactive filesystem agent playground.`,
      canonicalHash: `#/docs/${route.docSlug}`,
    };
  }

  if (route.view === 'integrations') {
    return {
      title: `Integrations | ${PORTAL_NAME}`,
      description:
        'Explore built-in channel, MCP server, storage, and observability integrations with filterable setup guides.',
      canonicalHash: '#/integrations',
    };
  }

  if (route.view === 'benchmarks') {
    return {
      title: `Benchmarks | ${PORTAL_NAME}`,
      description:
        'Compare agent execution latency, reliability, and tool-use throughput benchmarks across runtime configurations.',
      canonicalHash: '#/benchmarks',
    };
  }

  if (route.view === 'deploy') {
    return {
      title: `Deploy to GitHub Pages | ${PORTAL_NAME}`,
      description:
        'Generate GitHub Actions workflows with automated sitemap generation, SEO metadata, and zero-config GitHub Pages deployment.',
      canonicalHash: '#/deploy',
    };
  }

  return {
    title: `${PORTAL_NAME} | Docs, REST API & Playground`,
    description:
      'UDR (Unified Document Representation) developer portal combining filesystem agent documentation, an interactive REST API reference with live fetch and OpenAPI import, and automated GitHub Pages deployment.',
    canonicalHash: '#/',
  };
}

/**
 * Updates document <title>, OpenGraph tags, Twitter card, and canonical URL dynamically.
 */
export function applySeoMeta(meta: SeoMeta): void {
  if (typeof document === 'undefined') return;
  document.title = meta.title;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, value: string) => {
    let el = document.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  };

  setMeta('meta[name="description"]', 'name', 'description', meta.description);
  setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
  setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

  const canonicalUrl = `${window.location.origin}${window.location.pathname}${meta.canonicalHash}`;
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
}
