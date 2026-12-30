# 09. Remaining Page Migrations

Phase 04 transformed the **global design system, typography, root shell, navbar, footer, PDF palette, and all shared UI/trip primitives** without rewriting individual customer-facing page layouts. Below is the exact post-Phase-04 scan of remaining legacy styling references across the codebase.

## Summary Scan (`#00CFC8` / `#00b5af`, `#0EA5E9`, `Outfit`, `Inter`)

- **Shared system, tokens, CSS, UI primitives, Navbar, Footer, SafeImage, ErrorBoundary, FormField, FeedbackState, PartnerLogos, `trip/*`, `NotFound.jsx`:** **0** legacy references.
- **`Inter` across entire repository:** **0** remaining references.
- **Remaining in page-specific & data files:** `213` cyan/teal (`#00CFC8`/`#00b5af`), `38` sky (`#0EA5E9`), `92` `Outfit`.

| File | `#00CFC8`/`#00b5af` | `#0EA5E9` | `Outfit` | Planned Phase / Migration Scope |
|---|---:|---:|---:|---|
| `src/components/Hero.jsx` | 2 | 1 | 0 | Next Homepage phase — replace CTA gradients & scroll dot with Terracotta / Gold / Forest tokens; remove unused search state if redundant |
| `src/pages/Home.jsx` | 17 | 2 | 11 | Homepage redesign — replace inline `Outfit`, cyan/slate cards, nested `<button>` inside `<Link>`, newsletter banner, testimonial/gallery styling |
| `src/pages/Destinations.jsx` | 55 | 10 | 43 | Destinations phase — migrate filter chips (`FilterChip`), search (`SearchInput`), sort (`SortControl`), `DestinationCardShell`, map pins palette, remove nested buttons |
| `src/pages/ExploreIndia.jsx` | 39 | 12 | 4 | Explore India phase — migrate hero, state grid/detail cards, city scroller, inline `<style>` (already deduplicated `.scrollbar-hide` / `.text-gradient` into `index.css`), button semantics |
| `src/pages/DestinationPage.jsx` | 14 | 10 | 2 | City guide phase — migrate hero overlays, tab bar (`Tabs`), attraction cards, mobile bottom bar |
| `src/pages/Packages.jsx` | 35 | 0 | 17 | Packages phase — migrate tier cards (`PackageCardShell`), comparison table, itinerary timeline, filter chips, remove nested buttons |
| `src/pages/Contact.jsx` | 42 | 0 | 15 | Contact phase — migrate hero, category tiles, `StepIndicator`, form controls (`Input`/`Select`/`Textarea`), map nodes, FAQ (`Accordion`) |
| `src/pages/SearchResults.jsx` | 6 | 2 | 0 | Search phase — migrate sticky bar (`SearchInput`), result cards (`DestinationCardShell`), `EmptyResultState` |
| `src/data/packages.js` | 3 | 0 | 0 | Move `tagClass` / `accentColor` styling fields out of data layer into UI mapping |
| `src/data/indiaDestinations.js` | 0 | 1 | 0 | Move decorative `gradient` strings out of data layer into UI mapping |

## Content & Asset Work Also Pending (Not Design System Scope)
- Licensed photography replacements for placeholders (`SH-IMG-01/02`).
- Legacy international copy cleanup on `Contact.jsx` (`50+ Countries`, `Santorini`, `Swiss Alps`, `visa documents`) and `Packages.jsx` (`Full Visa Assistance`).
- Legal pages (`Privacy Policy`, `Terms of Service`) and owner confirmation of office addresses / phone / email.
