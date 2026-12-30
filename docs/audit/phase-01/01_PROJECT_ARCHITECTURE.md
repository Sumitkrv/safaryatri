# 01. Project architecture

Audit date: 2026-12-29 · Baseline commit `65072c04798118c60af224075766439fef29d05d` (branch `main`, clean tree at start).

## Summary

A client-only single-page application. There is no backend, database, authentication, CMS or environment configuration. All travel content is hardcoded in JavaScript. The only dynamic integration is a browser-side form post to Web3Forms.

```
Browser ── Vercel static hosting ── index.html + JS/CSS bundle
   ├── inquiry forms ──► api.web3forms.com ──► (email inbox, unverified)
   ├── images ──► images.unsplash.com
   ├── videos ──► assets.mixkit.co (currently 403)
   ├── fonts ──► Google Fonts
   └── links ──► wa.me, tel:, mailto:
```

## Stack

| Layer | Technology |
|---|---|
| Language | JavaScript (JSX). No TypeScript |
| UI | React 19.2.7 |
| Build | Vite 5.4.21, `@vitejs/plugin-react` |
| Routing | react-router-dom 7.17.0 (`BrowserRouter`) |
| Styling | Tailwind CSS 4.3.0 via `@tailwindcss/postcss`, plus `src/index.css` and inline styles |
| Animation | framer-motion 12.40.0, CSS keyframes |
| Icons | lucide-react 1.17.0, some inline SVG |
| PDF | jsPDF 4.2.1, jspdf-autotable 5.0.8 |
| Package manager | npm 10.8.2 on Node 20.20.2 |
| Fonts | Inter and Outfit |
| Hosting | Vercel (static). No `vercel.json` in the repository |

## Routes (`src/App.jsx`)

| Route | Page | Notes |
|---|---|---|
| `/` | `pages/Home.jsx` | |
| `/destinations` | `pages/Destinations.jsx` | 12 hardcoded destinations, grid and map views |
| `/explore-india` | `pages/ExploreIndia.jsx` | State, city, attraction drill-down and inquiry; `?book=true` |
| `/packages` | `pages/Packages.jsx` | 3 packages, comparison table |
| `/contact` | `pages/Contact.jsx` | 3-step form |
| `/destination/:slug` | `pages/DestinationPage.jsx` | City page with attraction picker and inquiry |
| `/search` | `pages/SearchResults.jsx` | No UI currently leads here |
| (any other) | none | Renders an empty page |

## Folders

```
index.html            static head (title, description, fonts)
src/main.jsx          StrictMode + BrowserRouter
src/App.jsx           routes, Navbar, Footer
src/components/       Navbar, Footer, Hero, PartnerLogos, ScrollToTop
src/pages/            7 pages
src/data/             indiaDestinations.js (29 "states", 127 cities, 732 places)
src/utils/            searchDestinations.js, generatePDF.js
src/assets/           hero-india.png (2.8 MB)
public/               logo.png (360 KB)
dist/, node_modules/  committed to Git (see SH-ENG-01)
rename.py, reorder.py, reorder.js, PROJECT_NOTES.txt   stale
```

Tracked files: 12,605, of which 12,566 are `node_modules`. No `.gitignore`, `README`, tests, lint or type configuration, or CI.

## State and data

- **State:** local `useState` in each page. No shared store. Inquiry selections are lost on navigation or reload.
- **Browser storage:** `localStorage` keys `safaryatri_wishlist` and `safaryatri_package_wishlist`.
- **Data sources (not connected to each other):** arrays inside `Home.jsx`, `Destinations.jsx`, `Packages.jsx`, `Contact.jsx`; an image map inside `ExploreIndia.jsx`; `src/data/indiaDestinations.js`.

Data model of the main dataset:

```
State { state, nickname, icon, gradient, image, description,
        cities: [{ name, type, places: [{ name, desc, type }] }] }
```

There are no IDs; places are identified by name (cause of SH-EXP-02). There is no state / union-territory field.

## API and configuration

| Item | Finding |
|---|---|
| Internal API | None |
| External write API | `POST https://api.web3forms.com/submit` from 3 files |
| Keys | One public access key hardcoded in 3 places (value deliberately not reproduced) |
| Environment variables | None |
| Dev / staging / production differences | None in code |
| Build | `vite build` to `dist/`. Scripts: `dev`, `build`, `preview` |
| Auth, payments, analytics, email service | None |

## Commands

```
npm ci
npm run dev       # development server
npm run build     # production build
npm run preview   # serve the build
```

Run these in a copy of the repository if `node_modules` and `dist` must stay untouched, because both are tracked.

## Coupling to note before any redesign

- Brand colour `#00CFC8` and slate values are hardcoded across components, pages, `index.css` and PDF output (see 04).
- Page components are 800 to 1,400 lines and mix data, logic and markup.
- Inquiry form logic is implemented three times with different behaviour.
