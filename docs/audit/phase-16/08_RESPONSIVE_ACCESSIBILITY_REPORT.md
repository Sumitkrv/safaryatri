# 08. Responsive & Accessibility Report (Phase 16)

Date: 2026-12-29

## 1. Responsive Verification
Tested live in Chrome on the production build (`index-D_E4V3Em.js`) at `1440×900` (desktop), `768×1024` (tablet), and `390×844` (mobile), with CSS fluid typography, `grid-cols-1 sm:grid-cols-2 lg:grid-cols-12`, and scrollable `overflow-x-auto` section nav covering the full `320px`–`1920px` spectrum:

| Area | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
|---|---|---|---|
| Hero & Breadcrumb | Single H1 (`clamp(2rem, 4.4vw, 3.25rem)`), `1600w` AVIF, crisp Forest Green scrim | Balanced hero wrap, crisp contrast | Clean stacked CTAs, no clipping |
| Quick Facts Strip | 4-column grid (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`) | 3-column grid | 2-column grid |
| Sticky Section Nav | Pinned beneath `var(--nav-h)`, active pill via `IntersectionObserver` | Internal horizontal scroll, zero page overflow | Internal horizontal scroll, zero page overflow |
| 4-Photo Gallery (`gold-experience`) | Balanced grid (`col-span-2` lead thumbnail when 3 thumbs → zero empty cells) | Balanced 2-col layout | 2 stacked full-width + 2 side-by-side |
| Sticky Quote Sidebar | Pinned cleanly beside Itinerary & Inclusions (`lg:self-stretch`) | Uses compact bottom conversion bar | Uses compact bottom conversion bar |
| Mobile Conversion Bar | Hidden on desktop (`lg:hidden`) | Visible with safe-area padding | Reads `7D / 6N · QUOTE ON REQUEST` (zero truncation); `WhatsAppFloat` hidden on `/packages/:slug` mobile |
| Horizontal Overflow | None observed | None observed | None observed |

*Tooling note:* `evaluate_script` was denied by user-configured browser MCP permissions; exact pixel `scrollWidth` queries were substituted with visual inspection and a11y snapshots.

## 2. Accessibility Checklist
- **Semantic hierarchy:** Exactly one `<h1>` per rendered view (detail branch or not-found branch), logical `<h2>`/`<h3>` nesting, `<nav aria-label="Breadcrumb">` with `aria-current="page"`, `<dl>`/`<dt>`/`<dd>` for quick facts, accommodation, and transport details.
- **Interactive controls:** Accordion day items expose `aria-expanded`, `aria-controls`, `role="region"`, and `aria-labelledby`; Save button exposes `aria-pressed` + descriptive `aria-label`; Gallery lightbox uses `useDialog` focus trap, `role="dialog"`, `aria-modal="true"`, `ArrowLeft`/`ArrowRight`, and `Escape` dismissal.
- **Forms:** Every preference input in `PackageInquiryPanel` carries an explicit `<label htmlFor>` (date, travelers, group type, stay preference).
- **Color contrast & motion:** Uses approved Phase 04 WCAG AA palette tokens (`#123D36`, `#B64E32`, `#E7BE7B`, `#F8F5EF`, `#172822`, `#D6E4DB`) and respects `<MotionConfig reducedMotion="user">`.
- **Minor visual polish notes:** On `gold-experience` (`1440×900`), the right-top Amber Fort gallery thumbnail grows tall before the bottom 2 thumbnails; quick-facts grid leaves 1 trailing cell when count is 7 or 8 in 4/3-column layouts.
