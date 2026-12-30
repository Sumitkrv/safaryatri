# 07. Regression Test Report

Phase 05 — Production build (`dist/`) verified locally (2026-12-29). No real inquiries submitted to Web3Forms, no `wa.me` links opened, not deployed.

## 1. Automated Verification (`npm test` — 36 / 36 Pass)
- `tests/navigation.test.js` (5 new tests):
  - `public/logo-mark.jpg` exists and is `< 30 KB` (`17 KB`).
  - Every link in `PRIMARY_NAV`, `DESTINATION_REGIONS` (all return `>= 1` result), `POPULAR_STATE_LINKS`, `PACKAGE_TIER_LINKS`, `PACKAGE_THEME_LINKS`, and `getFooterSections()` points to a live mounted route & valid catalog item.
  - `getPlanTripHref()` preserves valid city slug (`/destination/jaipur` → `?type=destination&destination=jaipur`) and falls back safely.
  - `getNavActiveId()` tracks nested routes (`/destination/:slug`, `/search` → `'destinations'`).
  - `Navbar.jsx`, `Footer.jsx`, `WhatsAppFloat.jsx`, and `App.jsx` eliminate legacy cyan/`Outfit`/`Inter`, `#` links, and unverified Footer ratings/counts, while shipping `<header>`, `aria-current`, `aria-expanded`, `aria-controls`, `skip-link`, `#main-content`, and `/contact` WhatsApp suppression.
- Preserved suites: `tests/design-system.test.js` (4/4), `tests/catalog.test.js` (8/8), `tests/architecture.test.js` (7/7), `tests/inquiry.test.js` (5/5), `tests/validation.test.js` (7/7).

## 2. Production Build (`npm run build`)
- **Pass** — `2,600` modules transformed in `7.16s`.
- `dist/index.html`: `1.18 kB` (`0.65 kB` gzip)
- `dist/assets/index-B8e1Spv9.css`: `112.00 kB` (`18.87 kB` gzip)
- `dist/assets/index-nK8IpjrZ.js`: `1,204.17 kB` (`364.12 kB` gzip)
- `hero-india-B1fHPYU6.jpg`: `691.13 kB`
- `logo-mark.jpg`: `17 kB` (`192×192` JPEG)
- Chunk warning (`>500 kB`) remains (`SH-PERF-03`).

## 3. Live Chrome QA Summary (`http://127.0.0.1:4173`)
- **Console errors:** `0` (1 pre-existing inner-page DevTools issue: form field missing `id`/`name`).
- **Network status:** `75/75` HTTP `200` (including `/logo-mark.jpg`, `/logo-256.png`, and hero image).
- **Flows verified:**
  - Logo medallion & wordmark rendering (HTTP 200, no square box, no cropped text).
  - Homepage scrim → solid `#0B2722` scroll transition (zero ghosting after Pass 2 fix).
  - Desktop `Destinations` dropdown + `Escape` focus restore + `Rajasthan` → `/explore-india?state=Rajasthan`.
  - Desktop `Tour Packages` dropdown + `Gold Experience` → `/contact?type=package&package=gold-experience` context banner.
  - `/destination/jaipur` solid header, `Destinations` active underline, context-aware `Plan My Trip` CTA.
  - Floating WhatsApp visible on `/`, `/destinations`, `/packages`; **hidden** on `/contact` and on `<1024px` `/explore-india`.
  - `Skip to main content` link appears on `Tab` from top and targets `#main-content`.
  - Direct reload + Back/Forward preserve accurate active nav indicators.
  - Pre-footer & main Footer hierarchy, honest service pillars, zero unverified claims/fake links, mobile accordion expand/collapse.
  - Mobile drawer (`390×844`): accordions expand with real items, `Escape` restores focus, clicking `Kerala` navigates & auto-closes drawer.
  - All 11 target breakpoints (`320`–`1920px`) pass after fixing `1024×768`.

## 4. Verification Limitations
- `evaluate_script` was unavailable in the browser environment, so exact DOM `aria-current="page"` attribute strings and numeric `scrollWidth` were confirmed via screenshots, accessibility tree snapshots, and unit tests (`tests/navigation.test.js`).
- `wa.me` external chat delivery, `tel:`/`mailto:` protocol launches, live Web3Forms delivery (`SH-FORM-01`), and Vercel production routing remain unverified.
- Lint / Type Check not configured (`SH-ENG-02`).
