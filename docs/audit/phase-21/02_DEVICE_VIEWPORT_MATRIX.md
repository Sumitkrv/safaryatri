# Phase 21 — 02. Device & Viewport Matrix

**Centralized Token Added:** `RESPONSIVE_VIEWPORT_MATRIX` in `src/design-system/tokens.js` (preserving existing `BREAKPOINTS` required by `tests/design-system.test.js`).

## Full Matrix Coverage vs Actual Live Browser Testing

| Tier | Widths Defined in Tokens | Live Chrome Emulated in Phase 21? | Verification Scope |
| :--- | :--- | :--- | :--- |
| Small Mobile | `320px` *(tested)*, `360px`, `375px` | **`320×568` live tested** | `/contact`, `/search?destination=jaipur` |
| Standard Mobile | `390px` *(tested)*, `393px`, `414px`, `430px` | **`390×844` live tested** | `/`, `/destination/jaipur`, `/admin/login` (+ Phase 20: `/about`, `/faqs`, `/contact`, `/privacy-policy`) |
| Large Mobile | `480px`, `540px` | Tokenized; CSS grid/flex fluid | Inherits fluid transitions from `390px`–`768px` |
| Tablet Portrait | `600px`, `768px` *(tested)*, `820px`, `834px` | **`768×1024` live tested** | `/destinations`, `/packages` |
| Tablet Landscape / Small Laptop | `1024px` *(tested)* | **`1024×768` live tested** | `/`, `/plan-your-trip` |
| Laptop / Standard Desktop | `1280px`, `1366px`, `1440px` *(tested)* | **`1440×900` live tested** | `/packages/gold-experience`, `/about` (+ Phase 20 institutional pages) |
| Desktop / Full HD | `1536px`, `1920px` *(tested)* | **`1920×1080` live tested** | `/packages/gold-experience`, `/about` |
| Ultra-wide | `2560px` | Tokenized; centered `max-w-7xl` / `80rem` containers | Not captured live |

## Honest Non-Tested Scope

- Browser zoom levels (`125%`, `150%`, `200%`), physical iOS/Android hardware devices, Firefox, and Safari/WebKit engines were **not** executed live in this environment (Chromium/Chrome DevTools only; no local Playwright, Firefox, or WebKit binaries installed).
- JS-based `evaluate_script` measurement (`naturalWidth`, `scrollWidth`) is blocked by user-configured tool policy; visual screenshots, a11y snapshots, and HTTP network responses were used instead.
