# Phase 12 — Region, City & Attraction Navigation

## 1. Three-Level Exploration Hierarchy
```text
Level 1: Regions & States Grid (/explore-india or ?region=North+India)
   └── Level 2: State / UT Detail (/explore-india?state=uttarakhand)
          └── Level 3: City Detail & Attractions (/explore-india?state=uttarakhand&city=haridwar[&highlight=Har+Ki+Pauri])
```

## 2. Backward-Compatible URL Persistence
Implemented via `parseExploreParams` and `serializeExploreParams` in `src/domain/exploreIndia.js`:
- Legacy links like `/explore-india?state=Goa` and `/explore-india?state=Kerala` resolve cleanly (case-insensitive name **or** slug matching).
- Legacy `?book=true` flag is preserved and consumed via `replace: true` so reloading doesn't re-trigger the modal.
- Deep city links (`/explore-india?state=uttarakhand&city=haridwar`) restore exact exploration level on refresh or direct share.
- Invalid `?state=atlantis` or `?city=nowhere` parameters render an inline warm-ivory recovery notice with **Browse All Regions** instead of crashing or showing a blank screen.
- Default values (`All Regions`, empty category/city/highlight) are omitted from the query string.

## 3. Navigation Clarity & Cross-Links
- **State Card actions:** Separated `Explore State / Union Territory` (drills into Level 2 cities without throwing any error) from `Plan Trip` (opens `/contact?type=destination&destination=:stateSlug` directly — no forced attraction error).
- **State Detail links:** `Back to All Regions`, `Full State Guide` (`/destinations/:stateSlug`), `Plan {State} Trip`, and per-city `Explore Attractions` (drills into Level 3) + `City Guide` (`/destinations/:citySlug`).
- **City Detail links:** `Back to {State}`, `All Regions`, `City Guide` (`/destinations/:citySlug`), and `Plan {City} Trip` (`/contact?type=destination&destination=:citySlug`).
- **Trip Selection Persistence:** Navigating between regions, states, cities, or back to Level 1 preserves every selected attraction in `useTripSelection({ persist: true })` (`sessionStorage`).

## 4. Regional Coverage Distribution (`computeExploreStats`)
- **All Regions:** 29 entries (`28` States + `1` UT entry)
- **Union Territories filter:** Shows `Jammu & Kashmir` (with inline `classificationNote` flagging Ladakh's separate UT status since 31 Oct 2019).
- **127 Cities**, **732 Attractions** (`0` empty cities, `0` single-place cities).
- **Map note:** Phase 10's schematic map (`destinationMapData.js`) stores verified WGS84 coordinates only for the 12 featured destinations, not the 127 cities or 732 attractions. Per Phase 12's honesty rule (*"Do not invent coordinates or inaccurate map boundaries"*), Explore India preserves card-based regional discovery rather than fabricating city/attraction pins.
