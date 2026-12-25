export const CANONICAL_DESIGN_MD_SECTIONS = [
  'Overview',
  'Colors',
  'Typography',
  'Layout',
  'Elevation & Depth',
  'Shapes',
  'Motion & Micro-interaction',
  'Voice & Content Strategy',
  'Components',
  "Do's and Don'ts",
] as const;

export type CanonicalDesignSection = (typeof CANONICAL_DESIGN_MD_SECTIONS)[number];

export interface DesignTokenPalette {
  primary: string;
  onPrimary: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  onAccent: string;
}

export interface DesignSystemSpec {
  name: string;
  summary: string;
  theme: 'light' | 'dark';
  colors: DesignTokenPalette;
  darkColors: DesignTokenPalette;
  typography: {
    displayFont: string;
    bodyFont: string;
    monoFont: string;
  };
  shape: {
    radiusCard: string;
    radiusControl: string;
  };
  spacing: {
    baseUnit: string;
    containerMaxWidth: string;
    density: 'compact' | 'balanced' | 'airy';
  };
  sections: Record<CanonicalDesignSection, string>;
}

export interface DesignContrastCheck {
  id: string;
  label: string;
  foreground: string;
  background: string;
  ratio: number;
  grade: 'AAA' | 'AA' | 'AA Large' | 'Fail';
  theme: 'light' | 'dark';
}

export interface DesignMdDiagnostic {
  code:
    | 'MISSING_FRONTMATTER'
    | 'SECTION_ORDER'
    | 'EMPTY_SECTION'
    | 'INVALID_HEX'
    | 'CONTRAST_AA';
  severity: 'error' | 'warning';
  message: string;
}

export interface ParsedDesignMd {
  spec: DesignSystemSpec;
  hasFrontMatter: boolean;
  detectedSections: Array<{
    heading: string;
    canonicalName: CanonicalDesignSection | null;
    canonicalIndex: number;
    body: string;
  }>;
  contrastChecks: DesignContrastCheck[];
  diagnostics: DesignMdDiagnostic[];
  isValid: boolean;
  rawMarkdown: string;
}

export const DEFAULT_LIGHT_PALETTE: DesignTokenPalette = {
  primary: '#0a0a0a',
  onPrimary: '#ffffff',
  surface: '#fafafa',
  surfaceElevated: '#ffffff',
  border: '#e5e5e5',
  textPrimary: '#0a0a0a',
  textMuted: '#525252',
  accent: '#059669',
  onAccent: '#ffffff',
};

export const DEFAULT_DARK_PALETTE: DesignTokenPalette = {
  primary: '#ffffff',
  onPrimary: '#0a0a0a',
  surface: '#0a0a0a',
  surfaceElevated: '#141414',
  border: '#262626',
  textPrimary: '#fafafa',
  textMuted: '#a3a3a3',
  accent: '#34d399',
  onAccent: '#022c22',
};

export function createEmptySections(): Record<CanonicalDesignSection, string> {
  return {
    Overview: '',
    Colors: '',
    Typography: '',
    Layout: '',
    'Elevation & Depth': '',
    Shapes: '',
    'Motion & Micro-interaction': '',
    'Voice & Content Strategy': '',
    Components: '',
    "Do's and Don'ts": '',
  };
}

