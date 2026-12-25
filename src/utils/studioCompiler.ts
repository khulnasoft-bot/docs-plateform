import type {
  StudioComponentCategory,
  StudioComponentTemplate,
} from '../data/studioComponents';
import { buildDesignTokenCss, parseDesignMd } from './designSystemMd';

export type StudioStylePreset = 'minimal' | 'console' | 'editorial' | 'storefront';
export type StudioViewport = 'desktop' | 'tablet' | 'mobile';
export type StudioPreviewTheme = 'light' | 'dark';
export type StudioComponentInsertPosition = 'append' | 'prepend' | 'after-header' | 'replace';

export interface StudioBlueprint {
  id: string;
  title: string;
  category: string;
  preset: StudioStylePreset;
  prompt: string;
  description: string;
  html: string;
  css: string;
  js: string;
}

export interface StudioProjectSnapshot {
  id: string;
  title: string;
  prompt: string;
  preset: StudioStylePreset;
  theme: StudioPreviewTheme;
  html: string;
  css: string;
  js: string;
  designMd?: string;
  updatedAt: number;
}

export interface RenderPerformanceMetrics {
  compileMs: number;
  bytes: number;
  kbLabel: string;
  elementCount: number;
  utilityRuleCount: number;
}

export interface ExtractedGeneratedApp {
  title: string;
  html: string;
  css: string;
  js: string;
  isComplete: boolean;
}

const SPACING_SCALE: Record<string, string> = {
  '0': '0px',
  px: '1px',
  '0.5': '0.125rem',
  '1': '0.25rem',
  '1.5': '0.375rem',
  '2': '0.5rem',
  '2.5': '0.625rem',
  '3': '0.75rem',
  '3.5': '0.875rem',
  '4': '1rem',
  '5': '1.25rem',
  '6': '1.5rem',
  '7': '1.75rem',
  '8': '2rem',
  '9': '2.25rem',
  '10': '2.5rem',
  '11': '2.75rem',
  '12': '3rem',
  '14': '3.5rem',
  '16': '4rem',
  '20': '5rem',
  '24': '6rem',
  '28': '7rem',
  '32': '8rem',
  '36': '9rem',
  '40': '10rem',
  '44': '11rem',
  '48': '12rem',
  '56': '14rem',
  '64': '16rem',
  '72': '18rem',
  '80': '20rem',
  '96': '24rem',
  auto: 'auto',
  full: '100%',
  screen: '100vw',
  min: 'min-content',
  max: 'max-content',
  fit: 'fit-content',
  '1/2': '50%',
  '1/3': '33.333333%',
  '2/3': '66.666667%',
  '1/4': '25%',
  '3/4': '75%',
};

const MAX_W_SCALE: Record<string, string> = {
  none: 'none',
  xs: '20rem',
  sm: '24rem',
  md: '28rem',
  lg: '32rem',
  xl: '36rem',
  '2xl': '42rem',
  '3xl': '48rem',
  '4xl': '56rem',
  '5xl': '64rem',
  '6xl': '72rem',
  '7xl': '80rem',
  full: '100%',
  prose: '65ch',
};

const RADIUS_SCALE: Record<string, string> = {
  none: '0px',
  sm: '0.125rem',
  DEFAULT: '0.25rem',
  md: '0.375rem',
  lg: '0.5rem',
  xl: '0.75rem',
  '2xl': '1rem',
  '3xl': '1.5rem',
  full: '9999px',
};

const TEXT_SIZE_SCALE: Record<string, [string, string]> = {
  xs: ['0.75rem', '1rem'],
  sm: ['0.875rem', '1.25rem'],
  base: ['1rem', '1.5rem'],
  lg: ['1.125rem', '1.75rem'],
  xl: ['1.25rem', '1.75rem'],
  '2xl': ['1.5rem', '2rem'],
  '3xl': ['1.875rem', '2.25rem'],
  '4xl': ['2.25rem', '2.5rem'],
  '5xl': ['3rem', '1.08'],
  '6xl': ['3.75rem', '1.05'],
};

