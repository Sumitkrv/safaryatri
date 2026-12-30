# 02. Design Token Reference

Implemented in `src/index.css` (`@theme` + `:root` custom properties) and mirrored programmatically in `src/design-system/tokens.js` (for PDF generation, Framer Motion, and automated contrast/regression tests).

## 1. Color Tokens

### Brand & Surface (`src/index.css` & `BRAND_COLORS`)
| Token (`CSS`) | JS Token | Value |
|---|---|---|
| `--sh-primary` / `--color-forest` | `primary` | `#123D36` |
| `--sh-primary-deep` / `--color-forest-deep` | `primaryDeep` | `#0B2722` |
| `--sh-primary-hover` | `primaryHover` | `#1A5249` |
| `--sh-primary-active` | `primaryActive` | `#0E312B` |
| `--sh-secondary` / `--color-terracotta` | `secondary` | `#B64E32` |
| `--sh-secondary-hover` | `secondaryHover` | `#9B3F26` |
| `--sh-secondary-active` | `secondaryActive` | `#84331D` |
| `--sh-secondary-text` | `secondaryText` | `#983E25` |
| `--sh-secondary-soft` | `secondarySoft` | `#F6EAE4` |
| `--sh-accent` / `--color-gold` | `accent` | `#E7BE7B` |
| `--sh-accent-hover` | `accentHover` | `#D5A85F` |
| `--sh-accent-text` | `accentText` | `#7E5D1D` |
| `--sh-accent-soft` | `accentSoft` | `#FBF3E2` |
| `--sh-bg` / `--color-ivory` | `background` | `#F8F5EF` |
| `--sh-surface` / `--color-card` | `surface` | `#FFFDFA` |
| `--sh-surface-muted` | `surfaceMuted` | `#F2EDE4` |
| `--sh-sage` / `--color-sage` | `sage` | `#D6E4DB` |
| `--sh-sage-soft` | `sageSoft` | `#E6EFE9` |
| `--sh-text` / `--color-charcoal` | `textPrimary` | `#172822` |
| `--sh-text-secondary` | `textSecondary` | `#455A52` |
| `--sh-text-muted` | `textMuted` | `#566A62` |
| `--sh-text-inverse` | `textInverse` | `#F8F5EF` |
| `--sh-border` | `border` | `#D9D5CC` |
| `--sh-border-strong` | `borderStrong` | `#BFC5BD` |
| `--sh-divider` | `divider` | `#E4DFD5` |
| `--sh-disabled-bg` / `--sh-disabled-text` | — | `#EAE6DE` / `#7A8680` |
| `--sh-success` / `--sh-success-bg` | `success` / `successBg` | `#1D5C43` / `#E8F2EC` |
| `--sh-warning` / `--sh-warning-bg` | `warning` / `warningBg` | `#7A5212` / `#FBF3E2` |
| `--sh-error` / `--sh-error-bg` | `error` / `errorBg` | `#A2302B` / `#FAEDEC` |
| `--sh-info` / `--sh-info-bg` | `info` / `infoBg` | `#1E4A56` / `#E7F0F2` |
| `--sh-whatsapp` / `--sh-whatsapp-hover` | `whatsapp` | `#1E5C45` / `#174936` |

## 2. Spacing Scale (4px / 8px Grid)
`--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-5` (`20px`), `--space-6` (`24px`), `--space-8` (`32px`), `--space-10` (`40px`), `--space-12` (`48px`), `--space-16` (`64px`), `--space-20` (`80px`), `--space-24` (`96px`).

## 3. Layout Tokens
- `--container-max`: `80rem` (`1280px`)
- `--container-narrow`: `60rem` (`960px`)
- `--container-pad`: `clamp(1rem, 4vw, 2.5rem)`
- `--section-pad-y`: `clamp(3.5rem, 6vw, 6rem)`
- `--nav-h`: `84px` · `--nav-h-scrolled`: `68px`

## 4. Radii, Shadows & Z-Index
- **Radii:** `xs` `0.25rem`, `sm` `0.5rem`, `md` `0.75rem`, `lg` `1rem`, `xl` `1.25rem`, `2xl` `1.5rem`, `full` `9999px`.
- **Shadows (tinted with Deep Charcoal/Forest Green):**
  - `--shadow-subtle`: `0 1px 3px rgba(23, 40, 34, 0.05)`
  - `--shadow-sm`: `0 4px 14px -2px rgba(23, 40, 34, 0.07)`
  - `--shadow-md`: `0 10px 28px -6px rgba(18, 61, 54, 0.11), 0 2px 6px rgba(23, 40, 34, 0.04)`
  - `--shadow-elevated`: `0 20px 48px -12px rgba(11, 39, 34, 0.16)`
  - `--shadow-modal`: `0 32px 64px -16px rgba(11, 39, 34, 0.28)`
- **Z-Index (`Z_INDEX`):** `base` `1`, `sticky` `20`, `nav` `50`, `dropdown` `60`, `tooltip` `70`, `mobile-nav` `80`, `modal` `100`, `toast` `200`.

## 5. PDF Export Tokens (`PDF_RGB`)
`generatePDF.js` consumes `PDF_RGB` directly: `forest` `[18, 61, 54]`, `forestDeep` `[11, 39, 34]`, `terracotta` `[182, 78, 50]`, `gold` `[231, 190, 123]`, `ivory` `[248, 245, 239]`, `charcoal` `[23, 40, 34]`, `muted` `[86, 106, 98]`, `sage` `[214, 228, 219]`.

## 6. Image Aspect Ratios (`ASPECT_RATIOS`)
`hero`: `16 / 9` · `destination`: `4 / 3` · `package`: `16 / 10` · `portrait`: `3 / 4` · `square`: `1 / 1`.
