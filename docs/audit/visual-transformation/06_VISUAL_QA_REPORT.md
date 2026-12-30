# 06. Live Chrome Visual & Functional QA Report

Date: 2026-12-29 · Environment: Local production `dist/` served at `http://127.0.0.1:4173` (via `serve-dist.mjs` respecting `vercel.json` rewrites and `image/avif` MIME types)

## 1. Method & Tooling Disclosure
- Connected live Chrome via `chrome_devtools` MCP across **11 routes** (`/` at `1440×900`, `768×1024`, `390×844`; `/destinations`, `/explore-india`, `/plan-your-trip`, `/packages` at `1440×900` & `390×844`; `/destinations/goa`, `/destinations/andaman`, `/destinations/leh-ladakh`, `/destinations/invalid-slug`, `/contact`, `/photo-credits` at `1440×900`).
- **Tooling constraint:** `mcp_chrome_devtools_evaluate_script` was blocked by a user-configured deny rule. Exact pixel `scrollWidth`, `img.naturalWidth`, and `<picture>.currentSrc` JS queries were substituted with `list_console_messages`, `list_network_requests`, `take_snapshot` (accessibility tree), and full-page visual screenshot inspection.

## 2. QA Pass 1 Findings → Fixes → Final Verified Status

| Finding Caught in QA Pass 1 | Severity | Fix Applied | Final Verified Status |
|---|---|---|---|
| `SafeImage.jsx` default `sizes="... 33vw"` caused 1x desktop (`1440×900`) to pick `-480.avif` even for wide cards and full-width banners | Medium | Default `sizes` updated to `40vw` (`576px` → `-960.avif`); added explicit `sizes="100vw"` on banners (`HomeCtaBand`, `ExploreIndia`, `Destinations`, `Contact`) | **PASS** — `0` `-480.avif` requests on `/`, `/destinations`, `/packages`, `/destinations/andaman` |
| `gallery/peacock` head cropped off & `gallery/pushkar-fair` camel snout clipped | Medium | Re-cropped both `4:3` from raw masters with `--cropOffset` (peacock top-anchored, camel left-anchored) + `object-top`/`object-left` | **PASS** — visually verified full peacock head/crest and full camel head/pom-pom |
| `gallery/hampi-boulders`, `packages/kashmir-valley-tour`, `experiences/backwaters-nature`, `destinations/andaman` duplicated state photos | Medium | Fetched 4 unique Wikimedia Commons photos (`Lotus_Mahal`, `Ancient_Temple,_Gulmarg`, `NohKaLikai_Falls`, `Ross_Island`) | **PASS** — `0` duplicate URLs across 69 Wikimedia Commons entries |
| `/destinations` hero reused `DESTINATION_IMAGE_MAP.udaipur` (triple Lake Pichola on page) | Low | Switched hero to `BANNER_IMAGE_MAP.destinations` (`Udaipur City Palace`) | **PASS** — `destinations-1600.avif` loaded & verified (after fixing missing import caught in Pass 2) |
| `/contact` hero had heavy dark navy overlay and unreadable `.text-gradient` on `"Bespoke Escape"` | High | Replaced hero container with Forest Green (`#0B2722`), courtyard `opacity-60`, Playfair Display Warm Ivory/Champagne Gold headline, Terracotta CTA | **PASS** — courtyard artwork & headline razor-sharp *(below-hero legacy section noted in Report 07)* |
| `/photo-credits` leaked `docs/audit/phase-08` in 30 archive placeholders | High | Promoted 19 verified Wikimedia Commons state credits from Phase 08 register; relabeled 10 legacy states cleanly as `Legacy asset — verification pending` | **PASS** — `0` leaks, exact `85` items (`6` AI + `69` Wikimedia + `10` legacy) |
| Truncated Wikimedia URLs for `states/karnataka` and `states/nagaland` (Pass 2) | Low | Restored full `_(04)_(cropped).jpg` and `_(edit).jpg` filenames in `imageCredits.json` | **PASS** — `0` non-image-ext URLs; verified live on `/photo-credits` |
| Pass 2 P0 regression: `/destinations` threw `ReferenceError: BANNER_IMAGE_MAP is not defined` | **Critical** | Added `BANNER_IMAGE_MAP` to import in `src/pages/Destinations.jsx:24`, rebuilt (`index-BBlM5Kvu.js`) | **PASS** — `0` console errors, `26/26` HTTP `200`, full render confirmed |
| `"8 union territory entry"` grammar typo (3 occurrences) & `Leh-Ladakh` labeled `JAMMU & KASHMIR` | Low/Med | Fixed copy to `"8 union territories"` across `Home.jsx`, `homeContent.js`, `Destinations.jsx`; updated `featuredDestinations.js` to `country: 'Ladakh'` | **PASS** — verified live on `/` and `/destinations` |
| Inaccurate gallery captions (`Sandstone haveli balconies`, `Tea garden harvest`, `Temple gopuram detail`, `Spice market`, `Himalayan dawn`, `Hampi at first light`) | Medium | Tightened captions in `homeContent.js` (`Mehrangarh Fort skyline`, `Munnar misty hills`, `View from Meenakshi Temple`, `Indian culinary spices`, `Kangchenjunga massif`, `Lotus Mahal, Hampi`) + stronger scrim | **PASS** — verified live on `/` |

## 3. Final Verified Route Summary (0 Console Errors, 0 Failed Requests)

| Route | Viewports Tested | Requests (HTTP 200) | Failed | Console Errors | Key Checks |
|---|---|---:|---:|---:|---|
| `/` | `1440×900`, `768×1024`, `390×844` | `43–44` | `0` | `0` | `hero-india-1600.avif` (desktop/tablet), `hero-mobile-1080.avif` (mobile), `home-cta-1600.avif`, all 34 card/gallery images `-960.avif` on 1x desktop, 0 overflow |
| `/destinations` | `1440×900`, `390×844` | `26` (desktop), `24` (mobile) | `0` | `0` | `destinations-1600.avif`, all 12 cards + 3 collections `-960.avif`, `LADAKH` label, `"8 union territories"` |
| `/destinations/goa` | `1440×900` | `14` | `0` | `0` | Hero, sticky subnav, attractions, itinerary, packages |
| `/destinations/andaman` | `1440×900` | `13` | `0` | `0` | Ross Island hero (`andaman-1600.avif`), `Andaman and Nicobar Islands` metadata |
| `/destinations/leh-ladakh` | `1440×900` | `13` | `0` | `0` | Thikse Monastery hero, `Ladakh` UT label |
| `/destinations/invalid-slug` | `1440×900` | `7` | `0` | `0` | Clean Not Found card (not silent fallback) |
| `/explore-india` | `1440×900`, `390×844` | `45` | `0` | `0` | Exact stats `28` / `8` / `140` / `776`, all 36/36 state & UT images HTTP `200` |
| `/plan-your-trip` | `1440×900`, `390×844` | `8–9` | `0` | `0` | 5-step planner stepper & Step 1 state/UT chips render cleanly |
| `/packages` | `1440×900`, `390×844` | `21` (desktop), `19` (mobile) | `0` | `0` | All 10/10 package images (`-960.avif`, Gulmarg verified), honest `"Request a Quote"`, `kerala` search (`3` matches), 2-package side-by-side comparison |
| `/contact` | `1440×900` | `9` | `0` | `0` | Courtyard banner (`contact-1600.avif`), crisp Playfair Display headline & Terracotta CTA |
| `/photo-credits` | `1440×900` | `10` | `0` | `0` | `85` items (`6` AI + `69` Wikimedia + `10` legacy), `0` internal leaks, full `.jpg` links |
