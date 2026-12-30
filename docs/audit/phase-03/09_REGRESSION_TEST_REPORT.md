# 09. Regression Test Report

Phase 03 — Local production build verification (2026-12-29).
No real inquiries were submitted to Web3Forms, no WhatsApp links were opened, and production was not deployed or modified.

## 1. Summary vs. Phase 02 Baseline

| Check | Phase 02 | Phase 03 | Delta / Status |
|---|---|---|---|
| Automated Unit Tests (`npm test`) | 12 / 12 pass | **27 / 27 pass** | +15 new regression tests |
| Travel Catalog Integrity Validator | None | **0 errors** (26 warnings, 19 info) | New programmatic guard |
| Production Build (`npm run build`) | Pass (2,578 modules) | **Pass (2,593 modules)** | Built in 6.37s |
| Main JS Bundle (gzip) | 1,178.46 kB (355.09 kB) | 1,186.57 kB (359.17 kB) | +4.08 kB gzip (layered modules) |
| CSS Bundle (gzip) | 93.03 kB (15.05 kB) | 90.61 kB (14.73 kB) | −0.32 kB gzip |
| Hero Image | 691.13 kB JPEG | 691.13 kB JPEG | Preserved |
| Local `vercel.json` Routing Matrix | 9 / 9 pass | **10 / 10 pass** (incl. `/assets/*` → 404 & `/logo-256.png` → 200) | Pass |
| Live Browser Regression Sweep | Playwright suite | **Chrome DevTools sweep: 0 console errors, 0 failed image requests** | Pass (1 partial caveat noted) |
| Lint / Type Check | Not configured | Not configured | Still pending (`SH-ENG-02`) |

*Note:* The Vite >500 kB chunk warning remains (`SH-PERF-03`, deferred to optimization/bundling phase).

## 2. Automated Unit Test Suites (`npm test` — 27/27 Pass)

### `tests/catalog.test.js` (8 tests)
- `travelCatalog` passes full structural & relational validation with 0 errors.
- Preserves exact baseline counts: 29 entries (28 states, 1 UT entry), 127 cities, 732 attractions, 12 featured destinations, 10 unique packages.
- Same-named attractions (`City Palace` in Jaipur vs. Udaipur) receive distinct canonical IDs.
- Validator genuinely detects injected duplicate IDs, broken refs, and region mismatches.
- `getHomeFeaturedCards()` derives consistently from `travelCatalog` with zero region/rating/duration/image conflicts.
- `kerala-backwater-bliss` is deduplicated across `addons` and `featuredPackages`.
- `searchCities`, `getCityBySlug`, and `getAutocompleteSuggestions` return canonical IDs and handle invalid/empty slugs safely.
- `filterAndSortDestinations` handles trimmed queries, `7+ Days`, empty cross-filters, and sorting by rating/popularity.

### `tests/architecture.test.js` (7 tests)
- `BUSINESS` contact config consistency + explicit `null`/`[]` unconfigured fields.
- `env.js` overrides, invalid timeout fallback, `CONFIG_ERROR` on missing required value, secret-free `getConfigStatus()`.
- `routes.js` builders encode slugs and query strings safely.
- `inquiryContract.js` validates all 4 inquiry types (`general`, `destination`, `package` without trip style/attractions, `custom`/attraction-itinerary) and rejects unsupported types.
- `buildSelectedAttraction` + `buildAttractionSubmissionFields` preserve distinct canonical IDs for same-named places.
- `httpClient.js` normalizes `CONFIG_ERROR`, HTTP 503 (`SERVER_ERROR`), HTTP 400 (`API_ERROR`), network `TypeError`, and timeout `AbortError`; `getInquiryErrorMessage` includes verified phone.
- `storageService.js` rejects non-allowlisted/PII keys and handles corrupted JSON / invalid element types safely.

### Preserved Phase 02 Suites
- `tests/inquiry.test.js` (5/5 pass): package/destination links, unknown/hostile IDs, popular links, `submitInquiry` strict confirmation.
- `tests/validation.test.js` (7/7 pass): Indian/international phone, email, Unicode name, date, trip inquiry rules.

## 3. Local `vercel.json` Routing Matrix (10/10 Pass)

