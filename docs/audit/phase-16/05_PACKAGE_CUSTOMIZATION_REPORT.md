# 05. Package Customization & Planner Integration Report (Phase 16)

Date: 2026-12-29

## 1. Handoff Flow (`"Customize This Package"` → `/plan-your-trip?package=<slug>`)
1. Every `/packages/:slug` hero, quotation section, sticky desktop panel, and navbar `getPlanTripHref` links to `/plan-your-trip?package=<slug>`.
2. `buildPackageDraftFromModel()` (`src/domain/packageDetail.js`) builds a **fresh, immutable Phase 14 draft** seeded with:
   - `title`: `"<Package Name> (Custom)"`
   - `sourcePackageSlug` and `sourcePackageName` (provenance preserved through `sanitizeDraft` and `buildItineraryInquiryPayload`)
   - `selectedStateIds`, `selectedCityIds`, `selectedAttractionIds` (strictly canonical IDs resolved from `travelCatalog`)
   - `durationDays` and day-wise `days` pre-populated with package day titles, notes, cities, and matched attractions
   - `travelStyles` seeded from `model.style`
3. **Zero Mutation Guarantee:** Verified by `tests/package-detail.test.js` (`JSON.stringify` snapshot of `gold-experience` remains byte-identical before and after customization handoff).

## 2. Safe Existing-Draft Protection (`TripPlanner.jsx`)
- **Empty draft:** Loads the selected package immediately as a custom draft with a clear banner: *"Customizing a personal copy of `<Package>` — changes only affect your draft, never the published package."*
- **Populated existing draft:** Never silently overwrites! Renders an accessible `role="alertdialog"` confirmation bar giving the user an explicit choice between **`Keep Current Draft`** and **`Load Package`**.
- **Agency Inbox Provenance:** `buildItineraryInquiryPayload()` now appends `Base Package ID` and `Base Package Name` whenever a custom itinerary originated from a published package.
