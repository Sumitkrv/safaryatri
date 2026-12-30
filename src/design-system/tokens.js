// Programmatic mirror of core Safar Hamara design tokens (Phase 04).
// Used by non-CSS consumers (PDF export, Framer Motion, automated token tests).

export const BRAND_COLORS = Object.freeze({
  primary: '#123D36',          // Forest Green
  primaryHover: '#1A5249',
  primaryActive: '#0E312B',
  primaryDeep: '#0B2722',
  secondary: '#B64E32',        // Terracotta
  secondaryHover: '#9B3F26',
  secondaryActive: '#84331D',
  secondaryText: '#983E25',
  secondarySoft: '#F6EAE4',
  accent: '#E7BE7B',           // Champagne Gold
  accentHover: '#D5A85F',
  accentText: '#7E5D1D',
  accentSoft: '#FBF3E2',
  background: '#F8F5EF',       // Warm Ivory
  surface: '#FFFDFA',
  surfaceMuted: '#F2EDE4',
  sage: '#D6E4DB',             // Soft Sage
  sageSoft: '#E6EFE9',
  textPrimary: '#172822',      // Deep Charcoal
  textSecondary: '#455A52',
  textMuted: '#566A62',
  textInverse: '#F8F5EF',
  border: '#D9D5CC',
  borderStrong: '#BFC5BD',
  divider: '#E4DFD5',
  success: '#1D5C43',
  successBg: '#E8F2EC',
  warning: '#7A5212',
  warningBg: '#FBF3E2',
  error: '#A2302B',
  errorBg: '#FAEDEC',
  info: '#1E4A56',
  infoBg: '#E7F0F2',
  whatsapp: '#1E5C45',
});

export const PDF_RGB = Object.freeze({
  forest: [18, 61, 54],
  forestDeep: [11, 39, 34],
  terracotta: [182, 78, 50],
  gold: [231, 190, 123],
  ivory: [248, 245, 239],
  charcoal: [23, 40, 34],
  muted: [86, 106, 98],
  sage: [214, 228, 219],
  sageSoft: [230, 239, 233],
  border: [217, 213, 204],
});

export const FONT_FAMILIES = Object.freeze({
  display: '"Playfair Display", Georgia, "Times New Roman", serif',
  sans: '"Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
});

export const BREAKPOINTS = Object.freeze([
  320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920,
]);

// Full Phase 21 responsive QA viewport matrix (mobile, tablet, laptop, desktop, ultra-wide).
export const RESPONSIVE_VIEWPORT_MATRIX = Object.freeze([
  320, 360, 375, 390, 393, 414, 430, 480, 540, 600,
  768, 820, 834, 1024, 1280, 1366, 1440, 1536, 1920, 2560,
]);

export const ASPECT_RATIOS = Object.freeze({
  hero: '16 / 9',
  destination: '4 / 3',
  package: '16 / 10',
  portrait: '3 / 4',
  square: '1 / 1',
});

export const Z_INDEX = Object.freeze({
  base: 1,
  sticky: 20,
  nav: 50,
  dropdown: 60,
  tooltip: 70,
  mobileNav: 80,
  modal: 100,
  toast: 200,
});