Verified against `dist/` via temporary server applying `vercel.json` rewrite rules:
- `200` `/`, `/destinations`, `/explore-india?state=Kerala`, `/packages?tripType=Heritage`, `/contact?type=package&package=gold-experience`, `/destination/varanasi-banaras`, `/search?destination=goa`, `/no-such-page?x=1`, `/logo-256.png`.
- `404` `/assets/nonexistent.js`.

## 4. Live Browser Regression Sweep (`http://127.0.0.1:4173`)

Executed in an isolated Chrome context against the built `dist/` bundle (no real form submissions, no `wa.me` navigation).

| Area | Status | Observed Result |
|---|---|---|
| Homepage (`/`) | **PASS** | 0 console errors; all 43 requests HTTP `200`. Rajasthan displays `WEST INDIA`; state-only cards omit unverified star pills. Footer accurately states 28 states and union territories (127 cities, 732+ places). `Book Now` on Royal Rajasthan Circuit opens `/contact` with package context banner. |
| Destinations (`/destinations`) | **PASS** | 12 cards, 0 console errors, all 10 image requests `200`. Search `"  goa  "` → 1 result (`?q=goa`); Clear → 12. Region `North India` updates URL (`?region=North+India`) and persists across reload. Favorite (`Save Manali`) persists across reload. |
| Destinations Map View | **PARTIAL** | All 6 filtered pins rendered (`Show Manali`, etc.). Side-list click selected Manali, toggled pin `pressed`, and opened detail panel. Automated MCP direct click on animated SVG `<g>` pins timed out; **SVG code was not modified in Phase 03** (manual click check recommended). |
| Explore India (`/explore-india`) | **PASS** | 29 cards under `"Showing 29 States & UTs"`, 0 console errors, all 14 image requests `200` (Punjab, Chhattisgarh, Arunachal Pradesh, Manipur all render HTTP `200` images). Selected Jaipur `City Palace` + Udaipur `City Palace` → 2 distinct items. **Reload preserved both via `sessionStorage`.** Blank modal submit displayed inline errors with 0 POST requests; `Escape` closed modal and restored focus. Footer link switched smoothly to Kerala. PDF Guide button clickable with 0 errors. |
| Destination Page (`/destination/:slug`) | **PASS** | `/destination/jaipur` sets title `"Jaipur, Rajasthan | Safar Hamara"`. Selecting `Hawa Mahal` then navigating to `/destination/udaipur` shows 0 selected (no leak). `/destination/does-not-exist` renders Not Found with proper title and 0 errors. |
| Search Results (`/search`) | **PASS** | Instant results with zero skeleton delay; 0 console errors; all 2 image requests `200`. Visual check at `390×844` mobile viewport confirmed no horizontal overflow on `/search` or `/explore-india`. |
| Packages (`/packages`) | **PASS** | 3 cards, 0 console errors, all 6 image requests `200`. Tier filter `Heritage Circuit` → Gold Experience only; Clear → 3. `Details` on Platinum Journey updates itinerary timeline. `Book Now` on Silver Getaway opens `/contact` with context banner. |
| Contact (`/contact`) | **PASS** | Package inquiry pre-fills `Goa`, marks Trip Style `(optional)`, advances to Step 2 cleanly, validates all 5 blank Step 2 fields, and XSS package param `<script>alert(1)</script>` falls back safely to general inquiry notice with no script execution. |
| 404 Page (`/no-such-page`) | **PASS** | Branded 404 page, proper title, links to Home/Destinations/Contact, verified phone & WhatsApp. 0 console errors. |

## 5. Verification Limitations

- `evaluate_script` was unavailable in the browser test environment, so image health was verified via HTTP status codes, accessibility tree, and screenshots, and `390px` overflow was verified visually via screenshots rather than reading `scrollWidth` in JS.
- Direct automated click on animated SVG `<g>` map pins timed out (unchanged from Phase 02 markup; side-list works and Phase 02 verified mouse/keyboard). Recommend a quick manual click check during preview QA.
- PDF blob download content was verified visually in Phase 02; Phase 03 only confirmed the button remains clickable with 0 errors.
- No real Web3Forms submission was sent (`SH-FORM-01`), and no Vercel preview deployment was executed.
