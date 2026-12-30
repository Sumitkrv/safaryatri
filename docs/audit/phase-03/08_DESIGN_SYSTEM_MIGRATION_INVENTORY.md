# 08. Design System Migration Inventory (Preparation for Phase 04)

**Phase 03 did NOT apply the new palette or typography.** This inventory catalogs every remaining hardcoded color, font, inline style, and breakpoint so Phase 04 can migrate cleanly to centralized design tokens.

## 1. Target Design System Tokens (Phase 04)

| Token Role | Target Value |
|---|---|
| Primary Forest Green | `#123D36` |
| Secondary Terracotta | `#B64E32` |
| Champagne Gold | `#E7BE7B` |
| Warm Ivory | `#F8F5EF` |
| Deep Charcoal | `#172822` |
| Soft Sage | `#D6E4DB` |
| Display Typography | `Playfair Display` |
| Body Typography | `Manrope` |

## 2. Current Hardcoded Style Inventory (Post-Phase-03 Source Scan)

Totals across `src/` and `index.html`:
- `#00CFC8` (legacy teal primary): **249** occurrences
- `#0EA5E9` (legacy sky gradient accent): **49** occurrences
- Legacy slate neutrals (`#0F172A`, `#1E293B`, `#F8FAFC`, `#E2E8F0`, `#64748B`, `#94A3B8`, `#CBD5E1`, `#F1F5F9`): **192** occurrences
- `Outfit` font references: **105** occurrences
- `Inter` font references: **25** occurrences
- Inline `style={{ ... }}` blocks: **267** occurrences

| File | Lines | Unique Hex | `#00CFC8` | `#0EA5E9` | Slate Refs | `Outfit` | `Inter` | Inline Styles | Migration Priority |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `src/index.css` | 904 | 16 | 13 | 5 | 22 | 7 | 11 | 0 | **P0 — Token root** |
| `index.html` | 18 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | **P0 — Fonts + meta** |
| `src/App.jsx` | 44 | 2 | 0 | 0 | 2 | 0 | 0 | 1 | P0 — Root shell |
| `src/pages/Destinations.jsx` | 1,112 | 22 | 51 | 10 | 43 | 43 | 1 | 41 | P1 |
| `src/pages/ExploreIndia.jsx` | 1,133 | 24 | 39 | 12 | 18 | 4 | 4 | 60 | P1 |
| `src/pages/Contact.jsx` | 863 | 7 | 39 | 0 | 9 | 15 | 0 | 18 | P1 |
| `src/pages/Packages.jsx` | 713 | 10 | 33 | 0 | 20 | 17 | 1 | 20 | P1 |
| `src/components/Footer.jsx` | 169 | 4 | 21 | 0 | 1 | 3 | 0 | 6 | P1 |
| `src/pages/Home.jsx` | 792 | 10 | 17 | 2 | 28 | 11 | 5 | 20 | P1 |
| `src/pages/DestinationPage.jsx` | 981 | 18 | 14 | 10 | 20 | 2 | 0 | 47 | P1 |
| `src/pages/SearchResults.jsx` | 211 | 9 | 6 | 2 | 6 | 0 | 0 | 14 | P2 |
| `src/components/trip/TripSummaryCard.jsx` | 101 | 6 | 5 | 4 | 3 | 0 | 0 | 9 | P2 (shared) |
| `src/components/trip/TripFormControls.jsx` | 98 | 10 | 2 | 1 | 6 | 0 | 0 | 6 | P2 (shared) |
| `src/components/FormField.jsx` | 47 | 4 | 3 | 0 | 1 | 0 | 0 | 2 | P2 (shared) |
| `src/components/Hero.jsx` | 194 | 2 | 2 | 1 | 0 | 0 | 0 | 6 | P1 |
| `src/components/FeedbackState.jsx` | 96 | 7 | 0 | 1 | 7 | 1 | 0 | 7 | P2 (shared) |
| `src/components/Navbar.jsx` | 347 | 0 | 0 | 0 | 0 | 0 | 0 | 2 | P1 (uses CSS tokens in `index.css`) |
| `src/pages/NotFound.jsx` | 38 | 1 | 1 | 0 | 0 | 1 | 0 | 1 | P2 |
| `src/components/PartnerLogos.jsx` | 217 | 10 | 0 | 0 | 4 | 0 | 1 | 7 | P2 (also needs `prefers-reduced-motion` fix) |
| `src/components/trip/attractionTypes.js` | 77 | 36 | 0 | 0 | 2 | 0 | 0 | 0 | P3 (semantic category badges) |
| `src/data/packages.js` | 257 | 2 | 3 | 0 | 0 | 0 | 0 | 0 | P2 (move `tagClass`/`accentColor` out of data layer) |
| `src/data/indiaDestinations.js` | 1,934 | 47 | 0 | 1 | 0 | 0 | 1 | 0 | P3 (state card gradients; replace or map in UI) |
| `src/utils/generatePDF.js` | 261 | RGB arrays | — | — | — | — | — | — | P2 (sync PDF brand palette: Forest Green / Champagne Gold / Deep Charcoal) |

