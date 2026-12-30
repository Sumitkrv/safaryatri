# Phase 12 — Search Integration Report

## 1. Centralized Search Architecture Reuse
`src/domain/exploreIndia.js` imports and reuses `normalizeText` from Phase 10's `src/domain/destinationSearch.js` and `slugify`, `STATE_ADMIN_META`, `ADMIN_TYPES` from Phase 03's `src/domain/travelSchema.js`. Zero duplicated normalization logic.

## 2. Grouped Live Suggestions (`buildExploreSuggestions`)
When a user types in `ExploreSearchBar`, matches from real `indiaDestinations` records are grouped into four labeled sections (up to 5 results per group):

| Group | Example Match | Selection Action |
| --- | --- | --- |
| **States & UT** | `Jammu & Kashmir` (`Union Territory · North India`) | Opens `?state=jammu-kashmir` (Level 2) |
| **Cities** | `Haridwar` (`Pilgrimage · Uttarakhand`) | Opens `?state=uttarakhand&city=haridwar` (Level 3) |
| **Attractions** | `Har Ki Pauri` (`Haridwar, Uttarakhand · Temple/Ghat`) | Opens `?state=uttarakhand&city=haridwar&highlight=Har+Ki+Pauri` (Level 3, pins & highlights matched card even beyond the 18-card fold) |
| **Categories** | `Heritage` (`Category · 152 attractions`) | Filters Level 1 states containing that category (`?category=Heritage`) with dismissible chip |

## 3. Accessibility & Keyboard Behavior
- Combobox pattern: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"`, `aria-activedescendant`.
- `role="listbox"` with `role="group"` headings and `role="option"` buttons (`aria-selected`).
- Keyboard: `ArrowDown` / `ArrowUp` cycle flat suggestions, `Enter` opens active item, `Escape` dismisses panel.
- Explicit Clear Search button (`aria-label="Clear search"`) returns focus to input.
- Honest empty state shows helpful guidance without fabricated suggestions.

## 4. In-City Attraction Filtering
Inside `ExploreCityView.jsx`, visitors also get:
- Dedicated local search input (`#city-attraction-search`) matching `name`, `desc`, and `type`.
- Dynamic category chips (`All` + actual categories present in that city with counts).
- Empty result state with `Reset City Filters` button.
