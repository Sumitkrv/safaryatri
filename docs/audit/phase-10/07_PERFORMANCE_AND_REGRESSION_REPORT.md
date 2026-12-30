# 07. Performance & Regression Report (Phase 10)

## 1. Measured Pure-Engine Performance (Node 20, 5,000 iterations each)
| Operation | Workload | Avg Time / Op |
|---|---|---:|
| `searchDestinations` | `"kerala beach"` across sample catalog | **`0.0660 ms`** |
| `filterAndSortDestinations` | Multi-keyword + region + winter season + duration sort | **`0.0503 ms`** |
| `buildSearchSuggestions` | Grouped suggestions w/ Levenshtein typo (`"jaipr"`) | **`0.0318 ms`** |

- All UI search/filter/suggestion/map marker derivations are wrapped in `useMemo`, search URL sync is debounced (`180ms`) with `replace: true`, and map markers only compute when `parsed.view === 'map'`.
- Zero new npm dependencies added (no heavy search or tile libraries).

## 2. Regression Test Status
- **`tests/discovery.test.js`:** **`8 / 8` PASS** (`352ms`).
- **`esbuild` JSX transform check:** **`7 / 7` files OK**.
- **Full `npm test` & `npm run build`:** **BLOCKED** strictly by external concurrent edit (`ERR_MODULE_NOT_FOUND: src/data/imageKeys.js` imported from `src/data/imageManifest.js` created at `19:21`).
- **Lint / Type Check:** Not configured in repo (`SH-ENG-02`).
