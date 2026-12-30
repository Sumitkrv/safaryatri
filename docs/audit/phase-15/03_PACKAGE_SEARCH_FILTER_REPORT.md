# Phase 15 — Package Search & Filter Report

- **Normalized multi-keyword search (`matchesPackageQuery`):** Reuses `normalizeText` & `tokenizeQuery` from Phase 10's `destinationSearch.js`. Matches `name`, `destination`, `tripType`, `style`, `hotelTier`, `durationLabel`, `description`, `mealPlan`, `inclusions`, and `itinerary`.
- **Kerala regression fixed:** Searching `"kerala"` now returns both `Kerala Backwater Bliss` and `Kerala Backwater Luxury Escape` (previously returned `0`).
- **Filters (combined AND logic):**
  - Offering Type (`All Types`, `Service Tiers`, `Destination Packages`)
  - Travel Style chips (derived dynamically from real catalog records)
  - Destination (`All Destinations` + sorted catalog values)
  - Duration (`All Durations`, `1–3 Days`, `4–5 Days`, `6–7 Days`, `8+ Days`)
  - **Pricing & Availability filters omitted intentionally** until verified data exists.
- **Sorting (`PACKAGE_SORT_OPTIONS`):** `Recommended`, `Shortest Duration`, `Longest Duration`, `Name: A–Z` (missing durations sort last; zero sorting on fake ratings or booking counts).
- **URL persistence:** `parsePackageParams` / `serializePackageParams` maintain `?q=&kind=&style=&destination=&duration=&sort=`, omit defaults, reject invalid values safely, and keep zero PII in URLs. Buffered `searchInput` prevents dropped characters during debounced URL updates.
