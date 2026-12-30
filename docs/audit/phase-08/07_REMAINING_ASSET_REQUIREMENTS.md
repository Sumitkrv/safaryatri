# 07. Remaining Asset & Licensing Requirements (Phase 08)

## 1. Per-Attraction & Secondary City Photos (Not Prepared)
- The catalog lists **127 cities** and **732 tourist attractions** (`src/data/indiaDestinations.js`).
- **Scope Honesty:** Phase 08 prepared **36 unique landmark photos + 1 hero collage** (`29/29` states & UT entry, `12/12` featured destinations, `10/10` package records, `6/6` gallery tiles, `6/6` experience tiles). Individual photos for all `732` attractions were **not** downloaded or generated — `DestinationPage.jsx` continues to show each city's canonical state photograph or clean editorial category cards rather than misleading fictional monument renders.

## 2. Optional Visual Upgrades Recommended
- **Manali (`featuredDestinations.js`):** Currently shares the Uttarakhand snowy mountain ridge photo; consider commissioning/sourcing a dedicated Solang Valley or Rohtang Pass photograph.
- **Portrait monument framing:** `telangana` (`Charminar`, `679×960`), `bihar` (`Mahabodhi Temple`, `720×960`), `mizoram` (`Vantawng Falls`, `668×960`), `rajasthan` (`Amber Fort`, `540×960`), `punjab` (`Golden Temple`, `640×960`), `uttarakhand` (`720×960`), and `maharashtra` (`720×960`) are vertical aspect ratios; confirm framing inside landscape cards during Chrome QA (`06_VISUAL_QUALITY_REPORT.md`) or swap in dedicated horizontal photos if desired.
- **Missing Union Territories in `indiaDestinations.js`:** Ladakh (separate from J&K), Delhi, Puducherry, Lakshadweep, Chandigarh, and Dadra & Nagar Haveli / Daman & Diu are not yet separate entries in `indiaDestinations.js` (data schema task, not Phase 08).
- **Text-free master hero photograph:** `hero-india.jpg` contains baked-in `"Incredible INDIA"` lettering (handled cleanly via Phase 07's split hero layout). Commission a clean text-free panoramic photograph if a full-bleed overlaid hero is desired later.
- **Transparent vector logo master:** `public/logo.png` and `public/logo-256.png` are solid-white JPEGs misnamed `.png`; request authentic SVG/transparent PNG from owner.
- **Unused large legacy files:** `src/assets/hero-india.png` (`2.9 MB`) and `src/assets/hero-india.jpg` (`675 KB`) remain on disk (neither ships in `dist/` now); safe to archive/remove once owner confirms master backup exists.

## 3. Licensing & Attribution Action Required Before Public Launch
- **CC BY / CC BY-SA assets (26 Wikimedia Commons photos):** Publish a compact Photo Credits section/page displaying author, license, and Commons link for every CC-licensed image recorded in `02_ASSET_SOURCE_AND_LICENSE_REGISTER.md`.
- **10 Pre-existing Unsplash URLs downloaded locally:** Original photographer names were not stored in the base repo; owner should confirm Unsplash license/attribution records.
- **Contact Page Testimonials:** Copy still mentions Santorini/Swiss Alps (`Karan & Shruti`, `Amanda Sterling`) — stock portraits are removed (replaced with neutral initials `K`/`A`), and the fabricated reviews themselves should be removed during the Contact page redesign phase.
