# 01. Critical fix register

Phase 02, 2026-12-29. Base commit 65072c0; changes are in the working tree and **not committed or deployed**.

All "actual results" are from a local production build. Production was not touched, so nothing here is verified on safar-hamara-travel.vercel.app.

## Count

| Group | Number |
|---|---|
| Issues addressed | 40 |
| Resolved (verified locally) | 31 |
| Partly resolved | 9 |
| Phase 02 items still open | 2 (SH-FORM-01, SH-ENG-01; see 07) |

The 31 are 30 issues from the Phase 01 plan plus one found in this phase (SH-SRCH-02). The 9 partial ones are 4 from the plan and 5 planned for later phases.

Test IDs refer to the browser suite described in 06.

## Routing and layout

### SH-DEP-01 · Inner routes return 404 on direct load or refresh (P0)
- **Previous behaviour:** /destinations, /explore-india, /packages, /contact, /search and /destination/… returned 404 in production.
- **Root cause:** Client-side routing with no rewrite to index.html.
- **Modified files:** vercel.json (new).
- **Solution:** Rewrite every path except /assets/ to /index.html, so a missing script still returns 404.
- **Test:** Routing matrix on a local server that applies the rules in vercel.json (02).
- **Actual result:** All 9 test routes return 200 on direct load, reload, hard reload and new tab. Missing /assets files return 404.
- **Remaining limitation:** **Not verified on Vercel.** Needs a preview deployment.

### SH-DEP-02 · No "page not found" page (P2)
- **Previous behaviour:** Empty page between navbar and footer.
- **Root cause:** No catch-all route.
- **Modified files:** src/pages/NotFound.jsx (new), src/App.jsx.
- **Solution:** Branded page with Home, Destinations, Contact, phone and WhatsApp; own title; noindex.
- **Test:** NAV-404, routing matrix.
- **Actual result:** Passes; no redirect to home.
- **Remaining limitation:** The server answers 200 for unknown addresses (a "soft 404"), which is normal for this kind of rewrite.

### SH-EXP-01 · Explore India unusable on phones (P0)
- **Previous behaviour:** Page grew to about 1,742 px wide; the inquiry form opened off screen.
- **Root cause:** A stacked column sized itself to the city scroller's full width.
- **Modified files:** src/pages/ExploreIndia.jsx.
- **Solution:** min-w-0 and w-full on that column.
- **Test:** EXP-mobile-320/390/414/768, EXP-mobile-modal, modal position at 11 widths.
- **Actual result:** No overflow; the form is inside the screen at every width from 320 to 1920 px.
- **Remaining limitation:** Emulated devices only.

### SH-NAV-01 · Fixed navbar covered page controls (P1)
- **Previous behaviour:** Search bar, Back, Share and tab bar could not be clicked.
- **Root cause:** Page offsets of 0 and 24 px under a taller navbar.
- **Modified files:** src/pages/SearchResults.jsx, src/pages/DestinationPage.jsx.
- **Solution:** Offsets use the existing navbar-height CSS variables.
- **Test:** SRCH-bar, DET-back, DET-share, DET-sticky.
- **Actual result:** Pass.
- **Remaining limitation:** None found.

### SH-SRCH-02 · Search button pushed off screen on phones (found in Phase 02)
- **Previous behaviour:** /search was 388 to 413 px wide on screens of 320 to 390 px; at 320 px the Search button was entirely off screen. Reproduced on an unchanged build of 65072c0. Phase 01 missed it.
- **Root cause:** The search box could not shrink below its default input width.
- **Modified files:** src/pages/SearchResults.jsx.
- **Solution:** min-w-0 on the box and input; names added to the Back and Clear buttons.
- **Test:** Page width at 320, 360, 390 and 1366 px, before and after.
- **Actual result:** Page width equals screen width at all four.
- **Remaining limitation:** None found.

### SH-NAV-03 · Second "Book Now" did nothing (P2)
- **Previous behaviour:** Only the first click responded.
- **Root cause:** The address was rewritten behind the router's back.
- **Modified files:** src/pages/ExploreIndia.jsx.
- **Solution:** Use the router's own query-string update.
- **Test:** NAV-book-repeat.
- **Actual result:** Pass.
- **Remaining limitation:** None.

