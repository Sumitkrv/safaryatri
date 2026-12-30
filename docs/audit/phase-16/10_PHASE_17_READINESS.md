# 10. Remaining Limitations & Phase 17 Readiness

Date: 2026-12-29 · **Phase 17 Readiness: READY**

## 1. Confirmed Limitations & Owner Data Items
1. **Unconfigured commercial data in `src/data/packages.js`:**
   - **Verified pricing:** `0 / 10` packages carry confirmed fares (all display `"Request Personalized Quote"` honestly).
   - **Day-wise schedules:** Only the 3 service tiers (`silver-getaway`, `gold-experience`, `platinum-journey`) have day-by-day arrays; the 7 destination packages omit the itinerary section cleanly until business-verified schedules are supplied.
   - **Named hotels & exclusions:** `exclusions: []` and no named hotel properties are configured; transparent confirmation notices are shown instead.
   - **Inclusions pending confirmation:** `silver-getaway` retains legacy `"Standard Travel Insurance"` and `platinum-journey` retains `"helicopter"` / `"butler"` / `"unlimited"` wording (flagged via `auditNotices`).
2. **Map coordinate precision:** Map links use verified WGS84 city/state center coordinates (`DESTINATION_COORDS` / `REGION_COORDINATES`). Multi-state fallback centers (`platinum-journey` showing `Lucknow` state center for UP rather than `Varanasi`, `Kochi` for Kerala, omitting `Delhi`) can be refined once exact per-day city coordinates are expanded.
3. **Gallery thumbnail sizing at 1x desktop:** Non-lead gallery thumbnails serve `-480.avif` (sharp at thumbnail width on `1440×900` 1x DPR); primary gallery photo serves `-960.avif` and hero/lightbox serve `-1600.avif`.
4. **Minor UI polish:** Right-top Amber Fort thumbnail in 4-photo gallery expands tall on desktop; quick-facts grid leaves 1 trailing cell at odd column counts.
5. **Pre-existing Contact body (below hero):** Still contains legacy slate/teal styling and unverified claims (`10,000+ Travelers`, `4.9★ Google Rating`, placeholder Santorini/Swiss Alps testimonials, unconfirmed office addresses) — ideal candidate for the upcoming Contact / Inquiry Transformation phase.
6. **Crawlability / SSR SEO:** Client-side React Router dynamically updates `<title>`, `<meta>`, OG tags, and `<link rel="canonical">` cleanly. Full server-side prerendering / `sitemap.xml` / JSON-LD `TouristTrip` (without invented `Offer` prices) remain scheduled for the dedicated SEO phase.
7. **Retained unused file:** `src/components/packages/PackageDetailModal.jsx` remains intact on disk (no longer used by `/packages` now that `"View Details"` routes directly to `/packages/:slug`) to avoid unnecessary deletions.

## 2. Phase 17 Readiness Checklist
- [x] All `10` canonical tour packages resolve cleanly at `/packages/:slug`.
- [x] Unknown/invalid slugs render an honest Package Not Found screen.
- [x] All entry points (`/`, Navbar dropdown, `/packages`, Comparison table, `/destinations/:slug`, `getPlanTripHref`) point to `/packages/:slug`.
- [x] Customization handoff preserves package provenance without mutating catalog records or silently overwriting populated drafts.
- [x] Inquiry handoff transfers strictly non-PII trip preferences (`date`, `flexible`, `travelers`, `groupType`, `stayPreference`).
- [x] Branded Package Itinerary PDF export implemented and tested.
- [x] **`npm test`: `91 / 91` pass, `0` fail** · **`npm run build`: PASS** · **Live Chrome E2E: PASS (`0` errors, `0` failed requests)**.
- [x] Ready to proceed to **Phase 17** when authorized (not started automatically).
