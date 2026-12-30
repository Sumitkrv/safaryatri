# Phase 25 — 24. Known Limitations

1. **External PostgreSQL not yet provisioned:** `DATABASE_URL` absent and `pg` driver adapter not installed; production API intentionally fails closed (`503 DB_NOT_CONFIGURED`) rather than using ephemeral serverless files.
2. **External email & WhatsApp API credentials absent:** Resend & Meta Cloud API adapters degrade honestly to `PENDING` (`PROVIDER_NOT_CONFIGURED`). Click-to-chat (`wa.me`) works immediately.
3. **No Phase 06 or Phase 22 audit folders exist** on disk (code for Hero/search exists; no formal Lighthouse/CrUX baseline exists).
4. **CSR SPA SEO trade-off:** Nested routes render metadata via JS (`SeoManager.jsx`), so non-JS link scrapers read `index.html` homepage OG tags until optional prerendering/Edge injection is added. Unknown routes return HTTP `200` with `noindex` on static SPA catch-all.
5. **Large primary JS bundle (`1.52 MB` raw / `451 kB` gzip):** Includes `jspdf` / catalog data; code-splitting PDF generators & catalog slices would reduce initial parse time.
6. **Build-time dev dependency advisories:** `8` dev-only `npm audit` findings (`3` moderate, `4` high, `1` critical) remain unforced to avoid breaking Vite major upgrades; production bundle has `0`.
7. **Browser & device testing scope:** Live QA executed in Chromium DevTools emulation (`320–1920px`). Firefox, Safari/WebKit, Edge, physical iOS/Android hardware, VoiceOver/NVDA, axe-core, and live authenticated `/admin` browser walkthrough were not executed.
8. **Legacy unrendered source artifacts:** `PartnerLogos.jsx` (0 imports) and legacy unrendered `rating`/`testimonials`/`travelersBooked` fields in `packages.js`/`featuredDestinations.js` await owner archive approval.
9. **Tracked `node_modules/` & `dist/` (`SH-ENG-01`):** Inherited from initial commit `65072c0`; owner approval needed before untracking with `git rm --cached`.
10. **Local vs Deployed Parity:** Latest Phases 01–25 edits sit uncommitted locally and have **NOT** been committed or deployed to `https://safar-hamara-travel.vercel.app/`.
