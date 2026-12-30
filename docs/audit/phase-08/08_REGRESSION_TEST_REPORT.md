# 08. Regression Test & Build Verification Report (Phase 08)

## 1. Automated Unit Tests (`npm test` — 45 / 45 Pass)
- **`tests/assets.test.js` (4 new tests):**
  - Verifies `HERO_MEDIA` (`960.avif`, `1600.avif`, `1280.jpg`) exist and meet compression thresholds (`<120 KB` mobile, `<280 KB` desktop).
  - Verifies all **29 state/UT entries** have **unique** local `/images/states/*` paths with existing `480.avif`, `960.avif`, and `960.jpg` files.
  - Verifies all **12 featured destinations**, all **`DESTINATION_IMAGE_MAP`** keys, `resolveCityImage()` overrides (`varanasi-banaras`, `leh-ladakh`, fallback), all **10 package records**, and all homepage gallery/experience/CTA assets exist locally.
  - Verifies **`0`** leftover `images.unsplash.com` or `mixkit.co` URLs across `src/` and `index.html`.
- **Preserved suites:** `architecture` (7/7), `catalog` (8/8), `design-system` (4/4), `homepage` (5/5), `inquiry` (5/5), `navigation` (5/5), `validation` (7/7).

## 2. Production Build (`npm run build`)
- **Result:** **PASS** — `2,606` modules transformed in `12.88s` (Pass 2 rebuild).
- `dist/index.html`: `1.71 kB` (`0.79 kB` gzip) — now includes Open Graph & Twitter card meta pointing to `/images/hero/hero-india-1280.jpg`.
- `dist/assets/index-JNBXGDHk.css`: `115.62 kB` (`19.55 kB` gzip)
- `dist/assets/index-DSZ_PrNF.js`: `1,219.01 kB` (`367.97 kB` gzip)
- **Hero image removed from JS asset hash bundle** (`691.13 kB` JPEG no longer emitted to `dist/assets/`; served directly as `78 KB` / `205 KB` AVIF from `public/images/hero/`).
- Remaining warnings: Vite `>500 kB` chunk-size warning (`SH-PERF-03`); lint/typecheck unconfigured (`SH-ENG-02`).

## 3. Live Chrome Network & Console Totals
- **Pass 1 (8 routes):** `142` total requests, **`142/142` HTTP `200 OK`**, **`79` local `.avif` responses**, **`0` `images.unsplash.com` requests**, **`0` failed/404 images**, **`0` console errors**.
- **Pass 2 (4 rebuilt routes):** `/destination/varanasi-banaras` (`11/11` 200 OK, `varanasi-960.avif`), `/destination/leh-ladakh` (`11/11` 200 OK, `leh-ladakh-960.avif`), `/search?destination=jaipur` (`9/9` 200 OK, `hawa-mahal-960.avif`), `/explore-india` (`34/34` loaded requests 200 OK), **`0` console errors**.
- **Method caveat:** `evaluate_script` was unavailable in the browser environment; verification relied on visual screenshots, accessibility snapshots, and DevTools network/console panels. Live Web3Forms submission (`SH-FORM-01`) and Lighthouse lab scores were not run.
