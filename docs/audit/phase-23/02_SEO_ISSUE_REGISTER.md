# Phase 23 — 02. SEO Issue Register

| ID | Area | Severity | Issue Found | Resolution | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| SEO-01 | `public/sitemap.xml` | High | Missing XML sitemap | Added `scripts/generate-sitemap.mjs` (`npm run generate:sitemap`), generated `30` canonical URLs | Fixed |
| SEO-02 | `public/robots.txt` | High | Missing `robots.txt` | Created allowing `/` while disallowing `/admin`, `/admin/`, `/api/` + linking sitemap | Fixed |
| SEO-03 | `vercel.json` | Medium | SPA rewrite regex did not explicitly exclude `sitemap.xml` & `robots.txt` | Added `sitemap\.xml|robots\.txt` negative lookahead | Fixed |
| SEO-04 | `index.html` | High | Missing `<link rel="canonical">`, `og:url`, `og:site_name`, `twitter:title`, `twitter:description`, `robots`, static JSON-LD | Added all missing tags + static `Organization`/`TravelAgency` & `WebSite` JSON-LD | Fixed |
| SEO-05 | Global Route Metadata | High | Static routes (`/`, `/destinations`, `/explore-india`, `/plan-your-trip`, `/packages`, `/about`, `/faqs`, `/contact`) lacked centralized canonical, OG, Twitter & robots management | Created `src/config/seo.js` + `src/components/SeoManager.jsx` mounted in `App.jsx` | Fixed |
| SEO-06 | Private & Draft Index Control | High | `/admin`, `/admin/login`, `/search`, `/inquiry*`, `/photo-credits`, and 6 draft legal policy pages lacked explicit `noindex` tags | Applied `noindex, nofollow` on `/admin*` and `noindex, follow` on utility/inquiry/draft legal routes | Fixed |
| SEO-07 | Structured Data | High | Zero JSON-LD (`Organization`, `TravelAgency`, `WebSite`, `BreadcrumbList`, `TouristDestination`, `TouristTrip`, `FAQPage`) | Created `src/domain/structuredData.js` & wired to `index.html`, `SeoManager`, `DestinationDetailPage`, `PackageDetailPage` | Fixed |
| SEO-08 | Duplicated DOM Head Logic | Low | `DestinationDetailPage.jsx` & `PackageDetailPage.jsx` duplicated `setMetaTag` & `setCanonicalLink` | Consolidated into `src/utils/seoDom.js` | Fixed |
| SEO-09 | Privacy-Safe Analytics | Medium | No centralized conversion/event tracking scaffold | Added `src/services/analyticsService.js` (PII stripper, zero fake IDs, inert until configured) | Fixed |
| SEO-10 | CSR Social Scrapers / Soft-404 | Medium | Non-JS crawlers (e.g. WhatsApp previews) receive `index.html` tags on nested routes; unknown paths return HTTP `200` with `noindex` | Documented honestly; static prerendering / Edge middleware recommended post-launch | Deferred |
| SEO-11 | Phase 22 Gap | Info | User sequence moved from Phase 21 directly to Phase 23 (no `docs/audit/phase-22/` folder exists) | Disclosed transparently; Core Web Vitals/mobile parity checks referenced from Phases 08/21 | Noted |
