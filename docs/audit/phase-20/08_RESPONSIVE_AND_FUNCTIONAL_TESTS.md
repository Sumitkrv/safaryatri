# Phase 20 — 08. Responsive & Functional Test Results

**Date:** 2026-12-29  
**Automated Suite:** `node --test tests/*.test.js`  
**Build Tool:** `vite build` (`2,669` modules)  
**Live Browser QA:** Local Vite preview at `http://127.0.0.1:4173` (Chrome DevTools subagent, desktop `1440×900` + mobile `390×844`)

---

## 1. Automated Tests & Production Build

| Run | Result | Key Metrics |
| :--- | :--- | :--- |
| Pre-QA `npm test` | **PASS (`0` failures)** | `107 / 107` tests passed (`6,138.24 ms`), `0` skipped/cancelled |
| Pre-QA `npm run build` | **PASS** | `2,669` modules built in `38.93s` |
| Post-QA-fix `npm test && npm run build` | **PASS (exit code `0`)** | Full test suite passed (`0` failures) + `2,669` modules built in `1m 28s` (`LegalPolicyPage` `5.20 kB`, `FaqsPage` `9.40 kB`, `legalPolicies` `14.12 kB`, `AboutPage` `15.54 kB`, `AdminDashboardPage` `35.19 kB`, main `index` `1,506.13 kB`) |

### New Tests Added (`tests/institutional-phase20.test.js`)

1. Centralized FAQ dataset (`26` entries, unique IDs, valid categories, Home `6` / Contact `4` slices, search/filter/empty matching, zero invented fees/prices/24-7 claims).
2. Legal policy drafts (`6` policies, `draft_pending_review`, required `pendingItems`, zero invented cancellation/refund clauses, exact match to `STORAGE_KEYS` `sh_*`).
3. Route mounting, `getNavActiveId`, `PRIMARY_NAV` includes `About`, and Footer sections match `['explore', 'company', 'support', 'legal']` covering every institutional route.
4. Hygiene checks across all 6 new/updated institutional files: single `<h1>`, zero legacy cyan/Outfit/Inter, zero `href="#"`, zero `PartnerLogos`, zero fake office maps (`iframe`).

---

## 2. Live Chrome QA Results (`http://127.0.0.1:4173`)

> **Tooling disclosure:** Chrome DevTools `evaluate_script` was blocked by a user-configured deny rule, so exact JS-read `naturalWidth` / `scrollWidth` numbers could not be executed. Visual verification, full accessibility snapshots, HTTP status codes, byte sizes, font woff2 loads, and desktop/mobile screenshots were used instead. Viewports verified live were `1440×900` and `390×844` (320px/375px/430px/768px/1024px/1280px/1920px were not individually captured live).

| Check | Result | Notes |
| :--- | :--- | :--- |
| `/about` desktop (`1440×900`) | **PASS** | H1, Playfair/Manrope fonts (`HTTP 200`), 4/4 AVIF images `HTTP 200`, `0` console errors, `0` horizontal overflow, 5-step timeline & Transparency Standard rendered |
| `WhatsAppFloat` widget on `/about` | **PASS** | Opens panel with `"Opens WhatsApp chat (no automated bot)"` + 4 actions; `Escape` dismisses cleanly and restores trigger focus |
| `/faqs` desktop (`1440×900`) | **PASS** | Initial `26 of 26`, category chip `"Cancellation & Refunds (3)"` → `3 of 26`, search `"whatsapp"` → `3 of 26`, empty query `"zzzznotfound"` → empty recovery card |
| `/contact` desktop (`1440×900`) | **PASS** | Support strip, `UnifiedInquiryFlow`, honest office/map notice (zero `iframe`), 5-step timeline, 4 FAQs + `/faqs` link, `WhatsAppFloat` hidden |
| `/privacy-policy` & `/cancellation-policy` | **PASS** | Amber Draft Notice renders, 6/6 sidebar links navigate, cache-bypassed direct reload on `/cancellation-policy` returns `HTTP 200` |
| Footer (`Explore`, `Company`, `Support`, `Legal`) + Newsletter | **PASS** | Zero `href="#"`; unchecked consent shows alert; checked consent in static mode shows honest `"Newsletter sign-up is not active on this site yet."` (no fake success) |
| Mobile `390×844` (`/about`, `/faqs`, `/contact`, `/privacy-policy`) | **PASS** | `0` console errors, no page-level horizontal overflow visually observed, stacked layouts & accordion footer clean |

---

## 3. Defects Found in Live QA & Fixed Post-Run

| Defect Caught by QA | Fix Applied |
| :--- | :--- |
| `/about` `experiences/backwaters-nature-960.avif` actually depicts **NohKalikai Falls** (verified in `imageCredits.json`), not Kerala backwaters | Updated alt text to `"NohKalikai Falls plunging into a deep emerald gorge in Meghalaya, Northeast India"` |
| `/faqs` search input showed double clear button (native WebKit `×` + Lucide `X`) and truncated placeholder at `390px` | Switched to `type="text" role="searchbox" inputMode="search"` with concise placeholder `"Search quotes, refunds, trips…"` |
| Non-privacy legal policies displayed `"Questions or Privacy Requests"` heading | Changed to conditional `"Questions or Privacy Requests"` (privacy only) / `"Questions About This Policy"` (others) |
| Lower `/about` narrative & 5-step timeline waited for `opacity: 0` `amount: 0.25` scroll trigger | Tuned to `initial={{ opacity: 0.9/0.92 }}` with `amount: 'some'` so sections stay readable during fast scrolling |
| Footer newsletter validation tint could read slightly muted | Boosted error color to `text-[#FFD0CC] font-medium` |

*Minor remaining polish notes carried forward (not blocking Phase 20):*
- Mobile `390px` `InquiryStepper` horizontal strip clips step labels `"4 Contact"`/`"5 Review"` slightly without a scroll-hint gradient (`src/components/inquiry/InquiryStepper.jsx`, Phase 17 component).
- Active navbar `"Contact"` underline remains lit on `/faqs` by design (`getNavActiveId`).
- Live Chrome re-verification after the 5 small polish edits was not re-run; `npm test && npm run build` passed post-edit.
