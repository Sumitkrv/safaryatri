# 03. Search, Category & Filter UI Report (Phase 09)

## 1. Search Experience (`#destinations-search`)
- Reuses Phase 04 `SearchInput` with explicit `id`, `name="q"`, accessible `<label>`, search icon, and Clear (`×`) button.
- Searches across destination name, state/country, region, travel style/tag, best season, and description (`src/domain/destinationFilters.js`).
- **Defect found & fixed:** Driving controlled `value` directly from async React Router `searchParams` dropped characters when typing fast (`"pink city"` → `"py"`). Fixed by keeping local buffered `searchInput` state with immediate filtering, `lastWrittenQueryRef` guard, and `180ms` debounced functional `setSearchParams((prev) => ...)`.
- Shortened placeholder to `"Search city, state, season…"` to prevent clipping across breakpoints.

## 2. Categories & Filter Groups
- **Sticky Category Strip:** `All Destinations (12)`, `Adventure (3)`, `Beach (2)`, `Heritage (2)`, `Romantic (2)`, `Spiritual (1)`, `Hill Station (2)`, plus `Saved (N)` toggle.
  - Fixed sticky offset from `top-[var(--nav-h-scrolled)]` (`68px`) to `top-[var(--nav-h)]` (`84px`) so internal-page solid Navbar never clips pill tops.
- **Filter Panel (`DestinationFilters.jsx`):** Shared between sticky desktop left sidebar (`268px`) and mobile bottom `<Drawer>` (`<1024px`):
  - `Your Saved List` toggle (`Saved Destinations`)
  - `Region` (`All`, `North India`, `West India`, `South India`, `East India`, `Islands`)
  - `Travel Style` (`All`, `Adventure`, `Beach`, `Heritage`, `Romantic`, `Spiritual`, `Hill Station`)
  - `Duration` (`All`, `2–3 Days`, `4–5 Days`, `5–7 Days`, `7+ Days`) — removed redundant duplicate `"Trip Category"` chip group; no fake budget filter added.
  - Orphaned bottom divider hidden when neither `Clear All Filters` nor mobile `Show Results` is rendered.
- **Active Filter Chips:** Displays dismissible chips (`×`) for every active filter plus `Clear all filters`.

## 3. Honest Sorting (`#destinations-sort`)
- UI presents only verifiable criteria: **`Recommended`**, **`Duration: Short to Long`**, **`Duration: Long to Short`**, and **`Alphabetical`**.
- Legacy URL params like `?sort=Highest+Rated` normalize safely to `Recommended` in the UI (`normalizeUiSort`) while `filterAndSortDestinations` preserves legacy sort keys for unit-test compatibility.

## 4. Empty State
- Uses Phase 04 `EmptyResultState` (tested with `Islands` + `Heritage` → `"No matching destinations"` + `"Clear All Filters"`, and empty `Saved Only` state with helpful prompt).
