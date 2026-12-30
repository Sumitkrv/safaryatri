# Phase 12 — Responsive & Accessibility Report

## 1. Execution Status
> **Live viewport screenshots (`320px–1920px`) & Lighthouse runs:** Blocked because `npm run build` currently fails on missing external `src/data/imageKeys.js`. Source-level audit and automated static checks passed cleanly.

## 2. Responsive Architecture Audit
| Viewport | Layout Behavior |
| --- | --- |
| `320px–639px` (mobile) | Compact hero with stacked stats (`grid-cols-2`), full-width search combobox, horizontal `overflow-x-auto scrollbar-hide` regional bar, 1-col state/city/attraction cards, fixed safe-area bottom trip bar (`paddingBottom: max(0.75rem, env(safe-area-inset-bottom))`), `pb-24` root clearance, `WhatsAppFloat` hidden `<1024px`. |
| `640px–1023px` (tablet) | `sm:grid-cols-2` for state, city, and attraction cards; `sm:grid-cols-4` stats strip inside hero; bottom trip bar + accessible `<Drawer side="bottom">`. |
| `1024px–1920px` (desktop) | 2-col workspace `lg:grid-cols-[minmax(0,1fr)_300px]` with sticky desktop `TripSummaryCard` (`top-[calc(var(--nav-h)+5.25rem)]`); `xl:grid-cols-3` attraction cards; `Container` max-width prevents oversized line widths at `1920px`. |
| Sticky offsets | Regional bar uses `sticky top-[var(--nav-h)]` (matching `.navbar-solid` height fix from Phase 09); workspace section uses `scroll-mt-32`. |

## 3. Accessibility Implementation Checklist
- Single semantic `<h1>` inside `ExploreHero.jsx`.
- Semantic `<nav aria-label="Breadcrumb">` with `aria-current="page"`.
- Accessible grouped combobox (`ExploreSearchBar.jsx`) with full keyboard support (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`).
- Regional pills wrapped in `role="group" aria-label="Filter by Indian region"` with `aria-pressed`.
- Attraction Add/Added buttons use semantic `<button aria-pressed={selected}>` — replaced all legacy clickable `<motion.div>` cards.
- **No hover-only critical controls:** `TripSummaryCard.jsx` remove buttons are permanently visible with descriptive `aria-label`.
- Mobile trip workspace uses shared `<Drawer>` (`useDialog` focus trap + Escape close).
- Inquiry modal (`ExploreInquiryModal.jsx`) uses `useDialog`, `role="dialog"`, `aria-modal="true"`, `aria-labelledby="trip-inquiry-title"`, and `noValidate` with inline accessible errors.
- Visible focus outlines (`focus-visible:outline-2 focus-visible:outline-offset-2`).
- Reduced motion globally respected via `<MotionConfig reducedMotion="user">` in `App.jsx`.
- Zero legacy `#00CFC8` / `#0EA5E9` / `#0A0F1E` / `#F8FAFC` / `Outfit` / font-`Inter` tokens across all 8 Phase 12 files (verified by automated test).
