# 06. Animation & Micro-Interaction Guidelines

Implemented in `src/design-system/motion.js`, `src/index.css`, and `src/App.jsx`.

## 1. Motion Principles
- **Restrained & Editorial:** Calm, weighted entrances using `--ease-editorial` (`cubic-bezier(0.22, 1, 0.36, 1)`) instead of bouncy spring gimmicks.
- **Performance-Friendly:** Animate `transform` and `opacity` only where possible; avoid layout-thrashing animations and heavy scroll-jacking.
- **No Delayed Content:** Short durations ensure text and controls are immediately usable.

## 2. Duration & Easing Tokens
- `DURATION.fast` (`160ms`) — hover states, dropdowns, tooltips, focus feedback
- `DURATION.base` (`280ms`) — modals, accordions, navbar transitions
- `DURATION.slow` (`480ms`) — subtle section reveals & card entrances
- `EASE_EDITORIAL`: `[0.22, 1, 0.36, 1]`
- `EASE_STANDARD`: `[0.4, 0, 0.2, 1]`

## 3. Reusable Framer Motion Presets (`src/design-system/motion.js`)
- `fadeUp(delay)`, `revealSection`
- `modalBackdrop`, `modalPanel`
- `drawerPanel(side)` (`right | left | bottom`)
- `dropdownPanel`, `accordionContent`

## 4. `prefers-reduced-motion` Compliance (`SH-A11Y-04` Resolved)
1. **`src/App.jsx`:** Wrapped entire application in `<MotionConfig reducedMotion="user">` so Framer Motion automatically disables spatial transforms for users requesting reduced motion.
2. **`src/index.css`:** Added global `@media (prefers-reduced-motion: reduce)` rule disabling CSS keyframe animations (`.marquee-track`, `.float-element*`, `.animate-soft-float`) and collapsing transitions to `0.01ms`.
3. **`src/components/PartnerLogos.jsx`:** Migrated inline `@keyframes marqueeScroll` to `.marquee-track` in `src/index.css`, fixing the Phase 02 regression case `SH-A11Y-04`!