export function normalizeHex(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/^['"]|['"]$/g, '');
  const short = trimmed.match(/^#([0-9a-f]{3})$/i);
  if (short) {
    const [, rgb] = short;
    return `#${rgb[0]}${rgb[0]}${rgb[1]}${rgb[1]}${rgb[2]}${rgb[2]}`.toLowerCase();
  }
  const full = trimmed.match(/^#([0-9a-f]{6})$/i);
  if (full) {
    return `#${full[1].toLowerCase()}`;
  }
  return null;
}

export function relativeLuminance(hex: string): number {
  const norm = normalizeHex(hex);
  if (!norm) return 0;
  const r = parseInt(norm.slice(1, 3), 16) / 255;
  const g = parseInt(norm.slice(3, 5), 16) / 255;
  const b = parseInt(norm.slice(5, 7), 16) / 255;
  const linearize = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

export function computeContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return Math.round(ratio * 100) / 100;
}

export function gradeContrast(ratio: number): 'AAA' | 'AA' | 'AA Large' | 'Fail' {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Fail';
}

function unquoteYaml(raw: string): string {
  const t = raw.trim();
  if (
    (t.startsWith('"') && t.endsWith('"')) ||
    (t.startsWith("'") && t.endsWith("'"))
  ) {
    return t.slice(1, -1);
  }
  return t;
}

function parseSimpleYamlFrontMatter(yamlBlock: string): Record<string, Record<string, string> | string> {
  const result: Record<string, Record<string, string> | string> = {};
  let currentGroup: string | null = null;

  for (const rawLine of yamlBlock.split(/\r?\n/)) {
    if (!rawLine.trim() || rawLine.trim().startsWith('#')) continue;
    const indented = rawLine.match(/^\s{2,}([A-Za-z0-9_-]+):\s*(.*)$/);
    if (indented && currentGroup) {
      const existing = result[currentGroup];
      const groupObj =
        existing && typeof existing === 'object' ? existing : (result[currentGroup] = {});
      groupObj[indented[1]] = unquoteYaml(indented[2]);
      continue;
    }

    const top = rawLine.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (top) {
      const [, key, val] = top;
      if (val.trim() === '') {
        currentGroup = key;
        if (!result[key] || typeof result[key] !== 'object') {
          result[key] = {};
        }
      } else {
        currentGroup = null;
        result[key] = unquoteYaml(val);
      }
    }
  }

  return result;
}

function matchCanonicalSection(rawHeading: string): CanonicalDesignSection | null {
  const cleaned = rawHeading
    .replace(/^\d+\.\s*/, '')
    .trim()
    .toLowerCase();

  for (const canonical of CANONICAL_DESIGN_MD_SECTIONS) {
    const cLower = canonical.toLowerCase();
    if (cleaned === cLower) return canonical;
  }

  if (cleaned === 'brand & style' || cleaned === 'brand and style') return 'Overview';
  if (cleaned === 'layout & spacing' || cleaned === 'spacing') return 'Layout';
  if (cleaned === 'elevation' || cleaned === 'depth') return 'Elevation & Depth';
  if (cleaned === 'motion' || cleaned === 'micro-interactions') return 'Motion & Micro-interaction';
  if (cleaned === 'voice' || cleaned === 'content strategy' || cleaned === 'voice & tone') {
    return 'Voice & Content Strategy';
  }
  if (cleaned === 'dos and donts' || cleaned === "do's & don'ts") {
    return "Do's and Don'ts";
  }
  return null;
}

function readPaletteFromGroup(
  group: Record<string, string> | string | undefined,
  fallback: DesignTokenPalette,
  invalidHexErrors: string[],
  prefix: string,
): DesignTokenPalette {
  const rec = group && typeof group === 'object' ? group : {};
  const keys: Array<keyof DesignTokenPalette> = [
    'primary',
    'onPrimary',
    'surface',
    'surfaceElevated',
    'border',
    'textPrimary',
    'textMuted',
    'accent',
    'onAccent',
  ];

  const out: DesignTokenPalette = { ...fallback };
  for (const key of keys) {
    const rawVal = rec[key];
    if (rawVal !== undefined) {
      const hex = normalizeHex(rawVal);
      if (hex) {
        out[key] = hex;
      } else {
        invalidHexErrors.push(`${prefix}.${key} (${rawVal})`);
      }
    }
  }
  return out;
}

/**
 * Parses an AI-readable DESIGN.md specification (YAML front matter + canonical Stitch sections),
 * runs WCAG 2.1 contrast auditing, and validates canonical structure.
 */
export function parseDesignMd(markdown: string): ParsedDesignMd {
  const raw = markdown ?? '';
  const diagnostics: DesignMdDiagnostic[] = [];
  const invalidHexFields: string[] = [];

  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const hasFrontMatter = Boolean(fmMatch);
  const parsedYaml = fmMatch ? parseSimpleYamlFrontMatter(fmMatch[1]) : {};
  const bodyContent = fmMatch ? raw.slice(fmMatch[0].length) : raw;

  if (!hasFrontMatter) {
    diagnostics.push({
      code: 'MISSING_FRONTMATTER',
      severity: 'error',
      message:
        'Missing YAML front matter block (--- ... ---) declaring design system name, colors, and typography tokens.',
    });
  }

  const colors = readPaletteFromGroup(
    parsedYaml.colors,
    DEFAULT_LIGHT_PALETTE,
    invalidHexFields,
    'colors',
  );
  const darkColors = readPaletteFromGroup(
    parsedYaml.darkColors,
    DEFAULT_DARK_PALETTE,
    invalidHexFields,
    'darkColors',
  );

  for (const bad of invalidHexFields) {
    diagnostics.push({
      code: 'INVALID_HEX',
      severity: 'error',
      message: `Invalid hex color token in ${bad}. Use 6-digit hex format (e.g. #0f172a).`,
    });
  }

  const typoGroup =
    parsedYaml.typography && typeof parsedYaml.typography === 'object'
      ? parsedYaml.typography
      : {};
  const shapeGroup =
    parsedYaml.shape && typeof parsedYaml.shape === 'object' ? parsedYaml.shape : {};
  const spacingGroup =
    parsedYaml.spacing && typeof parsedYaml.spacing === 'object' ? parsedYaml.spacing : {};

  // Parse ## markdown sections
  const sectionsRecord = createEmptySections();
  const detectedSections: ParsedDesignMd['detectedSections'] = [];
  const headingRegex = /^##\s+(.+)$/gm;
  const headingMatches: Array<{ heading: string; start: number; bodyStart: number }> = [];

  let match: RegExpExecArray | null;
  while ((match = headingRegex.exec(bodyContent)) !== null) {
    headingMatches.push({
      heading: match[1].trim(),
      start: match.index,
      bodyStart: match.index + match[0].length,
    });
  }

  let lastCanonicalOrder = -1;
  let orderOutOfSync = false;

  for (let i = 0; i < headingMatches.length; i++) {
    const current = headingMatches[i];
    const nextStart = i + 1 < headingMatches.length ? headingMatches[i + 1].start : bodyContent.length;
    const body = bodyContent.slice(current.bodyStart, nextStart).trim();
    const canonicalName = matchCanonicalSection(current.heading);
    const canonicalIndex = canonicalName
      ? CANONICAL_DESIGN_MD_SECTIONS.indexOf(canonicalName)
      : -1;

    if (canonicalName) {
      sectionsRecord[canonicalName] = body;
      if (canonicalIndex < lastCanonicalOrder) {
        orderOutOfSync = true;
      }
      lastCanonicalOrder = canonicalIndex;
      if (!body) {
        diagnostics.push({
          code: 'EMPTY_SECTION',
          severity: 'warning',
          message: `Section "${canonicalName}" has no guidance text yet.`,
        });
      }
    }

    detectedSections.push({
      heading: current.heading,
      canonicalName,
      canonicalIndex,
      body,
    });
  }

  if (orderOutOfSync) {
    diagnostics.push({
      code: 'SECTION_ORDER',
      severity: 'warning',
      message:
        'Some DESIGN.md sections appear out of canonical order (Overview → Colors → Typography → Layout → Elevation → Shapes → Motion → Voice → Components → Do\'s and Don\'ts).',
    });
  }

  // WCAG 2.1 contrast audit on light & dark token pairs
  const pairs: Array<{
    id: string;
    label: string;
    fg: string;
    bg: string;
    theme: 'light' | 'dark';
  }> = [
    {
      id: 'light-text',
      label: 'Light ink on canvas',
      fg: colors.textPrimary,
      bg: colors.surface,
      theme: 'light',
    },
    {
      id: 'light-muted',
      label: 'Light muted ink on card',
      fg: colors.textMuted,
      bg: colors.surfaceElevated,
      theme: 'light',
    },
    {
      id: 'light-cta',
      label: 'Light primary CTA text',
      fg: colors.onPrimary,
      bg: colors.primary,
      theme: 'light',
    },
    {
      id: 'dark-text',
      label: 'Dark ink on canvas',
      fg: darkColors.textPrimary,
      bg: darkColors.surface,
      theme: 'dark',
    },
    {
      id: 'dark-muted',
      label: 'Dark muted ink on card',
      fg: darkColors.textMuted,
      bg: darkColors.surfaceElevated,
      theme: 'dark',
    },
    {
      id: 'dark-cta',
      label: 'Dark primary CTA text',
      fg: darkColors.onPrimary,
      bg: darkColors.primary,
      theme: 'dark',
    },
  ];

  const contrastChecks: DesignContrastCheck[] = pairs.map((p) => {
    const ratio = computeContrastRatio(p.fg, p.bg);
    const grade = gradeContrast(ratio);
    if (ratio < 4.5) {
      diagnostics.push({
        code: 'CONTRAST_AA',
        severity: 'error',
        message: `${p.label} (${p.fg} on ${p.bg}) is ${ratio}:1, below the 4.5:1 WCAG AA minimum.`,
      });
    }
    return {
      id: p.id,
      label: p.label,
      foreground: p.fg,
      background: p.bg,
      ratio,
      grade,
      theme: p.theme,
    };
  });

  const densityRaw = spacingGroup.density;
  const density: 'compact' | 'balanced' | 'airy' =
    densityRaw === 'compact' || densityRaw === 'airy' ? densityRaw : 'balanced';

  const spec: DesignSystemSpec = {
    name: typeof parsedYaml.name === 'string' && parsedYaml.name ? parsedYaml.name : 'Custom Design System',
    summary:
      typeof parsedYaml.summary === 'string' && parsedYaml.summary
        ? parsedYaml.summary
        : sectionsRecord.Overview.split('\n')[0] || 'AI-readable design system tokens and rules.',
    theme: parsedYaml.theme === 'dark' ? 'dark' : 'light',
    colors,
    darkColors,
    typography: {
      displayFont: typoGroup.displayFont || 'Plus Jakarta Sans',
      bodyFont: typoGroup.bodyFont || 'DM Sans',
      monoFont: typoGroup.monoFont || 'JetBrains Mono',
    },
    shape: {
      radiusCard: shapeGroup.radiusCard || '0.75rem',
      radiusControl: shapeGroup.radiusControl || '0.5rem',
    },
    spacing: {
      baseUnit: spacingGroup.baseUnit || '4px',
      containerMaxWidth: spacingGroup.containerMaxWidth || '1152px',
      density,
    },
    sections: sectionsRecord,
  };

  return {
    spec,
    hasFrontMatter,
    detectedSections,
    contrastChecks,
    diagnostics,
    isValid: diagnostics.every((d) => d.severity !== 'error'),
    rawMarkdown: raw,
  };
}

/**
 * Serializes a structured DesignSystemSpec into canonical Google Stitch-compatible DESIGN.md format.
 */
export function serializeDesignMd(spec: DesignSystemSpec): string {
  const lines: string[] = [
    '---',
    `name: "${spec.name}"`,
    `summary: "${spec.summary}"`,
    `theme: "${spec.theme}"`,
    'colors:',
    `  primary: "${spec.colors.primary}"`,
    `  onPrimary: "${spec.colors.onPrimary}"`,
    `  surface: "${spec.colors.surface}"`,
    `  surfaceElevated: "${spec.colors.surfaceElevated}"`,
    `  border: "${spec.colors.border}"`,
    `  textPrimary: "${spec.colors.textPrimary}"`,
    `  textMuted: "${spec.colors.textMuted}"`,
    `  accent: "${spec.colors.accent}"`,
    `  onAccent: "${spec.colors.onAccent}"`,
    'darkColors:',
    `  primary: "${spec.darkColors.primary}"`,
    `  onPrimary: "${spec.darkColors.onPrimary}"`,
    `  surface: "${spec.darkColors.surface}"`,
    `  surfaceElevated: "${spec.darkColors.surfaceElevated}"`,
    `  border: "${spec.darkColors.border}"`,
    `  textPrimary: "${spec.darkColors.textPrimary}"`,
    `  textMuted: "${spec.darkColors.textMuted}"`,
    `  accent: "${spec.darkColors.accent}"`,
    `  onAccent: "${spec.darkColors.onAccent}"`,
    'typography:',
    `  displayFont: "${spec.typography.displayFont}"`,
    `  bodyFont: "${spec.typography.bodyFont}"`,
    `  monoFont: "${spec.typography.monoFont}"`,
    'shape:',
    `  radiusCard: "${spec.shape.radiusCard}"`,
    `  radiusControl: "${spec.shape.radiusControl}"`,
    'spacing:',
    `  baseUnit: "${spec.spacing.baseUnit}"`,
    `  containerMaxWidth: "${spec.spacing.containerMaxWidth}"`,
    `  density: "${spec.spacing.density}"`,
    '---',
    '',
  ];

  CANONICAL_DESIGN_MD_SECTIONS.forEach((sectionName, idx) => {
    const body = spec.sections[sectionName]?.trim();
    if (!body) return;
    lines.push(`## ${idx + 1}. ${sectionName}`);
    lines.push(body);
    lines.push('');
  });

  return lines.join('\n').trimEnd() + '\n';
}

function buildFontStack(primaryFont: string, fallback: string): string {
  const safe = primaryFont.replace(/["']/g, '').trim();
  return safe ? `"${safe}",${fallback}` : fallback;
}

/**
 * Generates CSS custom properties and light/dark token bindings from a parsed DESIGN.md
 * so UI Studio previews & standalone HTML exports inherit exact design tokens with 0 CDN load.
 */
export function buildDesignTokenCss(parsed: ParsedDesignMd): string {
  const { colors: l, darkColors: d, typography, shape } = parsed.spec;
  const sansFallback = '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif';
  const serifOrSansFallback = /serif|fraunces|playfair|lora|garamond/i.test(typography.displayFont)
    ? 'Georgia,serif'
    : sansFallback;

  const displayStack = buildFontStack(typography.displayFont, serifOrSansFallback);
  const bodyStack = buildFontStack(typography.bodyFont, sansFallback);
  const monoStack = buildFontStack(typography.monoFont, 'ui-monospace,SFMono-Regular,Menlo,monospace');

  return `:root{
  --udr-primary:${l.primary};
  --udr-on-primary:${l.onPrimary};
  --udr-surface:${l.surface};
  --udr-surface-elevated:${l.surfaceElevated};
  --udr-border:${l.border};
  --udr-ink:${l.textPrimary};
  --udr-ink-muted:${l.textMuted};
  --udr-accent:${l.accent};
  --udr-on-accent:${l.onAccent};
  --udr-font-display:${displayStack};
  --udr-font-body:${bodyStack};
  --udr-font-mono:${monoStack};
  --udr-radius-card:${shape.radiusCard};
  --udr-radius-control:${shape.radiusControl};
}
html.dark{
  --udr-primary:${d.primary};
  --udr-on-primary:${d.onPrimary};
  --udr-surface:${d.surface};
  --udr-surface-elevated:${d.surfaceElevated};
  --udr-border:${d.border};
  --udr-ink:${d.textPrimary};
  --udr-ink-muted:${d.textMuted};
  --udr-accent:${d.accent};
  --udr-on-accent:${d.onAccent};
}
html,body{background-color:var(--udr-surface);color:var(--udr-ink);font-family:var(--udr-font-body)}
h1,h2,h3,h4{font-family:var(--udr-font-display)}
code,pre,.font-mono{font-family:var(--udr-font-mono)}
.rounded-xl,.rounded-2xl{border-radius:var(--udr-radius-card)}
.rounded-lg,.rounded-md{border-radius:var(--udr-radius-control)}
html:not(.dark) .bg-neutral-50,html:not(.dark) .min-h-screen{background-color:var(--udr-surface)}
html:not(.dark) .bg-white{background-color:var(--udr-surface-elevated)}
html:not(.dark) .text-neutral-950,html:not(.dark) .text-neutral-900{color:var(--udr-ink)}
html:not(.dark) .text-neutral-600,html:not(.dark) .text-neutral-500{color:var(--udr-ink-muted)}
html:not(.dark) .border-neutral-200,html:not(.dark) .border-neutral-300{border-color:var(--udr-border)}
html:not(.dark) .bg-neutral-950,html:not(.dark) .bg-neutral-900{background-color:var(--udr-primary)}
html:not(.dark) .bg-neutral-950.text-white,html:not(.dark) .bg-neutral-900.text-white{color:var(--udr-on-primary)}
html.dark .bg-neutral-950,html.dark .min-h-screen{background-color:var(--udr-surface)}
html.dark .bg-neutral-900{background-color:var(--udr-surface-elevated)}
html.dark .text-white,html.dark .text-neutral-100{color:var(--udr-ink)}
html.dark .text-neutral-400,html.dark .text-neutral-300{color:var(--udr-ink-muted)}
html.dark .border-neutral-800,html.dark .border-neutral-700{border-color:var(--udr-border)}
html.dark .dark\\:bg-white{background-color:var(--udr-primary)}
html.dark .dark\\:bg-white.dark\\:text-neutral-950{color:var(--udr-on-primary)}`;
}

/**
 * Compacts DESIGN.md into a clear architectural specification block for Gemini AI rendering.
 */
export function formatDesignMdForAiPrompt(markdown: string, maxChars = 6000): string {
  const trimmed = markdown.trim();
  if (!trimmed) return '';
  const parsed = parseDesignMd(trimmed);
  const { spec } = parsed;
  const header = [
    `Active DESIGN.md Specification (${spec.name}):`,
    `- Light Palette: surface=${spec.colors.surface}, elevated=${spec.colors.surfaceElevated}, primary=${spec.colors.primary} (text=${spec.colors.onPrimary}), ink=${spec.colors.textPrimary}, muted=${spec.colors.textMuted}, border=${spec.colors.border}, accent=${spec.colors.accent}`,
    `- Dark Palette: surface=${spec.darkColors.surface}, elevated=${spec.darkColors.surfaceElevated}, primary=${spec.darkColors.primary} (text=${spec.darkColors.onPrimary}), ink=${spec.darkColors.textPrimary}, muted=${spec.darkColors.textMuted}, border=${spec.darkColors.border}, accent=${spec.darkColors.accent}`,
    `- Typography: display="${spec.typography.displayFont}", body="${spec.typography.bodyFont}", mono="${spec.typography.monoFont}"`,
    `- Shape & Spacing: cardRadius=${spec.shape.radiusCard}, controlRadius=${spec.shape.radiusControl}, density=${spec.spacing.density}, maxWidth=${spec.spacing.containerMaxWidth}`,
  ].join('\n');

  const excerpt = trimmed.length > maxChars ? `${trimmed.slice(0, maxChars)}\n...(truncated)` : trimmed;
  return `${header}\n\nFull DESIGN.md Guidance:\n${excerpt}`;
}
