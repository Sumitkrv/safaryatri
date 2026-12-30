# Phase 11 — Destination Route Matrix

## 1. Coexisting Route Architecture
| Pattern | Component | Purpose | Vercel SPA Support |
| --- | --- | --- | --- |
| `/destinations` | `src/pages/Destinations.jsx` | Discovery listing, search combobox, multi-filter, map view | Yes (`vercel.json` rewrite) |
| `/destinations/:slug` | `src/pages/DestinationDetailPage.jsx` | **NEW (Phase 11)** — Editorial destination detail experience | Yes (`vercel.json` rewrite) |
| `/destination/:slug` | `src/pages/DestinationPage.jsx` | **Preserved** legacy city attraction planner | Yes (`vercel.json` rewrite) |
| `/destinations/unknown-slug` | `DestinationDetailPage.jsx` (Not Found branch) | Branded 404 UI + `<meta name="robots" content="noindex">` + recovery links | Yes |

`vercel.json` rewrites non-`/assets/` requests to `/index.html`, ensuring direct URL access, deep links, and browser refreshes work across all `/destinations/:slug` routes.

## 2. Coverage Summary
- **12 Featured Destinations** (`src/data/featuredDestinations.js`)
- **29 State / Union Territory Entries** (`src/data/indiaDestinations.js`: 28 States + 1 UT entry `Jammu & Kashmir`, which currently nests `Leh-Ladakh`)
- **127 Cities** (`src/data/indiaDestinations.js`)
- **6 Verified Slug Aliases** (`SLUG_ALIASES` in `src/domain/destinationDetail.js`)

## 3. Featured Destination Matrix
| Destination | Route | Kind | State / UT Link | Attractions Scope | Season Calendar | Transport Guide | WGS84 Map | Related Packages (by `destinationIds`) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Manali | `/destinations/manali` | destination | Himachal Pradesh | City (`manali`) | Mar – Jun | Yes | Yes | 0 (custom-trip callout) |
| Goa | `/destinations/goa` | destination | Goa | State (`goa`) | Oct – Mar | Yes | Yes | 3 (`silver-getaway`, `platinum-journey`, `goa-beach-escape`) |
| Jaipur | `/destinations/jaipur` | destination | Rajasthan | City (`jaipur`) | Oct – Mar | Yes | Yes | 2 (`gold-experience`, `royal-rajasthan-circuit`) |
| Rishikesh | `/destinations/rishikesh` | destination | Uttarakhand | City (`rishikesh`) | Sep – Jun | Yes | Yes | 1 (`himalayan-adventure-trek` via `state:uttarakhand`)* |
| Kerala | `/destinations/kerala` | destination | Kerala | State (`kerala`) | Sep – Mar | Yes | Yes | 3 (`kerala-backwater-bliss`, `platinum-journey`, `kerala-backwater-luxury-escape`) |
| Leh-Ladakh | `/destinations/leh-ladakh` | destination | Jammu & Kashmir | City (`leh-ladakh`) | Jun – Sep | Yes | Yes | 2 (`platinum-journey`, `kashmir-valley-tour` via `state:jammu-kashmir`) |
| Varanasi | `/destinations/varanasi` | destination | Uttar Pradesh | City (`varanasi-banaras` via alias) | Oct – Mar | Yes | Yes | 2 (`platinum-journey`, `varanasi-spiritual-journey`) |
| Shimla | `/destinations/shimla` | destination | Himachal Pradesh | City (`shimla`) | Mar – Jun | Yes | Yes | 0 (custom-trip callout) |
| Udaipur | `/destinations/udaipur` | destination | Rajasthan | City (`udaipur`) | Oct – Mar | Yes | Yes | 2 (`gold-experience`, `royal-rajasthan-circuit`) |
| Agra | `/destinations/agra` | destination | Uttar Pradesh | City (`agra`) | Oct – Mar | Yes | Yes | 1 (`platinum-journey` via `state:uttar-pradesh`) |
| Darjeeling | `/destinations/darjeeling` | destination | West Bengal | City (`darjeeling`) | Mar – Jun | Yes | Yes | 0 (custom-trip callout) |
| Andaman | `/destinations/andaman` | destination | Andaman & Nicobar (not in `indiaDestinations.js`) | None (omitted cleanly) | Oct – May | Yes | Yes | 0 (custom-trip callout) |

*\*Exact runtime counts for packages with `state:*` links reflect `getRelatedPackages` matching `record.canonicalId`, `record.stateId`, `record.cityId`, or `destinationLabel` / `destination`.*

## 4. Slug Aliases
| Input Slug | Resolves To | Entity |
| --- | --- | --- |
| `kashmir` | `jammu-kashmir` | Union Territory entry (`Jammu & Kashmir`) |
| `varanasi` | `varanasi-banaras` | Featured destination `Varanasi` / city `Varanasi (Banaras)` |
| `banaras` | `varanasi-banaras` | City `Varanasi (Banaras)` |
| `kashi` | `varanasi-banaras` | City `Varanasi (Banaras)` |
| `leh` | `leh-ladakh` | Featured destination / city `Leh-Ladakh` |
| `ladakh` | `leh-ladakh` | Featured destination / city `Leh-Ladakh` |

## 5. Entry Points Wired vs Deferred
- **Wired in Phase 11:**
  - `src/components/destinations/destinationHelpers.js` (`getDestinationExploreHref` → `/destinations/:slug`, label `'Explore Destination'`), which automatically updates:
    - `DestinationCard.jsx`
    - `FEATURED_ESCAPE` (`Udaipur Royal Escape`)
    - `DestinationMapView.jsx` pin popup CTA
    - `SavedDestinationsDrawer.jsx`
    - `Destinations.jsx` combobox `destination` suggestions
  - `src/pages/Destinations.jsx` `handleSelectSuggestion` (`state`, `city`, and `attraction` suggestions navigate via `buildDestinationPageUrl`).
- **Deferred (left untouched due to active concurrent `19:23` external edits):**
  - `src/pages/Home.jsx` and `src/data/homeContent.js` destination cards were NOT edited in Phase 11 to avoid clobbering concurrent changes. Wire to `buildDestinationPageUrl` once the concurrent edit resolves.
