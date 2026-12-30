# 01. Complete Image Inventory — Website-Wide Visual Transformation

Date: 2026-12-29 · Project: Safar Hamara Travel Agency (`https://safar-hamara-travel.vercel.app/`)

## 1. Recursive Source & Runtime Scan

| Metric | Count | Details |
|---|---:|---|
| Source files scanned (`src/` + `index.html`) | `106` | `.js`, `.jsx`, `.css`, `.json`, `.html` |
| `<img` / `<SafeImage` render sites | `37` | All routed through `src/data/imageManifest.js` + `src/components/SafeImage.jsx` |
| `<picture>` elements | `4` | `Hero.jsx`, `SafeImage.jsx`, and responsive variants |
| CSS `background-image: url(...)` | `0` | All backgrounds use semantic JSX `<SafeImage>` layers |
| External hotlinked image URLs (`images.unsplash.com`, `mixkit.co`) | `0` | Verified automatically by `tests/assets.test.js` |
| External `.jpg`/`.png` strings in source | `41` | Only Wikimedia Commons attribution page links in `src/data/imageCredits.json` (plus `og:image` / `twitter:image` canonical meta URLs in `index.html` pointing to our own Vercel domain) |

## 2. Final Self-Hosted Asset Inventory (`public/images/`)

| Folder | Logical Slots | Files | Extensions | Total Bytes | Total MB | Status |
|---|---:|---:|---|---:|---:|---|
| `hero/` | `2` | `6` | `avif` (5) + `jpg` (1) | `548,629` | `0.52 MB` | Active — AI Editorial (`hero-india`, `hero-mobile`) |
| `social/` | `1` | `1` | `jpg` (1) | `192,272` | `0.18 MB` | Active — Open Graph `1200×630` derived from `hero-india` |
| `banners/` | `7` | `28` | `avif` (21) + `jpg` (7) | `3,726,672` | `3.55 MB` | Active — 4 AI Editorial + 3 Wikimedia Commons |
| `states/` | `36` | `144` | `avif` (108) + `jpg` (36) | `16,663,441` | `15.89 MB` | Active — All **28 States + 8 Union Territories** |
| `cities/` | `9` | `36` | `avif` (27) + `jpg` (9) | `5,100,659` | `4.86 MB` | Active — 9 featured city photographs |
| `destinations/` | `9` | `36` | `avif` (27) + `jpg` (9) | `4,304,740` | `4.11 MB` | `3` active (`goa`, `kerala`, `andaman`) + `6` legacy retained files (see Report 07) |
| `experiences/` | `6` | `24` | `avif` (18) + `jpg` (6) | `3,641,610` | `3.47 MB` | Active — 6 homepage travel experience tiles |
| `packages/` | `10` | `40` | `avif` (30) + `jpg` (10) | `4,925,966` | `4.70 MB` | Active — All 10 canonical tour packages |
| `gallery/` | `12` | `48` | `avif` (36) + `jpg` (12) | `7,643,650` | `7.29 MB` | Active — 12 homepage bento gallery + lightbox items |
| **Total `public/images/`** | **`92`** | **`363`** | **`272` `.avif` + `91` `.jpg`** | **`46,747,639`** | **`44.58 MB`** | **85 active credited slots + `social/og-1200x630.jpg` + 6 legacy unused files** |

## 3. Additional Brand & Retained Repository Files

| Path | Size | Role |
|---|---:|---|
| `public/logo-mark.jpg` | `17,820 B` | Circular navbar & footer emblem |
| `public/logo-256.png` | `17,291 B` | Favicon / icon asset |
| `public/logo.png` | `365,496 B` | Original owner logo master (retained untouched) |
| `src/assets/hero-india.jpg` | `691,125 B` | Pre-existing hero master retained on disk (not bundled in `dist/`) |
| `src/assets/hero-india.png` | `2,901,812 B` | Pre-existing hero PNG master retained on disk (not bundled in `dist/`) |

## 4. Legacy Unreferenced Files on Disk (`destinations/`)
Six Phase 08 files remain under `public/images/destinations/` (`darjeeling`, `hawa-mahal`, `leh-ladakh`, `rishikesh`, `udaipur`, `varanasi`) because active mappings in `src/data/imageManifest.js` resolve those cities from `public/images/cities/`. They are retained conservatively (no destructive deletions) and documented in [07_REMAINING_ASSET_LIMITATIONS.md](./07_REMAINING_ASSET_LIMITATIONS.md).