### SH-NAV-04 · No Contact link in the navbar (P2)
- **Previous behaviour:** Contact reachable only from the footer.
- **Root cause:** Link missing.
- **Modified files:** src/components/Navbar.jsx.
- **Solution:** Added.
- **Test:** NAV-contact; navbar measured at 1024, 1100 and 1366 px.
- **Actual result:** Pass; nothing wraps or overflows.
- **Remaining limitation:** None.

## Booking context and forms

### SH-NAV-02 · Book/Enquire buttons dead-ended and lost the selection (P1)
- **Previous behaviour:** Buttons led to a message asking the visitor to pick attractions first.
- **Root cause:** Every button used one address that carried no item.
- **Modified files:** src/data/inquiryContext.js, src/data/packages.js, src/data/featuredDestinations.js (all new), Contact.jsx, Home.jsx, Packages.jsx, Destinations.jsx, Navbar.jsx, Footer.jsx.
- **Solution:** Buttons open /contact with a type and an ID. Only IDs that exist in the site's own data are accepted.
- **Test:** NAV-book, DST-enq/banner/rec/expert, PKG-book/offer/custom/addon, 13 context checks (03).
- **Actual result:** Pass. Packages need no attraction selection.
- **Remaining limitation:** The lead email gains new fields; tell whoever reads the leads.

### SH-CON-01 · Empty or invalid inquiries were sent (P1)
- **Previous behaviour:** Blank forms, "abc" as email or phone and past dates were accepted.
- **Root cause:** Browser "required" covered only the visible step, and nothing else checked.
- **Modified files:** src/utils/validation.js (new), src/pages/Contact.jsx.
- **Solution:** Check each step, then all steps again on submit; show errors beside fields; keep typed values.
- **Test:** CON-req1/req2/email/phone/past/enter; unit tests.
- **Actual result:** Pass.
- **Remaining limitation:** Browser checks only; there is no server of your own to repeat them (07).

### SH-CON-02 · Failed sends were silent; repeated clicks sent duplicates (P1)
- **Previous behaviour:** No message on failure; three clicks, three requests.
- **Root cause:** No loading or error state.
- **Modified files:** src/utils/submitInquiry.js (new), src/pages/Contact.jsx.
- **Solution:** One request at a time, "Sending…" state, error with phone number, success only when the form service confirms it.
- **Test:** CON-neterr, CON-double, stubbed success/rejection/server error.
- **Actual result:** Pass.
- **Remaining limitation:** Real delivery is unverified (SH-FORM-01).

### SH-EXP-04 · No travel date on trip inquiries (P2)
- **Previous behaviour:** Field did not exist.
- **Root cause:** Never built.
- **Modified files:** ExploreIndia.jsx, DestinationPage.jsx.
- **Solution:** Optional date field, today or later.
- **Test:** EXP-date.
- **Actual result:** Pass.
- **Remaining limitation:** Optional, so leads can still arrive without one.

### SH-EXP-05 · Phone numbers like 0000000000 accepted (P2)
- **Previous behaviour:** Any ten digits passed; WhatsApp was not checked.
- **Root cause:** Pattern was "ten digits".
- **Modified files:** src/utils/validation.js, ExploreIndia.jsx, DestinationPage.jsx.
- **Solution:** Indian mobile numbers, or + and country code for foreign numbers; identical digits rejected.
- **Test:** EXP-phone-zero, DET-phone0, unit tests.
- **Actual result:** Pass.
- **Remaining limitation:** Format check only; it cannot prove a number exists.

### SH-HOME-04 · Newsletter forms discarded the address (P1)
- **Previous behaviour:** Footer showed "Done!" without sending anything.
- **Root cause:** No newsletter service behind it.
- **Modified files:** Home.jsx, Footer.jsx.
- **Solution:** Forms removed; honest text with WhatsApp and email links.
- **Test:** HOME-news, FOOT-news.
- **Actual result:** No false success. Both tests now read "not implemented".
- **Remaining limitation:** There is no newsletter until you choose a service.

### SH-TRUST-04 · Placeholder phone numbers on sales buttons (P1)
- **Previous behaviour:** Two buttons dialled +1 800 numbers.
- **Root cause:** Template values.
- **Modified files:** src/config/business.js (new), Contact.jsx, Packages.jsx, Navbar.jsx, Footer.jsx, generatePDF.js.
- **Solution:** One business config for phone, email and website.
- **Test:** CON-tel, PKG-phone; source search for the old numbers.
- **Actual result:** Only +91 96507 82439 remains.
- **Remaining limitation:** **Please confirm** this number and safarhumara05@gmail.com are correct.

