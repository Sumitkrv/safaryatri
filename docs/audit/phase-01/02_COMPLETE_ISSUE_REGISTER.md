# 02. Complete issue register

Audit date: 2026-12-29. Baseline commit 65072c0. No source files were changed.

**Severity:** P0 critical production blocker · P1 high · P2 medium · P3 minor · P4 enhancement.
**Status:** CONFIRMED (reproduced or read directly in code) · SUSPECTED (evidence but not proven) · UNVERIFIED (could not be checked) · NOT IMPLEMENTED (feature absent).
**Phase:** 02 is the proposed next phase (see 13). Numbers 03-07 are a proposed grouping (03 trust and legal, 04 data and imagery, 05 design system, 06 hardening, 07 features); they are not taken from an existing roadmap.

## Counts

| Severity | CONFIRMED | SUSPECTED | UNVERIFIED | NOT IMPLEMENTED | Total |
|---|---|---|---|---|---|
| P0 | 2 | 0 | 0 | 0 | 2 |
| P1 | 16 | 1 | 2 | 2 | 21 |
| P2 | 24 | 2 | 0 | 9 | 35 |
| P3 | 11 | 1 | 2 | 4 | 18 |
| P4 | 1 | 0 | 0 | 0 | 1 |
| **All** | 54 | 4 | 4 | 15 | 77 |

## Preliminary issues from the brief

| Reported concern | Verdict | Issue |
|---|---|---|
| Inner routes 404 on direct load or refresh | Confirmed on production | SH-DEP-01 |
| Missing Vercel routing configuration | Confirmed absent in repo | SH-DEP-01 |
| Home: missing H1; hero text in image | Confirmed | SH-HOME-02 |
| Home: broken Kashmir images | Confirmed | SH-IMG-01 |
| Repeated destination imagery | Confirmed | SH-IMG-03 |
| Generic "Explore" buttons; package data not transferred | Confirmed | SH-HOME-03, SH-NAV-02 |
| Newsletter | Confirmed: both discard input | SH-HOME-04 |
| Video testimonial playback | Confirmed broken (403) | SH-HOME-05 |
| Navbar readability | Suspected: seen over bright hero sky in screenshot; contrast over the photo not measured | SH-A11Y-01 |
| Broken Udaipur, Leh-Ladakh, Darjeeling images | Confirmed | SH-IMG-01 |
| Missing Clear All Filters | Confirmed | SH-DST-03 |
| Missing destination URLs | Confirmed for cards and Explore views | SH-DST-06, SH-EXP-03 |
| Generic inquiry redirects | Confirmed | SH-NAV-02 |
| Inconsistent ratings | Confirmed inconsistent; truth unverified | SH-TRUST-02 |
| Incomplete saved destinations | Confirmed | SH-DST-06 |
| Incorrect classification of "29 states"; missing UTs | Confirmed | SH-DATA-01 |
| Broken state images | Confirmed | SH-IMG-01 |
| Hero card animation inconsistencies | Confirmed overlap | SH-EXP-08 |
| Selection-related booking errors | Confirmed | SH-EXP-02, SH-DET-01 |
| Missing shareable state/city/attraction URLs | Confirmed | SH-EXP-03 |
| Incomplete itinerary planning; missing travel date | Confirmed (no date; selection list only, no day plan) | SH-EXP-04 |
| Modal accessibility | Confirmed | SH-A11Y-03 |
| Broken package images | Confirmed | SH-IMG-01 |
| Rajasthan package shows Kerala imagery | Confirmed | SH-IMG-02 |
| Inconsistent inclusions | Confirmed | SH-PKG-03 |
| Missing package booking context | Confirmed | SH-NAV-02 |
| Search misses advertised packages | Confirmed | SH-PKG-02 |
| Missing pricing/quote info; incomplete detail | Confirmed | SH-PKG-04 |
| Invalid phone and past date accepted | Confirmed | SH-CON-01, SH-EXP-05 |
| Missing label associations | Confirmed | SH-A11Y-02 |
| Inconsistent phone numbers | Confirmed | SH-TRUST-04 |
| Unverified delivery | Still unverified | SH-FORM-01 |
| Placeholder social/About/Blog/Privacy/Terms links | Confirmed | SH-FOOT-01, SH-TRUST-05 |
| Incomplete cancellation/refund information | Confirmed | SH-TRUST-05 |
| Identical titles; no metadata, canonical, social | Confirmed | SH-SEO-01 |
| Missing sitemap / structured data | Confirmed | SH-SEO-02 |
| Non-shareable routes | Confirmed | SH-DEP-01, SH-EXP-03 |
| Eager images; no responsive sources | Confirmed | SH-PERF-02 |
| External image dependency; no fallbacks | Confirmed | SH-IMG-01 |
| Large assets | Confirmed | SH-PERF-01 |
| Heavy animation | Suspected contributor; not profiled | SH-PERF-03 |

## Index

