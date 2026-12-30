# 02. Advanced Filter & Sorting Verification (Phase 10)

Module: `src/domain/destinationFilters.js` · UI: `src/components/destinations/DestinationFilters.jsx`

## 1. Filter Model & Semantics
- **AND across groups:** `searchQuery` AND `regions` AND `tags` AND `duration` AND `season` AND `savedOnly`.
- **OR within multi-select groups:**
  - `Region` (multi-select): `North India`, `West India`, `South India`, `East India`, `Islands`.
  - `Travel Style` (multi-select): `Adventure`, `Beach`, `Heritage`, `Romantic`, `Spiritual`, `Hill Station`.
- **Single-select groups:**
  - `Duration (Nights)`: `Any`, `2–3 Nights`, `4–5 Nights`, `6+ Nights`. *(Explicitly corrected to Nights because `featuredDestinations.durationDays` stores nights in all UI copy; legacy `'2–3 Days'`/`'4–5 Days'`/`'7+ Days'` URL values remain normalized cleanly.)*
  - `Travel Season`: `Any`, `Winter (Oct–Feb)`, `Summer (Mar–Jun)`, `Monsoon (Jul–Sep)`. Expanded accurately from each record's `bestSeason` month range (`expandSeasonMonths('Oct – Mar')` wraps cleanly across year boundary).
  - `Saved Only`: filters strictly to sanitized locally saved IDs.
- **Budget filter:** Intentionally omitted — no verified pricing data exists.
- **Missing attributes:** Records lacking `durationDays` or `bestSeason` return `false` for the corresponding active filter and push to the bottom when sorting numerically.

## 2. Deterministic Sorting (`UI_SORT_OPTIONS`)
- **`Recommended`** (`recommended`): search relevance score first (when query active), then `popularScore`, then alphabetical tie-break.
- **`Name: A to Z`** (`alpha-asc`) & **`Name: Z to A`** (`alpha-desc`).
- **`Shortest duration`** (`duration-asc`) & **`Longest duration`** (`duration-desc`), pushing `null`/non-numeric values last.
- Legacy sort strings (`Highest Rated`, `Newest`, `Most Booked`) remain supported inside `filterAndSortDestinations` for backward test compatibility, but are excluded from public UI options.

## 3. Active Chips, Result Counts & Empty Recovery
- Individual dismissible chips (`×`) remove only that single selection without resetting unrelated filters.
- Singular/plural live-region count (`aria-live="polite"`): `"1 destination found"`, `"12 destinations found"`, `"No destinations match your search"`.
- Zero-result `EmptyResultState` displays `Clear All Filters`, `Browse Full India Guide`, and up to 3 clearly labeled **"Suggested Alternatives (Not Matching Your Active Filters)"**.
