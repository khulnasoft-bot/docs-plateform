import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assemblePreviewHtml,
  compileUtilityCss,
  exportAsReactComponent,
  extractGeneratedAppFromResponse,
  filterStudioComponents,
  insertComponentIntoApp,
} from './studioCompiler';
import { STUDIO_TEMPLATES } from '../data/studioTemplates';
import { STUDIO_COMPONENTS } from '../data/studioComponents';
import { DESIGN_SYSTEM_PRESETS } from '../data/designSystemPresets';

test('compileUtilityCss compiles layout, spacing, color, dark mode, hover, divide, and responsive utilities', () => {
  const html = `
    <div class="flex items-center justify-between p-4 md:grid md:grid-cols-3 bg-white dark:bg-neutral-900 hover:bg-neutral-100 rounded-xl border border-neutral-200 bg-[#121212]">
      <span class="text-sm font-semibold tabular-nums text-neutral-950 dark:text-white sr-only">42</span>
      <ul class="divide-y divide-neutral-200 dark:divide-neutral-800"><li>A</li><li>B</li></ul>
    </div>
  `;
  const { css, ruleCount } = compileUtilityCss(html);
  assert.ok(ruleCount >= 12);
  assert.ok(css.includes('display:flex'));
  assert.ok(css.includes('padding:1rem'));
  assert.ok(css.includes('@media (min-width: 768px)'));
  assert.ok(css.includes('grid-template-columns:repeat(3,minmax(0,1fr))'));
  assert.ok(css.includes('html.dark'));
  assert.ok(css.includes(':hover'));
  assert.ok(css.includes('background-color:#121212'));
  assert.ok(css.includes('font-variant-numeric:tabular-nums'));
  assert.ok(css.includes('border-top-width:1px;border-top-style:solid'));
  assert.ok(css.includes('border-color:#e5e5e5'));
  assert.ok(css.includes('clip:rect(0,0,0,0)'));

  const jsOnly = compileUtilityCss('<div></div>', 'el.innerHTML = `<div class="p-4 space-y-3 rounded-xl">ok</div>`;');
  assert.ok(jsOnly.css.includes('padding:1rem'));
  assert.ok(jsOnly.css.includes('margin-top:0.75rem'));
  assert.ok(jsOnly.css.includes('border-radius:0.75rem'));
});

test('assemblePreviewHtml builds self-contained HTML without external CDN links and reports real metrics', () => {
  const { documentHtml, metrics } = assemblePreviewHtml({
    title: 'Telemetry View',
    html: '<section class="p-6 bg-white rounded-xl"><h1 class="text-2xl font-semibold">Hello</h1></section>',
    css: '.custom-accent { color: #059669; }',
    js: 'console.log("ready");',
    theme: 'dark',
  });

  assert.ok(documentHtml.includes('<html lang="en" class="dark">'));
  assert.ok(documentHtml.includes('<title>Telemetry View</title>'));
  assert.ok(documentHtml.includes('.custom-accent { color: #059669; }'));
  assert.ok(documentHtml.includes('console.log("ready");'));
  assert.ok(!documentHtml.includes('cdn.tailwindcss.com'));
  assert.ok(metrics.bytes > 200);
  assert.ok(metrics.elementCount >= 2);
  assert.ok(metrics.compileMs >= 0);
});

test('assemblePreviewHtml injects DESIGN.md metadata and token CSS variables when provided', () => {
  const preset = DESIGN_SYSTEM_PRESETS.find((p) => p.id === 'alabaster-financial-ledger')!;
  const enabled = assemblePreviewHtml({
    title: 'Treasury Workspace',
    html: '<main class="p-6 bg-white"><h1>Ledger</h1></main>',
    css: '',
    js: '',
    theme: 'light',
    designMd: preset.markdown,
  });

  assert.ok(enabled.documentHtml.includes('<meta name="design-system" content="Alabaster Financial Ledger"'));
  assert.ok(enabled.documentHtml.includes('--udr-primary:#14532d'));
  assert.ok(enabled.documentHtml.includes('--udr-surface:#f7f5f0'));

  const disabled = assemblePreviewHtml({
    title: 'Treasury Workspace',
    html: '<main class="p-6 bg-white"><h1>Ledger</h1></main>',
    css: '',
    js: '',
    theme: 'light',
  });

  assert.ok(!disabled.documentHtml.includes('--udr-primary:#14532d'));
  assert.ok(!disabled.documentHtml.includes('<meta name="design-system"'));
});

