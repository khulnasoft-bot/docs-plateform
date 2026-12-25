import { StudioBlueprint } from '../utils/studioCompiler';

export const STUDIO_TEMPLATES: StudioBlueprint[] = [
  {
    id: 'saas-revenue-console',
    title: 'Revenue & Usage Console',
    category: 'SaaS Dashboard',
    preset: 'console',
    prompt:
      'Build a clean SaaS revenue and API usage console with timeframe switching, tabular KPI strip, and searchable customer billing table.',
    description:
      'Compact SaaS metrics board with real timeframe switching, instant customer search filter, and tabular financial alignment.',
    html: `<div class="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100 p-6 md:p-8">
  <div class="max-w-5xl mx-auto space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-5">
      <div>
        <p class="text-xs font-medium text-neutral-500 dark:text-neutral-400">Workspace Billing</p>
        <h1 class="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white mt-1">Revenue &amp; Usage</h1>
      </div>
      <div class="flex items-center gap-1 bg-neutral-200/70 dark:bg-neutral-900 p-1 rounded-lg" id="tf-group">
        <button data-tf="7d" class="tf-btn px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs">7 Days</button>
        <button data-tf="30d" class="tf-btn px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400">30 Days</button>
        <button data-tf="90d" class="tf-btn px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400">90 Days</button>
      </div>
    </header>

    <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5">
        <p class="text-xs text-neutral-500 dark:text-neutral-400">Net Recurring</p>
        <p id="kpi-mrr" class="text-2xl font-semibold tabular-nums mt-2 text-neutral-950 dark:text-white">$48,920</p>
        <p id="kpi-mrr-delta" class="text-xs text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">+12.4% vs prior window</p>
      </div>
      <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5">
        <p class="text-xs text-neutral-500 dark:text-neutral-400">Metered API Calls</p>
        <p id="kpi-calls" class="text-2xl font-semibold tabular-nums mt-2 text-neutral-950 dark:text-white">3.84M</p>
        <p id="kpi-calls-delta" class="text-xs text-neutral-500 dark:text-neutral-400 mt-1 tabular-nums">99.98% 2xx delivery</p>
      </div>
      <div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5">
        <p class="text-xs text-neutral-500 dark:text-neutral-400">Active Workspaces</p>
        <p id="kpi-orgs" class="text-2xl font-semibold tabular-nums mt-2 text-neutral-950 dark:text-white">418</p>
        <p id="kpi-orgs-delta" class="text-xs text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">+19 upgraded accounts</p>
      </div>
    </section>

    <section class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden">
      <div class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
        <h2 class="text-sm font-semibold text-neutral-950 dark:text-white">Customer Accounts</h2>
        <input id="account-filter" type="search" placeholder="Filter by customer or plan..." class="w-64 px-3 py-1.5 text-xs bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-900 dark:text-neutral-100" />
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 bg-neutral-50 dark:bg-neutral-950">
            <tr>
              <th class="px-5 py-3 font-medium">Organization</th>
              <th class="px-5 py-3 font-medium">Plan</th>
              <th class="px-5 py-3 font-medium text-right">Seats</th>
              <th class="px-5 py-3 font-medium text-right">Requests</th>
              <th class="px-5 py-3 font-medium text-right">Monthly Spend</th>
            </tr>
          </thead>
          <tbody id="accounts-body" class="divide-y divide-neutral-200 dark:divide-neutral-800"></tbody>
        </table>
      </div>
    </section>
  </div>
</div>`,
    css: `tbody tr:hover { background-color: rgba(115, 115, 115, 0.06); }`,
    js: `const windows = {
  '7d': { mrr: '$48,920', delta: '+12.4% vs prior window', calls: '3.84M', orgs: '418' },
  '30d': { mrr: '$192,450', delta: '+18.1% vs prior 30d', calls: '14.9M', orgs: '418' },
  '90d': { mrr: '$541,200', delta: '+34.0% QoQ growth', calls: '42.1M', orgs: '418' }
};
const rows = [
  { org: 'Northstar Logistics', plan: 'Enterprise', seats: 64, req: '1,240,800', spend: '$4,200' },
  { org: 'Kestrel Robotics', plan: 'Scale', seats: 28, req: '812,400', spend: '$1,850' },
  { org: 'Meridian Health', plan: 'Enterprise', seats: 92, req: '1,090,110', spend: '$5,400' },
  { org: 'Harbor Studio', plan: 'Pro', seats: 9, req: '214,090', spend: '$390' },
  { org: 'Beacon Cloud', plan: 'Scale', seats: 41, req: '482,600', spend: '$2,150' }
];
const tbody = document.getElementById('accounts-body');
function renderRows(q = '') {
  const needle = q.trim().toLowerCase();
  const list = rows.filter(r => !needle || r.org.toLowerCase().includes(needle) || r.plan.toLowerCase().includes(needle));
  tbody.innerHTML = list.length ? list.map(r => \`
    <tr>
      <td class="px-5 py-3 font-medium text-neutral-950 dark:text-white">\${r.org}</td>
      <td class="px-5 py-3 text-neutral-600 dark:text-neutral-400">\${r.plan}</td>
      <td class="px-5 py-3 text-right tabular-nums text-neutral-700 dark:text-neutral-300">\${r.seats}</td>
      <td class="px-5 py-3 text-right font-mono tabular-nums text-neutral-700 dark:text-neutral-300">\${r.req}</td>
      <td class="px-5 py-3 text-right font-medium tabular-nums text-neutral-950 dark:text-white">\${r.spend}</td>
    </tr>\`).join('') : '<tr><td colspan="5" class="px-5 py-6 text-center text-neutral-500">No matching accounts.</td></tr>';
}
renderRows();
document.getElementById('account-filter').addEventListener('input', (e) => renderRows(e.target.value));
document.querySelectorAll('.tf-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.tf;
    const data = windows[key];
    document.getElementById('kpi-mrr').textContent = data.mrr;
    document.getElementById('kpi-mrr-delta').textContent = data.delta;
    document.getElementById('kpi-calls').textContent = data.calls;
    document.getElementById('kpi-orgs').textContent = data.orgs;
    document.querySelectorAll('.tf-btn').forEach(b => {
      const active = b === btn;
      b.className = active
        ? 'tf-btn px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
        : 'tf-btn px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400';
    });
  });
});`,
  },
  {
    id: 'sprint-kanban',
    title: 'Sprint Board',
    category: 'Productivity',
    preset: 'minimal',
    prompt:
      'Create a minimalist issue tracker and sprint board with priority filtering, inline task creation, and one-click status cycling.',
    description:
      'Fast, keyboard-friendly sprint workspace with live task creation, priority filters, and instant column promotion.',
    html: `<div class="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100 p-6 md:p-8">
  <div class="max-w-5xl mx-auto space-y-6">
    <header class="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-5">
      <div>
        <p class="text-xs text-neutral-500 dark:text-neutral-400">Cycle 14 · Core Platform</p>
        <h1 class="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white mt-1">Engineering Sprint</h1>
      </div>
      <div class="flex items-center gap-1 bg-neutral-200/70 dark:bg-neutral-900 p-1 rounded-lg">
        <button data-prio="all" class="prio-btn px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs">All</button>
        <button data-prio="high" class="prio-btn px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400">High</button>
        <button data-prio="normal" class="prio-btn px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400">Normal</button>
      </div>
    </header>

    <form id="new-task-form" class="flex flex-wrap gap-2">
      <input id="new-task-title" type="text" required placeholder="Add issue title (e.g. Zero-copy buffer parser)..." class="flex-1 min-w-0 px-3.5 py-2 text-sm bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-950 dark:text-white" />
      <select id="new-task-prio" class="px-3 py-2 text-xs font-medium bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-900 dark:text-neutral-100">
        <option value="high">High priority</option>
        <option value="normal" selected>Normal priority</option>
      </select>
      <button type="submit" class="px-4 py-2 text-xs font-medium bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 rounded-lg">Add Issue</button>
    </form>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4" id="board-cols"></div>
  </div>
</div>`,
    css: ``,
    js: `let filterPrio = 'all';
const statuses = ['Queued', 'In Progress', 'Shipped'];
let tasks = [
  { id: 'UDR-104', title: 'Streaming tokenizer chunk batching', prio: 'high', status: 'In Progress' },
  { id: 'UDR-105', title: 'Keyboard shortcut map for inspector', prio: 'normal', status: 'Queued' },
  { id: 'UDR-106', title: 'Static GitHub Pages asset digest', prio: 'high', status: 'Shipped' },
  { id: 'UDR-107', title: 'Reduce iframe CSS rule overhead', prio: 'high', status: 'In Progress' },
  { id: 'UDR-108', title: 'Dark theme token contrast pass', prio: 'normal', status: 'Queued' }
];
function renderBoard() {
  const container = document.getElementById('board-cols');
  container.innerHTML = statuses.map(status => {
    const items = tasks.filter(t => t.status === status && (filterPrio === 'all' || t.prio === filterPrio));
    return \`<div class="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 space-y-3">
      <div class="flex items-center justify-between text-xs font-semibold text-neutral-950 dark:text-white border-b border-neutral-200 dark:border-neutral-800 pb-2.5">
        <span>\${status}</span>
        <span class="tabular-nums text-neutral-500">\${items.length}</span>
      </div>
      <div class="space-y-2.5">
        \${items.length ? items.map(t => \`
          <div class="border border-neutral-200 dark:border-neutral-800 rounded-lg p-3 bg-neutral-50 dark:bg-neutral-950">
            <div class="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
              <span class="font-mono">\${t.id}</span>
              <span>\${t.prio === 'high' ? 'High' : 'Normal'}</span>
            </div>
            <p class="text-sm font-medium text-neutral-950 dark:text-white mt-1.5">\${t.title}</p>
            <button data-advance="\${t.id}" class="mt-2.5 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:underline">
              Move to next →
            </button>
          </div>\`).join('') : '<p class="text-xs text-neutral-500 py-4 text-center">No issues</p>'}
      </div>
    </div>\`;
  }).join('');
  document.querySelectorAll('[data-advance]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = tasks.find(x => x.id === btn.dataset.advance);
      if (!target) return;
      target.status = statuses[(statuses.indexOf(target.status) + 1) % statuses.length];
      renderBoard();
    });
  });
}
renderBoard();
document.querySelectorAll('.prio-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    filterPrio = btn.dataset.prio;
    document.querySelectorAll('.prio-btn').forEach(b => {
      b.className = b === btn
        ? 'prio-btn px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
        : 'prio-btn px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400';
    });
    renderBoard();
  });
});
document.getElementById('new-task-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('new-task-title');
  const prio = document.getElementById('new-task-prio').value;
  const title = input.value.trim();
  if (!title) return;
  tasks.unshift({ id: 'UDR-' + (109 + tasks.length), title, prio, status: 'Queued' });
  input.value = '';
  renderBoard();
});`,
  },
  {
    id: 'product-launch-pricing',
    title: 'Product Launch & Pricing',
    category: 'Marketing',
    preset: 'editorial',
    prompt:
      'Design an editorial developer product launch page with crisp hero value prop, monthly vs annual pricing switch, and concrete plan comparison.',
    description:
      'Editorial product landing page featuring balanced hero copy, billing cycle toggle, and transparent tier limits.',
    html: `<div class="min-h-screen bg-white dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100">
  <div class="max-w-5xl mx-auto px-6 py-12 space-y-14">
    <section class="max-w-2xl space-y-4">
      <p class="text-xs font-medium text-neutral-500 dark:text-neutral-400">Edge Compute Platform</p>
      <h1 class="text-4xl font-semibold tracking-tight leading-tight text-neutral-950 dark:text-white">
        Ship sub-millisecond web applications from a single file
      </h1>
      <p class="text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
        Zero cold starts, deterministic routing, and built-in asset optimization across 38 global regions.
      </p>
      <div class="flex items-center gap-3 pt-2">
        <a href="#pricing" class="px-5 py-2.5 text-sm font-medium bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 rounded-lg">View Plans</a>
        <span class="text-xs text-neutral-500 dark:text-neutral-400">Free tier includes 1M requests/mo</span>
      </div>
    </section>

    <section id="pricing" class="border-t border-neutral-200 dark:border-neutral-800 pt-10 space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h2 class="text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white">Transparent Pricing</h2>
        <div class="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-900 p-1 rounded-lg">
          <button data-cycle="monthly" class="cycle-btn px-3.5 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs">Monthly</button>
          <button data-cycle="annual" class="cycle-btn px-3.5 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400">Annual (Save 20%)</button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 flex flex-col justify-between bg-neutral-50 dark:bg-neutral-900">
          <div>
            <p class="text-xs text-neutral-500 dark:text-neutral-400">For solo builders</p>
            <h3 class="text-lg font-semibold text-neutral-950 dark:text-white mt-1">Starter</h3>
            <p class="text-3xl font-semibold tabular-nums mt-4 text-neutral-950 dark:text-white">$0<span class="text-xs font-normal text-neutral-500"> / mo</span></p>
            <ul class="mt-5 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              <li>1,000,000 requests included</li>
              <li>3 team seats · Custom domain SSL</li>
              <li>7-day structured log retention</li>
            </ul>
          </div>
          <button class="mt-6 w-full py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-lg text-neutral-950 dark:text-white">Deploy Free</button>
        </div>

        <div class="border border-neutral-950 dark:border-white rounded-xl p-6 flex flex-col justify-between bg-white dark:bg-neutral-950">
          <div>
            <p class="text-xs text-neutral-500 dark:text-neutral-400">For production teams</p>
            <h3 class="text-lg font-semibold text-neutral-950 dark:text-white mt-1">Pro</h3>
            <p id="price-pro" class="text-3xl font-semibold tabular-nums mt-4 text-neutral-950 dark:text-white">$29<span class="text-xs font-normal text-neutral-500"> / seat / mo</span></p>
            <ul class="mt-5 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              <li>25,000,000 requests included</li>
              <li>Unlimited preview branches</li>
              <li>30-day audit logs &amp; WAF rules</li>
            </ul>
          </div>
          <button class="mt-6 w-full py-2 text-xs font-medium bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 rounded-lg">Start 14-day Trial</button>
        </div>

        <div class="border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 flex flex-col justify-between bg-neutral-50 dark:bg-neutral-900">
          <div>
            <p class="text-xs text-neutral-500 dark:text-neutral-400">For scaling operations</p>
            <h3 class="text-lg font-semibold text-neutral-950 dark:text-white mt-1">Enterprise</h3>
            <p id="price-ent" class="text-3xl font-semibold tabular-nums mt-4 text-neutral-950 dark:text-white">$199<span class="text-xs font-normal text-neutral-500"> / mo base</span></p>
            <ul class="mt-5 space-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              <li>99.99% contractual uptime SLA</li>
              <li>SAML SSO &amp; dedicated VPC peering</li>
              <li>365-day log archive &amp; SOC2 report</li>
            </ul>
          </div>
          <button class="mt-6 w-full py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-lg text-neutral-950 dark:text-white">Contact Sales</button>
        </div>
      </div>
    </section>
  </div>
</div>`,
    css: ``,
    js: `document.querySelectorAll('.cycle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const annual = btn.dataset.cycle === 'annual';
    document.getElementById('price-pro').innerHTML = (annual ? '$23' : '$29') + '<span class="text-xs font-normal text-neutral-500"> / seat / mo</span>';
    document.getElementById('price-ent').innerHTML = (annual ? '$159' : '$199') + '<span class="text-xs font-normal text-neutral-500"> / mo base</span>';
    document.querySelectorAll('.cycle-btn').forEach(b => {
      b.className = b === btn
        ? 'cycle-btn px-3.5 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
        : 'cycle-btn px-3.5 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400';
    });
  });
});`,
  },
  {
    id: 'checkout-order-summary',
    title: 'Checkout & Cart Math',
    category: 'Storefront',
    preset: 'storefront',
    prompt:
      'Build a fast e-commerce checkout summary with live item quantity controls, shipping tier selection, promo code calculation, and instant order total.',
    description:
      'Zero-latency checkout interface with live item quantity updates, shipping rates, and promo code validation.',
    html: `<div class="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100 p-6 md:p-10">
  <div class="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6">
    <div class="md:col-span-7 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 space-y-5">
      <h1 class="text-xl font-semibold text-neutral-950 dark:text-white">Shopping Bag</h1>
      <div id="cart-items" class="divide-y divide-neutral-200 dark:divide-neutral-800"></div>

      <div class="pt-4 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
        <p class="text-xs font-semibold text-neutral-950 dark:text-white">Delivery Speed</p>
        <div class="grid grid-cols-2 gap-3">
          <button data-ship="0" class="ship-btn text-left p-3 border border-neutral-950 dark:border-white rounded-lg text-xs">
            <div class="font-medium text-neutral-950 dark:text-white">Standard Courier</div>
            <div class="text-neutral-500 mt-0.5 tabular-nums">3–5 days · Free</div>
          </button>
          <button data-ship="18" class="ship-btn text-left p-3 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs">
            <div class="font-medium text-neutral-950 dark:text-white">Express Air</div>
            <div class="text-neutral-500 mt-0.5 tabular-nums">Next morning · $18</div>
          </button>
        </div>
      </div>
    </div>

    <aside class="md:col-span-5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-6 flex flex-col justify-between space-y-6">
      <div class="space-y-4">
        <h2 class="text-base font-semibold text-neutral-950 dark:text-white">Order Summary</h2>
        <form id="promo-form" class="flex gap-2">
          <input id="promo-input" type="text" placeholder="Promo code (try UDR20)" class="flex-1 min-w-0 px-3 py-2 text-xs bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg" />
          <button type="submit" class="px-3 py-2 text-xs font-medium border border-neutral-300 dark:border-neutral-700 rounded-lg">Apply</button>
        </form>
        <p id="promo-msg" class="text-xs text-neutral-500"></p>
        <dl class="space-y-2 text-xs border-t border-neutral-200 dark:border-neutral-800 pt-4">
          <div class="flex justify-between"><dt class="text-neutral-500">Subtotal</dt><dd id="sum-sub" class="tabular-nums font-medium">$0.00</dd></div>
          <div class="flex justify-between"><dt class="text-neutral-500">Discount</dt><dd id="sum-disc" class="tabular-nums text-emerald-600 dark:text-emerald-400">-$0.00</dd></div>
          <div class="flex justify-between"><dt class="text-neutral-500">Shipping</dt><dd id="sum-ship" class="tabular-nums font-medium">$0.00</dd></div>
          <div class="flex justify-between border-t border-neutral-200 dark:border-neutral-800 pt-3 text-sm font-semibold">
            <dt>Total</dt><dd id="sum-total" class="tabular-nums">$0.00</dd>
          </div>
        </dl>
      </div>
      <button id="place-order" class="w-full py-2.5 text-sm font-medium bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 rounded-lg">Complete Order</button>
    </aside>
  </div>
</div>`,
    css: ``,
    js: `let items = [
  { id: 1, name: 'Anodized Mechanical Keypad', sku: 'KM-04', price: 145, qty: 1 },
  { id: 2, name: 'Braided USB-C Telemetry Cable', sku: 'CB-12', price: 28, qty: 2 }
];
let shipCost = 0;
let discountRate = 0;
function renderCart() {
  const el = document.getElementById('cart-items');
  el.innerHTML = items.map(item => \`
    <div class="py-4 flex items-center justify-between gap-4">
      <div>
        <div class="text-sm font-medium text-neutral-950 dark:text-white">\${item.name}</div>
        <div class="text-xs text-neutral-500 font-mono mt-0.5">\${item.sku} · $\${item.price.toFixed(2)}</div>
      </div>
      <div class="flex items-center gap-2">
        <button data-dec="\${item.id}" class="w-7 h-7 border border-neutral-200 dark:border-neutral-700 rounded-md text-xs">-</button>
        <span class="w-6 text-center text-xs tabular-nums font-medium">\${item.qty}</span>
        <button data-inc="\${item.id}" class="w-7 h-7 border border-neutral-200 dark:border-neutral-700 rounded-md text-xs">+</button>
      </div>
    </div>\`).join('');
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
  const disc = sub * discountRate;
  const total = Math.max(0, sub - disc) + shipCost;
  document.getElementById('sum-sub').textContent = '$' + sub.toFixed(2);
  document.getElementById('sum-disc').textContent = '-$' + disc.toFixed(2);
  document.getElementById('sum-ship').textContent = '$' + shipCost.toFixed(2);
  document.getElementById('sum-total').textContent = '$' + total.toFixed(2);
  el.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => { items.find(x => x.id === Number(b.dataset.inc)).qty++; renderCart(); }));
  el.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => {
    const it = items.find(x => x.id === Number(b.dataset.dec));
    if (it.qty > 0) it.qty--;
    renderCart();
  }));
}
renderCart();
document.querySelectorAll('.ship-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    shipCost = Number(btn.dataset.ship);
    document.querySelectorAll('.ship-btn').forEach(b => {
      b.className = b === btn
        ? 'ship-btn text-left p-3 border border-neutral-950 dark:border-white rounded-lg text-xs'
        : 'ship-btn text-left p-3 border border-neutral-200 dark:border-neutral-800 rounded-lg text-xs';
    });
    renderCart();
  });
});
document.getElementById('promo-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const code = document.getElementById('promo-input').value.trim().toUpperCase();
  const msg = document.getElementById('promo-msg');
  if (code === 'UDR20') {
    discountRate = 0.2;
    msg.textContent = '20% discount applied.';
  } else {
    discountRate = 0;
    msg.textContent = 'Invalid code. Try UDR20.';
  }
  renderCart();
});
document.getElementById('place-order').addEventListener('click', (e) => {
  e.target.textContent = 'Order Confirmed ✓';
});`,
  },
  {
    id: 'editorial-portfolio',
    title: 'Design Studio Index',
    category: 'Editorial',
    preset: 'editorial',
    prompt:
      'Create an editorial architecture and product design portfolio with discipline filters and crisp project rows.',
    description:
      'Typographic portfolio index with discipline filtering and clean spacing.',
    html: `<div class="min-h-screen bg-white dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100 p-6 md:p-12">
  <div class="max-w-4xl mx-auto space-y-10">
    <header class="space-y-3 border-b border-neutral-200 dark:border-neutral-800 pb-8">
      <p class="text-xs text-neutral-500 dark:text-neutral-400">Zurich · San Francisco</p>
      <h1 class="text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white">Atelier Forma</h1>
      <p class="max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
        Independent industrial and software design practice crafting high-speed tools, typography systems, and spatial instruments.
      </p>
    </header>

    <div class="flex flex-wrap items-center gap-2" id="disc-tabs">
      <button data-cat="all" class="cat-btn px-3.5 py-1.5 text-xs font-medium rounded-lg bg-neutral-950 dark:bg-white text-white dark:text-neutral-950">All Work</button>
      <button data-cat="software" class="cat-btn px-3.5 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400">Software</button>
      <button data-cat="hardware" class="cat-btn px-3.5 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400">Hardware</button>
      <button data-cat="identity" class="cat-btn px-3.5 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400">Identity</button>
    </div>

    <div id="work-list" class="divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-b border-neutral-200 dark:border-neutral-800"></div>
  </div>
</div>`,
    css: ``,
    js: `const works = [
  { year: '2026', client: 'UDR Studio Engine', cat: 'software', summary: 'Sub-millisecond interface compiler and multi-viewport inspector.' },
  { year: '2026', client: 'Klang Precision Monitor', cat: 'hardware', summary: 'CNC aluminum acoustic desk controller with tactile detent dial.' },
  { year: '2025', client: 'Monolith Type Foundry', cat: 'identity', summary: 'Editorial specimen site and variable axis playground.' },
  { year: '2025', client: 'Veloce Telemetry OS', cat: 'software', summary: 'Real-time race engineering cockpit built for 120Hz displays.' },
  { year: '2024', client: 'Nordic Botanical Press', cat: 'identity', summary: 'Monograph archive and exhibition catalog typography.' }
];
function renderWorks(cat = 'all') {
  const list = works.filter(w => cat === 'all' || w.cat === cat);
  document.getElementById('work-list').innerHTML = list.map(w => \`
    <article class="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline">
      <span class="md:col-span-2 font-mono text-xs tabular-nums text-neutral-500">\${w.year}</span>
      <h2 class="md:col-span-4 text-base font-medium text-neutral-950 dark:text-white">\${w.client}</h2>
      <p class="md:col-span-6 text-sm text-neutral-600 dark:text-neutral-400">\${w.summary}</p>
    </article>\`).join('');
}
renderWorks();
document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    renderWorks(btn.dataset.cat);
    document.querySelectorAll('.cat-btn').forEach(b => {
      b.className = b === btn
        ? 'cat-btn px-3.5 py-1.5 text-xs font-medium rounded-lg bg-neutral-950 dark:bg-white text-white dark:text-neutral-950'
        : 'cat-btn px-3.5 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400';
    });
  });
});`,
  },
  {
    id: 'webhook-inspector',
    title: 'Webhook Event Inspector',
    category: 'Developer Tool',
    preset: 'console',
    prompt:
      'Build a developer webhook event inspector with status filter, payload JSON preview, and one-click replay simulation.',
    description:
      'Developer console for inspecting webhook deliveries, checking HTTP payloads, and replaying failed events.',
    html: `<div class="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100 p-6">
  <div class="max-w-5xl mx-auto space-y-5">
    <header class="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-semibold text-neutral-950 dark:text-white">Webhook Deliveries</h1>
        <p class="text-xs text-neutral-500 mt-0.5">Select an event to inspect headers and JSON body.</p>
      </div>
      <div class="flex items-center gap-1 bg-neutral-200/70 dark:bg-neutral-900 p-1 rounded-lg">
        <button data-st="all" class="st-btn px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs">All</button>
        <button data-st="200" class="st-btn px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400">200 OK</button>
        <button data-st="500" class="st-btn px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400">Failed</button>
      </div>
    </header>

    <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
      <div id="event-list" class="md:col-span-5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl divide-y divide-neutral-200 dark:divide-neutral-800 overflow-hidden"></div>
      <div class="md:col-span-7 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 flex flex-col justify-between space-y-4">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 id="ev-title" class="text-sm font-semibold font-mono">deployment.ready</h2>
            <button id="ev-replay" class="px-3 py-1.5 text-xs font-medium bg-neutral-950 dark:bg-white text-white dark:text-neutral-950 rounded-lg">Replay Event</button>
          </div>
          <pre id="ev-json" class="p-4 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 font-mono text-xs overflow-x-auto leading-relaxed"></pre>
        </div>
        <p id="ev-note" class="text-xs text-neutral-500">Ready</p>
      </div>
    </div>
  </div>
</div>`,
    css: ``,
    js: `const events = [
  { id: 'evt_91a', topic: 'deployment.ready', code: 200, at: '21:48:02', payload: { id: 'dpl_88c', target: 'production', region: 'iad1', durationMs: 4120 } },
  { id: 'evt_91b', topic: 'invoice.payment_failed', code: 500, at: '21:44:19', payload: { invoice: 'in_402', reason: 'upstream_timeout', attempt: 2 } },
  { id: 'evt_91c', topic: 'domain.verified', code: 200, at: '21:31:55', payload: { domain: 'docs.acme.dev', tls: 'issued' } },
  { id: 'evt_91d', topic: 'firewall.rule_triggered', code: 200, at: '21:19:08', payload: { action: 'challenge', cidr: '198.51.100.0/24' } }
];
let currentFilter = 'all';
let selectedId = events[0].id;
function renderEvents() {
  const list = events.filter(e => currentFilter === 'all' || String(e.code) === currentFilter);
  const container = document.getElementById('event-list');
  container.innerHTML = list.map(e => \`
    <button data-pick="\${e.id}" class="w-full text-left px-4 py-3 flex items-center justify-between gap-2 \${e.id === selectedId ? 'bg-neutral-100 dark:bg-neutral-800' : ''}">
      <div>
        <div class="font-mono text-xs font-medium text-neutral-950 dark:text-white">\${e.topic}</div>
        <div class="text-xs text-neutral-500 font-mono mt-0.5">\${e.id} · \${e.at}</div>
      </div>
      <span class="font-mono text-xs tabular-nums \${e.code === 200 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">\${e.code}</span>
    </button>\`).join('');
  const active = events.find(e => e.id === selectedId) || list[0];
  if (active) {
    document.getElementById('ev-title').textContent = active.topic;
    document.getElementById('ev-json').textContent = JSON.stringify(active.payload, null, 2);
  }
  container.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => {
    selectedId = b.dataset.pick;
    document.getElementById('ev-note').textContent = 'Selected ' + selectedId;
    renderEvents();
  }));
}
renderEvents();
document.querySelectorAll('.st-btn').forEach(btn => btn.addEventListener('click', () => {
  currentFilter = btn.dataset.st;
  document.querySelectorAll('.st-btn').forEach(b => {
    b.className = b === btn
      ? 'st-btn px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-neutral-800 text-neutral-950 dark:text-white shadow-xs'
      : 'st-btn px-3 py-1.5 text-xs font-medium rounded-md text-neutral-600 dark:text-neutral-400';
  });
  renderEvents();
}));
document.getElementById('ev-replay').addEventListener('click', () => {
  const target = events.find(e => e.id === selectedId);
  if (target) {
    target.code = 200;
    document.getElementById('ev-note').textContent = 'Replayed ' + target.id + ' -> 200 OK';
    renderEvents();
  }
});`,
  },
];
