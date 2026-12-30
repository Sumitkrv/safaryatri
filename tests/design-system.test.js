import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BRAND_COLORS, PDF_RGB, FONT_FAMILIES, BREAKPOINTS } from '../src/design-system/tokens.js';

function relativeLuminance(hex) {
  const clean = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const channel = parseInt(clean.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const [lighter, darker] = [relativeLuminance(fg), relativeLuminance(bg)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

test('design tokens define the exact approved Phase 04 brand palette and typography', () => {
  assert.equal(BRAND_COLORS.primary, '#123D36');
  assert.equal(BRAND_COLORS.secondary, '#B64E32');
  assert.equal(BRAND_COLORS.accent, '#E7BE7B');
  assert.equal(BRAND_COLORS.background, '#F8F5EF');
  assert.equal(BRAND_COLORS.textPrimary, '#172822');
  assert.equal(BRAND_COLORS.sage, '#D6E4DB');
  assert.ok(FONT_FAMILIES.display.includes('Playfair Display'));
  assert.ok(FONT_FAMILIES.sans.includes('Manrope'));
  assert.deepEqual(BREAKPOINTS, [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920]);
  assert.deepEqual(PDF_RGB.forest, [18, 61, 54]);
  assert.deepEqual(PDF_RGB.terracotta, [182, 78, 50]);
  assert.deepEqual(PDF_RGB.gold, [231, 190, 123]);
});

test('all core brand and semantic color pairs meet WCAG 2.1 AA contrast (>= 4.5:1)', () => {
  const pairs = [
    ['charcoal on ivory', BRAND_COLORS.textPrimary, BRAND_COLORS.background],
    ['secondary text on ivory', BRAND_COLORS.textSecondary, BRAND_COLORS.background],
    ['muted text on ivory', BRAND_COLORS.textMuted, BRAND_COLORS.background],
    ['forest on ivory', BRAND_COLORS.primary, BRAND_COLORS.background],
    ['ivory on forest', BRAND_COLORS.background, BRAND_COLORS.primary],
    ['gold on forest', BRAND_COLORS.accent, BRAND_COLORS.primary],
    ['ivory on forestDeep', BRAND_COLORS.background, BRAND_COLORS.primaryDeep],
    ['gold on forestDeep', BRAND_COLORS.accent, BRAND_COLORS.primaryDeep],
    ['charcoal on sage', BRAND_COLORS.textPrimary, BRAND_COLORS.sage],
    ['white on terracotta', '#FFFFFF', BRAND_COLORS.secondary],
    ['white on terracottaHover', '#FFFFFF', BRAND_COLORS.secondaryHover],
    ['terracottaText on ivory', BRAND_COLORS.secondaryText, BRAND_COLORS.background],
    ['charcoal on gold', BRAND_COLORS.textPrimary, BRAND_COLORS.accent],
    ['goldText on ivory', BRAND_COLORS.accentText, BRAND_COLORS.background],
    ['error on errorBg', BRAND_COLORS.error, BRAND_COLORS.errorBg],
    ['success on successBg', BRAND_COLORS.success, BRAND_COLORS.successBg],
    ['warning on warningBg', BRAND_COLORS.warning, BRAND_COLORS.warningBg],
    ['info on infoBg', BRAND_COLORS.info, BRAND_COLORS.infoBg],
  ];

  for (const [label, fg, bg] of pairs) {
    const ratio = contrastRatio(fg, bg);
    assert.ok(ratio >= 4.5, `${label} failed AA contrast: ${ratio.toFixed(2)}:1 (${fg} on ${bg})`);
  }
});

test('global styles and shared components eliminate legacy cyan-blue identity', () => {
  const files = [
    'index.html',
    'src/index.css',
    'src/App.jsx',
    'src/design-system/tokens.js',
    'src/components/Footer.jsx',
    'src/components/Navbar.jsx',
    'src/components/SafeImage.jsx',
    'src/components/ErrorBoundary.jsx',
    'src/components/FormField.jsx',
    'src/components/FeedbackState.jsx',
    'src/components/PartnerLogos.jsx',
    'src/components/trip/TripFormControls.jsx',
    'src/components/trip/TripSummaryCard.jsx',
    'src/components/trip/attractionTypes.js',
    'src/components/ui/Layout.jsx',
    'src/components/ui/Button.jsx',
    'src/components/ui/Card.jsx',
    'src/components/ui/FormControls.jsx',
    'src/components/ui/Overlays.jsx',
    'src/components/ui/StatusStates.jsx',
    'src/pages/NotFound.jsx',
  ];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(/#00CFC8|#00b5af|#0EA5E9/i.test(content), false, `Legacy cyan found in ${file}`);
  }
});

test('fonts load once in index.html, reduced-motion is enforced, and showcase is dev-only', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('Playfair+Display'));
  assert.ok(html.includes('Manrope'));
  assert.equal(html.includes('Outfit'), false);

  const css = fs.readFileSync('src/index.css', 'utf8');
  assert.equal(css.includes('@import url('), false, 'Duplicate Google Fonts @import must be removed');
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
  assert.ok(css.includes('.marquee-track'));

  const app = fs.readFileSync('src/App.jsx', 'utf8');
  assert.ok(app.includes('<MotionConfig reducedMotion="user">'));
  assert.ok(app.includes('import.meta.env.DEV'));
});
