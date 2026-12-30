# 07. Accessibility Verification

## 1. Automated WCAG 2.1 AA Contrast Matrix (`tests/design-system.test.js` — All Pass)

| Combination | Foreground | Background | Ratio | Grade |
|---|---|---|---|---|
| Deep Charcoal on Warm Ivory | `#172822` | `#F8F5EF` | `14.16:1` | AAA |
| Secondary Text on Warm Ivory | `#455A52` | `#F8F5EF` | `6.80:1` | AA |
| Muted Text on Warm Ivory | `#566A62` | `#F8F5EF` | `5.31:1` | AA |
| Forest Green on Warm Ivory | `#123D36` | `#F8F5EF` | `11.05:1` | AAA |
| Warm Ivory on Forest Green | `#F8F5EF` | `#123D36` | `11.05:1` | AAA |
| Champagne Gold on Forest Green | `#E7BE7B` | `#123D36` | `6.90:1` | AA |
| Warm Ivory on Forest Deep | `#F8F5EF` | `#0B2722` | `14.54:1` | AAA |
| Champagne Gold on Forest Deep | `#E7BE7B` | `#0B2722` | `9.08:1` | AAA |
| Soft Sage on Forest Green | `#D6E4DB` | `#123D36` | `9.15:1` | AAA |
| Deep Charcoal on Soft Sage | `#172822` | `#D6E4DB` | `11.72:1` | AAA |
| White on Terracotta | `#FFFFFF` | `#B64E32` | `5.09:1` | AA |
| White on Terracotta Hover | `#FFFFFF` | `#9B3F26` | `6.70:1` | AA |
| Terracotta Text on Warm Ivory | `#983E25` | `#F8F5EF` | `6.33:1` | AA |
| Deep Charcoal on Champagne Gold | `#172822` | `#E7BE7B` | `8.84:1` | AAA |
| Gold Text on Warm Ivory | `#7E5D1D` | `#F8F5EF` | `5.56:1` | AA |
| Error on Error Bg | `#A2302B` | `#FAEDEC` | `6.14:1` | AA |
| Success on Success Bg | `#1D5C43` | `#E8F2EC` | `6.89:1` | AA |
| Warning on Warning Bg | `#7A5212` | `#FBF3E2` | `6.25:1` | AA |
| Info on Info Bg | `#1E4A56` | `#E7F0F2` | `8.36:1` | AAA |

Note: Pure Champagne Gold (`#E7BE7B`) is **never** used as body text on Warm Ivory (`#F8F5EF`) — `--sh-accent-text` (`#7E5D1D`, `5.56:1`) is used instead.

## 2. Semantic & Keyboard Accessibility Safeguards
- **No nested buttons inside links** in any Phase 04 UI primitive (`ButtonLink` renders semantic `<Link>` / `<a>`).
- **Global `:focus-visible`** outline using Forest Green (`#123D36`), overridden to Champagne Gold (`#E7BE7B`) inside dark navbar/drawer surfaces.
- **Form controls:** Every `Input`, `Textarea`, `Select`, `SearchInput`, `Checkbox`, and `FormGroup` wires `id`, `<label>`, `aria-invalid`, and `aria-describedby` / `role="alert"` errors.
- **Overlays:** `Modal` & `Drawer` use `useDialog` (focus moves in, Tab trapped, Escape closes, focus restores). `DropdownMenu` closes on Escape and outside click.
- **Status roles:** Error notices/toasts use `role="alert"`; loading/success/info use `role="status"` and `aria-busy`.
- **Reduced motion:** `<MotionConfig reducedMotion="user">` + global `@media (prefers-reduced-motion: reduce)` CSS rule (resolves `SH-A11Y-04` marquee defect).

## 3. Remaining Page-Level Accessibility Work (Phases 05+)
- Convert nested `<button>` inside `<Link>` elements in un-migrated pages (`Home.jsx`, `Destinations.jsx`, `Packages.jsx`, `SearchResults.jsx`).
- Add explicit `<label>`/`id`/`name` to inline search/filter inputs in `Destinations.jsx`, `ExploreIndia.jsx`, `Packages.jsx`.
- Convert clickable attraction `div` cards on `ExploreIndia.jsx` / `DestinationPage.jsx` to semantic `<button>` elements, and add `aria-label` to Explore India city-panel close buttons.
- Run a screen-reader audit (VoiceOver/NVDA) once page migrations are complete.
