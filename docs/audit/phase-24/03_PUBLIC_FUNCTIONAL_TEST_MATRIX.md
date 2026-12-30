# Phase 24 — 03. Public Functional Test Matrix

| Feature / Page | Verification Method | Status |
| :--- | :--- | :--- |
| `/` (Home, Hero H1, autocomplete search, regions, packages, gallery lightbox, FAQs) | Automated tests (`homepage.test.js`, `navigation.test.js`) + Phase 21 live Chrome (`390px`, `1024px`) | PASS |
| `/destinations` (search, multi-filter, sort, URL state, wishlist, map view) | Automated tests (`destinations.test.js`, `discovery.test.js`) + Phase 21 live Chrome (`768px`) | PASS |
| `/destinations/:slug` (`12` canonical + state/city aliases + unknown slug handling) | Automated tests (`destination-detail.test.js`, `seo-phase23.test.js`) | PASS |
| `/explore-india` (28 States + 8 UTs, cities, attractions, PDF guide) | Automated tests (`explore-india.test.js`, `data-integrity.test.js`) | PASS |
| `/plan-your-trip` (multi-city, day-wise reorder, warnings, draft sanitization, PDF) | Automated tests (`itinerary-builder.test.js`) + Phase 21 live Chrome (`1024px`) | PASS |
| `/packages` (deduped 10 records, filter/sort/comparison max 3) | Automated tests (`packages.test.js`) + Phase 21 live Chrome (`768px`) | PASS |
| `/packages/:slug` (`10` unique detail pages, itinerary, PDF, non-PII handoff) | Automated tests (`package-detail.test.js`) + Phase 21 live Chrome (`1440px`, `1920px`) | PASS |
| `/contact` & `/inquiry*` (5 inquiry types, 5 steps, phone/email/date validation, Web3Forms/API dual mode) | Automated tests (`unified-inquiry.test.js`, `validation.test.js`, `inquiry.test.js`) + Phase 20/21 live Chrome | PASS |
| `/about`, `/faqs`, `6` legal draft pages | Automated tests (`institutional-phase20.test.js`) + Phase 20/21 live Chrome | PASS |
| `/search`, `/destination/:slug`, `/photo-credits`, `*` 404 | Automated tests (`responsive-phase21.test.js`, `seo-phase23.test.js`) + Phase 21 live Chrome | PASS |
| Footer Newsletter (explicit consent, honeypot, static-mode honest rejection) | Phase 19 integration tests + Phase 20 live Chrome | PASS |
| `WhatsAppFloat` quick-support panel (`Escape`, route hiding, `xl` guard) | Phase 19/20/21 live Chrome + `responsive-phase21.test.js` | PASS |
