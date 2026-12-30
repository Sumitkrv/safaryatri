# 07. Remaining issues

## Before any release

| # | Item | Who |
|---|---|---|
| 1 | Deploy to a **preview** and check the routes (02). Production routing is unverified until then | Developer, with your approval |
| 2 | Send one test inquiry per form and confirm it arrives (SH-FORM-01) | You |
| 3 | Confirm +91 96507 82439 and safarhumara05@gmail.com, and the three office addresses (SH-TRUST-08) | You |
| 4 | Supply licensed photos; many prominent cards are placeholders, including "Destination of the Month" | You |
| 5 | Add a privacy policy and terms; the site collects personal data without them (SH-TRUST-05) | You and a lawyer |
| 6 | Deal with testimonials, partner logos, ratings and counts that have no evidence (SH-TRUST-01, 02, 03) | You |

Items 5 and 6 are rated P1 and were planned for Phase 03. The site still shows "Verified Reviews" and partner brands.

## Open from Phase 02

| Issue | State |
|---|---|
| SH-FORM-01 lead delivery | Unverified |
| SH-ENG-01 node_modules and dist committed to git | Needs your approval to stop tracking them |
| SH-PERF-01 slow first load | Images reduced; load time not re-measured |
| SH-HOME-03 two different package lists | You decide which is real |
| SH-A11Y-02 buttons nested inside links | Not fixed |
| SH-ENG-02 lint and CI | Not set up |

## Missing backend

No server, database, lead record, server-side validation or spam protection. An inquiry exists only as the email the form service sends.

## Planned for later phases

| Phase | Issues |
|---|---|
| 03 Trust, content, legal | SH-TRUST-01, 02, 03, 05, 06, 07, 08; SH-HOME-05, 07; SH-FOOT-01; SH-PKG-03 |
| 04 Data and imagery | SH-DATA-01 to 04; SH-IMG-02, 03; SH-DST-07; SH-PKG-02 |
| 05 Design system | SH-HOME-02; SH-EXP-08; SH-A11Y-01, 05; SH-PERF-04 |
| 06 Hardening | SH-SEO-01, 02; SH-A11Y-04; SH-PERF-02, 03; SH-SEC-01, 02, 03; SH-ENG-04 |
| 07 Features | SH-HOME-01, 06; SH-EXP-03, 06; SH-DST-06; SH-PKG-04, 06; SH-SEO-03 |

## Smaller notes

- Unknown addresses answer 200 with the 404 page.
- The error message screen covers page content, not the navbar or footer.
- index.html still describes "29 states".
- The privacy sentence on trip forms now says inquiries go through Web3Forms. Please approve the wording.
