# 01. Search Engine & Combobox Implementation (Phase 10)

Date: 2026-12-29 · Target: `/destinations` (`/Users/sumitthakur/Desktop/SafarHamaraTravel`)

## 1. Centralized Pure Search Engine (`src/domain/destinationSearch.js`)
Dependency-free module shared identically by UI components and Node unit tests:
- **Normalization & Tokenization:** Lowercases, strips punctuation, collapses whitespace, removes filler stopwords (`the`, `in`, `trip`, `tour`, `package`, `india`, etc.).
- **Verified Aliases (`VERIFIED_ALIASES`):** Factual Indian travel synonyms only (`banaras`/`kashi`/`benares` → Varanasi, `pink city` → Jaipur, `city of lakes` → Udaipur, `ladakh`/`leh` → Leh-Ladakh, `kashmir`/`srinagar` → Jammu & Kashmir, `havelock`/`port blair` → Andaman, `honeymoon` → Romantic, `rafting`/`trek`/`trekking` → Adventure, `yoga`/`ganga`/`aarti`/`ghat` → Spiritual, `fort`/`palace`/`taj` → Heritage, `backwater`/`houseboat` → Kerala). Zero fake trending terms.
- **Bounded Levenshtein Typo Tolerance:** Distance `0` for `1–3` chars, `1` for `4–5` chars, `2` for `6+` chars against primary words (name, state, region, tag, tripType) so `"jaipr"` → Jaipur and `"varanassi"` → Varanasi without polluting short queries.
- **Relevance Ranking (`scoreDestination`):** Exact name (`+140`/`+120`) > alias (`+95`) > prefix (`+85`/`+70`) > state/country (`+50`) > category/tag (`+42`) > region (`+34`) > trip style (`+28`) > season (`+22`) > description (`+8`, capped low). Multi-word queries require all meaningful tokens to match, eliminating unrelated weak hits (`"goa snow"` → `0` results).

## 2. Grouped Search Suggestions (`src/components/destinations/SearchCombobox.jsx`)
- Uses `buildSearchSuggestions()` across **5 live catalog groups** (max `4` items/group):
  1. `Destinations` (`featuredDestinations`)
  2. `Travel Categories` (live tag counts)
  3. `States & UT Entry` (`travelCatalog.states`)
  4. `Cities` (`travelCatalog.cities`)
  5. `Attractions` (`travelCatalog.attractions`, enabled at `>= 3` chars to suppress noise)
- Accessible `role="combobox"` + `role="listbox"` + `role="option"` + `aria-activedescendant`, `ArrowDown` / `ArrowUp` / `Enter` / `Escape`, outside-click close, Clear (`×`), honest empty-suggestions message.
- **Local buffered input (`searchInput`)** eliminates the Phase 09 async `searchParams` typing race (`"pink city"` dropping chars), filtering immediately while debouncing URL writes by `180ms`.
- Selecting a destination/state/city/attraction navigates directly to its real route; selecting a category applies the Travel Style filter cleanly.

## 3. Homepage Search Integration
- `src/pages/SearchResults.jsx` now includes a `"Filter & explore matching destinations"` link pointing straight to `/destinations?q=<query>`.
- **Note:** `src/components/Hero.jsx` was modified concurrently at `19:21` outside Phase 10 (`<picture>` mobile sources) and was left untouched to avoid overwriting parallel work.
