# 02. Mobile Navigation Verification

Implemented in `src/components/Navbar.jsx` and `src/index.css` (aligned to `< 1024px` breakpoint matching Tailwind `lg:`).

## 1. Mobile Header Controls
- Left: Circular logo emblem (`42×42px`) + crisp `Safar Hamara` wordmark.
- Right: Compact Terracotta `Plan Trip` button (`min-[380px]:inline-flex`, hidden at `320–379px` to prevent crowding) + accessible hamburger button (`#mobile-menu-toggle`, `44×44px`, `aria-expanded`, `aria-controls="mobile-menu-panel"`).

## 2. Mobile Drawer Sheet (`#mobile-menu-panel`)
- Deep Forest Green `#0B2722` full-height right slide-over (`width: min(368px, 92vw)`), safe-area padding (`env(safe-area-inset-top)`, `env(safe-area-inset-bottom)`).
- Backed by `useDialog` (focus moves in on open, `Tab` trapped inside, `Escape` closes and restores focus to `#mobile-menu-toggle`).
- Background body scroll locked while open; backdrop tap closes; route navigation auto-closes both drawer and submenus.
- Expandable accordion submenus (tap-friendly `44×44px` toggles with `aria-expanded`, never hover-only) for **Destinations** (`By Region` + `Popular States`) and **Tour Packages** (`Curated Tiers` + `Custom Themes`).
- Action dock: full-width Terracotta **`Plan My Trip`** CTA, side-by-side **`Call Us`** (`tel:+919650782439`) and **`WhatsApp`** (prefilled reviewable message), plus verified phone display and email link.
- Floating WhatsApp button is hidden below `1024px` on `/explore-india` and `/destination/:slug` so it never collides with sticky attraction trip bars, and hidden on `/contact` across all sizes.

*(Live multi-breakpoint Chrome QA results are recorded in `06_RESPONSIVE_TEST_REPORT.md` and `07_REGRESSION_TEST_REPORT.md`.)*
