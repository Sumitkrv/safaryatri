# 04. Homepage Functionality & CTA Verification Report (Phase 07)

Verified across `npm test` (`41/41` pass) and live Chrome QA (`http://127.0.0.1:4173`, local production `dist/`). No real inquiries were submitted to Web3Forms and no external `wa.me`, `tel:`, or `mailto:` links were launched.

## 1. Interactive Flows & CTAs Verified
| Flow / Control | Expected Target / Behavior | Chrome QA Result |
|---|---|---|
| Hero autocomplete (`"jai"`) | Listbox shows Jaipur, Jaisalmer, Ujjain; `ArrowDown` + `Enter` opens `/destination/jaipur` | **PASS** |
| Hero blank submit | Navigates to `/search` | **PASS** |
| Hero multi-match submit (`"goa"`) | Navigates to `/search?destination=goa` (3 results: North Goa, South Goa, Old Goa) | **PASS** |
| Hero `Explore All States` | Navigates to `/explore-india` | **PASS** (live route verified) |
| Hero `View Packages` | Navigates to `/packages` | **PASS** (live route verified) |
| Destination card (`Explore Kerala`) | Opens `/explore-india?state=Kerala` (`State 09 of 29`, 6 cities, 34 places) | **PASS** |
| Region card (`Central India`) | Opens `/explore-india?state=Madhya%20Pradesh` (`State 06 of 29`, 8 cities, 44 places) | **PASS** |
| Islands highlight (`View Islands`) | Opens `/destinations?region=Islands` (`1 Destinations Found: Andaman`) | **PASS** |
| Region state chips (`Punjab`, `Maharashtra`, etc.) | Link directly to `/explore-india?state=...` | **PASS** (`tests/homepage.test.js`) |
| Package CTA (`Royal Rajasthan Circuit`) | Opens `/contact?type=package&package=royal-rajasthan-circuit` with pre-filled context banner (`7 Days / 6 Nights`, `Rajasthan`, `Heritage & Culture Tour`) | **PASS** (not submitted) |
| Package CTA (`Kerala Backwater Bliss`, `Goa Beach Escape`) | Resolve to valid `package` inquiries (`unknown: false`) | **PASS** (`tests/homepage.test.js`) |
| Experience tile (`Heritage & Culture`) | Opens `/destinations?style=Heritage` (`2 Destinations Found: Agra, Jaipur`) | **PASS** |
| Experience tiles (`Mountain Adventures`, `Spiritual Journeys`, etc.) | Resolve to valid filtered destinations, states, or custom themes | **PASS** (`tests/homepage.test.js`) |
| Gallery lightbox | Click opens `1 / 6 · Amber Fort, Jaipur`; `ArrowRight` → `2 / 6 · Taj Mahal, Agra`; `Escape` closes cleanly | **PASS** |
| FAQ Accordion | Q1 open by default; clicking Q2 expands Q2 and collapses Q1 | **PASS** |
| Final CTA band (`HomeCtaBand`) | Only **one** dark Forest Green conversion band on `/`; inner pages (`/destination/jaipur`, `/search`, `/explore-india`, `/destinations`, `/contact`) retain Footer's `"Your next journey starts here."` band | **PASS** |

## 2. Automated Unit Tests (`npm test` — 41 / 41 Pass)
- `tests/homepage.test.js` (**5 new tests**): zero legacy cyan/sky/`Outfit`/`Inter`, zero `#` links, zero fabricated trust/testimonial artifacts, single `<h1>` + combobox/listbox in `Hero.jsx`, live resolution and non-empty results for all region/island/package/experience/gallery links, zero unverified refund/insurance/pricing claims, and `showPreFooter` invariant.
- Preserved suites: `tests/design-system.test.js` (4/4), `tests/catalog.test.js` (8/8), `tests/architecture.test.js` (7/7), `tests/inquiry.test.js` (5/5), `tests/navigation.test.js` (5/5), `tests/validation.test.js` (7/7).

## 3. Console & Network Results
- **`/` (Passes 1, 2 & 3):** `0` console errors, `0` warnings, `0` DevTools issues · `30 / 30` HTTP `200` network requests on Pass 2 (29/29 on Pass 1).
- **Navigated inner routes (`/destination/jaipur`, `/search`, `/explore-india`, `/destinations`, `/contact`):** `0` console errors. (Pre-existing DevTools info issues noted on legacy inner-page forms in `/explore-india` and `/destinations`.)

## 4. Verification Limitations
- Live Web3Forms email delivery (`SH-FORM-01`), external `wa.me`/`tel:`/`mailto:` launches, and Vercel production preview routing were not executed.
- Lint / Type Check not configured in project (`SH-ENG-02`).
