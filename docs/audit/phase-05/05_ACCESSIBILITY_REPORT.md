# 05. Accessibility Report — Navigation, Header & Footer

## 1. Implemented Accessibility Controls
- **Semantic Landmarks:** `<header>`, `<nav aria-label="Main navigation">`, `<nav aria-label="Mobile navigation">`, `<main id="main-content" tabIndex={-1}>`, `<footer>`.
- **Skip-to-Content:** `.skip-link` in `src/App.jsx` becomes visible on keyboard focus (Forest Deep `#0B2722`, Warm Ivory ink, Champagne Gold border) and jumps to `#main-content`.
- **Current Route Indicator:** `aria-current="page"` on active desktop and mobile links (including nested `/destination/:slug` and `/search` mapping to `Destinations`).
- **Desktop Dropdowns:** Separate accessible chevron toggle buttons (`aria-expanded`, `aria-haspopup="menu"`, `aria-label="Toggle … menu"`) so keyboard users can navigate the link directly OR expand the submenu; `Escape` closes and restores focus to `#nav-trigger-*`; outside click closes.
- **Mobile Drawer:** `role="dialog"`, `aria-modal="true"`, `aria-controls="mobile-menu-panel"`, `useDialog` focus trapping, `Escape` dismissal, background scroll lock, accessible `44×44px` accordion submenu toggles with `aria-expanded`.
- **Footer Accordions:** Mobile link groups use `<button aria-expanded>` accordions with clear `ChevronDown` indicators; always expanded on `sm+`.
- **No Nested Interactive Elements:** `Plan My Trip`, `Call Us`, `WhatsApp`, and logo controls use semantic `<Link>` or `<a>` — zero nested `<button>` inside `<a>`.
- **Contrast:** All dark-surface pairs (Warm Ivory `#F8F5EF`, Soft Sage `#D6E4DB`, Champagne Gold `#E7BE7B` on `#0B2722` / `#123D36`; white on Terracotta `#B64E32`) exceed WCAG 2.1 AA (`≥ 5.09:1` to `14.54:1`). Dropdown surface pairs (Deep Charcoal `#172822`, Forest `#123D36`, Gold Text `#7E5D1D` on `#FFFDFA`) exceed AA.
- **Reduced Motion:** Lightweight opacity/color/border transitions only; wrapped in `<MotionConfig reducedMotion="user">` + global `@media (prefers-reduced-motion: reduce)`.
- **Safe Areas:** `env(safe-area-inset-top)`, `env(safe-area-inset-bottom)`, `env(safe-area-inset-right)` respected on Header, Mobile Drawer, and Floating WhatsApp button.

## 2. Known Remaining Items (Outside Phase 05 Scope)
- Screen-reader audit (VoiceOver/NVDA) not yet executed.
- Inner-page accessibility notices from Phases 01–04 remain tracked for their dedicated page phases (inline search inputs missing labels, clickable attraction `div` cards on Explore India/City pages, nested buttons in legacy `Home`/`Destinations`/`Packages` cards).
