import { DesignSystemSpec, serializeDesignMd } from '../utils/designSystemMd';

export interface DesignSystemPreset {
  id: string;
  name: string;
  domain: string;
  summary: string;
  spec: DesignSystemSpec;
  markdown: string;
}

const PRESET_SPECS: Array<{ id: string; domain: string; spec: DesignSystemSpec }> = [
  {
    id: 'udr-monochrome-swiss',
    domain: 'Developer Platform & Docs',
    spec: {
      name: 'UDR Monochrome Swiss',
      summary: 'High-contrast neutral architecture with crisp 1px hairlines and tabular telemetry.',
      theme: 'light',
      colors: {
        primary: '#0a0a0a',
        onPrimary: '#ffffff',
        surface: '#fafafa',
        surfaceElevated: '#ffffff',
        border: '#e5e5e5',
        textPrimary: '#0a0a0a',
        textMuted: '#525252',
        accent: '#047857',
        onAccent: '#ffffff',
      },
      darkColors: {
        primary: '#ffffff',
        onPrimary: '#0a0a0a',
        surface: '#0a0a0a',
        surfaceElevated: '#141414',
        border: '#262626',
        textPrimary: '#fafafa',
        textMuted: '#a3a3a3',
        accent: '#34d399',
        onAccent: '#022c22',
      },
      typography: {
        displayFont: 'Plus Jakarta Sans',
        bodyFont: 'DM Sans',
        monoFont: 'JetBrains Mono',
      },
      shape: {
        radiusCard: '0.75rem',
        radiusControl: '0.5rem',
      },
      spacing: {
        baseUnit: '4px',
        containerMaxWidth: '1152px',
        density: 'balanced',
      },
      sections: {
        Overview:
          'Minimalist Swiss developer portal aesthetic prioritizing scannability, zero decorative clutter, and dual-theme parity between light paper and deep matte charcoal.',
        Colors:
          '60% neutral canvas (`#fafafa` light / `#0a0a0a` dark), 30% elevated structural cards with 1px hairlines, and 10% concentrated obsidian/white CTA ink plus emerald (`#047857`) status confirmations.',
        Typography:
          'Use Plus Jakarta Sans (600 weight, tight tracking) for headings, DM Sans (400/500) for body copy, and JetBrains Mono with `tabular-nums` for benchmarks, pricing, and CLI examples.',
        Layout:
          'Use a single 1152px centered container (`max-w-6xl`), 24px-32px section padding, and a strict 3-zone single-line header.',
        'Elevation & Depth':
          'Single-elevation surface model using 1px borders rather than heavy drop shadows. Never nest bordered cards inside bordered cards.',
        Shapes:
          'Cards use `0.75rem` corners (`rounded-xl`); interactive buttons and inputs use `0.5rem` (`rounded-lg`).',
        'Motion & Micro-interaction':
          'Keep transitions within 150ms using compositor-friendly opacity/color/transform curves (`cubic-bezier(0.16, 1, 0.3, 1)`). Respect `prefers-reduced-motion`.',
        'Voice & Content Strategy':
          'Write concise, plain-English action labels (`Save`, `Append Section`, `Export HTML`). Lead every proof metric with exact numbers and units.',
        Components:
          'Buttons maintain 2:1 horizontal-to-vertical padding (`px-4 py-2`). Tables enforce compact 40px rows with right-aligned numeric columns.',
        "Do's and Don'ts":
          '- Do pair every light surface class with an explicit `dark:*` counterpart.\n- Do align numeric columns with `tabular-nums`.\n- Do not render static metadata inside rounded pill capsules.\n- Do not add decorative pulsing dots or `border-l-4` callout stripes.',
      },
    },
  },
  {
    id: 'obsidian-telemetry-console',
    domain: 'Infrastructure & Observability',
    spec: {
      name: 'Obsidian Telemetry Console',
      summary: 'Deep slate observability console tuned for live metrics, log tables, and edge diagnostics.',
      theme: 'dark',
      colors: {
        primary: '#0f172a',
        onPrimary: '#f8fafc',
        surface: '#f1f5f9',
        surfaceElevated: '#ffffff',
        border: '#cbd5e1',
        textPrimary: '#0f172a',
        textMuted: '#475569',
        accent: '#0369a1',
        onAccent: '#ffffff',
      },
      darkColors: {
        primary: '#10b981',
        onPrimary: '#022c22',
        surface: '#020617',
        surfaceElevated: '#0f172a',
        border: '#1e293b',
        textPrimary: '#f8fafc',
        textMuted: '#94a3b8',
        accent: '#38bdf8',
        onAccent: '#082f49',
      },
      typography: {
        displayFont: 'Manrope',
        bodyFont: 'DM Sans',
        monoFont: 'JetBrains Mono',
      },
      shape: {
        radiusCard: '0.5rem',
        radiusControl: '0.375rem',
      },
      spacing: {
        baseUnit: '4px',
        containerMaxWidth: '1280px',
        density: 'compact',
      },
      sections: {
        Overview:
          'High-density infrastructure monitoring aesthetic built for fast scanning of throughput tables, regional cluster states, and request traces.',
        Colors:
          'Midnight slate canvas (`#020617`), elevated panels (`#0f172a`) with crisp `#1e293b` borders, emerald (`#10b981`) for nominal controls, and sky (`#38bdf8`) secondary telemetry accents.',
        Typography:
          'Manrope 600 headings paired with DM Sans UI controls and JetBrains Mono `tabular-nums` for latencies, request counts, and HTTP statuses.',
        Layout:
          'Compact 1280px operational grid with minimal vertical waste and clear top timeframe/filter toolbars.',
        'Elevation & Depth':
          'Zero drop shadows on dark panels; differentiate elevated inspection surfaces strictly via `#0f172a` fill and `1px` `#1e293b` borders.',
        Shapes:
          'Tighter precision radii (`0.5rem` cards, `0.375rem` buttons and segmented switches).',
        'Motion & Micro-interaction':
          'Sub-120ms hover and tab focus highlights; avoid long decorative animations on operational tables.',
        'Voice & Content Strategy':
          'Direct engineering terminology (`P95 Latency`, `Requests / sec`, `Nominal`) paired with explicit regional identifiers.',
        Components:
          'Filterable data tables with sticky headers, timeframe segmented bars, and compact 3-up KPI strips.',
        "Do's and Don'ts":
          '- Do pair colored status text with explicit words (`Nominal`, `Degraded`).\n- Do keep toolbars on a single line.\n- Do not wrap table tags in noisy pill borders.\n- Do not render fake telemetry tickers.',
      },
    },
  },
  {
    id: 'alabaster-financial-ledger',
    domain: 'Editorial & Fintech',
    spec: {
      name: 'Alabaster Financial Ledger',
      summary: 'Warm archival paper surfaces with Fraunces display typography and deep pine primary actions.',
      theme: 'light',
      colors: {
        primary: '#14532d',
        onPrimary: '#ffffff',
        surface: '#f7f5f0',
        surfaceElevated: '#ffffff',
        border: '#dfd9ce',
        textPrimary: '#1c1917',
        textMuted: '#57534e',
        accent: '#15803d',
        onAccent: '#ffffff',
      },
      darkColors: {
        primary: '#86efac',
        onPrimary: '#052e16',
        surface: '#141311',
        surfaceElevated: '#1f1d1a',
        border: '#332f2a',
        textPrimary: '#f5f2eb',
        textMuted: '#a8a29e',
        accent: '#4ade80',
        onAccent: '#052e16',
      },
      typography: {
        displayFont: 'Fraunces',
        bodyFont: 'DM Sans',
        monoFont: 'JetBrains Mono',
      },
      shape: {
        radiusCard: '0.625rem',
        radiusControl: '0.375rem',
      },
      spacing: {
        baseUnit: '4px',
        containerMaxWidth: '1080px',
        density: 'airy',
      },
      sections: {
        Overview:
          'Editorial financial broadsheet aesthetic balancing warm archival stone surfaces with authoritative forest pine CTAs and refined serif display headlines.',
        Colors:
          'Warm paper canvas (`#f7f5f0`), crisp white statement cards (`#ffffff`), warm taupe borders (`#dfd9ce`), deep stone ink (`#1c1917`), and forest pine (`#14532d`) primary actions.',
        Typography:
          'Fraunces for editorial display headings paired with DM Sans for legible financial body copy and tabular monospace figures.',
        Layout:
          'Generous breathing room inside a focused 1080px container with clean horizontal rules separating pricing and proof sections.',
        'Elevation & Depth':
          'Flat archival sheets separated by warm 1px stone borders; no heavy blurred shadows.',
        Shapes:
          'Tailored `0.625rem` card corners and restrained `0.375rem` control edges.',
        'Motion & Micro-interaction':
          'Calm 180ms easing on billing toggles and form feedback without bouncy overshoots.',
        'Voice & Content Strategy':
          'Measured, transparent copy specifying real billing intervals, currency figures, and concrete contract terms.',
        Components:
          'Three-column pricing comparison matrices, customer quote blocks, and crisp two-column inquiry forms.',
        "Do's and Don'ts":
          '- Do keep contrast above 4.5:1 across warm stone and dark ink surfaces.\n- Do constrain display headlines to avoid orphaned trailing words.\n- Do not mix cool slate grays with warm paper neutrals.\n- Do not add generic purple gradients.',
      },
    },
  },
  {
    id: 'cobalt-precision-cloud',
    domain: 'Enterprise B2B SaaS',
    spec: {
      name: 'Cobalt Precision Cloud',
      summary: 'Crisp cool-slate cloud workspace with authoritative cobalt blue CTAs and balanced radii.',
      theme: 'light',
      colors: {
        primary: '#1d4ed8',
        onPrimary: '#ffffff',
        surface: '#f8fafc',
        surfaceElevated: '#ffffff',
        border: '#e2e8f0',
        textPrimary: '#0f172a',
        textMuted: '#475569',
        accent: '#0f766e',
        onAccent: '#ffffff',
      },
      darkColors: {
        primary: '#60a5fa',
        onPrimary: '#082f49',
        surface: '#090d16',
        surfaceElevated: '#111827',
        border: '#1e293b',
        textPrimary: '#f1f5f9',
        textMuted: '#94a3b8',
        accent: '#2dd4bf',
        onAccent: '#042f2e',
      },
      typography: {
        displayFont: 'Plus Jakarta Sans',
        bodyFont: 'DM Sans',
        monoFont: 'JetBrains Mono',
      },
      shape: {
        radiusCard: '1rem',
        radiusControl: '0.5rem',
      },
      spacing: {
        baseUnit: '4px',
        containerMaxWidth: '1152px',
        density: 'balanced',
      },
      sections: {
        Overview:
          'Modern enterprise cloud product language anchored by cool slate surfaces and crisp cobalt blue primary actions.',
        Colors:
          'Ice slate canvas (`#f8fafc`), pure white feature surfaces (`#ffffff`), cool `#e2e8f0` dividers, deep navy ink (`#0f172a`), and accessible cobalt (`#1d4ed8`) primary buttons.',
        Typography:
          'Plus Jakarta Sans display headlines with DM Sans paragraphs and JetBrains Mono for SDK snippets and quotas.',
        Layout:
          'Symmetric 12-column grid within a 1152px container, pairing left-aligned value props with interactive preview widgets.',
        'Elevation & Depth':
          'Single-elevation container hierarchy using crisp `#e2e8f0` borders and subtle light-only shadow cues.',
        Shapes:
          'Approachable `1rem` section cards (`rounded-2xl` / `rounded-xl`) and `0.5rem` interactive controls.',
        'Motion & Micro-interaction':
          'Snappy 150ms state transitions for tab showcases and pricing switches.',
        'Voice & Content Strategy':
          'Clear enterprise benefit statements backed by quantifiable SLA guarantees and latency specs.',
        Components:
          '3-zone navigation header, split hero with proof card, interactive tabbed showcase, and multi-column footer.',
        "Do's and Don'ts":
          '- Do reserve cobalt blue strictly for primary CTAs and active states.\n- Do support seamless light and dark theme switching.\n- Do not place multiple primary cobalt buttons side by side.\n- Do not clutter cards with decorative badges.',
      },
    },
  },
];

export const DESIGN_SYSTEM_PRESETS: DesignSystemPreset[] = PRESET_SPECS.map((entry) => ({
  id: entry.id,
  name: entry.spec.name,
  domain: entry.domain,
  summary: entry.spec.summary,
  spec: entry.spec,
  markdown: serializeDesignMd(entry.spec),
}));
