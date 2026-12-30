# Phase 13 — Automated Data Validation Report

## 1. New Reusable Validator (`scripts/validate-travel-data.mjs`)
Executable standalone via `node scripts/validate-travel-data.mjs` — automatically isolates `imageManifest.js` only if concurrent `imageKeys.js` is absent, printing exact JSON summary and returning exit code `0` when error-free or `1` on integrity failure.

## 2. Validation Results (2026-12-29)
- **`node scripts/validate-travel-data.mjs`:** Exit `0` (`valid: true`, `errorCount: 0`, `states: 28`, `uts: 8`, `totalEntries: 36`, `totalCities: 140`, `totalPlaces: 776`, `missingCoords: 0`, `sharedDisplayNames: 11`).
- **`node --test tests/data-integrity.test.js tests/explore-india.test.js tests/destination-detail.test.js tests/discovery.test.js`:** **23/23 PASS**, `0` fail (`4802.55ms`).
  - `tests/data-integrity.test.js`: **4/4 PASS** (36-entity meta, full catalog relational/taxonomy/coord check + Andaman/Leh resolver wiring, invalid coord/locationType rejection + aliases, 36-entity PDF generation dry run).
  - `tests/explore-india.test.js`: **6/6 PASS**.
  - `tests/destination-detail.test.js`: **5/5 PASS**.
  - `tests/discovery.test.js`: **8/8 PASS**.
- **`tests/catalog.test.js` & `tests/assets.test.js`:** Updated baseline expectations from `29 / 1 / 127 / 732` → `36 / 8 / 140 / 776` (full execution currently blocked by external `src/data/imageKeys.js`).