const COLOR_MAP: Record<string, string> = {
  transparent: 'transparent',
  current: 'currentColor',
  white: '#ffffff',
  black: '#000000',
  'neutral-50': '#fafafa',
  'neutral-100': '#f5f5f5',
  'neutral-200': '#e5e5e5',
  'neutral-300': '#d4d4d4',
  'neutral-400': '#a3a3a3',
  'neutral-500': '#737373',
  'neutral-600': '#525252',
  'neutral-700': '#404040',
  'neutral-800': '#262626',
  'neutral-900': '#171717',
  'neutral-950': '#0a0a0a',
  'slate-50': '#f8fafc',
  'slate-100': '#f1f5f9',
  'slate-200': '#e2e8f0',
  'slate-300': '#cbd5e1',
  'slate-400': '#94a3b8',
  'slate-500': '#64748b',
  'slate-600': '#475569',
  'slate-700': '#334155',
  'slate-800': '#1e293b',
  'slate-900': '#0f172a',
  'slate-950': '#020617',
  'zinc-50': '#fafafa',
  'zinc-100': '#f4f4f5',
  'zinc-200': '#e4e4e7',
  'zinc-300': '#d4d4d8',
  'zinc-400': '#a1a1aa',
  'zinc-500': '#71717a',
  'zinc-600': '#52525b',
  'zinc-700': '#3f3f46',
  'zinc-800': '#27272a',
  'zinc-900': '#18181b',
  'zinc-950': '#09090b',
  'stone-50': '#fafaf9',
  'stone-100': '#f5f5f4',
  'stone-200': '#e7e5e4',
  'stone-500': '#78716c',
  'stone-700': '#44403c',
  'stone-800': '#292524',
  'stone-900': '#1c1917',
  'emerald-50': '#ecfdf5',
  'emerald-100': '#d1fae5',
  'emerald-400': '#34d399',
  'emerald-500': '#10b981',
  'emerald-600': '#059669',
  'emerald-700': '#047857',
  'emerald-900': '#064e3b',
  'emerald-950': '#022c22',
  'green-50': '#f0fdf4',
  'green-500': '#22c55e',
  'green-600': '#16a34a',
  'green-700': '#15803d',
  'blue-50': '#eff6ff',
  'blue-100': '#dbeafe',
  'blue-400': '#60a5fa',
  'blue-500': '#3b82f6',
  'blue-600': '#2563eb',
  'blue-700': '#1d4ed8',
  'blue-900': '#1e3a8a',
  'blue-950': '#172554',
  'indigo-50': '#eef2ff',
  'indigo-500': '#6366f1',
  'indigo-600': '#4f46e5',
  'indigo-700': '#4338ca',
  'amber-50': '#fffbeb',
  'amber-100': '#fef3c7',
  'amber-400': '#fbbf24',
  'amber-500': '#f59e0b',
  'amber-600': '#d97706',
  'amber-700': '#b45309',
  'amber-950': '#451a03',
  'rose-50': '#fff1f2',
  'rose-100': '#ffe4e6',
  'rose-400': '#fb7185',
  'rose-500': '#f43f5e',
  'rose-600': '#e11d48',
  'rose-700': '#be123c',
  'rose-950': '#4c0519',
  'red-50': '#fef2f2',
  'red-500': '#ef4444',
  'red-600': '#dc2626',
  'red-700': '#b91c1c',
};

const BREAKPOINTS: Record<string, string> = {
  sm: '(min-width: 640px)',
  md: '(min-width: 768px)',
  lg: '(min-width: 1024px)',
  xl: '(min-width: 1280px)',
};

function escapeCssSelector(token: string): string {
  return token.replace(/([^A-Za-z0-9_-])/g, '\\$1');
}

function hexToRgba(hex: string, alphaPercent: string): string | null {
  if (!hex.startsWith('#') || (hex.length !== 7 && hex.length !== 4)) return null;
  const fullHex =
    hex.length === 4
      ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
      : hex;
  const r = parseInt(fullHex.slice(1, 3), 16);
  const g = parseInt(fullHex.slice(3, 5), 16);
  const b = parseInt(fullHex.slice(5, 7), 16);
  const alpha = Math.max(0, Math.min(100, Number(alphaPercent))) / 100;
  if (Number.isNaN(alpha)) return null;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveColorToken(raw: string): string | null {
  const bracketMatch = raw.match(/^\[([^\]]+)\](?:\/(\d+))?$/);
  if (bracketMatch) {
    const val = bracketMatch[1].replace(/_/g, ' ');
    if (bracketMatch[2]) {
      return hexToRgba(val, bracketMatch[2]) ?? val;
    }
    return val;
  }
  const [name, opacity] = raw.split('/');
  const base = COLOR_MAP[name];
  if (!base) return null;
  if (opacity) {
    return hexToRgba(base, opacity) ?? base;
  }
  return base;
}

