# Phase 11 — Destination Page Architecture

## 1. Objective & Design Principle
Establish a **single reusable, data-driven destination detail architecture** mounted at `/destinations/:slug`, replacing the need to maintain per-destination pages while preserving the legacy `/destination/:slug` (`DestinationPage.jsx`) city attraction planner without route collisions.

## 2. Layer Separation
| Layer | File | Responsibility |
| --- | --- | --- |
| Route config | `src/config/routes.js` | Declares `ROUTES.DESTINATION_LIST_ITEM = '/destinations/:slug'` and `buildDestinationPageUrl(slug)`. Preserves `ROUTES.DESTINATION_DETAIL` (`/destination/:slug`) and concurrent `ROUTES.PHOTO_CREDITS`. |
| Route mount | `src/App.jsx` | Mounts `<Route path={ROUTES.DESTINATION_LIST_ITEM} element={<DestinationDetailPage />} />` wrapped in existing `<ErrorBoundary key={pathname}>`. |
| Pure domain | `src/domain/destinationDetail.js` | Dependency-free resolver (`resolveDestinationDetail`), slug aliases (`SLUG_ALIASES`), factual transport connectivity (`DESTINATION_TRANSPORT_GUIDE`), seasonal calendar (`buildSeasonalCalendar`), attraction-backed itinerary outline (`buildSuggestedItinerary`), package matching (`getRelatedPackages`), related recommendations (`getRelatedDestinations`), factual FAQs (`buildDestinationFaqs`), and SEO metadata builder (`buildDestinationSeo`). Zero React/DOM/`imageManifest` imports. |
| UI sections | `src/components/destination-detail/DestinationSectionNav.jsx` | Sticky (`top-[var(--nav-h)]`) in-page section nav with `IntersectionObserver` active state; renders tabs only for sections present in the resolved model. |
| UI sections | `src/components/destination-detail/DestinationAttractions.jsx` | Category-filterable attraction grid wired directly to canonical `useTripSelection({ persist: true })` (duplicate-safe canonical attraction IDs) with inline shortlist bar linking to Explore India Trip Builder. |
| UI sections | `src/components/destination-detail/DestinationSeasonAndTransport.jsx` | `DestinationSeasonCalendar` (12-month visual grid derived from verified `bestSeason`) and `DestinationTransportCards` (By Air / Train / Road connectivity with honesty disclaimers). |
| UI sections | `src/components/destination-detail/DestinationStickyPanel.jsx` | Desktop sticky sidebar (`DestinationStickyPanel`) and mobile bottom bar (`DestinationMobileBar` with `env(safe-area-inset-bottom)`). Zero fake discounts, countdowns, or prices. |
| Page shell | `src/pages/DestinationDetailPage.jsx` | Orchestrates all 16 conditional sections, dynamic SEO `<head>` tags with unmount cleanup, synchronized wishlist (`STORAGE_KEYS.DESTINATION_WISHLIST`), truthful `navigator.share` / clipboard sharing, accessible lightbox `<Modal>`, and branded `noindex` Not Found state. |
| Floating FAB guard | `src/components/WhatsAppFloat.jsx` | Hides the floating WhatsApp FAB on `<1024px` for `/destinations/:slug` so it never overlaps `DestinationMobileBar`. |

## 3. Conditional 16-Section Template
1. **Breadcrumb Navigation** (`Home → Destinations → {model.name}`) — always shown for valid slugs.
2. **Cinematic Destination Hero** (`SafeImage` `loading="eager" fetchPriority="high"`, single `<h1>`, eyebrow, description, `Plan My Trip`, conditional `Save`, `Share`) — always shown.
3. **Quick Travel Information Bar** (Duration in nights, Best Season, Category, Region/State) — rendered per populated field.
4. **In-Page Section Navigation** (`DestinationSectionNav`) — dynamically lists only rendered section IDs.
5. **Destination Overview & Experience Categories** (`#overview`) — editorial copy + real attraction category chips + state-to-city links (`/destinations/:citySlug`).
6. **Top Attractions** (`#attractions`) — rendered only when `model.attractions.length > 0`.
7. **Best Time to Visit** (`#best-time`) — rendered only when `model.seasonCalendar.length > 0`.
8. **How to Reach** (`#how-to-reach`) — rendered only when `model.transport` exists (13 verified connectivity entries).
9. **Suggested Itinerary** (`#itinerary`) — rendered only when ≥2 real catalog attractions exist; labeled clearly as customizable sample pacing.
10. **Verified Gallery** (`#gallery`) — rendered only when ≥2 distinct verified image URLs exist; keyboard-accessible lightbox `<Modal>`.
11. **Location Reference** (`#map`) — rendered only when verified WGS84 coordinates exist (`DESTINATION_COORDS`); links out to OpenStreetMap with approximate-point disclaimer.
12. **Tour Packages** (`#packages`) — canonical matches via `PackageCardShell` with `"Pricing on request"` + `"Request a Quote"`, or an honest custom-trip callout when no destination-specific package exists.
13. **FAQs** (`#faqs`) — accessible `<Accordion>` with factual destination-scoped answers.
14. **Related Destinations** (`#related`) — up to 3 featured destinations sharing region, style, or state (never self).
15. **Personalized Inquiry CTA** — direct `Plan My Trip` and `Call Us` actions preserving booking context.
16. **Sticky Desktop Sidebar & Mobile Conversion Bar** — persistent planning panel on `lg+` and safe-area bottom bar on `<lg`.

## 4. Brand Identity Compliance
- Strictly uses Phase 04 tokens: Forest Green (`#123D36` / `#0B2722`), Terracotta (`#B64E32` / `#983E25`), Champagne Gold (`#E7BE7B`), Warm Ivory (`#F8F5EF` / `#FFFDFA`), Deep Charcoal (`#172822`), Soft Sage (`#D6E4DB` / `#E6EFE9`).
- Display font `Playfair Display` (`var(--font-display)`), UI/body font `Manrope`.
- Zero legacy cyan (`#00CFC8` / `#0EA5E9`), `Outfit`, or `Inter` font references inside any Phase 11 module.