## Selections, filters and controls

### SH-EXP-02 · Same-named attractions treated as one (P1)
- **Previous behaviour:** Udaipur's "City Palace" removed Jaipur's.
- **Root cause:** Selection keyed on name only.
- **Modified files:** ExploreIndia.jsx.
- **Solution:** Key on state, city and name; show the city on each selection.
- **Test:** EXP-dupe; context check "attractions".
- **Actual result:** Both City Palaces are sent with their cities.
- **Remaining limitation:** None.

### SH-DET-01 · Selections leaked into the next city (P1)
- **Previous behaviour:** A Udaipur inquiry contained Hawa Mahal.
- **Root cause:** The page was reused between cities.
- **Modified files:** src/App.jsx.
- **Solution:** Page resets when the address changes.
- **Test:** DET-leak, DET-tabs.
- **Actual result:** Pass.
- **Remaining limitation:** Multi-city baskets are not offered on city pages.

### SH-DET-02 · Popular links showed "Destination Not Found" (P2)
- **Previous behaviour:** Goa, Kerala and Varanasi dead-ended.
- **Root cause:** Names that match no city page.
- **Modified files:** searchDestinations.js, DestinationPage.jsx, SearchResults.jsx.
- **Solution:** Goa and Kerala open their state view; Varanasi uses its real address.
- **Test:** DET-pop-Goa/Kerala/Varanasi; unit test.
- **Actual result:** Pass.
- **Remaining limitation:** None.

### SH-PKG-01 · Trip Tier filter did nothing (P1)
- **Previous behaviour:** All packages shown for any tier.
- **Root cause:** The chosen value was never read.
- **Modified files:** Packages.jsx.
- **Solution:** Filter applied.
- **Test:** PKG-Tier (three tiers).
- **Actual result:** Pass.
- **Remaining limitation:** None.

### SH-PKG-05 · "Details" changed an itinerary that was off screen (P2)
- **Previous behaviour:** Button looked dead.
- **Root cause:** No scroll.
- **Modified files:** Packages.jsx.
- **Solution:** Scroll to the itinerary.
- **Test:** PKG-details.
- **Actual result:** Pass.
- **Remaining limitation:** None.

### SH-DST-01 · "7+ Days" and "Extended" always empty (P2)
- **Previous behaviour:** 0 results.
- **Root cause:** Required more than 7 days; the longest trip is 7.
- **Modified files:** Destinations.jsx.
- **Solution:** 7 or more.
- **Test:** DST-Category-Extended, DST-Duration-7+ Days.
- **Actual result:** Pass.
- **Remaining limitation:** The category and duration filters still overlap.

### SH-DST-02, 03, 05, 08 · Destination list controls (P2/P3)
| ID | Previous behaviour | Root cause | Solution | Test → result |
|---|---|---|---|---|
| SH-DST-02 | "  goa  " found nothing | Not trimmed | Trim | DST-search-goa → pass |
| SH-DST-03 | No reset | Not built | "Clear all filters" on Destinations and Packages | DST-clear, PKG-reset → pass |
| SH-DST-05 | Bad saved value blanked the page | Type not checked | Check it is a list | DST-fav-corrupt → pass |
| SH-DST-08 | Sort menu stayed open | No handler | Close on Escape or outside click | DST-sort-outside → pass |

Modified files: Destinations.jsx, Packages.jsx. Limitations: none found.

### SH-DST-04 · Map pins could not be clicked or focused (P2)
- **Previous behaviour:** Clicks did nothing.
- **Root cause:** A decorative layer covered the map.
- **Modified files:** Destinations.jsx.
- **Solution:** Layer ignores clicks; pins are keyboard buttons.
- **Test:** DST-pin-svg, DST-pin-kbd.
- **Actual result:** Pass.
- **Remaining limitation:** The map outline itself is unreviewed (SH-DST-07).

### SH-SRCH-01 · "Invalid Date" shown for a bad date in the address (P3)
- **Previous behaviour:** Text "Invalid Date".
- **Root cause:** Value not checked.
- **Modified files:** SearchResults.jsx.
- **Solution:** Show only valid dates.
- **Test:** SRCH-baddate.
- **Actual result:** Pass.
- **Remaining limitation:** None.