## 3. CSS & Typography Findings to Fix in Phase 04

1. **Duplicate Google Fonts load:** Both `index.html` and `src/index.css` (`@import url(...)`) request Google Fonts. Consolidate into a single `<link>` in `index.html` loading `Playfair Display` and `Manrope`, and remove the `@import` from `src/index.css`.
2. **Inline style block in `ExploreIndia.jsx`:** Contains a duplicate `.text-gradient` override and `.scrollbar-hide` keyframes inside JSX `<style>`. Move into `src/index.css` (and remove duplicate `.text-gradient` definition).
3. **Inline marquee keyframe in `PartnerLogos.jsx`:** Move to `src/index.css` and wrap in `@media (prefers-reduced-motion: reduce)` to fix `SH-A11Y-04`.
4. **Styling tokens in data layer:** `src/data/packages.js` still stores Tailwind classes (`tagClass`) and hex (`accentColor`), and `src/data/indiaDestinations.js` stores CSS `gradient` strings. Phase 04 should map package tiers/states to semantic theme tokens in the presentation layer.
5. **Legacy brand accent in `Footer.jsx`:** Contains one `#E05548` coral accent on "Travel Agency" tagline; replace with Terracotta/Gold token.
6. **PDF color tuple constants:** `src/utils/generatePDF.js` hardcodes `teal = [0, 207, 200]` and `darkSlate = [15, 23, 42]`. Switch to Forest Green / Deep Charcoal / Champagne Gold / Warm Ivory.
7. **Responsive breakpoints audit:**
   - Custom `@media` rules in `src/index.css`: `min-width: 900px` (navbar desktop switch — lines 180, 255, 379), `max-width: 768px` and `max-width: 480px` (gallery columns — lines 824–825).
   - 194 Tailwind responsive class usages (`sm:`, `md:`, `lg:`, `xl:`, `2xl:`) across `src/`.
   - Align navbar switch (`900px`) carefully with Tailwind `lg:` (`1024px`) during Phase 04 redesign.
8. **Animation considerations:** Framer Motion 12 powers transitions across pages. Wrap root app in `<MotionConfig reducedMotion="user">` in Phase 04 for site-wide reduced-motion compliance.
9. **Component extraction win:** Because Phase 03 already extracted `TripFormControls`, `TripSummaryCard`, `FeedbackState`, and `attractionTypes`, restyling them once updates both `ExploreIndia.jsx` and `DestinationPage.jsx`.

## 4. Recommended Phase 04 Execution Sequence

1. Define Tailwind v4 `@theme` tokens and CSS custom properties (`--color-forest`, `--color-terracotta`, `--color-gold`, `--color-ivory`, `--color-charcoal`, `--color-sage`, `--font-display`, `--font-sans`) in `src/index.css`; replace fonts in `index.html`.
2. Add `<MotionConfig reducedMotion="user">` in `src/App.jsx`.
3. Migrate shared primitives: `Navbar`, `Footer`, `Hero`, `FormField`, `FeedbackState`, `TripFormControls`, `TripSummaryCard`, `SafeImage`, `ErrorBoundary`.
4. Migrate pages one by one: `Home`, `Destinations`, `ExploreIndia`, `DestinationPage`, `Packages`, `Contact`, `SearchResults`, `NotFound`.
5. Update `generatePDF.js` RGB palette and remove presentation classes/hexes from `packages.js` / `indiaDestinations.js`.
6. Check WCAG AA contrast on Champagne Gold (`#E7BE7B`) over Warm Ivory (`#F8F5EF`) — use Forest Green / Deep Charcoal for readable text and reserve Champagne Gold for dark surfaces or decorative accents.
