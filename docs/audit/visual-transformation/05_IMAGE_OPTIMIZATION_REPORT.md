# 05. Image Optimization & Responsive Delivery Report

Date: 2026-12-29 · Processing tool: macOS `/usr/bin/sips` (AVIF + JPEG encoding)

## 1. Delivery Architecture
- Every standard image slot ships in **4 responsive files**:
  - `*-480.avif` (compact mobile cards / low-DPI small thumbnails)
  - `*-960.avif` (desktop cards & retina tablet/mobile rendering)
  - `*-1600.avif` (wide desktop banners, lightboxes, high-DPI displays)
  - `*-960.jpg` (universal JPEG fallback)
- Hero media ships in **6 dedicated responsive files** including portrait mobile artwork (`hero-mobile-720.avif`, `hero-mobile-1080.avif`) and desktop widescreen (`hero-india-960.avif`, `hero-india-1600.avif`, `hero-india-1920.avif`, `hero-india-1280.jpg`).
- **36 missing `-1600.avif` variants** from Phase 08 (`29` states + `7` destinations) were generated so `getResponsivePicture` emits zero `404` responses at any DPR or viewport.

## 2. Final Disk Footprint Breakdown (`public/images/`)

| Metric | Value |
|---|---:|
| Total files | `363` |
| AVIF files (`272`) | `27,895,777 B` (`26.60 MB`) |
| JPEG files (`91`) | `18,851,862 B` (`17.98 MB`) |
| Total `public/images/` size | `46,747,639 B` (`44.58 MB`) |
| Desktop hero (`hero-india-1600.avif`) | `81,338 B` (`79.4 KB`) |
| Desktop hero (`hero-india-960.avif`) | `49,246 B` (`48.1 KB`) |
| Mobile hero (`hero-mobile-720.avif`) | `42,629 B` (`41.6 KB`) |
| Mobile hero (`hero-mobile-1080.avif`) | `60,024 B` (`58.6 KB`) |
| Social OG card (`og-1200x630.jpg`) | `192,272 B` (`187.8 KB`) |

*Comparison:* Pre-optimization `src/assets/hero-india.png` was `2,901,812 B` (`2.77 MB`). The new `hero-india-1600.avif` is **`97.2%` smaller** (`79.4 KB`), and `hero-mobile-720.avif` is **`41.6 KB`**.

## 3. `<picture>` `sizes` Fix for 1x Desktop Crispness
Live Chrome QA caught that `SafeImage.jsx` defaulted to `sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"`. On `1440×900` (`dpr=1`), `33vw` evaluated to `475.2px < 480px`, causing 1x desktop browsers to select `-480.avif` even for wide cards and full-width banners.
- Updated `src/components/SafeImage.jsx` default `sizes` to `(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw` (`576px` at `1440px` → crisp **`-960.avif`**).
- Added explicit `sizes="100vw"` to full-width banners (`HomeCtaBand.jsx`, `ExploreIndia.jsx` PDF CTA band, `Destinations.jsx` hero, `Contact.jsx` hero) so wide banners load **`-1600.avif`**.

## 4. Production Vite Build Metrics (`npm run build`)
- Modules transformed: `2,646` (`built in 18.69s`)
- `dist/index.html`: `1.90 kB` (`gzip: 0.83 kB`)
- `dist/assets/index-DiYWU-Lp.css`: `106.57 kB` (`gzip: 18.58 kB`)
- `dist/assets/PhotoCredits-BpWkV1O0.js`: `25.24 kB` (`gzip: 5.54 kB` — lazy-loaded)
- `dist/assets/index-BBlM5Kvu.js`: `1,398.87 kB` (`gzip: 419.24 kB`)
- `dist/assets/html2canvas.esm-CBrSDip1.js`: `201.42 kB` (`gzip: 48.03 kB`)
- `dist/assets/index.es-BWGwFOq4.js`: `150.69 kB` (`gzip: 51.55 kB`)
- `dist/assets/purify.es-CPrKKeqe.js`: `28.07 kB` (`gzip: 10.66 kB`)
