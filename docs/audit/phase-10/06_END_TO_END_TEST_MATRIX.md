# 06. End-to-End Test Matrix (Phase 10)

## 1. Automated Unit Tests (`node --test tests/discovery.test.js` — 8 / 8 PASS)
Executed independently in `352ms`:
- Search normalization, stopwords, exact-match ranking, multi-keyword (`"Kerala beach"`, `"Rajasthan heritage"`, `"Himachal adventure"`, `"Rishikesh rafting"`, `"Varanasi spiritual"`), aliases (`Banaras`, `kashi`, `pink city`, `city of lakes`), typo tolerance (`jaipr`, `varanassi`), empty/nonsense/`"goa snow"` suppression — **PASS**.
- Grouped suggestions (`destinations`, `states`, `cities`, `attractions`, `categories`), group limits, alias category match (`honeymoon` → `Romantic`), empty state — **PASS**.
- Multi-filter AND/OR logic, season month-range wraparound (`Oct – Mar`), duration nights + legacy strings, missing fields, zero-result combo — **PASS**.
- Deterministic sorting (`alpha-asc`, `alpha-desc`, `duration-asc`, `duration-desc`), `null` pushed last — **PASS**.
- URL codec (`parseDiscoveryParams` / `serializeDiscoveryParams`): duplicates normalized, invalid values ignored, defaults omitted, `email` PII stripped — **PASS**.
- Favorites sanitization (`sanitizeSavedIds`): dedupe, invalid/removed ID drop, non-array fallback — **PASS**.
- WGS84 map validation, projection sanity (`Leh y < Kerala y`, `Darjeeling x > Jaipur x`), OpenStreetMap URL, missing coordinates count, fit/zoom bounds — **PASS**.
- Zero legacy `#00CFC8`/`#00b5af`/`#0EA5E9`/`Outfit`/`Inter`, zero `window.confirm`, zero fake trends — **PASS**.

## 2. Syntax Verification (`esbuild` JSX Transform — 7 / 7 OK)
- `SearchCombobox.jsx`, `SavedDestinationsDrawer.jsx`, `DestinationFilters.jsx`, `DestinationMapView.jsx`, `DestinationCard.jsx`, `Destinations.jsx`, `SearchResults.jsx` — **all 7 transformed cleanly with zero syntax errors**.

## 3. Browser End-to-End Journeys A–E (BLOCKED by External Workspace Edit)
| Journey | Flow | Status |
|---|---|---|
| A | Homepage search → Filtered destinations → Destination selection → Inquiry | **Blocked (not re-run)** — see blocker below |
| B | Destination search → Combined filters → Sort → Save → Saved Drawer → Selection | **Blocked (not re-run)** |
| C | Open Map → Filter → Select WGS84 marker → Preview → Inquiry | **Blocked (not re-run)** |
| D | Filtered URL → Refresh → Modify filters → Browser Back | **Blocked (not re-run)** |
| E | Mobile search → Filter drawer → Apply → Choose destination | **Blocked (not re-run)** |

> **Exact Blocker:** Full `npm test`, `npm run build`, and live Chrome E2E Journeys A–E cannot execute until the concurrent `19:19–19:23` external edit completes or is reverted (`src/data/imageManifest.js` imports missing `src/data/imageKeys.js`; `src/pages/PhotoCredits.jsx` imports missing `src/data/imageCredits.json`). No concurrent files were overwritten.
