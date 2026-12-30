# Phase 23 — 10. Google Search Console Setup Instructions

**Current Status:** **Not connected / not verified** (no GSC credentials or HTML verification token exist in the workspace). Zero indexing claims are made.

## Owner Verification Steps (Post-Deployment)

1. Open Google Search Console (`https://search.google.com/search-console/`).
2. Add property:
   - **Recommended:** Domain property (if custom domain purchased) via DNS `TXT` record, **OR**
   - **Current Vercel host:** URL-prefix property `https://safar-hamara-travel.vercel.app/`.
3. Verification options for URL-prefix:
   - HTML meta tag (`<meta name="google-site-verification" content="<REAL_TOKEN>" />`) added to `index.html`, **OR**
   - Upload the real verification HTML file to `public/`.
4. Once verified, open **Sitemaps** and submit: `https://safar-hamara-travel.vercel.app/sitemap.xml`.
5. Run **URL Inspection** on `/`, `/destinations/jaipur`, `/packages/gold-experience`, and `/about` to verify rendered DOM, canonicals, and mobile usability.
6. Monitor **Pages / Indexing** exclusions to ensure `/admin*`, `/search`, `/inquiry*`, and draft legal pages remain unindexed while all `30` sitemap URLs become eligible.
