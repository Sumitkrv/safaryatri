# Phase 11 — SEO & Accessibility Report

## 1. Dynamic SEO Implementation
`buildDestinationSeo(model, BUSINESS.websiteUrl)` updates document metadata via `useEffect` in `DestinationDetailPage.jsx`, restoring previous tags on unmount:

| Tag | Valid Destination | Invalid / Unknown Slug |
| --- | --- | --- |
| `<title>` | `{Name}, {State} Travel Guide \| Safar Hamara` | `Destination Not Found \| Safar Hamara` |
| `meta[name="description"]` | Real description (truncated cleanly at 155 chars) | Generic not-found guidance |
| `link[rel="canonical"]` | `{websiteUrl}/destinations/{canonicalSlug}` | Not set (omitted) |
| `meta[property="og:title"]` | Matches `<title>` | Matches `<title>` |
| `meta[property="og:description"]` | Matches description | Generic summary |
| `meta[property="og:image"]` | Absolute URL of hero photo | Absolute URL of `/images/hero/hero-india-1280.jpg` |
| `meta[name="robots"]` | Normal indexing | `noindex` |

- Aliases (e.g., `/destinations/kashmir`) canonicalize to their canonical slug (`/destinations/jammu-kashmir`), preventing duplicate-content confusion.
- Automated checks confirm valid SEO output and `noindex: true` on `null` (`tests/destination-detail.test.js`).

> Note: Dynamic `<head>` tags are applied client-side in React SPA mode; crawlers that do not execute JS receive the static `index.html` defaults until SSR/prerendering is added in a future phase.

## 2. Accessibility Audit (Source Level)
- **Single `<h1>` per rendered view:** `DestinationDetailPage.jsx` contains two mutually exclusive branches (not-found vs detail), each rendering exactly one `<h1>`.
- **Semantic landmarks & navigation:**
  - `<nav aria-label="Breadcrumb">` with `aria-current="page"`.
  - `<nav aria-label="Destination sections">` with `aria-current="location"` on the active section button.
  - `<aside aria-label="Plan your trip to {name}">` for desktop inquiry panel.
  - `<dl>/<dt>/<dd>` for quick facts; `<ol>` for itinerary days; `<figure>/<figcaption>` for gallery items.
- **Interactive controls & focus management:**
  - Favorite toggle uses `aria-pressed` and descriptive `aria-label`.
  - Attraction Add/Added toggle uses `aria-pressed`.
  - Category filter chips wrapped in `role="group" aria-label="Filter attractions by category"`.
  - Season calendar cells include `sr-only` text (`— recommended` / `— off-peak or weather-dependent`) so suitability is never conveyed by color alone.
  - Gallery images open an accessible `<Modal>` (`useDialog`: Escape close, focus trap, backdrop click) via `<button>` controls (never nested interactive elements).
  - Visible focus indicators (`focus-visible:outline-2 focus-visible:outline-offset-2`).
- **Contrast:** Uses Phase 04 high-contrast pairings (`#172822` on `#F8F5EF`/`#FFFDFA`, `#F8F5EF`/`#E7BE7B` on `#123D36`/`#0B2722`, `#983E25` terracotta text on light ivory).
- **Decorative images & icons:** Background hero image and decorative `lucide-react` icons set `alt=""` / `aria-hidden="true"`.

## 3. Deferred Live Checks
Lighthouse Accessibility/SEO scores and keyboard tab-order walkthrough require a passing production build (currently blocked by missing `src/data/imageKeys.js`).
