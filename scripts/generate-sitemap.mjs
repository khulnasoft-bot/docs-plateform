import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const docsDataPath = path.join(rootDir, 'src', 'data', 'docsData.ts');
const restApiDataPath = path.join(rootDir, 'src', 'data', 'restApiData.ts');

const rawSiteUrl = (process.env.SITE_URL || 'https://example.github.io/udr-developer-portal').trim();
const siteUrl = rawSiteUrl.replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

function extractDocSlugs(source) {
  const start = source.indexOf('export const DOC_PAGES');
  if (start === -1) return [];
  const end = source.indexOf('export const SEARCHABLE_DOCS', start);
  const block = end === -1 ? source.slice(start) : source.slice(start, end);
  const matches = block.matchAll(/^\s{2}'?([a-z0-9-]+)'?:\s*\{/gm);
  return [...new Set([...matches].map((m) => m[1]))];
}

function extractEndpoints(source) {
  const start = source.indexOf('export const API_ENDPOINTS');
  if (start === -1) return [];
  const end = source.indexOf('export const RATE_LIMIT_HEADERS', start);
  const block = end === -1 ? source.slice(start) : source.slice(start, end);
  const matches = block.matchAll(
    /id:\s*'([a-z0-9-]+)',\s*[\r\n]+\s*category:\s*'([a-z0-9-]+)'/g,
  );
  const seen = new Set();
  const out = [];
  for (const m of matches) {
    const hash = `#/rest-api/${m[2]}/${m[1]}`;
    if (!seen.has(hash)) {
      seen.add(hash);
      out.push(hash);
    }
  }
  return out;
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const cliDataPath = path.join(rootDir, 'src', 'data', 'cliData.ts');

function extractCliCommandIds(source) {
  const start = source.indexOf('export const CLI_COMMANDS');
  if (start === -1) return [];
  const end = source.indexOf('export function filterCliCommands', start);
  const block = end === -1 ? source.slice(start) : source.slice(start, end);
  const matches = block.matchAll(/^\s{4}id:\s*'([a-z0-9-]+)',/gm);
  return [...new Set([...matches].map((m) => m[1]))];
}

const docsSource = fs.readFileSync(docsDataPath, 'utf8');
const restApiSource = fs.readFileSync(restApiDataPath, 'utf8');
const cliSource = fs.readFileSync(cliDataPath, 'utf8');

const docHashes = extractDocSlugs(docsSource).map((slug) => ({
  hash: `#/docs/${slug}`,
  priority: '0.8',
}));

const endpointHashes = extractEndpoints(restApiSource).map((hash) => ({
  hash,
  priority: '0.7',
}));

const cliHashes = extractCliCommandIds(cliSource).map((id) => ({
  hash: `#/cli/${id}`,
  priority: '0.7',
}));

const routes = [
  { hash: '#/', priority: '1.0' },
  { hash: '#/studio', priority: '0.9' },
  { hash: '#/integrations', priority: '0.8' },
  { hash: '#/benchmarks', priority: '0.8' },
  { hash: '#/deploy', priority: '0.8' },
  { hash: '#/rest-api', priority: '0.9' },
  { hash: '#/rest-api/getting-started', priority: '0.8' },
  { hash: '#/rest-api/errors', priority: '0.7' },
  { hash: '#/rest-api/sdk', priority: '0.7' },
  { hash: '#/cli', priority: '0.9' },
  ...docHashes,
  ...endpointHashes,
  ...cliHashes,
];

const urlEntries = routes
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(`${siteUrl}/${entry.hash}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

console.log(
  `Generated sitemap.xml (${routes.length} routes: ${docHashes.length} docs, ${endpointHashes.length} endpoints, ${cliHashes.length} cli) and robots.txt for ${siteUrl}`,
);
