# 03. Typography System

## 1. Typefaces & Loading Optimization

- **Display / Editorial Headings:** `Playfair Display` (weights `400`, `500`, `600`, `700`; italic `400`, `600`) — fallback: `Georgia, "Times New Roman", serif`.
- **Body / UI / Navigation / Forms:** `Manrope` (weights `300`, `400`, `500`, `600`, `700`, `800`) — fallback: `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- **Loading Fix:** Eliminated the duplicate Google Fonts `@import url(...)` from `src/index.css`. Fonts now load **once** via `<link>` in `index.html` with `preconnect` and `display=swap`.
- **Legacy Fonts Removed from Shared System:** `Inter` (`0` references remaining anywhere in `src/` or `index.html`). Remaining `Outfit` references exist only in un-migrated pages (see `09_REMAINING_PAGE_MIGRATIONS.md`).

## 2. Fluid Responsive Type Scale (`src/index.css`)

| Role | Token | Size | Family | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| Display | `--text-display` | `clamp(2.5rem, 5vw, 4.25rem)` | Playfair Display | `1.06` | `-0.025em` |
| H1 | `--text-h1` | `clamp(2.125rem, 4.2vw, 3.5rem)` | Playfair Display | `1.14` | `-0.02em` |
| H2 | `--text-h2` | `clamp(1.75rem, 3.2vw, 2.625rem)` | Playfair Display | `1.15` | `-0.02em` |
| H3 | `--text-h3` | `clamp(1.375rem, 2.2vw, 1.875rem)` | Playfair Display | `1.2` | `-0.015em` |
| H4 | `--text-h4` | `clamp(1.125rem, 1.6vw, 1.375rem)` | Playfair Display | `1.25` | `-0.01em` |
| H5 | `--text-h5` | `1.0625rem` (`17px`) | Manrope / Playfair | `1.3` | `normal` |
| H6 | `--text-h6` | `0.9375rem` (`15px`) | Manrope | `1.35` | `normal` |
| Body Large | `--text-body-lg` | `1.125rem` (`18px`) | Manrope | `1.6` | `normal` |
| Body Regular | `--text-body` | `0.9375rem` (`15px`) | Manrope | `1.6` | `normal` |
| Body Small | — | `0.875rem` (`14px`) | Manrope | `1.55` | `normal` |
| Caption | `--text-caption` | `0.75rem` (`12px`) | Manrope | `1.45` | `normal` |
| Eyebrow | `--text-eyebrow` | `0.75rem` (`12px`, uppercase) | Manrope | `1.2` | `0.14em` |
| Navigation | `.navbar-link` | `0.875rem` (`14px`, 600) | Manrope | `1.2` | `0.01em` |
| Button (`md`) | `Button` | `0.875rem` (`14px`, 600) | Manrope | `1.2` | `normal` |
| Form Label | `Label` | `0.875rem` (`14px`, 600) | Manrope | `1.3` | `normal` |

## 3. Usage Rules
- Use `Playfair Display` for display titles, section headings, card titles, modal/drawer titles, and editorial callouts — never for dense tables, phone numbers, or tiny form labels.
- Use `Manrope` for navigation, paragraphs, metadata, buttons, inputs, badges, and numeric stats.
- Restrict uppercase tracking strictly to small eyebrows, badges, and micro-labels (`≥ 11px`).
