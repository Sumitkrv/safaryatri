# 13. Phase 02 implementation plan

**Proposed, not started.** Nothing here runs until you ask for Phase 02.

## Goal
Stabilise what exists: every page loads, every inquiry button works on a phone, and nothing on screen is knowingly false. No visual redesign in this phase.

The design-system migration (see 04) is proposed for Phase 05, after behaviour and data are fixed, so restyling does not happen twice. If you want design first, say so; work packages A to E should still precede any launch push.

## Decisions needed from the owner
1. The real phone number, email, WhatsApp number and office addresses.
2. Which package list is real (Home or Packages), and prices or "price on request".
3. Keep or remove testimonials, partner logos, ratings and counts. Removal is recommended unless you have evidence.
4. India only, or international too.
5. Permission to send one labelled test inquiry per form, or a test access key.
6. Permission to stop tracking `node_modules` and `dist`.
7. Licensed photographs, or approval to source them.

## Work packages (in order)

### A. Make pages reachable

| Issue | Sev | Change |
|---|---|---|
| SH-DEP-01 | P0 | Add vercel.json: {"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}. Verify on a preview deployment before production. |
| SH-DEP-02 | P2 | Add a catch-all route with a heading and links, and set noindex on it. |

**Done when:** Every route returns 200 on direct load and refresh on a preview deployment; unknown paths show a not-found page.

### B. Fix phone layout and covered controls

| Issue | Sev | Change |
|---|---|---|
| SH-EXP-01 | P0 | Add w-full (or lg:items-start only) on the column; re-test state view and modal at all widths. |
| SH-NAV-01 | P1 | Use one navbar-height CSS variable for offsets. |
| SH-EXP-07 | P3 | Always visible below lg. |

**Done when:** No horizontal overflow after opening any state at 320-768 px; form fully visible; search, Back, Share and tabs clickable.

### C. One working inquiry form

| Issue | Sev | Change |
|---|---|---|
| SH-NAV-02 | P1 | One reusable inquiry form that accepts package/destination context and allows zero attractions. |
| SH-NAV-03 | P2 | Use the router's setSearchParams. |
| SH-CON-01 | P1 | Validate per step and again on submit. |
| SH-CON-02 | P1 | Reuse the status handling in DestinationPage.jsx (idle/loading/success/error). |
| SH-EXP-04 | P2 | Add a date or month field with a minimum of today. |
| SH-EXP-05 | P2 | Shared validator: Indian mobile ^[6-9]\d{9}$, optional +91; decide how to treat foreign numbers. |
| SH-A11Y-02 | P2 | Add names and associations; style links as buttons. |
| SH-A11Y-03 | P2 | One accessible dialog component. |
| SH-HOME-03 | P1 | One shared data source; link each card to its item. |
| SH-FORM-01 | P1 | Owner runs one clearly labelled test per form and confirms receipt, or provides a test key. |

**Done when:** Each Book/Enquire button opens a form naming what was clicked; empty or invalid input sends nothing; one request per submit; failure shows a message and phone fallback; keyboard usable; one labelled test per form confirmed in the inbox.

### D. Fix selection and filter bugs

| Issue | Sev | Change |
|---|---|---|
| SH-EXP-02 | P1 | Key on state + city + place. |
| SH-DET-01 | P1 | Render &lt;DestinationPage key={slug}/> or reset state on slug change. |
| SH-DET-02 | P2 | Link states to a state view and use real slugs. |
| SH-PKG-01 | P1 | Apply it. |
| SH-PKG-05 | P2 | Scroll to and focus the itinerary. |
| SH-DST-01 | P2 | Merge the two filters; define nights consistently. |
| SH-DST-02 | P3 | Trim. |
| SH-DST-03 | P2 | Add reset to both. |
| SH-DST-04 | P2 | pointer-events-none on the overlay; make pins buttons. |
| SH-DST-05 | P3 | Array.isArray check. |
| SH-DST-08 | P3 | Add handlers or use a native select. |
| SH-SRCH-01 | P3 | Validate before formatting. |
| SH-NAV-04 | P2 | Add the link. |

**Done when:** The matching tests in the matrix pass.

### E. Stop misleading visitors now

| Issue | Sev | Change |
|---|---|---|
| SH-TRUST-04 | P1 | Use one constant for contact details; owner confirms the number. |
| SH-HOME-04 | P1 | Remove both until a real consent-based service is chosen. |

**Done when:** No placeholder numbers; no false success message.

### F. Quick asset fixes

| Issue | Sev | Change |
|---|---|---|
| SH-IMG-01 | P1 | Self-host licensed, correctly labelled images; add a fallback. |
| SH-PERF-01 | P1 | Responsive AVIF/WebP hero and small logo. |
| SH-PDF-01 | P1 | Remove emoji, paginate the cover, use the real domain, enable compression. |

**Done when:** No 404 images; mobile Home LCP measured again with a target of 2.5 s or less; PDF readable with the correct domain.

### G. Repository safety

| Issue | Sev | Change |
|---|---|---|
| SH-ENG-01 | P2 | Add .gitignore and git rm --cached (keeps local files). |
| SH-ENG-02 | P2 | Add lint and a small end-to-end smoke suite for the forms and routes. |
| SH-ENG-03 | P3 | Add a route-level boundary. |

**Done when:** Only source tracked (owner approval needed); smoke tests for routes and forms run before deploy.

## Working method
- Branch from `65072c0`; small commits per work package.
- Run the 10 baseline areas after each package.
- Use Hercules once `.mcp.json` points to a working install.
- Preview deployment and owner review before production.

## Risks
| Risk | Mitigation |
|---|---|
| The rewrite makes unknown URLs return 200 | Ship the not-found page with it |
| A shared form changes the lead email format | Agree fields first; test delivery |
| Editing large page files causes regressions | Smoke tests first; change one behaviour at a time |
| Stricter phone rules block valid customers | Confirm whether foreign numbers are accepted |

## Later phases (proposed grouping)

**Phase 03, Trust, content and legal:** SH-HOME-05, SH-HOME-07, SH-FOOT-01, SH-TRUST-01, SH-TRUST-02, SH-TRUST-03, SH-TRUST-05, SH-TRUST-06, SH-TRUST-07, SH-TRUST-08, SH-PKG-03

**Phase 04, Travel data and imagery:** SH-DST-07, SH-PKG-02, SH-IMG-02, SH-IMG-03, SH-DATA-01, SH-DATA-02, SH-DATA-03, SH-DATA-04

**Phase 05, Design system:** SH-EXP-08, SH-HOME-02, SH-A11Y-01, SH-A11Y-05, SH-PERF-04

**Phase 06, SEO, accessibility, performance and security hardening:** SH-SEO-01, SH-SEO-02, SH-A11Y-04, SH-PERF-02, SH-PERF-03, SH-SEC-01, SH-SEC-02, SH-SEC-03, SH-ENG-04

**Phase 07, Features: search, shareable pages, package detail:** SH-EXP-03, SH-EXP-06, SH-HOME-01, SH-HOME-06, SH-DST-06, SH-PKG-04, SH-PKG-06, SH-SEO-03

SH-TRUST items in phase 03 include P1 issues. If the site is being advertised now, move removal of unsupported claims into Phase 02.
