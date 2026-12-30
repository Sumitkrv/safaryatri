# Phase 11 — Attraction Integration Report

## 1. Single Canonical Data Source
`DestinationDetailPage.jsx` connects directly to `travelCatalog.attractions` (714 records derived from `src/data/indiaDestinations.js`). No secondary attraction dataset was created.

- **City-scoped routes** (e.g., `/destinations/jaipur`, `/destinations/udaipur`, `/destinations/jaisalmer`): filter `attractions.filter((a) => a.cityId === city.id)`.
- **State-scoped routes** (e.g., `/destinations/rajasthan`, `/destinations/goa`, `/destinations/kerala`, `/destinations/kashmir`): filter `attractions.filter((a) => a.stateId === state.id).slice(0, 12)`.
- **Missing state/city coverage** (e.g., `/destinations/andaman`): `attractions` is `[]`, so both `#attractions` and `#itinerary` sections and their nav tabs are omitted cleanly.

## 2. Canonical ID Collision Safety
Same-named attractions across different cities (e.g., `City Palace` in Jaipur vs `City Palace` in Udaipur) are keyed strictly by canonical IDs produced by `makeAttractionId(stateSlug, citySlug, placeSlug)`:
- `attr:rajasthan:jaipur:city-palace`
- `attr:rajasthan:udaipur:city-palace`

`DestinationAttractions.jsx` delegates state updates directly to `useTripSelection({ persist: true })`:
- `isSelected(attr.name, attr.cityName, attr.stateName)` checks the canonical ID.
- `togglePlace({ name: attr.name }, attr.cityName, attr.stateName)` toggles without duplicating records.
- Persists **only** non-PII canonical attraction ID strings to `sessionStorage` under `STORAGE_KEYS.TRIP_SELECTION` (`safarhamara_trip_selection_v1`).

## 3. Trip Builder Cross-Page Flow
- Category filter chips derive dynamically from the attractions present on that destination (rendered only when `>=2` real categories exist plus `'All'`).
- When at least 1 attraction in the current `stateName` is selected, an inline Forest Green shortlist bar renders the count and links directly to `buildExploreStateUrl(stateName)` (`/explore-india?state=...`), where `ExploreIndia.jsx` reads the same persisted `useTripSelection` state.

## 4. Suggested Itinerary Integration
`buildSuggestedItinerary({ name, durationDays, attractions })` constructs a 2–5 day sample outline purely from real catalog attractions scoped to the destination:
- Returns `[]` if fewer than 2 attractions exist (never fabricates stops).
- Retains canonical `id`, `name`, `category`, and `description` per stop.
- Displays a `"Customize This Itinerary"` link to `buildExploreStateUrl(model.stateName)` (or `/contact?type=custom` if `stateName` is absent).

## 5. Verification Status
- **Unit-tested (`tests/destination-detail.test.js`):** Confirmed canonical ID scoping for `Jaipur` vs `Udaipur` `City Palace` on `/destinations/rajasthan`, confirmed `[]` itinerary fallback for single-attraction city `jaisalmer`.
- **JSX syntax verified:** `esbuild` passed cleanly on `DestinationAttractions.jsx` and `DestinationDetailPage.jsx`.
- **Live browser toggle check:** Blocked by external missing `src/data/imageKeys.js` preventing Vite build (see `08_REGRESSION_TEST_REPORT.md`).