test('extractGeneratedAppFromResponse handles both streaming partial HTML and completed delimited payloads', () => {
  const partial = `<!--UDR_TITLE: Sprint Tracker-->\n<!--UDR_HTML-->\n<div class="p-6"><h1 class="text-xl font-bold">Sprint`;
  const parsedPartial = extractGeneratedAppFromResponse(partial);
  assert.equal(parsedPartial.title, 'Sprint Tracker');
  assert.equal(parsedPartial.isComplete, false);
  assert.ok(parsedPartial.html.includes('<div class="p-6">'));

  const completed = `<!--UDR_TITLE: Invoice Ledger-->
<!--UDR_HTML-->
<main class="p-6 bg-white">Ledger</main>
<!--/UDR_HTML-->
<!--UDR_STYLE-->
main { min-height: 100vh; }
<!--/UDR_STYLE-->
<!--UDR_SCRIPT-->
document.title = 'Ledger';
<!--/UDR_SCRIPT-->`;
  const parsedComplete = extractGeneratedAppFromResponse(completed);
  assert.equal(parsedComplete.title, 'Invoice Ledger');
  assert.equal(parsedComplete.isComplete, true);
  assert.equal(parsedComplete.html, '<main class="p-6 bg-white">Ledger</main>');
  assert.equal(parsedComplete.css, 'main { min-height: 100vh; }');
  assert.equal(parsedComplete.js, "document.title = 'Ledger';");
});

test('exportAsReactComponent converts class to className and emits valid named export', () => {
  const tsx = exportAsReactComponent(
    'Metric Board',
    '<div class="p-4"><label for="q">Search</label></div>',
    '.box { display: grid; }',
  );
  assert.ok(tsx.includes('export function MetricBoard()'));
  assert.ok(tsx.includes('className="p-4"'));
  assert.ok(tsx.includes('htmlFor="q"'));
  assert.ok(tsx.includes('.box { display: grid; }'));
});

test('all built-in STUDIO_TEMPLATES compile rapidly with zero errors', () => {
  assert.ok(STUDIO_TEMPLATES.length >= 6);
  for (const tpl of STUDIO_TEMPLATES) {
    const { documentHtml, metrics } = assemblePreviewHtml({
      title: tpl.title,
      html: tpl.html,
      css: tpl.css,
      js: tpl.js,
      theme: 'light',
    });
    assert.ok(documentHtml.length > 500, `Template ${tpl.id} produced empty output`);
    assert.ok(metrics.compileMs < 50, `Template ${tpl.id} took too long: ${metrics.compileMs}ms`);
    assert.ok(metrics.elementCount >= 5, `Template ${tpl.id} has too few nodes`);
  }
});

test('all reusable STUDIO_COMPONENTS compile rapidly with zero CDN dependencies', () => {
  assert.ok(STUDIO_COMPONENTS.length >= 10);
  for (const comp of STUDIO_COMPONENTS) {
    const { documentHtml, metrics } = assemblePreviewHtml({
      title: comp.name,
      html: comp.html,
      css: comp.css,
      js: comp.js,
      theme: 'dark',
    });
    const escapedName = comp.name.replace(/&/g, '&amp;');
    assert.ok(documentHtml.includes(`<title>${escapedName}</title>`));
    assert.ok(!documentHtml.includes('cdn.tailwindcss.com'));
    assert.ok(metrics.compileMs < 50, `Component ${comp.id} took too long: ${metrics.compileMs}ms`);
    assert.ok(metrics.elementCount >= 3, `Component ${comp.id} rendered too few nodes`);
  }
});