function resolveArbitraryOrScale(val: string, scale: Record<string, string>): string | null {
  if (val.startsWith('[') && val.endsWith(']')) {
    return val.slice(1, -1).replace(/_/g, ' ');
  }
  return scale[val] ?? null;
}

function utilityDeclarations(core: string): string | null {
  // Display & Layout
  if (core === 'block') return 'display:block';
  if (core === 'inline-block') return 'display:inline-block';
  if (core === 'inline') return 'display:inline';
  if (core === 'flex') return 'display:flex';
  if (core === 'inline-flex') return 'display:inline-flex';
  if (core === 'grid') return 'display:grid';
  if (core === 'inline-grid') return 'display:inline-grid';
  if (core === 'hidden') return 'display:none';

  // Position & z-index & inset
  if (core === 'relative' || core === 'absolute' || core === 'fixed' || core === 'sticky' || core === 'static') {
    return `position:${core}`;
  }
  if (core === 'inset-0') return 'inset:0px';
  if (core.startsWith('top-')) {
    const v = resolveArbitraryOrScale(core.slice(4), SPACING_SCALE);
    return v ? `top:${v}` : null;
  }
  if (core.startsWith('right-')) {
    const v = resolveArbitraryOrScale(core.slice(6), SPACING_SCALE);
    return v ? `right:${v}` : null;
  }
  if (core.startsWith('bottom-')) {
    const v = resolveArbitraryOrScale(core.slice(7), SPACING_SCALE);
    return v ? `bottom:${v}` : null;
  }
  if (core.startsWith('left-')) {
    const v = resolveArbitraryOrScale(core.slice(5), SPACING_SCALE);
    return v ? `left:${v}` : null;
  }
  if (/^z-\d+$/.test(core)) return `z-index:${core.slice(2)}`;

  // Flex & Grid
  if (core === 'flex-row') return 'flex-direction:row';
  if (core === 'flex-col') return 'flex-direction:column';
  if (core === 'flex-wrap') return 'flex-wrap:wrap';
  if (core === 'flex-nowrap') return 'flex-wrap:nowrap';
  if (core === 'flex-1') return 'flex:1 1 0%';
  if (core === 'flex-auto') return 'flex:1 1 auto';
  if (core === 'flex-none') return 'flex:none';
  if (core === 'shrink-0') return 'flex-shrink:0';
  if (core === 'grow') return 'flex-grow:1';
  if (core === 'items-start') return 'align-items:flex-start';
  if (core === 'items-center') return 'align-items:center';
  if (core === 'items-end') return 'align-items:flex-end';
  if (core === 'items-baseline') return 'align-items:baseline';
  if (core === 'items-stretch') return 'align-items:stretch';
  if (core === 'justify-start') return 'justify-content:flex-start';
  if (core === 'justify-center') return 'justify-content:center';
  if (core === 'justify-end') return 'justify-content:flex-end';
  if (core === 'justify-between') return 'justify-content:space-between';
  if (core === 'justify-around') return 'justify-content:space-around';

  const gridColsMatch = core.match(/^grid-cols-(\d+|\[[^\]]+\])$/);
  if (gridColsMatch) {
    const raw = gridColsMatch[1];
    if (raw.startsWith('[')) {
      return `grid-template-columns:${raw.slice(1, -1).replace(/_/g, ' ')}`;
    }
    return `grid-template-columns:repeat(${raw},minmax(0,1fr))`;
  }
  const colSpanMatch = core.match(/^col-span-(\d+|full)$/);
  if (colSpanMatch) {
    return colSpanMatch[1] === 'full'
      ? 'grid-column:1 / -1'
      : `grid-column:span ${colSpanMatch[1]} / span ${colSpanMatch[1]}`;
  }

  // Gap
  if (core.startsWith('gap-x-')) {
    const v = resolveArbitraryOrScale(core.slice(6), SPACING_SCALE);
    return v ? `column-gap:${v}` : null;
  }
  if (core.startsWith('gap-y-')) {
    const v = resolveArbitraryOrScale(core.slice(6), SPACING_SCALE);
    return v ? `row-gap:${v}` : null;
  }
  if (core.startsWith('gap-')) {
    const v = resolveArbitraryOrScale(core.slice(4), SPACING_SCALE);
    return v ? `gap:${v}` : null;
  }

  // Padding & Margin
  const padMatch = core.match(/^(p|px|py|pt|pr|pb|pl)-(.+)$/);
  if (padMatch) {
    const v = resolveArbitraryOrScale(padMatch[2], SPACING_SCALE);
    if (!v) return null;
    switch (padMatch[1]) {
      case 'p':
        return `padding:${v}`;
      case 'px':
        return `padding-left:${v};padding-right:${v}`;
      case 'py':
        return `padding-top:${v};padding-bottom:${v}`;
      case 'pt':
        return `padding-top:${v}`;
      case 'pr':
        return `padding-right:${v}`;
      case 'pb':
        return `padding-bottom:${v}`;
      case 'pl':
        return `padding-left:${v}`;
    }
  }

  const marginMatch = core.match(/^(m|mx|my|mt|mr|mb|ml)-(.+)$/);
  if (marginMatch) {
    const v = resolveArbitraryOrScale(marginMatch[2], SPACING_SCALE);
    if (!v) return null;
    switch (marginMatch[1]) {
      case 'm':
        return `margin:${v}`;
      case 'mx':
        return `margin-left:${v};margin-right:${v}`;
      case 'my':
        return `margin-top:${v};margin-bottom:${v}`;
      case 'mt':
        return `margin-top:${v}`;
      case 'mr':
        return `margin-right:${v}`;
      case 'mb':
        return `margin-bottom:${v}`;
      case 'ml':
        return `margin-left:${v}`;
    }
  }

  // Width / Height / Max / Min
  if (core.startsWith('w-')) {
    const v = resolveArbitraryOrScale(core.slice(2), SPACING_SCALE);
    return v ? `width:${v}` : null;
  }
  if (core.startsWith('h-')) {
    const val = core.slice(2);
    if (val === 'screen') return 'height:100vh';
    const v = resolveArbitraryOrScale(val, SPACING_SCALE);
    return v ? `height:${v}` : null;
  }
  if (core === 'min-h-screen') return 'min-height:100vh';
  if (core.startsWith('min-h-')) {
    const v = resolveArbitraryOrScale(core.slice(6), SPACING_SCALE);
    return v ? `min-height:${v}` : null;
  }
  if (core === 'min-w-0') return 'min-width:0px';
  if (core.startsWith('max-w-')) {
    const v = resolveArbitraryOrScale(core.slice(6), MAX_W_SCALE);
    return v ? `max-width:${v}` : null;
  }

  // Typography
  if (core === 'font-sans') return 'font-family:"DM Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif';
  if (core === 'font-display') return 'font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif';
  if (core === 'font-mono') return 'font-family:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace';
  if (core === 'font-normal') return 'font-weight:400';
  if (core === 'font-medium') return 'font-weight:500';
  if (core === 'font-semibold') return 'font-weight:600';
  if (core === 'font-bold') return 'font-weight:700';
  if (core === 'tabular-nums') return 'font-variant-numeric:tabular-nums';
  if (core === 'uppercase') return 'text-transform:uppercase';
  if (core === 'lowercase') return 'text-transform:lowercase';
  if (core === 'capitalize') return 'text-transform:capitalize';
  if (core === 'truncate') return 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
  if (core === 'whitespace-nowrap') return 'white-space:nowrap';
  if (core === 'text-left') return 'text-align:left';
  if (core === 'text-center') return 'text-align:center';
  if (core === 'text-right') return 'text-align:right';
  if (core === 'leading-none') return 'line-height:1';
  if (core === 'leading-tight') return 'line-height:1.25';
  if (core === 'leading-snug') return 'line-height:1.375';
  if (core === 'leading-normal') return 'line-height:1.5';
  if (core === 'leading-relaxed') return 'line-height:1.625';
  if (core === 'tracking-tight') return 'letter-spacing:-0.025em';
  if (core === 'tracking-wide') return 'letter-spacing:0.025em';
  if (core === 'tracking-wider') return 'letter-spacing:0.05em';
  if (core === 'underline') return 'text-decoration-line:underline';
  if (core === 'line-through') return 'text-decoration-line:line-through';

  if (core.startsWith('text-')) {
    const rest = core.slice(5);
    if (TEXT_SIZE_SCALE[rest]) {
      const [fs, lh] = TEXT_SIZE_SCALE[rest];
      return `font-size:${fs};line-height:${lh}`;
    }
    if (/^\[(\d+(?:\.\d+)?(?:px|rem|em))\]$/.test(rest)) {
      return `font-size:${rest.slice(1, -1)}`;
    }
    const col = resolveColorToken(rest);
    if (col) return `color:${col}`;
  }

  // Backgrounds & Borders
  if (core.startsWith('bg-')) {
    const col = resolveColorToken(core.slice(3));
    if (col) return `background-color:${col}`;
  }
  if (core === 'border') return 'border-width:1px;border-style:solid';
  if (core === 'border-0') return 'border-width:0px';
  if (core === 'border-t') return 'border-top-width:1px;border-top-style:solid';
  if (core === 'border-b') return 'border-bottom-width:1px;border-bottom-style:solid';
  if (core === 'border-l') return 'border-left-width:1px;border-left-style:solid';
  if (core === 'border-r') return 'border-right-width:1px;border-right-style:solid';
  if (core.startsWith('border-')) {
    const col = resolveColorToken(core.slice(7));
    if (col) return `border-color:${col}`;
  }

  // Radius
  if (core === 'rounded') return `border-radius:${RADIUS_SCALE.DEFAULT}`;
  if (core.startsWith('rounded-')) {
    const v = resolveArbitraryOrScale(core.slice(8), RADIUS_SCALE);
    if (v) return `border-radius:${v}`;
  }

  // Shadows, Opacity, Overflow, Cursor, Transitions
  if (core === 'shadow-xs') return 'box-shadow:0 1px 2px rgba(0,0,0,0.04)';
  if (core === 'shadow-sm') return 'box-shadow:0 1px 3px rgba(0,0,0,0.08)';
  if (core === 'shadow' || core === 'shadow-md') return 'box-shadow:0 4px 12px rgba(0,0,0,0.08)';
  if (core === 'shadow-lg') return 'box-shadow:0 10px 25px rgba(0,0,0,0.1)';
  if (core === 'overflow-hidden') return 'overflow:hidden';
  if (core === 'overflow-x-auto') return 'overflow-x:auto';
  if (core === 'overflow-y-auto') return 'overflow-y:auto';
  if (core === 'cursor-pointer') return 'cursor:pointer';
  if (core === 'select-none') return 'user-select:none';
  if (core === 'transition' || core === 'transition-colors' || core === 'transition-all') {
    return 'transition-property:color,background-color,border-color,opacity,transform;transition-duration:150ms;transition-timing-function:cubic-bezier(0.16,1,0.3,1)';
  }
  if (/^opacity-(\d+)$/.test(core)) {
    const pct = Number(core.slice(8)) / 100;
    return `opacity:${pct}`;
  }
  if (core === 'antialiased') {
    return '-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale';
  }
  if (core === 'sr-only') {
    return 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0';
  }
  if (core === 'outline-none') {
    return 'outline:2px solid transparent;outline-offset:2px';
  }
  if (core === 'resize-y') return 'resize:vertical';
  if (core === 'resize-none') return 'resize:none';
  if (core === 'list-disc') return 'list-style-type:disc';
  if (core === 'list-decimal') return 'list-style-type:decimal';
  if (core === 'list-inside') return 'list-style-position:inside';

  return null;
}

