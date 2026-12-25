export type StudioComponentCategory =
  | 'All'
  | 'Hero'
  | 'Features'
  | 'Pricing'
  | 'Navigation'
  | 'Social Proof'
  | 'Data & Forms'
  | 'CTA & Footer';

export interface StudioComponentTemplate {
  id: string;
  name: string;
  category: Exclude<StudioComponentCategory, 'All'>;
  defaultPosition: 'prepend' | 'append' | 'after-header';
  summary: string;
  html: string;
  css?: string;
  js?: string;
}

export const STUDIO_COMPONENT_CATEGORIES: StudioComponentCategory[] = [
  'All',
  'Hero',
  'Features',
  'Pricing',
  'Navigation',
  'Social Proof',
  'Data & Forms',
  'CTA & Footer',
];

export const STUDIO_COMPONENTS: StudioComponentTemplate[] = [
  {
    id: 'topbar-3zone',
    name: '3-Zone Navigation Bar',
    category: 'Navigation',
    defaultPosition: 'prepend',
    summary: 'Clean single-line header with brand wordmark, concise navigation links, primary CTA, and mobile drawer toggle.',
    html: `<header data-udr-nav class="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
  <div class="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
    <a href="#" class="text-base font-semibold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0">Acme Platform</a>
    <nav class="hidden md:flex items-center gap-6 text-sm text-neutral-600 dark:text-neutral-400">
      <a href="#features" class="hover:text-neutral-950 dark:hover:text-white whitespace-nowrap shrink-0">Features</a>
      <a href="#pricing" class="hover:text-neutral-950 dark:hover:text-white whitespace-nowrap shrink-0">Pricing</a>
      <a href="#customers" class="hover:text-neutral-950 dark:hover:text-white whitespace-nowrap shrink-0">Customers</a>
      <a href="#faq" class="hover:text-neutral-950 dark:hover:text-white whitespace-nowrap shrink-0">FAQ</a>
    </nav>
    <div class="flex items-center gap-3 shrink-0">
      <a href="#contact" class="px-4 py-2 text-xs font-medium bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 rounded-lg whitespace-nowrap shrink-0">Get Started</a>
      <button type="button" data-nav-toggle aria-expanded="false" class="md:hidden px-2.5 py-1.5 text-xs border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-700 dark:text-neutral-300">Menu</button>
    </div>
  </div>
  <div data-nav-drawer class="hidden border-t border-neutral-200 dark:border-neutral-800 px-6 py-4 space-y-2 md:hidden bg-neutral-50 dark:bg-neutral-900">
    <a href="#features" class="block text-sm text-neutral-700 dark:text-neutral-300 py-1">Features</a>
    <a href="#pricing" class="block text-sm text-neutral-700 dark:text-neutral-300 py-1">Pricing</a>
    <a href="#customers" class="block text-sm text-neutral-700 dark:text-neutral-300 py-1">Customers</a>
    <a href="#faq" class="block text-sm text-neutral-700 dark:text-neutral-300 py-1">FAQ</a>
  </div>
</header>`,
    js: `document.querySelectorAll('[data-udr-nav]').forEach(nav => {
  const btn = nav.querySelector('[data-nav-toggle]');
  const drawer = nav.querySelector('[data-nav-drawer]');
  if (!btn || !drawer || btn.dataset.bound) return;
  btn.dataset.bound = '1';
  btn.addEventListener('click', () => {
    const open = drawer.classList.contains('hidden');
    drawer.classList.toggle('hidden', !open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
  });
});`,
  },
  {
    id: 'split-hero',
    name: 'Split Hero & Proof Metrics',
    category: 'Hero',
    defaultPosition: 'after-header',
    summary: 'Asymmetric hero section pairing crisp headline copy and dual actions with an interactive workspace preview card.',
    html: `<section class="py-14 md:py-20 px-6 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
  <div class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
    <div class="lg:col-span-6 space-y-5">
      <p class="text-xs font-medium text-neutral-500 dark:text-neutral-400">Release 2026 · Built for product teams</p>
      <h1 class="text-4xl md:text-5xl font-semibold tracking-tight leading-tight text-neutral-950 dark:text-white">
        Ship fast interfaces without framework bloat
      </h1>
      <p class="text-base leading-relaxed text-neutral-600 dark:text-neutral-400 max-w-xl">
        Compose verified sections, compile atomic stylesheets locally in under a millisecond, and export production HTML or React components immediately.
      </p>
      <div class="flex flex-wrap items-center gap-3 pt-2">
        <a href="#pricing" class="px-5 py-2.5 text-sm font-medium bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 rounded-lg whitespace-nowrap">Start Building</a>
        <a href="#features" class="px-5 py-2.5 text-sm font-medium border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 rounded-lg whitespace-nowrap">Explore Features</a>
      </div>
      <div class="pt-4 grid grid-cols-3 gap-4 border-t border-neutral-200 dark:border-neutral-800 max-w-md">
        <div>
          <p class="text-lg font-semibold tabular-nums text-neutral-950 dark:text-white">1.2 ms</p>
          <p class="text-xs text-neutral-500 dark:text-neutral-400">Median compile</p>
        </div>
        <div>
          <p class="text-lg font-semibold tabular-nums text-neutral-950 dark:text-white">0 KB</p>
          <p class="text-xs text-neutral-500 dark:text-neutral-400">External CDN load</p>
        </div>
        <div>
          <p class="text-lg font-semibold tabular-nums text-neutral-950 dark:text-white">99.98%</p>
          <p class="text-xs text-neutral-500 dark:text-neutral-400">Edge availability</p>
        </div>
      </div>
    </div>
    <div class="lg:col-span-6 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 space-y-4">
      <div class="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 pb-3">
        <span class="font-medium text-neutral-950 dark:text-white">Production Deployment</span>
        <span class="font-mono tabular-nums">iad1 · 38 regions</span>
      </div>
      <div class="space-y-3">
        <div class="flex items-center justify-between bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl px-4 py-3 text-xs">
          <span class="font-medium text-neutral-950 dark:text-white">Static Bundle Size</span>
          <span class="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">8.4 KB gzipped</span>
        </div>
        <div class="flex items-center justify-between bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl px-4 py-3 text-xs">
          <span class="font-medium text-neutral-950 dark:text-white">First Contentful Paint</span>
          <span class="font-mono tabular-nums text-neutral-700 dark:text-neutral-300">110 ms global</span>
        </div>
        <div class="flex items-center justify-between bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl px-4 py-3 text-xs">
          <span class="font-medium text-neutral-950 dark:text-white">Accessibility Audit</span>
          <span class="font-mono tabular-nums text-neutral-700 dark:text-neutral-300">WCAG AA verified</span>
        </div>
      </div>
    </div>
  </div>
</section>`,
  },
  {
    id: 'centered-waitlist-hero',
    name: 'Centered Hero with Quick Capture',
    category: 'Hero',
    defaultPosition: 'after-header',
    summary: 'Focused centered hero featuring balanced headline copy and an interactive email capture bar with validation.',
    html: `<section data-udr-hero-capture class="py-16 md:py-24 px-6 bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
  <div class="max-w-3xl mx-auto text-center space-y-5">
    <p class="text-xs font-medium text-neutral-500 dark:text-neutral-400">Unified Workspace · Open Beta</p>
    <h1 class="text-4xl md:text-5xl font-semibold tracking-tight leading-tight text-neutral-950 dark:text-white">
      From rough specification to live product in minutes
    </h1>
    <p class="text-base leading-relaxed text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto">
      Design interfaces, verify responsive states across viewports, and export clean components ready for any modern codebase.
    </p>
    <form data-capture-form class="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 max-w-md mx-auto">
      <input type="email" required placeholder="you@company.com" class="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-lg text-neutral-950 dark:text-white" />
      <button type="submit" class="px-5 py-2.5 text-sm font-medium bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 rounded-lg whitespace-nowrap shrink-0">Request Access</button>
    </form>
    <p data-capture-status class="text-xs text-neutral-500 dark:text-neutral-400">No credit card required · Instant sandbox invite</p>
  </div>
</section>`,
    js: `document.querySelectorAll('[data-udr-hero-capture]').forEach(sec => {
  const form = sec.querySelector('[data-capture-form]');
  const status = sec.querySelector('[data-capture-status]');
  if (!form || !status || form.dataset.bound) return;
  form.dataset.bound = '1';
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input');
    const email = input ? input.value.trim() : '';
    if (!email) return;
    status.textContent = 'Invite queued for ' + email + '.';
    status.className = 'text-xs font-medium text-emerald-600 dark:text-emerald-400';
    form.reset();
  });
});`,
  },
  {
    id: 'feature-grid-3col',
    name: '3-Column Feature Grid',
    category: 'Features',
    defaultPosition: 'append',
    summary: 'Six high-contrast capability cards organized in a responsive 3-column grid with inline monochrome icons.',
    html: `<section id="features" class="py-16 px-6 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
  <div class="max-w-6xl mx-auto space-y-10">
    <div class="max-w-2xl space-y-2">
      <p class="text-xs font-medium text-neutral-500 dark:text-neutral-400">Core Capabilities</p>
      <h2 class="text-2xl md:text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">
        Engineered for speed and clarity
      </h2>
      <p class="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        Every primitive compiles without external runtime overhead so pages load instantaneously on desktop and mobile.
      </p>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <div class="border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 bg-neutral-50 dark:bg-neutral-900 space-y-2.5">
        <h3 class="text-sm font-semibold text-neutral-950 dark:text-white">Zero-CDN Compilation</h3>
        <p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">Only the utility classes your markup uses are emitted inline, cutting payload weight to single-digit kilobytes.</p>
      </div>
      <div class="border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 bg-neutral-50 dark:bg-neutral-900 space-y-2.5">
        <h3 class="text-sm font-semibold text-neutral-950 dark:text-white">Dual-Theme Parity</h3>
        <p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">Every surface, hairline border, and ink tone ships with matched light and dark variables out of the box.</p>
      </div>
      <div class="border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 bg-neutral-50 dark:bg-neutral-900 space-y-2.5">
        <h3 class="text-sm font-semibold text-neutral-950 dark:text-white">One-Click React Export</h3>
        <p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">Download standalone HTML files or convert your layout cleanly into typed React TSX components.</p>
      </div>
      <div class="border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 bg-neutral-50 dark:bg-neutral-900 space-y-2.5">
        <h3 class="text-sm font-semibold text-neutral-950 dark:text-white">Responsive Frames</h3>
        <p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">Verify desktop, tablet, and mobile layouts side by side without leaving the browser canvas.</p>
      </div>
      <div class="border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 bg-neutral-50 dark:bg-neutral-900 space-y-2.5">
        <h3 class="text-sm font-semibold text-neutral-950 dark:text-white">Streaming Refinement</h3>
        <p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">Iterate with natural-language follow-up prompts while preserving your existing layout structure.</p>
      </div>
      <div class="border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 bg-neutral-50 dark:bg-neutral-900 space-y-2.5">
        <h3 class="text-sm font-semibold text-neutral-950 dark:text-white">Local Snapshots</h3>
        <p class="text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">Save versions in browser storage for instant offline rollback and comparison across iterations.</p>
      </div>
    </div>
  </div>
</section>`,
  },
  {
    id: 'bento-workflow-tabs',
    name: 'Interactive Workflow Showcase',
    category: 'Features',
    defaultPosition: 'append',
    summary: 'Interactive tabbed workflow showcase demonstrating mechanism-to-outcome steps across engineering, design, and release.',
    html: `<section data-udr-tabs-showcase class="py-16 px-6 bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
  <div class="max-w-5xl mx-auto space-y-8">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div class="space-y-2">
        <h2 class="text-2xl md:text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">One pipeline from draft to deploy</h2>
        <p class="text-sm text-neutral-600 dark:text-neutral-400">Switch stages to inspect deliverables at each milestone.</p>
      </div>
      <div class="flex items-center gap-1 bg-neutral-200/70 dark:bg-neutral-900 p-1 rounded-lg">
        <button type="button" data-tab="compose" class="px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs">01. Compose</button>
        <button type="button" data-tab="verify" class="px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400">02. Verify</button>
        <button type="button" data-tab="ship" class="px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400">03. Ship</button>
      </div>
    </div>
    <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
      <div class="md:col-span-7 space-y-3">
        <h3 data-stage-title class="text-lg font-semibold text-neutral-950 dark:text-white">Compose from verified templates</h3>
        <p data-stage-desc class="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">Insert hero sections, feature grids, or pricing tables directly into your workspace wrapper without breaking responsiveness.</p>
      </div>
      <div class="md:col-span-5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 font-mono text-xs space-y-1.5 text-neutral-700 dark:text-neutral-300">
        <div data-stage-line1>Target: index.html wrapper</div>
        <div data-stage-line2>Output: Atomic CSS inline</div>
        <div data-stage-line3 class="text-emerald-600 dark:text-emerald-400">State: Ready for preview</div>
      </div>
    </div>
  </div>
</section>`,
    js: `document.querySelectorAll('[data-udr-tabs-showcase]').forEach(sec => {
  const copy = {
    compose: ['Compose from verified templates', 'Insert hero sections, feature grids, or pricing tables directly into your workspace wrapper without breaking responsiveness.', 'Target: index.html wrapper', 'Output: Atomic CSS inline', 'State: Ready for preview'],
    verify: ['Verify desktop and mobile parity', 'Toggle light/dark preview themes and test 390px mobile breakpoints before exporting a single file.', 'Viewport: 390px / 768px / 100%', 'Theme: Light + Dark verified', 'Audit: 0 layout overflows'],
    ship: ['Ship standalone HTML or TSX', 'Download a zero-dependency HTML bundle for static hosting or copy clean JSX directly into React.', 'Format: Single HTML / TSX', 'Size: Under 12 KB typical', 'Deploy: GitHub Pages / CDN']
  };
  sec.querySelectorAll('[data-tab]').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const data = copy[btn.dataset.tab];
      if (!data) return;
      sec.querySelector('[data-stage-title]').textContent = data[0];
      sec.querySelector('[data-stage-desc]').textContent = data[1];
      sec.querySelector('[data-stage-line1]').textContent = data[2];
      sec.querySelector('[data-stage-line2]').textContent = data[3];
      sec.querySelector('[data-stage-line3]').textContent = data[4];
      sec.querySelectorAll('[data-tab]').forEach(b => {
        b.className = b === btn
          ? 'px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
          : 'px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400';
      });
    });
  });
});`,
  },
  {
    id: 'pricing-3tier-toggle',
    name: 'Pricing Table with Billing Switch',
    category: 'Pricing',
    defaultPosition: 'append',
    summary: '3-tier pricing section featuring interactive Monthly/Annual discount toggle and concrete usage quotas.',
    html: `<section id="pricing" data-udr-pricing class="py-16 px-6 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
  <div class="max-w-5xl mx-auto space-y-8">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-2xl md:text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white">Simple, predictable pricing</h2>
        <p class="text-sm text-neutral-600 dark:text-neutral-400 mt-1">Start free and scale quotas as your traffic grows.</p>
      </div>
      <div class="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-lg">
        <button type="button" data-cycle="monthly" class="px-3.5 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs">Monthly</button>
        <button type="button" data-cycle="annual" class="px-3.5 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400">Annual · Save 20%</button>
      </div>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div class="border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 flex flex-col justify-between bg-neutral-50 dark:bg-neutral-900">
        <div>
          <p class="text-xs text-neutral-500 dark:text-neutral-400">For solo builders</p>
          <h3 class="text-lg font-semibold text-neutral-950 dark:text-white mt-1">Starter</h3>
          <p class="text-3xl font-semibold tabular-nums mt-4 text-neutral-950 dark:text-white">$0 <span class="text-xs font-normal text-neutral-500">/ mo</span></p>
          <ul class="mt-5 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
            <li>Up to 3 active projects</li>
            <li>100,000 monthly pageviews</li>
            <li>Community forum support</li>
          </ul>
        </div>
        <button type="button" class="mt-6 w-full py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-lg text-neutral-950 dark:text-white">Start Free</button>
      </div>
      <div class="border border-neutral-950 dark:border-white rounded-xl p-6 flex flex-col justify-between bg-white dark:bg-neutral-950">
        <div>
          <p class="text-xs text-neutral-500 dark:text-neutral-400">For growing product teams</p>
          <h3 class="text-lg font-semibold text-neutral-950 dark:text-white mt-1">Pro</h3>
          <p data-price="pro" class="text-3xl font-semibold tabular-nums mt-4 text-neutral-950 dark:text-white">$29 <span class="text-xs font-normal text-neutral-500">/ seat / mo</span></p>
          <ul class="mt-5 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
            <li>Unlimited projects &amp; previews</li>
            <li>10,000,000 monthly pageviews</li>
            <li>Role-based access &amp; audit logs</li>
          </ul>
        </div>
        <button type="button" class="mt-6 w-full py-2 text-xs font-medium bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 rounded-lg">Start 14-Day Trial</button>
      </div>
      <div class="border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 flex flex-col justify-between bg-neutral-50 dark:bg-neutral-900">
        <div>
          <p class="text-xs text-neutral-500 dark:text-neutral-400">For enterprise workloads</p>
          <h3 class="text-lg font-semibold text-neutral-950 dark:text-white mt-1">Enterprise</h3>
          <p data-price="ent" class="text-3xl font-semibold tabular-nums mt-4 text-neutral-950 dark:text-white">$199 <span class="text-xs font-normal text-neutral-500">/ mo base</span></p>
          <ul class="mt-5 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
            <li>99.99% uptime SLA guarantee</li>
            <li>SAML SSO &amp; SCIM provisioning</li>
            <li>Dedicated solution engineer</li>
          </ul>
        </div>
        <button type="button" class="mt-6 w-full py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-lg text-neutral-950 dark:text-white">Contact Sales</button>
      </div>
    </div>
  </div>
</section>`,
    js: `document.querySelectorAll('[data-udr-pricing]').forEach(sec => {
  sec.querySelectorAll('[data-cycle]').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const annual = btn.dataset.cycle === 'annual';
      const pro = sec.querySelector('[data-price="pro"]');
      const ent = sec.querySelector('[data-price="ent"]');
      if (pro) pro.innerHTML = (annual ? '$23' : '$29') + ' <span class="text-xs font-normal text-neutral-500">/ seat / mo</span>';
      if (ent) ent.innerHTML = (annual ? '$159' : '$199') + ' <span class="text-xs font-normal text-neutral-500">/ mo base</span>';
      sec.querySelectorAll('[data-cycle]').forEach(b => {
        b.className = b === btn
          ? 'px-3.5 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
          : 'px-3.5 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400';
      });
    });
  });
});`,
  },
  {
    id: 'testimonials-grid',
    name: 'Customer Testimonials Grid',
    category: 'Social Proof',
    defaultPosition: 'append',
    summary: 'Three attributable customer quotes with name, role, organization, and measurable before/after outcome.',
    html: `<section id="customers" class="py-16 px-6 bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
  <div class="max-w-6xl mx-auto space-y-8">
    <div class="max-w-2xl">
      <p class="text-xs font-medium text-neutral-500 dark:text-neutral-400">Customer Stories</p>
      <h2 class="text-2xl md:text-3xl font-semibold tracking-tight text-neutral-950 dark:text-white mt-1">Trusted by engineering teams</h2>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
      <blockquote class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 flex flex-col justify-between space-y-5">
        <p class="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          “Replacing our heavy marketing bundle cut initial page load from 2.4s to 340ms globally within a single sprint.”
        </p>
        <footer class="border-t border-neutral-200 dark:border-neutral-800 pt-3">
          <div class="text-xs font-semibold text-neutral-950 dark:text-white">Elena Rostova</div>
          <div class="text-xs text-neutral-500 dark:text-neutral-400">VP of Engineering · Northstar Logistics</div>
        </footer>
      </blockquote>
      <blockquote class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 flex flex-col justify-between space-y-5">
        <p class="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          “Our product designers prototype pricing experiments in minutes and hand off clean React TSX straight into the repo.”
        </p>
        <footer class="border-t border-neutral-200 dark:border-neutral-800 pt-3">
          <div class="text-xs font-semibold text-neutral-950 dark:text-white">Marcus Chen</div>
          <div class="text-xs text-neutral-500 dark:text-neutral-400">Head of Design Systems · Harbor Cloud</div>
        </footer>
      </blockquote>
      <blockquote class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 flex flex-col justify-between space-y-5">
        <p class="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
          “Zero runtime dependencies meant our security compliance review cleared in one afternoon instead of three weeks.”
        </p>
        <footer class="border-t border-neutral-200 dark:border-neutral-800 pt-3">
          <div class="text-xs font-semibold text-neutral-950 dark:text-white">Priya Nair</div>
          <div class="text-xs text-neutral-500 dark:text-neutral-400">Principal Architect · Meridian Health</div>
        </footer>
      </blockquote>
    </div>
  </div>
</section>`,
  },
  {
    id: 'faq-accordion',
    name: 'Interactive FAQ Accordion',
    category: 'Features',
    defaultPosition: 'append',
    summary: 'Accessible expand/collapse FAQ list with clean hairline dividers and keyboard support.',
    html: `<section id="faq" data-udr-faq class="py-16 px-6 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
  <div class="max-w-3xl mx-auto space-y-6">
    <div>
      <h2 class="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">Frequently asked questions</h2>
      <p class="text-sm text-neutral-600 dark:text-neutral-400 mt-1">Technical details on compilation, export formats, and licensing.</p>
    </div>
    <div class="divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-b border-neutral-200 dark:border-neutral-800">
      <div class="py-4">
        <button type="button" data-faq-q aria-expanded="true" class="w-full flex items-center justify-between gap-4 text-left text-sm font-medium text-neutral-950 dark:text-white">
          <span>Does exported HTML rely on external CSS CDNs?</span>
          <span data-faq-icon class="font-mono text-xs text-neutral-500">-</span>
        </button>
        <p data-faq-a class="mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          No. The built-in atomic JIT compiler inlines only the exact CSS rules referenced by your HTML and inline scripts so every export runs completely offline.
        </p>
      </div>
      <div class="py-4">
        <button type="button" data-faq-q aria-expanded="false" class="w-full flex items-center justify-between gap-4 text-left text-sm font-medium text-neutral-950 dark:text-white">
          <span>Can I export components straight to React TypeScript?</span>
          <span data-faq-icon class="font-mono text-xs text-neutral-500">+</span>
        </button>
        <p data-faq-a class="hidden mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Yes. Switch to the React TSX tab in UI Studio to copy or download a clean functional TSX component with attributes converted automatically.
        </p>
      </div>
      <div class="py-4">
        <button type="button" data-faq-q aria-expanded="false" class="w-full flex items-center justify-between gap-4 text-left text-sm font-medium text-neutral-950 dark:text-white">
          <span>How do light and dark themes stay consistent?</span>
          <span data-faq-icon class="font-mono text-xs text-neutral-500">+</span>
        </button>
        <p data-faq-a class="hidden mt-2.5 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Every built-in template pairs neutral surfaces with explicit dark:* variants, allowing instant theme switching without color overrides.
        </p>
      </div>
    </div>
  </div>
</section>`,
    js: `document.querySelectorAll('[data-udr-faq]').forEach(sec => {
  sec.querySelectorAll('[data-faq-q]').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const wrap = btn.parentElement;
      const ans = wrap ? wrap.querySelector('[data-faq-a]') : null;
      const icon = btn.querySelector('[data-faq-icon]');
      if (!ans) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      ans.classList.toggle('hidden', expanded);
      if (icon) icon.textContent = expanded ? '+' : '-';
    });
  });
});`,
  },
  {
    id: 'contact-demo-form',
    name: 'Contact & Demo Request Form',
    category: 'Data & Forms',
    defaultPosition: 'append',
    summary: 'Two-column inquiry form with team size selection, validation, and instant confirmation feedback.',
    html: `<section id="contact" data-udr-contact class="py-16 px-6 bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
  <div class="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
    <div class="md:col-span-5 space-y-3">
      <h2 class="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">Talk with our team</h2>
      <p class="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        Need custom volume limits, dedicated VPC peering, or architecture onboarding? Send us your timeline and we will reply within one business day.
      </p>
    </div>
    <form data-contact-form class="md:col-span-7 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="space-y-1">
          <label class="block text-xs font-medium text-neutral-700 dark:text-neutral-300">Full name</label>
          <input name="name" type="text" required placeholder="Alex Rivera" class="w-full px-3 py-2 text-sm bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-950 dark:text-white" />
        </div>
        <div class="space-y-1">
          <label class="block text-xs font-medium text-neutral-700 dark:text-neutral-300">Work email</label>
          <input name="email" type="email" required placeholder="alex@company.com" class="w-full px-3 py-2 text-sm bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-950 dark:text-white" />
        </div>
      </div>
      <div class="space-y-1">
        <label class="block text-xs font-medium text-neutral-700 dark:text-neutral-300">Team size</label>
        <select name="teamSize" class="w-full px-3 py-2 text-sm bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-950 dark:text-white">
          <option value="1-10">1 – 10 engineers</option>
          <option value="11-50">11 – 50 engineers</option>
          <option value="50+">50+ engineers</option>
        </select>
      </div>
      <div class="space-y-1">
        <label class="block text-xs font-medium text-neutral-700 dark:text-neutral-300">Project notes</label>
        <textarea name="notes" rows="3" placeholder="Tell us about your workload..." class="w-full px-3 py-2 text-sm bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-950 dark:text-white"></textarea>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span data-contact-msg class="text-xs text-neutral-500 dark:text-neutral-400">Encrypted submission</span>
        <button type="submit" class="px-5 py-2 text-xs font-medium bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 rounded-lg">Send Inquiry</button>
      </div>
    </form>
  </div>
</section>`,
    js: `document.querySelectorAll('[data-udr-contact]').forEach(sec => {
  const form = sec.querySelector('[data-contact-form]');
  const msg = sec.querySelector('[data-contact-msg]');
  if (!form || !msg || form.dataset.bound) return;
  form.dataset.bound = '1';
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('[name="name"]')?.value?.trim() || 'there';
    msg.textContent = 'Received request from ' + name + '.';
    msg.className = 'text-xs font-medium text-emerald-600 dark:text-emerald-400';
    form.reset();
  });
});`,
  },
  {
    id: 'metrics-data-table',
    name: 'Filterable Activity Data Table',
    category: 'Data & Forms',
    defaultPosition: 'append',
    summary: 'Compact high-density status table with live text search and tabular numeric columns.',
    html: `<section data-udr-table class="py-14 px-6 bg-white dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800">
  <div class="max-w-5xl mx-auto border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden bg-white dark:bg-neutral-900">
    <div class="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-sm font-semibold text-neutral-950 dark:text-white">Regional Edge Nodes</h2>
        <p class="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">Live throughput and latency measurements across clusters.</p>
      </div>
      <input type="search" data-table-search placeholder="Filter region or status..." class="w-56 px-3 py-1.5 text-xs bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-950 dark:text-white" />
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400">
          <tr>
            <th class="px-5 py-3 font-medium">Region</th>
            <th class="px-5 py-3 font-medium">Status</th>
            <th class="px-5 py-3 font-medium text-right">Requests / sec</th>
            <th class="px-5 py-3 font-medium text-right">P95 Latency</th>
          </tr>
        </thead>
        <tbody data-table-body class="divide-y divide-neutral-200 dark:divide-neutral-800"></tbody>
      </table>
    </div>
  </div>
</section>`,
    js: `document.querySelectorAll('[data-udr-table]').forEach(sec => {
  const body = sec.querySelector('[data-table-body]');
  const search = sec.querySelector('[data-table-search]');
  if (!body || !search || search.dataset.bound) return;
  search.dataset.bound = '1';
  const rows = [
    { region: 'iad1 · Washington D.C.', status: 'Nominal', rps: '14,820', p95: '11 ms' },
    { region: 'sfo1 · San Francisco', status: 'Nominal', rps: '11,490', p95: '14 ms' },
    { region: 'fra1 · Frankfurt', status: 'Nominal', rps: '12,310', p95: '16 ms' },
    { region: 'sin1 · Singapore', status: 'Degraded', rps: '6,940', p95: '42 ms' },
    { region: 'hnd1 · Tokyo', status: 'Nominal', rps: '9,820', p95: '18 ms' }
  ];
  const draw = (q = '') => {
    const needle = q.trim().toLowerCase();
    const list = rows.filter(r => !needle || r.region.toLowerCase().includes(needle) || r.status.toLowerCase().includes(needle));
    body.innerHTML = list.length ? list.map(r => \`
      <tr>
        <td class="px-5 py-3 font-medium text-neutral-950 dark:text-white font-mono">\${r.region}</td>
        <td class="px-5 py-3 \${r.status === 'Nominal' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}">\${r.status}</td>
        <td class="px-5 py-3 text-right tabular-nums text-neutral-700 dark:text-neutral-300">\${r.rps}</td>
        <td class="px-5 py-3 text-right tabular-nums font-mono text-neutral-700 dark:text-neutral-300">\${r.p95}</td>
      </tr>\`).join('') : '<tr><td colspan="4" class="px-5 py-6 text-center text-neutral-500">No regions match filter.</td></tr>';
  };
  draw();
  search.addEventListener('input', (e) => draw(e.target.value));
});`,
  },
  {
    id: 'footer-multicolumn',
    name: 'Multi-Column Site Footer',
    category: 'CTA & Footer',
    defaultPosition: 'append',
    summary: 'Balanced 4-column footer with clean navigation columns and quiet copyright bar.',
    html: `<footer class="py-14 px-6 bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-800">
  <div class="max-w-6xl mx-auto space-y-10">
    <div class="grid grid-cols-2 md:grid-cols-4 gap-8">
      <div class="space-y-3">
        <h3 class="text-xs font-semibold text-neutral-950 dark:text-white">Product</h3>
        <ul class="space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
          <li><a href="#features" class="hover:text-neutral-950 dark:hover:text-white">Features</a></li>
          <li><a href="#pricing" class="hover:text-neutral-950 dark:hover:text-white">Pricing</a></li>
          <li><a href="#" class="hover:text-neutral-950 dark:hover:text-white">Changelog</a></li>
        </ul>
      </div>
      <div class="space-y-3">
        <h3 class="text-xs font-semibold text-neutral-950 dark:text-white">Developers</h3>
        <ul class="space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
          <li><a href="#" class="hover:text-neutral-950 dark:hover:text-white">Documentation</a></li>
          <li><a href="#" class="hover:text-neutral-950 dark:hover:text-white">REST API</a></li>
          <li><a href="#" class="hover:text-neutral-950 dark:hover:text-white">CLI Reference</a></li>
        </ul>
      </div>
      <div class="space-y-3">
        <h3 class="text-xs font-semibold text-neutral-950 dark:text-white">Company</h3>
        <ul class="space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
          <li><a href="#customers" class="hover:text-neutral-950 dark:hover:text-white">Customers</a></li>
          <li><a href="#contact" class="hover:text-neutral-950 dark:hover:text-white">Contact</a></li>
          <li><a href="#" class="hover:text-neutral-950 dark:hover:text-white">Security</a></li>
        </ul>
      </div>
      <div class="space-y-3">
        <h3 class="text-xs font-semibold text-neutral-950 dark:text-white">Legal</h3>
        <ul class="space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
          <li><a href="#" class="hover:text-neutral-950 dark:hover:text-white">Privacy Policy</a></li>
          <li><a href="#" class="hover:text-neutral-950 dark:hover:text-white">Terms of Service</a></li>
          <li><a href="#" class="hover:text-neutral-950 dark:hover:text-white">SLA</a></li>
        </ul>
      </div>
    </div>
    <div class="border-t border-neutral-200 dark:border-neutral-800 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-neutral-500 dark:text-neutral-400">
      <span>Acme Platform · Built with zero-CDN atomic compilation</span>
      <span>© 2026 Acme Inc.</span>
    </div>
  </div>
</footer>`,
  },
];