test('filterStudioComponents filters accurately by category and search query', () => {
  const allPricing = filterStudioComponents(STUDIO_COMPONENTS, 'Pricing', '');
  assert.equal(allPricing.length, 1);
  assert.equal(allPricing[0].id, 'pricing-3tier-toggle');

  const heroByQuery = filterStudioComponents(STUDIO_COMPONENTS, 'All', 'waitlist');
  assert.equal(heroByQuery.length, 1);
  assert.equal(heroByQuery[0].id, 'centered-waitlist-hero');

  const mismatch = filterStudioComponents(STUDIO_COMPONENTS, 'Navigation', 'pricing');
  assert.equal(mismatch.length, 0);
});

test('insertComponentIntoApp supports prepend, after-header, append, replace, and deduplicates JS handlers', () => {
  const nav = STUDIO_COMPONENTS.find((c) => c.id === 'topbar-3zone')!;
  const hero = STUDIO_COMPONENTS.find((c) => c.id === 'split-hero')!;
  const pricing = STUDIO_COMPONENTS.find((c) => c.id === 'pricing-3tier-toggle')!;
  const footer = STUDIO_COMPONENTS.find((c) => c.id === 'footer-multicolumn')!;

  // 1. Prepend navigation bar
  const step1 = insertComponentIntoApp({
    currentTitle: 'My App',
    currentHtml: '<div class="min-h-screen bg-white"><div>Body</div></div>',
    currentCss: '',
    currentJs: '',
    component: nav,
    position: 'prepend',
  });
  assert.ok(step1.html.startsWith('<header data-udr-nav'));
  assert.ok(step1.js.includes('/* udr-component:topbar-3zone */'));

  // 2. Insert Hero after-header cleanly
  const step2 = insertComponentIntoApp({
    currentTitle: step1.title,
    currentHtml: step1.html,
    currentCss: step1.css,
    currentJs: step1.js,
    component: hero,
    position: 'after-header',
  });
  const headerEnd = step2.html.indexOf('</header>');
  const heroStart = step2.html.indexOf('Ship fast interfaces');
  const bodyStart = step2.html.indexOf('<div>Body</div>');
  assert.ok(headerEnd > 0 && heroStart > headerEnd && bodyStart > heroStart);

  // 3. Append footer to unpadded min-h-screen wrapper inserts cleanly before final </div>
  const step3 = insertComponentIntoApp({
    currentTitle: 'Clean Page',
    currentHtml: '<div class="min-h-screen bg-white">\n  <main>Content</main>\n</div>',
    currentCss: '',
    currentJs: '',
    component: footer,
    position: 'append',
  });
  assert.ok(step3.html.indexOf('<footer') < step3.html.lastIndexOf('</div>'));

  // 4. Inserting same JS-powered component twice avoids duplicate script markers
  const p1 = insertComponentIntoApp({
    currentTitle: 'Page',
    currentHtml: '<main>Base</main>',
    currentCss: '',
    currentJs: '',
    component: pricing,
    position: 'append',
  });
  const p2 = insertComponentIntoApp({
    currentTitle: p1.title,
    currentHtml: p1.html,
    currentCss: p1.css,
    currentJs: p1.js,
    component: pricing,
    position: 'append',
  });
  const markerMatches = p2.js.match(/\/\* udr-component:pricing-3tier-toggle \*\//g) ?? [];
  assert.equal(markerMatches.length, 1);

  // 5. Replace canvas resets HTML/CSS/JS and updates title
  const replaced = insertComponentIntoApp({
    currentTitle: 'Old Title',
    currentHtml: '<main>Old</main>',
    currentCss: 'body { color: red; }',
    currentJs: 'console.log(1);',
    component: pricing,
    position: 'replace',
  });
  assert.equal(replaced.title, pricing.name);
  assert.ok(!replaced.html.includes('Old'));
  assert.ok(replaced.html.includes('data-udr-pricing'));
  assert.equal(replaced.css, '');
  assert.ok(replaced.js.includes('data-udr-pricing'));
});
