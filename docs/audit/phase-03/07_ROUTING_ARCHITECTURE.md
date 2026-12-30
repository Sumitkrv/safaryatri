# 07. Routing Architecture

Centralized in `src/config/routes.js`, enforced by `src/App.jsx`, and supported on Vercel by `vercel.json`.

## 1. Live Routes (Mounted & Preserved)

| Constant | Path | Page | Query Parameters | Notes |
|---|---|---|---|---|
| `ROUTES.HOME` | `/` | `Home` | — | Landing page |
| `ROUTES.DESTINATIONS` | `/destinations` | `Destinations` | `q`, `region`, `style`, `duration`, `sort`, `view` | Shareable filter/map state |
| `ROUTES.EXPLORE_INDIA` | `/explore-india` | `ExploreIndia` | `state`, `book` | State deep-link & repeat booking trigger |
| `ROUTES.PACKAGES` | `/packages` | `Packages` | — | Tier cards, comparison table, itineraries |
| `ROUTES.CONTACT` | `/contact` | `Contact` | `type`, `package`, `destination`, `theme` | Trusted catalog lookup |
| `ROUTES.DESTINATION_DETAIL` | `/destination/:slug` | `DestinationPage` | `date`, `guests` | Dynamic `document.title`; `noindex` on invalid slug |
| `ROUTES.SEARCH` | `/search` | `SearchResults` | `destination`, `date`, `guests` | Instant local search |
| Catch-all | `*` | `NotFound` | — | Branded 404 page; `noindex` meta; no redirect |

## 2. Planned Future Routes (Architectural Proposal — NOT Mounted)

Defined in `PLANNED_ROUTES` inside `src/config/routes.js` only as constants. None are mounted as unfinished public pages:

| Constant | Proposed Path | Purpose | Backward Compatibility Strategy |
|---|---|---|---|
| `DESTINATION_LIST_ITEM` | `/destinations/:slug` | SEO destination detail page | Keep `/destination/:slug` redirecting or aliased |
| `EXPLORE_STATE` | `/explore-india/:stateSlug` | Dedicated state travel guide | Support `?state=` → redirect to `:stateSlug` |
| `EXPLORE_CITY` | `/explore-india/:stateSlug/:citySlug` | Dedicated city guide | Keep `/destination/:slug` working |
| `PACKAGE_DETAIL` | `/packages/:slug` | Individual package detail & inquiry | Keep `/contact?type=package&package=:slug` working |
| `ABOUT` | `/about` | Verified agency story | Add only once owner supplies copy |
| `PRIVACY` | `/privacy-policy` | Legal privacy notice (`SH-TRUST-05`) | Add once approved by owner/counsel |
| `TERMS` | `/terms-of-service` | Booking & refund terms | Add once approved by owner/counsel |

## 3. URL Builders (`src/config/routes.js`)

All internal navigation helpers encode slugs and parameters safely:
- `buildExploreStateUrl(stateName)`
- `buildDestinationDetailUrl(slug, { date, guests })`
- `buildSearchUrl({ destination, date, guests })`
- `buildContactUrl({ type, packageSlug, destinationSlug, themeSlug })`

## 4. Vercel Rewrite Configuration

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [{ "source": "/((?!assets/).*)", "destination": "/index.html" }]
}
```

Verified locally with `serve-dist.mjs` (honoring `vercel.json` rules):
- All 8 application routes and `/no-such-page?x=1` return HTTP `200` serving `index.html`.
- `/logo-256.png` returns HTTP `200`.
- `/assets/nonexistent.js` returns HTTP `404` (does not return `index.html`).

**Limitation:** Still unverified on an actual Vercel preview deployment (no deployment authorization given in Phase 03).

## 5. Error & Recovery Behavior

- Route-level `ErrorBoundary` in `src/App.jsx` is keyed by `pathname` so crashing one page never traps other routes; reset now uses SPA `<Link to={ROUTES.HOME}>` alongside Reload.
- Invalid `:slug` on `/destination/:slug` renders a dedicated not-found state with popular working destination links and `meta[name="robots"][content="noindex"]`.
- Unknown routes render `NotFound.jsx` with `document.title = 'Page not found | Safar Hamara'` and `noindex` (HTTP 200 soft-404, expected for static SPA hosting).