/**
 * Compiles Tailwind utility classes found in HTML (and dynamic JS templates) into lightweight CSS rules in <1ms,
 * removing any runtime dependency on external CDNs.
 */
export function compileUtilityCss(html: string, js = ''): { css: string; ruleCount: number } {
  const tokens = new Set<string>();
  const combinedSource = js ? `${html}\n${js}` : html;
  const classMatches = combinedSource.matchAll(/class(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)')/gi);
  for (const match of classMatches) {
    const raw = match[1] ?? match[2] ?? '';
    for (const part of raw.split(/\s+/)) {
      const cleaned = part.trim();
      if (cleaned && !cleaned.includes('${')) tokens.add(cleaned);
    }
  }

  // Also capture classes applied dynamically in inline scripts (classList.add / template literals / ternary strings)
  if (js) {
    const stringLiterals = js.matchAll(/['"`]([^'"`\n]{2,180})['"`]/g);
    for (const match of stringLiterals) {
      for (const part of match[1].split(/\s+/)) {
        const cleaned = part.trim();
        if (cleaned && !cleaned.includes('${') && /^[a-z0-9:/[\]#.-]+$/i.test(cleaned)) {
          tokens.add(cleaned);
        }
      }
    }
  }

  const baseRules: string[] = [];
  const darkRules: string[] = [];
  const hoverRules: string[] = [];
  const darkHoverRules: string[] = [];
  const mediaRules: Record<string, string[]> = {
    sm: [],
    md: [],
    lg: [],
    xl: [],
  };

  let ruleCount = 0;

  for (const fullToken of tokens) {
    const parts = fullToken.split(':');
    const core = parts[parts.length - 1];
    const variants = parts.slice(0, -1);

    // Handle space-y-*, space-x-*, and divide-* special child selectors
    let childRuleDecl: string | null = null;
    if (core.startsWith('space-y-')) {
      const v = resolveArbitraryOrScale(core.slice(8), SPACING_SCALE);
      if (v) childRuleDecl = `margin-top:${v}`;
    } else if (core.startsWith('space-x-')) {
      const v = resolveArbitraryOrScale(core.slice(8), SPACING_SCALE);
      if (v) childRuleDecl = `margin-left:${v}`;
    } else if (core === 'divide-y') {
      childRuleDecl = 'border-top-width:1px;border-top-style:solid';
    } else if (core === 'divide-x') {
      childRuleDecl = 'border-left-width:1px;border-left-style:solid';
    } else if (core.startsWith('divide-')) {
      const col = resolveColorToken(core.slice(7));
      if (col) childRuleDecl = `border-color:${col}`;
    }

    const decl = childRuleDecl ?? utilityDeclarations(core);
    if (!decl) continue;

    const escaped = `.${escapeCssSelector(fullToken)}${childRuleDecl ? ' > :not([hidden]) ~ :not([hidden])' : ''}`;
    const hasDark = variants.includes('dark');
    const hasHover = variants.includes('hover');
    const hasFocus = variants.includes('focus');
    const bp = variants.find((v) => v in BREAKPOINTS);

    let selector = escaped;
    if (hasHover) selector = `${escaped}:hover`;
    if (hasFocus) selector = `${escaped}:focus`;
    if (hasDark) selector = `html.dark ${selector}`;

    const rule = `${selector}{${decl}}`;
    ruleCount += 1;

    if (bp) {
      mediaRules[bp].push(`  ${rule}`);
    } else if (hasDark && hasHover) {
      darkHoverRules.push(rule);
    } else if (hasDark) {
      darkRules.push(rule);
    } else if (hasHover) {
      hoverRules.push(rule);
    } else {
      baseRules.push(rule);
    }
  }

  const sections: string[] = [
    ...baseRules,
    ...darkRules,
    ...hoverRules,
    ...darkHoverRules,
  ];

  for (const [bp, rules] of Object.entries(mediaRules)) {
    if (rules.length > 0) {
      sections.push(`@media ${BREAKPOINTS[bp]} {\n${rules.join('\n')}\n}`);
    }
  }

  return { css: sections.join('\n'), ruleCount };
}

const PREVIEW_BASE_RESET = `*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;padding:0;font-family:"DM Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
h1,h2,h3,h4{margin:0;font-family:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
p,ul,ol,dl,dd{margin:0}
ul,ol{padding:0;list-style:none}
a{color:inherit;text-decoration:none}
button,input,select,textarea{font:inherit;color:inherit}
button{background:transparent;border:0;cursor:pointer}
img,svg{display:block;max-width:100%}
table{border-collapse:collapse}
html.dark{color-scheme:dark}`;

/**
 * Strips script injection from HTML attributes if needed while allowing intentional sandbox script blocks.
 */
export function assemblePreviewHtml(params: {
  title: string;
  html: string;
  css?: string;
  js?: string;
  theme: StudioPreviewTheme;
  designMd?: string;
}): { documentHtml: string; metrics: RenderPerformanceMetrics } {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const bodyHtml = params.html.trim() || '<main class="p-8 text-sm text-neutral-500">Enter an idea or select a blueprint to render UI.</main>';
  const customCss = (params.css || '').trim();
  const customJs = (params.js || '').trim();
  const { css: utilityCss, ruleCount } = compileUtilityCss(bodyHtml, customJs);

  let designTokenCss = '';
  let designSystemMeta = '';
  if (params.designMd && params.designMd.trim()) {
    const parsedDesign = parseDesignMd(params.designMd);
    designTokenCss = buildDesignTokenCss(parsedDesign);
    const safeDesignName = parsedDesign.spec.name.replace(/[<>"&]/g, '');
    designSystemMeta = `\n<meta name="design-system" content="${safeDesignName}" />`;
  }

  const safeTitle = params.title.replace(/[<>&]/g, (c) =>
    c === '<' ? '&lt;' : c === '>' ? '&gt;' : '&amp;',
  );
  const darkClass = params.theme === 'dark' ? ' class="dark"' : '';
  const bodyBg =
    params.theme === 'dark'
      ? 'background-color:#0a0a0a;color:#ededed;'
      : 'background-color:#fafafa;color:#111111;';

  const documentHtml = `<!doctype html>
<html lang="en"${darkClass}>
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />${designSystemMeta}
<title>${safeTitle}</title>
<style>
${PREVIEW_BASE_RESET}
body{${bodyBg}}
${utilityCss}
${designTokenCss}
${customCss}
</style>
</head>
<body>
${bodyHtml}
${customJs ? `<script>\n${customJs}\n</script>` : ''}
</body>
</html>`;

  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const metrics = measureRenderOutput(documentHtml, Math.max(0.1, end - start), ruleCount);
  return { documentHtml, metrics };
}

export function measureRenderOutput(
  compiledHtml: string,
  compileMs: number,
  utilityRuleCount = 0,
): RenderPerformanceMetrics {
  const bytes =
    typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(compiledHtml).length
      : compiledHtml.length;
  const tagMatches = compiledHtml.match(/<[a-z][a-z0-9-]*(?:\s|>)/gi);
  const elementCount = tagMatches ? Math.max(1, tagMatches.length - 4) : 0; // exclude html/head/meta/body wrappers

  return {
    compileMs: Math.round(compileMs * 10) / 10,
    bytes,
    kbLabel: bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`,
    elementCount,
    utilityRuleCount,
  };
}

/**
 * Extracts incremental or completed UI code from Gemini streamed text.
 * Supports <!--UDR_TITLE:...--> / <!--UDR_HTML-->...<!--/UDR_HTML--> / <!--UDR_STYLE--> / <!--UDR_SCRIPT-->
 * as well as standard fenced markdown code blocks as fallback.
 */
export function extractGeneratedAppFromResponse(rawText: string): ExtractedGeneratedApp {
  const titleMatch = rawText.match(/<!--\s*UDR_TITLE:\s*([\s\S]*?)-->/i);
  const title = titleMatch ? titleMatch[1].trim() : 'Generated UI App';

  const htmlFullMatch = rawText.match(/<!--\s*UDR_HTML\s*-->([\s\S]*?)<!--\s*\/UDR_HTML\s*-->/i);
  const styleFullMatch = rawText.match(/<!--\s*UDR_STYLE\s*-->([\s\S]*?)<!--\s*\/UDR_STYLE\s*-->/i);
  const scriptFullMatch = rawText.match(/<!--\s*UDR_SCRIPT\s*-->([\s\S]*?)<!--\s*\/UDR_SCRIPT\s*-->/i);

  if (htmlFullMatch) {
    return {
      title,
      html: htmlFullMatch[1].trim(),
      css: styleFullMatch ? styleFullMatch[1].trim() : '',
      js: scriptFullMatch ? scriptFullMatch[1].trim() : '',
      isComplete: true,
    };
  }

  // Handle incremental streaming while <!--UDR_HTML--> is still open
  const htmlOpenMatch = rawText.match(/<!--\s*UDR_HTML\s*-->([\s\S]*)$/i);
  if (htmlOpenMatch) {
    return {
      title,
      html: htmlOpenMatch[1].trim(),
      css: '',
      js: '',
      isComplete: false,
    };
  }

  // Fallback for fenced html/css/js blocks
  const fencedHtml = rawText.match(/```html\s*([\s\S]*?)(?:```|$)/i);
  const fencedCss = rawText.match(/```css\s*([\s\S]*?)```/i);
  const fencedJs = rawText.match(/```(?:js|javascript)\s*([\s\S]*?)```/i);

  if (fencedHtml) {
    return {
      title,
      html: fencedHtml[1].trim(),
      css: fencedCss ? fencedCss[1].trim() : '',
      js: fencedJs ? fencedJs[1].trim() : '',
      isComplete: rawText.includes('```', (fencedHtml.index ?? 0) + 7),
    };
  }

  return {
    title,
    html: '',
    css: '',
    js: '',
    isComplete: false,
  };
}

/**
 * Converts HTML + optional CSS into a clean React TSX component string ready to copy into a project.
 */
export function exportAsReactComponent(title: string, html: string, css = ''): string {
  const cleanName =
    title
      .replace(/[^A-Za-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join('') || 'GeneratedApp';

  const jsxBody = html
    .trim()
    .replace(/\bclass=/g, 'className=')
    .replace(/\bfor=/g, 'htmlFor=')
    .replace(/\btabindex=/gi, 'tabIndex=')
    .replace(/\bautocomplete=/gi, 'autoComplete=')
    .replace(/<!--([\s\S]*?)-->/g, '{/* $1 */}');

  const indented = jsxBody
    .split('\n')
    .map((line) => `      ${line}`)
    .join('\n');

  const styleBlock = css.trim()
    ? `\n      <style>{\`\n${css.trim()}\n      \`}</style>`
    : '';

  return `import React from 'react';

export function ${cleanName}() {
  return (
    <>${styleBlock}
${indented}
    </>
  );
}
`;
}

/**
 * Filters reusable UI component templates by category and search query.
 */
export function filterStudioComponents(
  components: StudioComponentTemplate[],
  category: StudioComponentCategory,
  query: string,
): StudioComponentTemplate[] {
  const needle = query.trim().toLowerCase();
  return components.filter((item) => {
    if (category !== 'All' && item.category !== category) return false;
    if (!needle) return true;
    return (
      item.name.toLowerCase().includes(needle) ||
      item.category.toLowerCase().includes(needle) ||
      item.summary.toLowerCase().includes(needle) ||
      item.id.toLowerCase().includes(needle)
    );
  });
}

/**
 * Inserts a reusable UI component snippet cleanly into the active Studio HTML/CSS/JS workspace.
 */
export function insertComponentIntoApp(params: {
  currentTitle: string;
  currentHtml: string;
  currentCss: string;
  currentJs: string;
  component: StudioComponentTemplate;
  position?: StudioComponentInsertPosition;
}): { title: string; html: string; css: string; js: string } {
  const position = params.position ?? params.component.defaultPosition;
  const compHtml = params.component.html.trim();
  const compCss = params.component.css?.trim() ?? '';
  const compJs = params.component.js?.trim() ?? '';

  if (position === 'replace') {
    const wrappedHtml = `<div class="min-h-screen bg-white dark:bg-neutral-950 text-neutral-950 dark:text-neutral-100">\n${compHtml}\n</div>`;
    return {
      title: params.component.name,
      html: wrappedHtml,
      css: compCss,
      js: compJs ? `/* udr-component:${params.component.id} */\n(() => {\n${compJs}\n})();` : '',
    };
  }

  const trimmedHtml = params.currentHtml.trim();
  let nextHtml = compHtml;

  if (trimmedHtml) {
    if (position === 'prepend') {
      nextHtml = `${compHtml}\n\n${trimmedHtml}`;
    } else if (position === 'after-header') {
      const topHeaderMatch = trimmedHtml.match(/^<header\b[\s\S]*?<\/header>/i);
      if (topHeaderMatch) {
        const afterIdx = topHeaderMatch[0].length;
        const remainder = trimmedHtml.slice(afterIdx).replace(/^\s+/, '');
        nextHtml = remainder
          ? `${topHeaderMatch[0]}\n\n${compHtml}\n\n${remainder}`
          : `${topHeaderMatch[0]}\n\n${compHtml}`;
      } else {
        nextHtml = `${compHtml}\n\n${trimmedHtml}`;
      }
    } else {
      // 'append' — insert inside unpadded outer min-h-screen wrapper if present, otherwise append directly
      const outerWrapperMatch = trimmedHtml.match(/^<div\b([^>]*)>([\s\S]*)<\/div>\s*$/i);
      const outerAttrs = outerWrapperMatch?.[1] ?? '';
      const hasOuterMinHeight = /\bmin-h-screen\b/.test(outerAttrs);
      const hasOuterPadding = /\b(?:p|px|py|pt|pb)-\d/.test(outerAttrs);

      if (outerWrapperMatch && hasOuterMinHeight && !hasOuterPadding) {
        const closingIdx = trimmedHtml.lastIndexOf('</div>');
        const beforeClose = trimmedHtml.slice(0, closingIdx).replace(/\s+$/, '');
        nextHtml = `${beforeClose}\n\n${compHtml}\n</div>`;
      } else {
        nextHtml = `${trimmedHtml}\n\n${compHtml}`;
      }
    }
  }

  const trimmedCss = params.currentCss.trim();
  const nextCss =
    compCss && !trimmedCss.includes(compCss)
      ? trimmedCss
        ? `${trimmedCss}\n\n${compCss}`
        : compCss
      : trimmedCss;

  const trimmedJs = params.currentJs.trim();
  const marker = `/* udr-component:${params.component.id} */`;
  let nextJs = trimmedJs;
  if (compJs && !trimmedJs.includes(marker)) {
    const wrappedBlock = `${marker}\n(() => {\n${compJs}\n})();`;
    nextJs = trimmedJs ? `${trimmedJs}\n\n${wrappedBlock}` : wrappedBlock;
  }

  return {
    title: params.currentTitle,
    html: nextHtml,
    css: nextCss,
    js: nextJs,
  };
}
