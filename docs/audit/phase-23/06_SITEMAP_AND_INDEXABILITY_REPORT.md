# Phase 23 — 06. Sitemap & Indexability Report

- **Generator Script:** `scripts/generate-sitemap.mjs` (`npm run generate:sitemap`)
- **Generated File:** `public/sitemap.xml` (copied to `dist/sitemap.xml` at build time)
- **Total Indexable URLs:** **`30`** (`8` static/institutional + `12` featured destinations + `10` unique packages)
- **`lastmod` Policy:** Deterministic constant `SITEMAP_LASTMOD = '2026-12-29'` (updated only on real content changes — never dynamic runtime timestamps).
- **Explicitly Excluded from Sitemap:** `/admin`, `/admin/login`, `/api/*`, `/inquiry*`, `/search`, legacy `/destination/:slug` duplicates, `/photo-credits`, and the 6 unapproved legal policy drafts (`noindex, follow`).
- **`public/robots.txt`:**
  - `Allow: /`
  - `Disallow: /admin`, `/admin/`, `/api/`
  - `Sitemap: https://safar-hamara-travel.vercel.app/sitemap.xml`
  - *(Note: `robots.txt` is NOT a security boundary; `/admin*` and `/api/admin/*` are enforced by Phase 18 HttpOnly session auth + RBAC.)*
- **`vercel.json`:** Updated negative lookahead to exclude `sitemap\.xml|robots\.txt` alongside `assets/|api/|images/`.
