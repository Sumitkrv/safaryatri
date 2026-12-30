# Phase 15 — Package Listing Implementation

- **Domain engine:** `src/domain/packageDiscovery.js` (zero React/DOM/`imageManifest` deps).
- **Page shell:** `src/pages/Packages.jsx` redesigned in Phase 04 tokens (`Forest Green`, `Terracotta`, `Champagne Gold`, `Warm Ivory`, `Soft Sage`; `Playfair Display` + `Manrope`).
- **Modular UI components:**
  - `src/components/packages/PackageCard.jsx` — clearly distinguishes `Service Tier` (Forest Green elevated card) vs `Destination Package` (Warm Ivory card), shows honest `"Request a Quote"` pricing, `Compare` toggle, `Save` wishlist toggle (`STORAGE_KEYS.PACKAGE_WISHLIST`), `View Details`, and `Request Quote`.
  - `src/components/packages/PackageComparison.jsx` — responsive side-by-side comparison table (`max 3` packages) with sticky feature labels inside an overflow container.
  - `src/components/packages/PackageDetailModal.jsx` — accessible `<Modal>` bridge displaying inclusions, exclusions, meal/flight/transfer status, proposed outline, `Request a Quote`, and `Customize in Planner` (preserves safe bridge until Phase 16 builds `/packages/:slug`).
- **Page sections:** Breadcrumb, compact editorial hero + search, sticky travel-style chip strip + compare jump pill, neutral `"Featured Journey"` card, filter/sort workspace, package grid, side-by-side comparison table, `"Create a journey that's entirely yours"` planner band (`/plan-your-trip`), honest `PACKAGE_FAQS` `<Accordion>`, final inquiry strip, and modal details.