| ID | Sev | Status | Phase | Title |
|---|---|---|---|---|
| SH-DEP-01 | P0 | CONFIRMED | 02 | Direct load or refresh of any inner route returns 404 in production |
| SH-EXP-01 | P0 | CONFIRMED | 02 | Explore India state view and inquiry form are unusable on phones |
| SH-EXP-02 | P1 | CONFIRMED | 02 | Attractions with the same name are treated as one |
| SH-DET-01 | P1 | CONFIRMED | 02 | Selections from one city leak into the next city's inquiry |
| SH-NAV-01 | P1 | CONFIRMED | 02 | Fixed navbar covers page controls |
| SH-NAV-02 | P1 | CONFIRMED | 02 | Every Book / Enquire / Plan button dead-ends and drops what was clicked |
| SH-CON-01 | P1 | CONFIRMED | 02 | Contact form sends empty or invalid inquiries |
| SH-CON-02 | P1 | CONFIRMED | 02 | Failed submission is silent; repeated clicks send duplicates |
| SH-FORM-01 | P1 | UNVERIFIED | 02 | Lead delivery has never been verified end to end |
| SH-HOME-01 | P1 | NOT IMPLEMENTED | 07 | Hero search (destination, date, guests) is not rendered |
| SH-HOME-03 | P1 | CONFIRMED | 02 | Home packages do not exist on the Packages page; destination cards all open the same list |
| SH-HOME-04 | P1 | CONFIRMED | 02 | Newsletter forms discard the address; the footer one reports success |
| SH-TRUST-01 | P1 | CONFIRMED | 03 | Testimonials use stock photos and stock videos as if they were customers |
| SH-TRUST-02 | P1 | UNVERIFIED | 03 | Ratings, traveller counts and claims are unsupported and contradict each other |
| SH-TRUST-03 | P1 | SUSPECTED | 03 | "Trusted Partners" shows airline and hotel brands with hand-drawn logos |
| SH-TRUST-04 | P1 | CONFIRMED | 02 | Placeholder phone numbers on sales buttons |
| SH-TRUST-05 | P1 | NOT IMPLEMENTED | 03 | No privacy policy, terms or cancellation/refund policy while collecting personal data |
| SH-PKG-01 | P1 | CONFIRMED | 02 | Trip Tier filter does nothing |
| SH-IMG-01 | P1 | CONFIRMED | 02 | 15 image URLs return 404 |
| SH-IMG-02 | P1 | CONFIRMED | 04 | Photos do not match their labels |
| SH-PERF-01 | P1 | CONFIRMED | 02 | Home page takes 17.3 s to show its largest content on mobile (lab) |
| SH-PDF-01 | P1 | CONFIRMED | 02 | Downloadable guide has garbled symbols, an overflowing cover and a wrong web address |
| SH-DATA-01 | P1 | CONFIRMED | 04 | State and union-territory classification is wrong |
| SH-DEP-02 | P2 | NOT IMPLEMENTED | 02 | No "page not found" route |
| SH-EXP-03 | P2 | NOT IMPLEMENTED | 07 | State, city and attraction views have no URL; Back leaves the page |
| SH-EXP-04 | P2 | NOT IMPLEMENTED | 02 | Explore India inquiry collects no travel date |
| SH-EXP-05 | P2 | CONFIRMED | 02 | Phone numbers such as 0000000000 are accepted |
| SH-DET-02 | P2 | CONFIRMED | 02 | "Popular destinations" links Goa, Kerala and Varanasi show "Destination Not Found" |
| SH-NAV-03 | P2 | CONFIRMED | 02 | Second "Book Now" on Explore India does nothing |
| SH-NAV-04 | P2 | NOT IMPLEMENTED | 02 | No Contact link in the navbar |
| SH-HOME-02 | P2 | CONFIRMED | 05 | No H1; hero headline is part of a 2.9 MB image |
| SH-HOME-05 | P2 | CONFIRMED | 03 | Video testimonials do not play |
| SH-FOOT-01 | P2 | NOT IMPLEMENTED | 03 | About, Blog and social links are placeholders; destination links are generic |
| SH-TRUST-06 | P2 | CONFIRMED | 03 | Static "book within 48 hours" scarcity banner |
| SH-TRUST-07 | P2 | CONFIRMED | 03 | International and visa copy contradicts an India-only offer |
| SH-DST-01 | P2 | CONFIRMED | 02 | "Extended" and "7+ Days" filters always return nothing |
| SH-DST-03 | P2 | NOT IMPLEMENTED | 02 | No "Clear all filters" on Destinations or Packages |
| SH-DST-04 | P2 | CONFIRMED | 02 | Map pins cannot be clicked or focused |
| SH-DST-07 | P2 | SUSPECTED | 04 | Hand-drawn India map may misrepresent national boundaries |
| SH-PKG-02 | P2 | CONFIRMED | 04 | Four Travel Style options and common searches return nothing |
| SH-PKG-03 | P2 | CONFIRMED | 03 | Inclusions contradict each other |
| SH-PKG-04 | P2 | NOT IMPLEMENTED | 07 | No price, quote explanation, exclusions, terms or package page |
| SH-PKG-05 | P2 | CONFIRMED | 02 | "Details" switches an itinerary that is off screen |
| SH-IMG-03 | P2 | CONFIRMED | 04 | The same photograph stands for many places |
| SH-SEO-01 | P2 | CONFIRMED | 06 | Every route has the same title and description; no canonical or social tags |
| SH-SEO-02 | P2 | NOT IMPLEMENTED | 06 | No robots.txt, sitemap.xml or structured data |
| SH-A11Y-01 | P2 | CONFIRMED | 05 | Insufficient colour contrast |
| SH-A11Y-02 | P2 | CONFIRMED | 02 | Buttons without names, unlabeled fields and links wrapping buttons |
| SH-A11Y-03 | P2 | CONFIRMED | 02 | Dialogs and menus are not keyboard accessible |
| SH-PERF-02 | P2 | CONFIRMED | 06 | No lazy loading or responsive image sources |
| SH-PERF-03 | P2 | CONFIRMED | 06 | All routes ship in one 1.17 MB script |
| SH-DATA-02 | P2 | SUSPECTED | 04 | Some official names may be out of date |
| SH-DATA-04 | P2 | CONFIRMED | 04 | Travel data is duplicated in separate, conflicting arrays |
| SH-SEC-01 | P2 | CONFIRMED | 06 | Forms have no spam protection |
| SH-SEC-02 | P2 | CONFIRMED | 06 | Security headers are missing |
| SH-SEC-03 | P2 | CONFIRMED | 06 | Dependency audit reports 11 vulnerabilities |
| SH-ENG-01 | P2 | CONFIRMED | 02 | node_modules and dist are committed; no .gitignore |
| SH-ENG-02 | P2 | NOT IMPLEMENTED | 02 | No tests, lint, type check or CI |
| SH-EXP-06 | P3 | CONFIRMED | 07 | Selections are lost on reload or navigation |
| SH-EXP-07 | P3 | SUSPECTED | 02 | Remove buttons on selection chips are invisible on touch devices |
| SH-EXP-08 | P3 | CONFIRMED | 05 | Stacked hero cards overlap and intercept each other |
| SH-SRCH-01 | P3 | CONFIRMED | 02 | Malformed date in URL shows "Invalid Date" |
| SH-HOME-06 | P3 | NOT IMPLEMENTED | 07 | Destination and experience cards look clickable but do nothing |
| SH-HOME-07 | P3 | CONFIRMED | 03 | Unrendered FAQ holds policy statements that may not be true |
| SH-TRUST-08 | P3 | UNVERIFIED | 03 | Office addresses and contact email not verified |
| SH-DST-02 | P3 | CONFIRMED | 02 | Search fails with surrounding spaces |
| SH-DST-05 | P3 | CONFIRMED | 02 | Corrupted saved-favourites value blanks the whole page |
| SH-DST-06 | P3 | NOT IMPLEMENTED | 07 | Saved destinations cannot be viewed; cards have no detail link |
| SH-DST-08 | P3 | CONFIRMED | 02 | Sort menu stays open on outside click or Escape |
| SH-PKG-06 | P3 | NOT IMPLEMENTED | 07 | Add-on cards do nothing |
| SH-A11Y-04 | P3 | CONFIRMED | 06 | Reduced-motion preference is ignored |
| SH-A11Y-05 | P3 | CONFIRMED | 05 | Small touch targets and very small text on phones |
| SH-PERF-04 | P3 | CONFIRMED | 05 | Fonts are requested twice |
| SH-DATA-03 | P3 | UNVERIFIED | 04 | About 106 superlative claims are unchecked |
| SH-ENG-03 | P3 | NOT IMPLEMENTED | 02 | No error boundary |
| SH-ENG-04 | P3 | CONFIRMED | 06 | Stale scripts, notes and old brand names |
| SH-SEO-03 | P4 | CONFIRMED | 07 | Content is rendered only in the browser |

## Detail

## P0

### SH-DEP-01 · Direct load or refresh of any inner route returns 404 in production

**P0 · CONFIRMED · Phase 02**

