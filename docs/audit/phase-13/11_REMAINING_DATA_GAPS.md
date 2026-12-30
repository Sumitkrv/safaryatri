# Phase 13 — Remaining Data Gaps

1. **Dedicated Local Cover Photos for 5 Newly Added UTs:** `Chandigarh`, `Dadra and Nagar Haveli and Daman and Diu`, `Delhi`, `Lakshadweep`, and `Puducherry` have `imageRef: ''` pending authorized local AVIF/JPEG sourcing in `public/images/states/`. (`Ladakh` and `Andaman and Nicobar Islands` reuse authentic existing Phase 08 local photos.)
2. **City & Attraction Coordinates:** All 36 region hub coordinates and 12 featured destination coordinates are verified; the remaining `128` location centers and `776` attraction coordinates remain `null` until individually verified.
3. **Live/Dynamic Operational Fields:** `recommendedVisitDuration`, `openingInformation`, `entryInformation`, `accessibilityInformation`, package prices, live availability, and permit fee schedules remain intentionally `null` / unconfigured.
4. **Legacy Fields in `featuredDestinations.js` & `packages.js`:** Historical `rating`, `travelersCount`, `travelersBooked`, `visa: 'No Visa'`, `tagBadge`, and unused gradient strings (`#0EA5E9` / `#06B6D4`) remain in source files (suppressed from UI rendering in Phases 07–13).
5. **External Build Blocker:** `src/data/imageManifest.js` (`19:21`) still imports missing `./imageKeys.js`, and `src/pages/PhotoCredits.jsx` (`19:19`) still imports missing `../data/imageCredits.json`.
6. **Non-Exhaustive Coverage:** 140 curated locations & 776 attractions provide broad national coverage across all 36 entities, but not every tourist destination in India.