### SH-A11Y-03 · Dialogs and menu not usable by keyboard (P2)
- **Previous behaviour:** Focus escaped; Escape did nothing.
- **Root cause:** No focus handling.
- **Modified files:** src/utils/useDialog.js (new), ExploreIndia.jsx, Home.jsx, Navbar.jsx.
- **Solution:** Focus moves in, stays in, Escape closes, focus returns.
- **Test:** EXP-modal-a11y, NAV-mob-kbd, HOME-gal-kbd.
- **Actual result:** Pass.
- **Remaining limitation:** No screen-reader session was run.

### SH-EXP-07 · Remove button invisible on touch screens (P3)
- **Previous behaviour:** Shown only on mouse hover.
- **Root cause:** Hover-only style.
- **Modified files:** ExploreIndia.jsx.
- **Solution:** Visible below desktop width.
- **Test:** Emulated touch at 390 and 768 px.
- **Actual result:** Visible (opacity 1).
- **Remaining limitation:** The button is 16 px, smaller than recommended (SH-A11Y-05).

## Assets, PDF and stability

### SH-IMG-01 · Broken images (P1)
- **Previous behaviour:** Broken icons on four pages.
- **Root cause:** Linked third-party photos that no longer exist.
- **Modified files:** src/components/SafeImage.jsx (new), the data files and pages that use images.
- **Solution:** Dead links removed; a neutral "Photo coming soon" panel keeps the layout.
- **Test:** 110 page loads at 11 widths.
- **Actual result:** 0 broken images.
- **Remaining limitation:** **Many cards now have no photograph** (05). You need to supply licensed images.

### SH-PDF-01 · Downloadable guide was garbled (P1)
- **Previous behaviour:** Junk symbols, list running off the cover, wrong web address.
- **Root cause:** Emoji the PDF font cannot draw; old brand domain.
- **Modified files:** src/utils/generatePDF.js.
- **Solution:** No emoji, three-column cover, correct address, compression.
- **Test:** Downloaded from the built app; cover rendered; text searched.
- **Actual result:** 62 pages, 173 KB; 29 states fit the cover; old domain absent.
- **Remaining limitation:** Only the cover was inspected by eye. "29 States" is the data error SH-DATA-01.

### SH-ENG-03 · No error boundary (P3)
- **Previous behaviour:** A crash blanked the page.
- **Root cause:** None existed.
- **Modified files:** src/components/ErrorBoundary.jsx (new), src/App.jsx.
- **Solution:** Friendly message with reload, home and phone.
- **Test:** Forced a render error in one page.
- **Actual result:** Message shown, navbar stayed, leaving the page recovered.
- **Remaining limitation:** Covers page content, not the navbar or footer.

## Partly resolved

| ID | What changed | Test → result | What is left |
|---|---|---|---|
| SH-PERF-01 (P1) | Hero 2,902 KB PNG → 691 KB JPEG; logo 365 KB → 17 KB; originals kept. Cause: uncompressed images. Files: Hero.jsx, Navbar.jsx, Footer.jsx, index.html, two new image files | Build output; visual check at 390 and 1366 px → no visible damage | Load time **not re-measured**; 2.5 s target unproven |
| SH-HOME-03 (P1) | Home cards carry their destination or package. Cause: fixed links. Files: Home.jsx, packages.js | HOME-dest, HOME-pkg → pass | Home and Packages still list different products; you decide which is real |
| SH-A11Y-02 (P2) | Buttons named, fields labelled. Files: several pages | Scan: critical violations 48 → 0 | Buttons nested inside links remain; three navbar labels differ from their text |
| SH-ENG-02 (P2) | 12 unit tests, `npm test`. Files: tests/, package.json | 12 of 12 pass | No lint, browser tests in the repo or CI |
| SH-IMG-02 (P1, Phase 04) | Some wrong photos removed or replaced | Sweep → no broken images | Full photo review |
| SH-FOOT-01 (P2, Phase 03) | Placeholder links removed; destination links are specific | FOOT-links, FOOT-dest | About, Blog and social pages do not exist |
| SH-HOME-05 (P2, Phase 03) | Dead video controls removed | HOME-video → not implemented | No videos |
| SH-PKG-02 (P2, Phase 04) | Search covers itineraries; empty styles hidden | PKG-search, PKG-Style → pass | Package data is thin |
| SH-EXP-03 (P2, Phase 07) | Chosen state is in the address; Back works | EXP-url → pass | City and attraction views have no address |
