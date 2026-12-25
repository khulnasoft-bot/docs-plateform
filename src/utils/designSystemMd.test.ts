import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_DESIGN_MD_SECTIONS,
  buildDesignTokenCss,
  computeContrastRatio,
  formatDesignMdForAiPrompt,
  gradeContrast,
  normalizeHex,
  parseDesignMd,
  serializeDesignMd,
} from './designSystemMd';
import { DESIGN_SYSTEM_PRESETS } from '../data/designSystemPresets';

test('normalizeHex, computeContrastRatio, and gradeContrast implement WCAG 2.1 luminance accurately', () => {
  assert.equal(normalizeHex('#fff'), '#ffffff');
  assert.equal(normalizeHex(' #0A0A0A '), '#0a0a0a');
  assert.equal(normalizeHex('not-a-hex'), null);

  const blackOnWhite = computeContrastRatio('#000000', '#ffffff');
  assert.equal(blackOnWhite, 21);
  assert.equal(gradeContrast(blackOnWhite), 'AAA');

  const lowContrast = computeContrastRatio('#9ca3af', '#ffffff');
  assert.ok(lowContrast < 4.5);
  assert.equal(gradeContrast(lowContrast), 'Fail');
});

test('all built-in DESIGN_SYSTEM_PRESETS parse cleanly and pass every WCAG AA contrast check', () => {
  assert.ok(DESIGN_SYSTEM_PRESETS.length >= 4);
  for (const preset of DESIGN_SYSTEM_PRESETS) {
    const parsed = parseDesignMd(preset.markdown);
    assert.equal(parsed.hasFrontMatter, true, `Preset ${preset.id} missing front matter`);
    assert.equal(
      parsed.isValid,
      true,
      `Preset ${preset.id} failed validation: ${parsed.diagnostics.map((d) => d.message).join('; ')}`,
    );
    assert.equal(parsed.detectedSections.length, CANONICAL_DESIGN_MD_SECTIONS.length);
    for (const check of parsed.contrastChecks) {
      assert.ok(
        check.ratio >= 4.5,
        `Preset ${preset.id} check "${check.label}" failed WCAG AA (${check.ratio}:1)`,
      );
    }
  }
});

test('parseDesignMd detects missing front matter, out-of-order sections, and failing WCAG AA contrast', () => {
  const broken = `---
name: "Broken Contrast System"
colors:
  primary: "#cccccc"
  onPrimary: "#ffffff"
  surface: "#fafafa"
  textPrimary: "#d4d4d4"
---

## 3. Typography
DM Sans

## 1. Overview
Out of order section after Typography.
`;
  const parsed = parseDesignMd(broken);
  assert.equal(parsed.isValid, false);
  const codes = new Set(parsed.diagnostics.map((d) => d.code));
  assert.ok(codes.has('CONTRAST_AA'));
  assert.ok(codes.has('SECTION_ORDER'));

  const noFrontMatter = parseDesignMd('## 1. Overview\nPlain markdown only.');
  assert.equal(noFrontMatter.hasFrontMatter, false);
  assert.equal(noFrontMatter.isValid, false);
  assert.ok(noFrontMatter.diagnostics.some((d) => d.code === 'MISSING_FRONTMATTER'));
});

test('serializeDesignMd round-trips cleanly through parseDesignMd', () => {
  const original = DESIGN_SYSTEM_PRESETS[2];
  const serialized = serializeDesignMd(original.spec);
  const reparsed = parseDesignMd(serialized);

  assert.equal(reparsed.spec.name, original.spec.name);
  assert.equal(reparsed.spec.colors.primary, original.spec.colors.primary);
  assert.equal(reparsed.spec.darkColors.surface, original.spec.darkColors.surface);
  assert.equal(reparsed.spec.typography.displayFont, original.spec.typography.displayFont);
  assert.equal(reparsed.spec.shape.radiusCard, original.spec.shape.radiusCard);
  assert.equal(reparsed.isValid, true);
});

test('buildDesignTokenCss and formatDesignMdForAiPrompt emit valid light/dark variables and AI rules', () => {
  const preset = DESIGN_SYSTEM_PRESETS[2]; // Alabaster Financial Ledger
  const parsed = parseDesignMd(preset.markdown);
  const tokenCss = buildDesignTokenCss(parsed);

  assert.ok(tokenCss.includes('--udr-primary:#14532d'));
  assert.ok(tokenCss.includes('--udr-surface:#f7f5f0'));
  assert.ok(tokenCss.includes('html.dark{'));
  assert.ok(tokenCss.includes('"Fraunces"'));

  const aiContext = formatDesignMdForAiPrompt(preset.markdown);
  assert.ok(aiContext.includes('Alabaster Financial Ledger'));
  assert.ok(aiContext.includes('#14532d'));
  assert.ok(aiContext.includes("Do's and Don'ts"));
});