- **Files:** (missing) vercel.json; src/main.jsx
- **Reproduce:** Open https://safar-hamara-travel.vercel.app/packages directly, or navigate there and reload.
- **Expected:** The page loads.
- **Actual:** HTTP 404 text/plain for /destinations, /explore-india, /packages, /contact, /search, /destination/jaipur. / is 200. The local preview serves all of them.
- **Root cause:** Client-side routing with no rewrite to index.html. No vercel.json exists in the repo; Vercel dashboard settings were not accessible.
- **Customer impact:** Shared links, bookmarks, ad landing pages, search crawling and refresh all fail.
- **Recommended fix:** Add vercel.json: {"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}. Verify on a preview deployment before production.
- **Dependency risk:** Unknown URLs will then return 200, so SH-DEP-02 must ship with it. Existing static files are served first and are not affected.

### SH-EXP-01 · Explore India state view and inquiry form are unusable on phones

**P0 · CONFIRMED · Phase 02** · Tests: EXP-mobile-320, EXP-mobile-390, EXP-mobile-414, EXP-mobile-768, EXP-mobile-modal

- **Files:** src/pages/ExploreIndia.jsx:790-793, 964-966, 1144
- **Reproduce:** At 320-768 px open /explore-india, tap a state, select an attraction, tap "Send Inquiry".
- **Expected:** Layout fits the screen; the form is visible.
- **Actual:** Page becomes 1742 px wide (1766 at 768 px). On phones the form renders at y=1142, partly off-screen; the visitor sees a blurred page. Reproduced on production at 390 px.
- **Root cause:** In the stacked (below lg) flex column with items-start, the left column (line 793) sizes to the max-content width of the city scroller (line 966). Verified: adding w-full to line 793 in a scratch copy brought page width back to 320, 390 and 768. The modal position was not re-tested with that change.
- **Customer impact:** The main inquiry funnel is blocked for mobile visitors.
- **Recommended fix:** Add w-full (or lg:items-start only) on the column; re-test state view and modal at all widths.
- **Dependency risk:** Low. Check the sticky sidebar at lg and above.

## P1

### SH-EXP-02 · Attractions with the same name are treated as one

**P1 · CONFIRMED · Phase 02** · Tests: EXP-dupe

- **Files:** src/pages/ExploreIndia.jsx:444-452, 1055
- **Reproduce:** Add "City Palace" under Jaipur, then open Udaipur.
- **Expected:** Each city keeps its own selection.
- **Actual:** Udaipur shows "Added"; tapping it removes the Jaipur entry. 9 place names repeat in the dataset.
- **Root cause:** Selection is keyed on place.name only.
- **Customer impact:** Visitors send inquiries with missing or wrong places.
- **Recommended fix:** Key on state + city + place.
- **Dependency risk:** PDF and payload builders read the same array; keep the shape.

### SH-DET-01 · Selections from one city leak into the next city's inquiry

**P1 · CONFIRMED · Phase 02** · Tests: DET-leak, DET-tabs

- **Files:** src/pages/DestinationPage.jsx:245-251, 1104
- **Reproduce:** Open /destination/jaipur, select Hawa Mahal, open the Nearby tab, choose Udaipur.
- **Expected:** Udaipur starts clean on the planner tab.
- **Actual:** Udaipur inquiry contains "Hawa Mahal"; the page stays on Nearby.
- **Root cause:** Route component is reused; state is not reset when slug changes.
- **Customer impact:** Wrong itineraries reach the agency.
- **Recommended fix:** Render &lt;DestinationPage key={slug}/> or reset state on slug change.
- **Dependency risk:** Decide whether a multi-city basket is intended.

### SH-NAV-01 · Fixed navbar covers page controls

**P1 · CONFIRMED · Phase 02** · Tests: SRCH-bar, DET-back, DET-share, DET-sticky

- **Files:** src/pages/SearchResults.jsx:49; src/pages/DestinationPage.jsx:540-563, 609
- **Reproduce:** Open /search, or /destination/jaipur and scroll.
- **Expected:** Search bar, Back, Share and tab bar are visible and clickable.
- **Actual:** Search bar, Back and Share cannot be clicked; the sticky tab bar sticks underneath the navbar.
- **Root cause:** top-0 / top-6 offsets with lower z-index than the navbar.
- **Customer impact:** Core controls on two page types are unusable.
- **Recommended fix:** Use one navbar-height CSS variable for offsets.
- **Dependency risk:** Navbar height changes on scroll; test both states.

### SH-NAV-02 · Every Book / Enquire / Plan button dead-ends and drops what was clicked

**P1 · CONFIRMED · Phase 02** · Tests: NAV-book, DST-enq, DST-banner, DST-rec, DST-expert, PKG-book, PKG-offer, PKG-custom

- **Files:** src/components/Navbar.jsx:171, 325; src/pages/Destinations.jsx:619, 980, 1190, 1278, 1329; src/pages/Packages.jsx; src/pages/ExploreIndia.jsx:369-382
- **Reproduce:** On /packages click "Book Now" on any package.
- **Expected:** A form that already names the package.
- **Actual:** Lands on /explore-india with "Please select at least one attraction first to begin booking." No form.
- **Root cause:** All CTAs link to ?book=true, which requires attractions selected on that page; no item is passed.
- **Customer impact:** Visitors with clear buying intent cannot enquire. Package bookings are impossible.
- **Recommended fix:** One reusable inquiry form that accepts package/destination context and allows zero attractions.
- **Dependency risk:** Changes the inquiry payload; agree the fields with whoever reads the leads.

### SH-CON-01 · Contact form sends empty or invalid inquiries

**P1 · CONFIRMED · Phase 02** · Tests: CON-req1, CON-req2, CON-email, CON-phone, CON-past, CON-enter

- **Files:** src/pages/Contact.jsx:129-161, 353, 450-507, 560-566
- **Reproduce:** On /contact press Next twice without typing, then submit; or press Enter on step 1.
- **Expected:** Required and format errors.
- **Actual:** Request sent with no email, phone or destination; "abc" accepted as email and phone; past date accepted.
- **Root cause:** "required" applies only to the rendered step and Next is type="button", so validation never runs; no date min.
- **Customer impact:** Junk and uncontactable leads; visitors believe they enquired.
- **Recommended fix:** Validate per step and again on submit.
- **Dependency risk:** None.

### SH-CON-02 · Failed submission is silent; repeated clicks send duplicates

**P1 · CONFIRMED · Phase 02** · Tests: CON-neterr, CON-double

- **Files:** src/pages/Contact.jsx:132-161, 569-576
- **Reproduce:** Block the network (or double-click) and submit.
- **Expected:** Loading state, one request, clear error with a phone fallback.
- **Actual:** No message on failure; three clicks sent three requests.
- **Root cause:** Only data.success is handled; catch just logs; no loading state.
- **Customer impact:** Lost and duplicated leads.
- **Recommended fix:** Reuse the status handling in DestinationPage.jsx (idle/loading/success/error).
- **Dependency risk:** None.

### SH-FORM-01 · Lead delivery has never been verified end to end

**P1 · UNVERIFIED · Phase 02** · Tests: EXP-delivery, CON-delivery

- **Files:** ExploreIndia.jsx, DestinationPage.jsx, Contact.jsx (Web3Forms)
- **Reproduce:** Not run: live submissions were excluded from this phase.
- **Expected:** An inquiry arrives in the agency inbox.
- **Actual:** Unknown. Requests were captured and aborted. Success screens were not exercised against a real response.
- **Root cause:** Needs an authorised test key or a supervised live test.
- **Customer impact:** If the key or inbox is wrong, every lead is lost.
- **Recommended fix:** Owner runs one clearly labelled test per form and confirms receipt, or provides a test key.
- **Dependency risk:** Web3Forms free-tier limits were not checked.

### SH-HOME-01 · Hero search (destination, date, guests) is not rendered

**P1 · NOT IMPLEMENTED · Phase 07** · Tests: HOME-search

- **Files:** src/components/Hero.jsx:18-110
- **Reproduce:** Open the home page.
- **Expected:** A search box.
- **Actual:** No inputs. The handlers and autocomplete exist in code; nothing in the UI leads to /search.
- **Root cause:** Markup removed or never added.
- **Customer impact:** No search from the home page.
- **Recommended fix:** Decide: restore the search UI or delete the unused logic.
- **Dependency risk:** Restoring needs SH-NAV-01 and SH-SRCH-01 fixed first.

### SH-HOME-03 · Home packages do not exist on the Packages page; destination cards all open the same list

**P1 · CONFIRMED · Phase 02** · Tests: HOME-dest, HOME-pkg

- **Files:** src/pages/Home.jsx:99-128, 367, 438
- **Reproduce:** Click "Book Now" on "Royal Rajasthan Circuit".
- **Expected:** That package.
- **Actual:** /packages shows Silver, Gold and Platinum only. All six destination cards open generic /destinations.
- **Root cause:** Separate hardcoded arrays and fixed link targets.
- **Customer impact:** Advertised products cannot be found.
- **Recommended fix:** One shared data source; link each card to its item.
- **Dependency risk:** Owner must say which package list is real.

### SH-HOME-04 · Newsletter forms discard the address; the footer one reports success

**P1 · CONFIRMED · Phase 02** · Tests: FOOT-news, HOME-news

- **Files:** src/components/Footer.jsx:61-64, 174; src/pages/Home.jsx:632
- **Reproduce:** Enter an email in the footer and subscribe.
- **Expected:** The address is stored, or no form.
- **Actual:** Footer shows "✓ Done!" with zero requests. Home form does nothing.
- **Root cause:** No backend or service behind either form.
- **Customer impact:** Subscribers are lost and misled.
- **Recommended fix:** Remove both until a real consent-based service is chosen.
- **Dependency risk:** A real service adds data-protection duties (SH-TRUST-05).

### SH-TRUST-01 · Testimonials use stock photos and stock videos as if they were customers

**P1 · CONFIRMED · Phase 03**

- **Files:** src/pages/Home.jsx:149-190; src/pages/Contact.jsx:85-98; src/pages/Packages.jsx:44, 85, 126
- **Reproduce:** Inspect avatar and video URLs.
- **Expected:** Real, consented reviews or none.
- **Actual:** Unsplash model portraits and mixkit clips labelled "Watch Video Story" and "Verified Reviews". Stock media is confirmed; whether the quotes are genuine is UNVERIFIED.
- **Root cause:** Template content.
- **Customer impact:** Misleading-advertising risk and loss of trust.
- **Recommended fix:** Remove until real reviews with permission exist.
- **Dependency risk:** Home and Contact layouts lose a section.

### SH-TRUST-02 · Ratings, traveller counts and claims are unsupported and contradict each other

**P1 · UNVERIFIED · Phase 03**

- **Files:** src/pages/Destinations.jsx:415-418, 1316; src/components/Footer.jsx:148-153; src/pages/Packages.jsx:265-267; data arrays
- **Reproduce:** Compare the pages.
- **Expected:** Figures that can be evidenced.
- **Actual:** 10,000+ and 50,000+ travellers; 29 states/127 cities/732 places versus "7 states, 50+ cities, 400+ places"; 4.9★ "Google Verified" with no link; per-item ratings and booking counts hardcoded.
- **Root cause:** Hardcoded marketing text.
- **Customer impact:** Legal and reputational risk.
- **Recommended fix:** Owner supplies evidence or the figure is removed.
- **Dependency risk:** Sorting by popularity and rating uses these fields.

### SH-TRUST-03 · "Trusted Partners" shows airline and hotel brands with hand-drawn logos

**P1 · SUSPECTED · Phase 03**

- **Files:** src/components/PartnerLogos.jsx
- **Reproduce:** Scroll to the partner strip.
- **Expected:** Only contracted partners, with approved marks.
- **Actual:** Emirates, Qatar Airways, Hilton, Marriott, Hyatt and Taj are shown. No evidence of any agreement is in the project.
- **Root cause:** Template content.
- **Customer impact:** Trademark and false-affiliation exposure.
- **Recommended fix:** Remove unless the owner has written permission.
- **Dependency risk:** None.

### SH-TRUST-04 · Placeholder phone numbers on sales buttons

**P1 · CONFIRMED · Phase 02** · Tests: CON-tel, PKG-phone

- **Files:** src/pages/Contact.jsx:793; src/pages/Packages.jsx:804
- **Reproduce:** Tap "Talk To Travel Specialist" or "Speak with Advisors".
- **Expected:** The agency number.
- **Actual:** Dials +1 800 123 4567 or +1 800 555 1234. Elsewhere the number is +91 96507 82439.
- **Root cause:** Template numbers left in.
- **Customer impact:** Hot leads call a stranger or a dead line.
- **Recommended fix:** Use one constant for contact details; owner confirms the number.
- **Dependency risk:** None.

### SH-TRUST-05 · No privacy policy, terms or cancellation/refund policy while collecting personal data

**P1 · NOT IMPLEMENTED · Phase 03** · Tests: FOOT-links

- **Files:** src/components/Footer.jsx:10-11, 197-198; all three forms
- **Reproduce:** Look for the policies.
- **Expected:** Published pages and a consent notice.
- **Actual:** Links go to "#". Forms promise details are never shared, but they go to the third-party service Web3Forms.
- **Root cause:** Not written.
- **Customer impact:** Legal exposure (India DPDP Act 2023; current obligations and dates need a lawyer) and customer distrust.
- **Recommended fix:** Owner/lawyer supplies text; add pages, consent line and accurate processor wording.
- **Dependency risk:** Needs real business facts; do not invent them.

### SH-PKG-01 · Trip Tier filter does nothing

**P1 · CONFIRMED · Phase 02** · Tests: PKG-Tier-Weekend Escape, PKG-Tier-Heritage Circuit, PKG-Tier-Ultra-Premium India

- **Files:** src/pages/Packages.jsx:152, 186-207, 302
- **Reproduce:** Choose "Ultra-Premium India".
- **Expected:** Only matching packages.
- **Actual:** All three shown.
- **Root cause:** selectedTier is never read by getFilteredPackages.
- **Customer impact:** The first filter a visitor tries is broken.
- **Recommended fix:** Apply it.
- **Dependency risk:** Tier labels need a matching data field.

### SH-IMG-01 · 15 image URLs return 404

**P1 · CONFIRMED · Phase 02**

- **Files:** Home.jsx, Destinations.jsx, Packages.jsx, ExploreIndia.jsx:54-84, src/data/indiaDestinations.js
- **Reproduce:** Load the pages; see 07 for the URL list.
- **Expected:** Images load.
- **Actual:** Broken on Home (1), Destinations (3), Explore India (8), Packages (2). In the dataset 19 states (67 cities) use a dead image.
- **Root cause:** Hotlinked third-party photos that no longer exist.
- **Customer impact:** The product looks broken.
- **Recommended fix:** Self-host licensed, correctly labelled images; add a fallback.
- **Dependency risk:** Licensing for every replacement.

### SH-IMG-02 · Photos do not match their labels

**P1 · CONFIRMED · Phase 04**

- **Files:** See 07
- **Reproduce:** Compare captions and pictures (screenshots/image-mismatches.jpg).
- **Expected:** Picture of the named place.
- **Actual:** Odisha shows women's shoes; Rajasthan package and desert safari show Kerala or a non-Indian desert; Varanasi shows a camper van on a beach; Haryana shows the Taj Mahal.
- **Root cause:** Stock photo IDs assigned without checking.
- **Customer impact:** Severe credibility damage for a travel seller.
- **Recommended fix:** Editorial image review with a source and licence record.
- **Dependency risk:** Judged by eye; owner should review all.

### SH-PERF-01 · Home page takes 17.3 s to show its largest content on mobile (lab)

**P1 · CONFIRMED · Phase 02**

- **Files:** src/assets/hero-india.png; public/logo.png; Home.jsx
- **Reproduce:** Run Lighthouse mobile on the live home page.
- **Expected:** LCP under 2.5 s.
- **Actual:** Performance 36, LCP 17.3 s, TBT 3,950 ms, 5.1 MB; hero PNG 2.8 MB, logo 357 KB. Single run.
- **Root cause:** Uncompressed PNGs and many eager remote images.
- **Customer impact:** Mobile visitors leave before the page appears.
- **Recommended fix:** Responsive AVIF/WebP hero and small logo.
- **Dependency risk:** Visual check after compression.

### SH-PDF-01 · Downloadable guide has garbled symbols, an overflowing cover and a wrong web address

**P1 · CONFIRMED · Phase 02**

- **Files:** src/utils/generatePDF.js:47-50, 78, 193, 241
- **Reproduce:** Click "Download PDF Guide" and open it.
- **Expected:** Clean document with the real domain.
- **Actual:** Emoji print as junk characters, the state list runs off the cover, and it prints www.safaryatri.com. 62 uncompressed pages.
- **Root cause:** Built-in Helvetica has no emoji; old brand domain hardcoded.
- **Customer impact:** A customer-facing file looks broken and points to another domain.
- **Recommended fix:** Remove emoji, paginate the cover, use the real domain, enable compression.
- **Dependency risk:** Who owns safaryatri.com is unknown.

### SH-DATA-01 · State and union-territory classification is wrong

**P1 · CONFIRMED · Phase 04**

- **Files:** src/data/indiaDestinations.js; index.html; Destinations.jsx:124
- **Reproduce:** Count states in the data.
- **Expected:** 28 states and 8 union territories.
- **Actual:** "29 states" includes Jammu & Kashmir (a union territory since 2019); Ladakh is filed under it; other union territories are absent.
- **Root cause:** Dataset predates the reorganisation.
- **Customer impact:** Visible factual error for a travel expert.
- **Recommended fix:** Add a type field (state / UT), split Ladakh, fix counts from data.
- **Dependency risk:** Slugs, PDF, counts and copy all change.

## P2

### SH-DEP-02 · No "page not found" route

**P2 · NOT IMPLEMENTED · Phase 02** · Tests: NAV-404

- **Files:** src/App.jsx:19-27
- **Reproduce:** Run locally and open /anything.
- **Expected:** A not-found page with links back.
- **Actual:** Only navbar and footer render around an empty main; the console warns "No routes matched".
- **Root cause:** No path="*" route.
- **Customer impact:** Visitors think the site is broken; after SH-DEP-01 this becomes a soft 404.
- **Recommended fix:** Add a catch-all route with a heading and links, and set noindex on it.
- **Dependency risk:** None.

### SH-EXP-03 · State, city and attraction views have no URL; Back leaves the page

**P2 · NOT IMPLEMENTED · Phase 07** · Tests: EXP-url

- **Files:** src/pages/ExploreIndia.jsx:306-315
- **Reproduce:** Select a state, then press browser Back.
- **Expected:** Back returns to the state grid; the view can be shared.
- **Actual:** URL never changes; Back leaves /explore-india.
- **Root cause:** View and selection live in component state.
- **Customer impact:** Cannot share or advertise a state; no search indexing per state.
- **Recommended fix:** Add routes such as /explore-india/:state/:city with stable slugs.
- **Dependency risk:** Needs SH-DEP-01 first and agreed slugs (see SH-DATA-02).

### SH-EXP-04 · Explore India inquiry collects no travel date

**P2 · NOT IMPLEMENTED · Phase 02** · Tests: EXP-date

- **Files:** src/pages/ExploreIndia.jsx:1205-1270
- **Reproduce:** Open the inquiry form.
- **Expected:** A travel date or month field.
- **Actual:** No date input.
- **Root cause:** Field never built.
- **Customer impact:** The agency cannot quote without a follow-up.
- **Recommended fix:** Add a date or month field with a minimum of today.
- **Dependency risk:** The Web3Forms payload gains a field.

### SH-EXP-05 · Phone numbers such as 0000000000 are accepted

**P2 · CONFIRMED · Phase 02** · Tests: EXP-phone-zero, DET-phone0

- **Files:** src/pages/ExploreIndia.jsx:500-503; src/pages/DestinationPage.jsx:355
- **Reproduce:** Submit with phone 0000000000.
- **Expected:** Rejected.
- **Actual:** Request is sent (intercepted in test). The WhatsApp field is not validated at all.
- **Root cause:** Rule is only ^\d{10}$.
- **Customer impact:** Unreachable leads.
- **Recommended fix:** Shared validator: Indian mobile ^[6-9]\d{9}$, optional +91; decide how to treat foreign numbers.
- **Dependency risk:** A strict rule would block international customers if the business serves them.

### SH-DET-02 · "Popular destinations" links Goa, Kerala and Varanasi show "Destination Not Found"

**P2 · CONFIRMED · Phase 02** · Tests: DET-pop-Goa, DET-pop-Kerala, DET-pop-Varanasi

- **Files:** src/utils/searchDestinations.js:122-133
- **Reproduce:** Open /destination/x, click "Goa" under popular destinations.
- **Expected:** A destination page.
- **Actual:** Not found for all three.
- **Root cause:** They are state names or a different spelling, not city slugs (the city is "Varanasi (Banaras)").
- **Customer impact:** Dead ends on popular places.
- **Recommended fix:** Link states to a state view and use real slugs.
- **Dependency risk:** Ties to SH-DATA-04.

### SH-NAV-03 · Second "Book Now" on Explore India does nothing

**P2 · CONFIRMED · Phase 02** · Tests: NAV-book-repeat

- **Files:** src/pages/ExploreIndia.jsx:369-382
- **Reproduce:** On /explore-india click "Book Now" twice.
- **Expected:** Same response each time.
- **Actual:** No toast, no form.
- **Root cause:** window.history.replaceState bypasses the router, so router state still holds ?book=true.
- **Customer impact:** Button appears dead.
- **Recommended fix:** Use the router's setSearchParams.
- **Dependency risk:** Resolve together with SH-NAV-02.

### SH-NAV-04 · No Contact link in the navbar

**P2 · NOT IMPLEMENTED · Phase 02** · Tests: NAV-contact

- **Files:** src/components/Navbar.jsx:21
- **Reproduce:** Look for Contact in the header.
- **Expected:** Contact is reachable from the header.
- **Actual:** Only reachable from the footer.
- **Root cause:** Missing from NAV_LINKS.
- **Customer impact:** Harder to reach the agency.
- **Recommended fix:** Add the link.
- **Dependency risk:** Check navbar width at 1024 px.

### SH-HOME-02 · No H1; hero headline is part of a 2.9 MB image

**P2 · CONFIRMED · Phase 05**

- **Files:** src/components/Hero.jsx; src/assets/hero-india.png
- **Reproduce:** Open the home page at 390 px.
- **Expected:** Live text heading that reflows.
- **Actual:** No H1; "INDIA" and the tagline are cropped.
- **Root cause:** Text baked into the image.
- **Customer impact:** Weak SEO and accessibility; cropped brand message on phones.
- **Recommended fix:** Text-free photograph plus HTML heading.
- **Dependency risk:** Needs a licensed replacement photograph.

### SH-HOME-05 · Video testimonials do not play

**P2 · CONFIRMED · Phase 03** · Tests: HOME-video

- **Files:** src/pages/Home.jsx:149-190, 793-828
- **Reproduce:** Open a testimonial video.
- **Expected:** Video plays.
- **Actual:** Player shows nothing; all four mixkit URLs return 403.
- **Root cause:** Hotlinked stock videos refused by the host.
- **Customer impact:** Visibly broken feature.
- **Recommended fix:** Remove until real, consented customer videos exist.
- **Dependency risk:** Tied to SH-TRUST-01.

### SH-FOOT-01 · About, Blog and social links are placeholders; destination links are generic

**P2 · NOT IMPLEMENTED · Phase 03** · Tests: FOOT-links, FOOT-dest

- **Files:** src/components/Footer.jsx:6-18, 51-54
- **Reproduce:** Click any of them.
- **Expected:** Real destination or nothing.
- **Actual:** href="#"; Rajasthan, Kerala, Goa and Kashmir all open /explore-india.
- **Root cause:** Placeholders never replaced.
- **Customer impact:** Looks unfinished.
- **Recommended fix:** Remove unavailable links; deep-link the rest.
- **Dependency risk:** Deep links depend on SH-EXP-03.

### SH-TRUST-06 · Static "book within 48 hours" scarcity banner

**P2 · CONFIRMED · Phase 03**

- **Files:** src/pages/Packages.jsx:395-401
- **Reproduce:** Revisit on another day.
- **Expected:** Real deadlines only.
- **Actual:** Same "Limited Availability" message with no date or stock behind it.
- **Root cause:** Hardcoded.
- **Customer impact:** Deceptive-pattern risk.
- **Recommended fix:** Remove.
- **Dependency risk:** None.

### SH-TRUST-07 · International and visa copy contradicts an India-only offer

**P2 · CONFIRMED · Phase 03**

- **Files:** src/pages/Contact.jsx:22, 85-98, 383; src/pages/Packages.jsx:723; src/pages/Destinations.jsx:20
- **Reproduce:** Read /contact and /packages.
- **Expected:** Consistent positioning.
- **Actual:** "50+ Countries", Santorini and Swiss Alps reviews, "Maldives, Switzerland" placeholder, "Full Visa Assistance", "No Visa" chips on domestic trips.
- **Root cause:** Mixed template content.
- **Customer impact:** Visitors cannot tell what is sold.
- **Recommended fix:** Owner decides scope; rewrite copy.
- **Dependency risk:** Affects FAQ and hero imagery.

### SH-DST-01 · "Extended" and "7+ Days" filters always return nothing

**P2 · CONFIRMED · Phase 02** · Tests: DST-Category-Extended, DST-Duration-7+ Days

- **Files:** src/pages/Destinations.jsx:335-344, 494-532
- **Reproduce:** Choose "7+ Days".
- **Expected:** Matching trips, or no such option.
- **Actual:** 0 results. Trip Category duplicates Duration, and cards say "Nights" while filters say "Days".
- **Root cause:** Test is durationDays > 7 and the longest is 7.
- **Customer impact:** Looks empty.
- **Recommended fix:** Merge the two filters; define nights consistently.
- **Dependency risk:** None.

### SH-DST-03 · No "Clear all filters" on Destinations or Packages

**P2 · NOT IMPLEMENTED · Phase 02** · Tests: DST-clear, PKG-reset

- **Files:** src/pages/Destinations.jsx; src/pages/Packages.jsx:420-429
- **Reproduce:** Apply filters until empty.
- **Expected:** One-tap reset.
- **Actual:** No control; Packages text says "Try resetting filters".
- **Root cause:** Not built.
- **Customer impact:** Visitors get stuck.
- **Recommended fix:** Add reset to both.
- **Dependency risk:** None.

### SH-DST-04 · Map pins cannot be clicked or focused

**P2 · CONFIRMED · Phase 02** · Tests: DST-pin-svg, DST-pin-kbd

- **Files:** src/pages/Destinations.jsx:733-739, 830
- **Reproduce:** Switch to map view and click a pin.
- **Expected:** Destination panel opens.
- **Actual:** Nothing; 0 of 12 pins are keyboard focusable. The side list does work.
- **Root cause:** A decorative overlay (absolute inset-0 opacity-[0.03]) covers the SVG.
- **Customer impact:** Map is decorative only.
- **Recommended fix:** pointer-events-none on the overlay; make pins buttons.
- **Dependency risk:** Resolve together with SH-DST-07.

### SH-DST-07 · Hand-drawn India map may misrepresent national boundaries

**P2 · SUSPECTED · Phase 04**

- **Files:** src/pages/Destinations.jsx:633-635, 739-779
- **Reproduce:** Open map view.
- **Expected:** An officially compliant outline or a schematic without borders.
- **Actual:** Crude outline with a neighbouring country drawn. Not checked against an official map.
- **Root cause:** Hand-written SVG path.
- **Customer impact:** Possible legal issue for an Indian business.
- **Recommended fix:** Use a Survey of India compliant map or remove the outline.
- **Dependency risk:** Pin coordinates must be recalculated.

### SH-PKG-02 · Four Travel Style options and common searches return nothing

**P2 · CONFIRMED · Phase 04** · Tests: PKG-Style-Luxury, PKG-Style-Romantic, PKG-Style-Adventure, PKG-Style-Spiritual, PKG-search-kerala, PKG-search-kashmir

- **Files:** src/pages/Packages.jsx:186-207
- **Reproduce:** Pick Luxury, Romantic, Adventure or Spiritual; search "Kerala" or "Kashmir".
- **Expected:** Relevant packages or options hidden.
- **Actual:** 0 packages.
- **Root cause:** No package carries those values; search ignores itinerary and offer names, though Kerala and Kashmir offers are advertised.
- **Customer impact:** Advertised trips appear not to exist.
- **Recommended fix:** Derive options from data; search itinerary and locations.
- **Dependency risk:** Needs real package data.

### SH-PKG-03 · Inclusions contradict each other

**P2 · CONFIRMED · Phase 03**

- **Files:** src/pages/Packages.jsx:11-150, 497
- **Reproduce:** Compare card icons, feature list and comparison table.
- **Expected:** One statement per inclusion.
- **Actual:** Silver shows "All Meals Included" and also "Daily Buffet Breakfast"; flights "Add-on" versus other wording; labels read "4-Star* Stay" and "Private* Stay".
- **Root cause:** Hand-maintained duplicate fields.
- **Customer impact:** Disputes over what was sold.
- **Recommended fix:** One inclusions/exclusions list per package, rendered everywhere.
- **Dependency risk:** Owner must confirm real inclusions.

### SH-PKG-04 · No price, quote explanation, exclusions, terms or package page

**P2 · NOT IMPLEMENTED · Phase 07**

- **Files:** src/pages/Packages.jsx
- **Reproduce:** Look for a price or package URL.
- **Expected:** Starting price or "price on request", exclusions, terms, shareable page.
- **Actual:** None present.
- **Root cause:** Not built.
- **Customer impact:** Low conversion; packages cannot be shared.
- **Recommended fix:** Add package routes and a data model with price basis.
- **Dependency risk:** Never invent prices.

### SH-PKG-05 · "Details" switches an itinerary that is off screen

**P2 · CONFIRMED · Phase 02** · Tests: PKG-details

- **Files:** src/pages/Packages.jsx:536
- **Reproduce:** Click "Details" on a card.
- **Expected:** The itinerary is shown.
- **Actual:** Tab changes out of view; scroll moves up.
- **Root cause:** No scroll to the section.
- **Customer impact:** Button seems dead.
- **Recommended fix:** Scroll to and focus the itinerary.
- **Dependency risk:** None.

### SH-IMG-03 · The same photograph stands for many places

**P2 · CONFIRMED · Phase 04**

- **Files:** src/data/indiaDestinations.js; ExploreIndia.jsx:54-84; Home.jsx:85, 92
- **Reproduce:** Scroll the state grid and city views.
- **Expected:** Distinct imagery.
- **Actual:** 17 states share one (dead) URL; Uttarakhand and Himachal share one; several labels reuse one mountain scene.
- **Root cause:** Copy-paste data.
- **Customer impact:** Looks templated.
- **Recommended fix:** Part of the image review.
- **Dependency risk:** None.

### SH-SEO-01 · Every route has the same title and description; no canonical or social tags

**P2 · CONFIRMED · Phase 06**

- **Files:** index.html
- **Reproduce:** View any route.
- **Expected:** Unique metadata per page.
- **Actual:** One title; 0 canonical, Open Graph or Twitter tags.
- **Root cause:** Static head only.
- **Customer impact:** Poor ranking and link previews.
- **Recommended fix:** Per-route metadata (React 19 supports &lt;title>/&lt;meta> in components); prerender for social crawlers.
- **Dependency risk:** Do after routing and slugs are settled.

### SH-SEO-02 · No robots.txt, sitemap.xml or structured data

**P2 · NOT IMPLEMENTED · Phase 06**

- **Files:** public/
- **Reproduce:** Request /robots.txt and /sitemap.xml.
- **Expected:** Both exist; JSON-LD on key pages.
- **Actual:** 404; 0 JSON-LD.
- **Root cause:** Not created.
- **Customer impact:** Slower discovery.
- **Recommended fix:** Generate at build time; add TravelAgency schema with verified facts only.
- **Dependency risk:** No review or rating markup until reviews are real.

### SH-A11Y-01 · Insufficient colour contrast

**P2 · CONFIRMED · Phase 05**

- **Files:** All pages; src/index.css
- **Reproduce:** Run axe-core (see 08).
- **Expected:** WCAG 2.2 AA 1.4.3.
- **Actual:** Serious violations: Home 26, Destinations 79-80, Explore 101-104, Packages 37-38, Contact 22-24 nodes.
- **Root cause:** Light grey text and bright teal on white.
- **Customer impact:** Hard to read, especially outdoors.
- **Recommended fix:** Fix with the new palette and check each pair.
- **Dependency risk:** Do with the design-system migration.

### SH-A11Y-02 · Buttons without names, unlabeled fields and links wrapping buttons

**P2 · CONFIRMED · Phase 02** · Tests: CON-labels

- **Files:** Destinations.jsx, Packages.jsx, Home.jsx, Contact.jsx:423, DestinationPage.jsx, Footer.jsx
- **Reproduce:** Run axe-core; click a form label.
- **Expected:** Every control named; no nested interactive elements.
- **Actual:** Heart and carousel buttons unnamed; labels not tied to inputs; unnamed selects; a>button nesting on most pages.
- **Root cause:** Missing aria-label / htmlFor / id.
- **Customer impact:** Screen-reader users cannot complete forms.
- **Recommended fix:** Add names and associations; style links as buttons.
- **Dependency risk:** None.

### SH-A11Y-03 · Dialogs and menus are not keyboard accessible

**P2 · CONFIRMED · Phase 02** · Tests: EXP-modal-a11y, NAV-mob-kbd, HOME-gal-kbd

- **Files:** ExploreIndia.jsx:1142-1180; Navbar.jsx:238-248; Home.jsx:567-618, 793-828
- **Reproduce:** Open the inquiry modal or mobile menu and press Tab, then Escape.
- **Expected:** Focus moves in, stays in, Escape closes, focus returns.
- **Actual:** Explore modal has no dialog role and 8/8 tab stops fall outside; Escape does nothing; gallery thumbnails are not focusable.
- **Root cause:** No focus management.
- **Customer impact:** Keyboard users are blocked.
- **Recommended fix:** One accessible dialog component.
- **Dependency risk:** None.

### SH-PERF-02 · No lazy loading or responsive image sources

**P2 · CONFIRMED · Phase 06**

- **Files:** All image tags
- **Reproduce:** Inspect the DOM.
- **Expected:** Off-screen images deferred; sizes per viewport.
- **Actual:** 0 lazy images and 0 srcset; 32 images on Home.
- **Root cause:** Not implemented.
- **Customer impact:** Wasted data.
- **Recommended fix:** loading="lazy", width/height, srcset.
- **Dependency risk:** Do not lazy-load the hero.

### SH-PERF-03 · All routes ship in one 1.17 MB script

**P2 · CONFIRMED · Phase 06**

- **Files:** src/App.jsx; vite.config.js
- **Reproduce:** npm run build.
- **Expected:** Route-level splitting.
- **Actual:** Main JS 1,170 kB (351 kB gzip); build warns. Animation cost as a cause of blocking time is SUSPECTED, not profiled.
- **Root cause:** No React.lazy; PDF library and data in the entry bundle.
- **Customer impact:** Slow start on low-end phones.
- **Recommended fix:** Lazy routes and dynamic import of jsPDF and data.
- **Dependency risk:** Add loading states.

### SH-DATA-02 · Some official names may be out of date

**P2 · SUSPECTED · Phase 04**

- **Files:** src/data/indiaDestinations.js
- **Reproduce:** Check names.
- **Expected:** Current official names.
- **Actual:** "Kerala" was renamed "Keralam" from 25 August 2026 (web sources in 07); "Aurangabad" was renamed Chhatrapati Sambhajinagar (not re-checked).
- **Root cause:** Data not maintained.
- **Customer impact:** Accuracy.
- **Recommended fix:** Owner chooses display form, for example "Kerala (Keralam)".
- **Dependency risk:** Keep existing slugs and search aliases.

### SH-DATA-04 · Travel data is duplicated in separate, conflicting arrays

**P2 · CONFIRMED · Phase 04**

- **Files:** Home.jsx, Destinations.jsx, Packages.jsx, ExploreIndia.jsx, searchDestinations.js, indiaDestinations.js
- **Reproduce:** Compare the same place across pages.
- **Expected:** One source of truth.
- **Actual:** Different names, ratings, durations and images.
- **Root cause:** Each page hardcodes its own data.
- **Customer impact:** Root cause of several issues above.
- **Recommended fix:** Single typed data module with IDs; migrate page by page.
- **Dependency risk:** Do not delete existing records; map them.

### SH-SEC-01 · Forms have no spam protection

**P2 · CONFIRMED · Phase 06**

- **Files:** ExploreIndia.jsx:18; DestinationPage.jsx:18; Contact.jsx:136
- **Reproduce:** Read the submit code.
- **Expected:** Honeypot or captcha.
- **Actual:** Public Web3Forms key in the client (normal for that service) with no bot check.
- **Root cause:** Not configured.
- **Customer impact:** Inbox flooding and quota exhaustion.
- **Recommended fix:** Enable honeypot/hCaptcha and any domain restriction the plan offers; keep one config constant.
- **Dependency risk:** Test before release. Never print the key in reports.

### SH-SEC-02 · Security headers are missing

**P2 · CONFIRMED · Phase 06**

- **Files:** (missing) vercel.json
- **Reproduce:** curl -I the live site.
- **Expected:** CSP, nosniff, frame and referrer policies.
- **Actual:** Only HSTS.
- **Root cause:** No header configuration.
- **Customer impact:** Weaker protection against clickjacking and injection.
- **Recommended fix:** Add headers in vercel.json; start CSP in report-only.
- **Dependency risk:** CSP can break fonts, images and form posts.

### SH-SEC-03 · Dependency audit reports 11 vulnerabilities

**P2 · CONFIRMED · Phase 06**

- **Files:** package-lock.json
- **Reproduce:** npm audit.
- **Expected:** No known high or critical.
- **Actual:** 1 critical, 6 high, 4 moderate. Production-only: 3 (2 high, 1 moderate). The critical one is in the Vite dev server.
- **Root cause:** Outdated versions.
- **Customer impact:** Mainly developer-machine risk; low for the shipped app (judgement from advisory scope, not tested).
- **Recommended fix:** Update react-router and jspdf chain; plan the Vite major upgrade separately.
- **Dependency risk:** Vite upgrade is breaking.

### SH-ENG-01 · node_modules and dist are committed; no .gitignore

**P2 · CONFIRMED · Phase 02**

- **Files:** repository root
- **Reproduce:** git ls-files.
- **Expected:** Only source is tracked.
- **Actual:** 12,566 of 12,605 tracked files are node_modules (macOS arm64 binaries).
- **Root cause:** No .gitignore.
- **Customer impact:** Bloated repo; committed native binaries may not match the build machine.
- **Recommended fix:** Add .gitignore and git rm --cached (keeps local files).
- **Dependency risk:** Needs owner approval; history stays large unless rewritten.

### SH-ENG-02 · No tests, lint, type check or CI

**P2 · NOT IMPLEMENTED · Phase 02**

- **Files:** package.json
- **Reproduce:** npm run.
- **Expected:** Automated checks.
- **Actual:** Only dev, build, preview.
- **Root cause:** Never set up.
- **Customer impact:** Regressions go unnoticed.
- **Recommended fix:** Add lint and a small end-to-end smoke suite for the forms and routes.
- **Dependency risk:** Hercules config must be fixed first for the required E2E path.

## P3

### SH-EXP-06 · Selections are lost on reload or navigation

**P3 · CONFIRMED · Phase 07** · Tests: EXP-persist

- **Files:** src/pages/ExploreIndia.jsx:315
- **Reproduce:** Select places, go to another page, return.
- **Expected:** Selection kept for the session.
- **Actual:** Selection is empty.
- **Root cause:** Component state only.
- **Customer impact:** Visitors rebuild their list.
- **Recommended fix:** Persist in sessionStorage with shape validation.
- **Dependency risk:** Version the stored shape (see SH-DST-05).

### SH-EXP-07 · Remove buttons on selection chips are invisible on touch devices

**P3 · SUSPECTED · Phase 02**

- **Files:** src/pages/ExploreIndia.jsx:270
- **Reproduce:** On a touch device view the selected list.
- **Expected:** Remove control is visible.
- **Actual:** Button is opacity-0 until hover. Found in code; not tried on a real device.
- **Root cause:** Hover-only styling.
- **Customer impact:** Visitors cannot see how to remove a place.
- **Recommended fix:** Always visible below lg.
- **Dependency risk:** None.

### SH-EXP-08 · Stacked hero cards overlap and intercept each other

**P3 · CONFIRMED · Phase 05**

- **Files:** src/pages/ExploreIndia.jsx (hero card stack)
- **Reproduce:** Open /explore-india at 1366 px.
- **Expected:** Cards read cleanly and respond predictably.
- **Actual:** With the broken Kashmir image, "Kashmir" and "Rajasthan" labels overlap; an automated click on "Rajasthan" was intercepted by the Kashmir card.
- **Root cause:** Animated, overlapping absolute cards.
- **Customer impact:** Looks broken on first view.
- **Recommended fix:** Replace with a static composition or fix stacking order.
- **Dependency risk:** Visual only.

### SH-SRCH-01 · Malformed date in URL shows "Invalid Date"

**P3 · CONFIRMED · Phase 02** · Tests: SRCH-baddate

- **Files:** src/pages/SearchResults.jsx:124
- **Reproduce:** Open /search?date=abc.
- **Expected:** Date ignored.
- **Actual:** "Invalid Date" is shown.
- **Root cause:** No validation of the parameter.
- **Customer impact:** Cosmetic.
- **Recommended fix:** Validate before formatting.
- **Dependency risk:** None.

### SH-HOME-06 · Destination and experience cards look clickable but do nothing

**P3 · NOT IMPLEMENTED · Phase 07** · Tests: HOME-destcard, HOME-exp

- **Files:** src/pages/Home.jsx:286, 530-550
- **Reproduce:** Click a card body or an experience card.
- **Expected:** Navigation or no hover affordance.
- **Actual:** Nothing happens.
- **Root cause:** Hover styling without a link.
- **Customer impact:** Confusing.
- **Recommended fix:** Link them or remove the affordance.
- **Dependency risk:** None.

### SH-HOME-07 · Unrendered FAQ holds policy statements that may not be true

**P3 · CONFIRMED · Phase 03**

- **Files:** src/pages/Home.jsx:210-216
- **Reproduce:** Read the source; the FAQ is not on screen.
- **Expected:** Only approved policy text.
- **Actual:** Declares refund windows, bundled insurance and online payment; no payment feature exists.
- **Root cause:** Dead code.
- **Customer impact:** Would publish unapproved terms if rendered.
- **Recommended fix:** Remove, or replace with owner-approved text.
- **Dependency risk:** None.

### SH-TRUST-08 · Office addresses and contact email not verified

**P3 · UNVERIFIED · Phase 03**

- **Files:** src/pages/Contact.jsx:45-49; src/components/Footer.jsx:96
- **Reproduce:** Read the office list.
- **Expected:** Verifiable addresses.
- **Actual:** Three vague office addresses share one phone number. The email is spelled "safarhumara05" while the brand is "Safar Hamara".
- **Root cause:** Unknown.
- **Customer impact:** Possible wrong contact details.
- **Recommended fix:** Owner confirms each.
- **Dependency risk:** None.

### SH-DST-02 · Search fails with surrounding spaces

**P3 · CONFIRMED · Phase 02** · Tests: DST-search-goa

- **Files:** src/pages/Destinations.jsx:327-333
- **Reproduce:** Search "  goa  ".
- **Expected:** Goa.
- **Actual:** 0 results.
- **Root cause:** Query not trimmed.
- **Customer impact:** Minor, common with mobile keyboards.
- **Recommended fix:** Trim.
- **Dependency risk:** None.

### SH-DST-05 · Corrupted saved-favourites value blanks the whole page

**P3 · CONFIRMED · Phase 02** · Tests: DST-fav-corrupt

- **Files:** src/pages/Destinations.jsx:299-322
- **Reproduce:** Set localStorage safaryatri_wishlist to 5 and reload.
- **Expected:** Value ignored.
- **Actual:** Blank page: "includes is not a function".
- **Root cause:** Parsed value is not checked; no error boundary.
- **Customer impact:** Rare but total.
- **Recommended fix:** Array.isArray check.
- **Dependency risk:** Renaming the key would lose visitors' favourites.

### SH-DST-06 · Saved destinations cannot be viewed; cards have no detail link

**P3 · NOT IMPLEMENTED · Phase 07** · Tests: DST-fav-view, DST-detail

- **Files:** src/pages/Destinations.jsx:1074
- **Reproduce:** Heart a destination, then look for a saved list or a card detail link.
- **Expected:** A saved view and a detail page.
- **Actual:** Neither, although /destination/:slug exists.
- **Root cause:** Half-built features.
- **Customer impact:** Favourites are useless; detail pages undiscoverable.
- **Recommended fix:** Add a Saved filter and link cards to detail pages.
- **Dependency risk:** Slugs must match the dataset (SH-DATA-04).

### SH-DST-08 · Sort menu stays open on outside click or Escape

**P3 · CONFIRMED · Phase 02** · Tests: DST-sort-outside

- **Files:** src/pages/Destinations.jsx:546-575
- **Reproduce:** Open Sort, click elsewhere.
- **Expected:** Menu closes.
- **Actual:** Stays open.
- **Root cause:** No outside-click or key handler.
- **Customer impact:** Minor.
- **Recommended fix:** Add handlers or use a native select.
- **Dependency risk:** None.

### SH-PKG-06 · Add-on cards do nothing

**P3 · NOT IMPLEMENTED · Phase 07** · Tests: PKG-addon

- **Files:** src/pages/Packages.jsx:745
- **Reproduce:** Click an add-on.
- **Expected:** Added to the inquiry, or plain text.
- **Actual:** Nothing.
- **Root cause:** No handler.
- **Customer impact:** Confusing.
- **Recommended fix:** Attach to the inquiry or remove the affordance.
- **Dependency risk:** Depends on SH-NAV-02.

### SH-A11Y-04 · Reduced-motion preference is ignored

**P3 · CONFIRMED · Phase 06** · Tests: A11Y-motion

- **Files:** PartnerLogos.jsx:192; Hero.jsx:182; src/index.css
- **Reproduce:** Enable reduced motion.
- **Expected:** Non-essential animation stops.
- **Actual:** Marquee keeps running.
- **Root cause:** No prefers-reduced-motion rules.
- **Customer impact:** Discomfort for some visitors.
- **Recommended fix:** CSS media query plus framer-motion MotionConfig.
- **Dependency risk:** None.

### SH-A11Y-05 · Small touch targets and very small text on phones

**P3 · CONFIRMED · Phase 05**

- **Files:** All pages
- **Reproduce:** Measure at 390 px (see 05).
- **Expected:** At least 24 px targets (44 px preferred) and about 12 px text.
- **Actual:** Many controls under 44 px; 17-19 per page under 24 px; 49-127 text nodes under 12 px.
- **Root cause:** Dense utility classes.
- **Customer impact:** Mis-taps and strain.
- **Recommended fix:** Set size tokens in the design system.
- **Dependency risk:** Layout reflow.

### SH-PERF-04 · Fonts are requested twice

**P3 · CONFIRMED · Phase 05**

- **Files:** index.html; src/index.css:2
- **Reproduce:** Inspect CSS and head.
- **Expected:** One font request.
- **Actual:** Same Google Fonts in &lt;link> and @import.
- **Root cause:** Duplication.
- **Customer impact:** Small delay.
- **Recommended fix:** Keep one; self-host the new fonts.
- **Dependency risk:** Do with the font change.

### SH-DATA-03 · About 106 superlative claims are unchecked

**P3 · UNVERIFIED · Phase 04**

- **Files:** src/data/indiaDestinations.js
- **Reproduce:** Search for largest, oldest, highest.
- **Expected:** Sourced statements.
- **Actual:** Not verified in this audit.
- **Root cause:** No sources recorded.
- **Customer impact:** Possible factual errors.
- **Recommended fix:** Editorial fact-check.
- **Dependency risk:** None.

### SH-ENG-03 · No error boundary

**P3 · NOT IMPLEMENTED · Phase 02**

- **Files:** src/main.jsx; src/App.jsx
- **Reproduce:** Trigger any render error (see SH-DST-05).
- **Expected:** Friendly fallback.
- **Actual:** Blank page.
- **Root cause:** Not built.
- **Customer impact:** One bug takes down the page.
- **Recommended fix:** Add a route-level boundary.
- **Dependency risk:** None.

### SH-ENG-04 · Stale scripts, notes and old brand names

**P3 · CONFIRMED · Phase 06**

- **Files:** rename.py, reorder.py, reorder.js, PROJECT_NOTES.txt, wishlist storage keys
- **Reproduce:** List the root.
- **Expected:** Current documentation.
- **Actual:** Scripts point to another machine's folder; "SafarYatri"/"AuraVoyage" remain; no README.
- **Root cause:** Leftovers.
- **Customer impact:** Risk of running a destructive old script.
- **Recommended fix:** Archive with owner approval; write a README.
- **Dependency risk:** Renaming storage keys needs migration.

## P4

### SH-SEO-03 · Content is rendered only in the browser

**P4 · CONFIRMED · Phase 07**

- **Files:** src/main.jsx
- **Reproduce:** View page source.
- **Expected:** Content in HTML for key pages.
- **Actual:** Empty root element.
- **Root cause:** Client-only Vite SPA.
- **Customer impact:** Social and some search crawlers see little.
- **Recommended fix:** Consider prerendering.
- **Dependency risk:** Adds build complexity.
