# 06. Regression test report

Local production build, 2026-12-29. Nothing was sent to the form service or WhatsApp, and production was not touched.

## Summary against the Phase 01 baseline

| Check | Before | After |
|---|---|---|
| Browser suite (175 cases): working | 94 | 162 |
| broken | 64 | 1 |
| not implemented | 15 | 10 |
| unverified | 2 | 2 |
| Unit tests | none | 12 of 12 pass |
| Production build | passes, 2,567 modules | passes, 2,578 modules |
| Main script (gzip) | 1,170.54 kB (351 kB) | 1,178.46 kB (355 kB) |
| Hero image | 2,902 kB | 691 kB |
| Accessibility scan: critical / serious / moderate | 48 / 650 / 23 | 0 / 622 / 23 |
| Lint, type check | not configured | not configured |

The baseline suite was run again on unchanged code before any fix and matched Phase 01 exactly. The "large script" build warning remains (SH-PERF-03).

## By area

| Area | Cases | Working | Not implemented | Broken | Unverified |
|---|---|---|---|---|---|
| Navigation | 12 | 12 | 0 | 0 | 0 |
| Home | 17 | 10 | 7 | 0 | 0 |
| Destinations (search, filters, sort, map, favourites, inquiry) | 42 | 40 | 2 | 0 | 0 |
| Explore India (selection, inquiry, PDF) | 29 | 27 | 1 | 0 | 1 |
| Destination pages | 22 | 22 | 0 | 0 | 0 |
| Search | 5 | 5 | 0 | 0 | 0 |
| Packages (search, filters, comparison, tabs, booking) | 32 | 32 | 0 | 0 | 0 |
| Contact | 15 | 14 | 0 | 0 | 1 |
| Accessibility (reduced motion) | 1 | 0 | 0 | 1 | 0 |

- **Broken:** the partner strip keeps moving when reduced motion is requested (SH-A11Y-04, Phase 06).
- **Unverified:** real delivery of inquiries.
- **Not implemented:** HOME-search, HOME-destcard, HOME-exp, HOME-video, HOME-news, FOOT-news, FOOT-links, DST-fav-view, DST-detail, EXP-persist.

## Other runs on the final code

- 110 page loads (10 pages × 11 widths, 320 to 1920 px): no horizontal overflow, broken images, console errors or failed requests.
- Booking context: 13 of 13 (03).
- Routing: 9 of 9 routes (02).

## Tests whose expectation changed

A fix changed the intended behaviour, so these cases no longer expect what Phase 01 recorded. Review them if you disagree with the new behaviour.

- Booking buttons now expect the contact form with the item named: NAV-book, NAV-book-repeat, DST-enq, DST-banner, DST-rec, DST-expert, PKG-book, PKG-offer, PKG-custom, PKG-addon, HOME-dest, HOME-pkg, FOOT-dest.
- Removed controls now count as "not implemented": HOME-video, HOME-news, FOOT-news, FOOT-links.
- New behaviour expected: NAV-404, HOME-gal-kbd, DST-clear, DST-pin-kbd, PKG-reset, PKG-Style (an option that is not offered passes), EXP-url, EXP-dupe, EXP-modal-a11y, EXP-submit, DET-submit, DET-tabs, DET-share, CON-req2, CON-email, CON-phone, CON-past, CON-enter.
- Test script faults fixed: CON-double (button locator missed the "Sending…" label), CON-labels (skipped step 1), sample phone number changed from 9999999999, which is now rightly rejected.

## How to read these results

- **Hercules was not used.** The project requires it, but its server failed to start: the configuration points to a path that belongs to another computer, and no command-line install was found. Playwright scripts were used instead. To fix, install Hercules and correct the path in .mcp.json.
- The browser scripts are temporary and not part of the repository. Only the unit tests in tests/ are kept.
- One case (EXP-search-none) failed once in an earlier full run, passed three times alone and passed in the final run. It reads the page 800 ms after typing.
- Devices were emulated. No real phone, Safari, Firefox or screen reader was used.
- No preview deployment was tested.
