# 03. Functionality test matrix

175 interaction tests on a local production-equivalent build (Chromium via Playwright). Calls to the form service were intercepted and aborted; nothing was sent.

The project's required tool, Hercules, could not start (see 12), so these are Playwright scripts, not Hercules cases.

## Summary

| Area | WORKING | BROKEN | NOT IMPLEMENTED | UNVERIFIED | Total |
|---|---|---|---|---|---|
| Navigation | 7 | 3 | 2 | 0 | 12 |
| Home | 6 | 6 | 5 | 0 | 17 |
| Destinations | 28 | 11 | 3 | 0 | 42 |
| Explore India | 17 | 8 | 3 | 1 | 29 |
| Destination detail | 13 | 9 | 0 | 0 | 22 |
| Search | 3 | 2 | 0 | 0 | 5 |
| Packages | 16 | 14 | 2 | 0 | 32 |
| Accessibility | 0 | 1 | 0 | 0 | 1 |
| Contact | 4 | 10 | 0 | 1 | 15 |
| **All** | 94 | 64 | 15 | 2 | 175 |

## Navigation

| Test | Feature | Test case | Expected result | Actual result | Status | Related file | Issue |
|---|---|---|---|---|---|---|---|
| NAV-Destinations | Navbar link | Click "Destinations" | Route /destinations | Route /destinations | WORKING | Navbar.jsx |  |
| NAV-ExploreIndia | Navbar link | Click "Explore India" | Route /explore-india | Route /explore-india | WORKING | Navbar.jsx |  |
| NAV-Packages | Navbar link | Click "Packages" | Route /packages | Route /packages | WORKING | Navbar.jsx |  |
| NAV-Home | Navbar link | Click "Home" | Route / | Route / | WORKING | Navbar.jsx |  |
| NAV-contact | Navbar | Contact page reachable from navbar | A Contact link | 0 navbar links to /contact (only reachable from footer) | NOT IMPLEMENTED | Navbar.jsx | SH-NAV-04 |
| NAV-book | Navbar "Book Now" | Click with no selection | Booking form or a usable booking step | Lands on /explore-india; error toast "Please select at least one attraction first to begin booking."; no form | BROKEN | Navbar.jsx, ExploreIndia.jsx | SH-NAV-02 |
| NAV-book-repeat | Navbar "Book Now" | Visit ?book=true, select an attraction, click Book Now again | Inquiry modal opens | Nothing happens: no modal, no toast | BROKEN | ExploreIndia.jsx:369-382 | SH-NAV-03 |
| NAV-404 | Unknown route | Open /nonexistent | A not-found page | Empty &lt;main>: only navbar and footer render | NOT IMPLEMENTED | App.jsx | SH-DEP-02 |
| NAV-refresh | Deep links (local preview) | Reload /destinations,/explore-india,/packages,/contact | Page renders | /destinations 200, /explore-india 200, /packages 200, /contact 200 | WORKING | vite preview |  |
| NAV-mob-open | Mobile menu | Open, tap a link | Menu closes and route changes | Route /packages, panel open=false | WORKING | Navbar.jsx |  |
| NAV-mob-close | Mobile menu | Close button and backdrop tap | Both close the menu | after X open=0; after backdrop open=0 | WORKING | Navbar.jsx |  |
| NAV-mob-kbd | Mobile menu keyboard | Open, check focus, press Escape | Focus moves in and Escape closes | focus in dialog=false; open after Escape=true | BROKEN | Navbar.jsx | SH-A11Y-03 |

## Home

| Test | Feature | Test case | Expected result | Actual result | Status | Related file | Issue |
|---|---|---|---|---|---|---|---|
| HOME-cta1 | Hero CTA | Explore All States | /explore-india | /explore-india | WORKING | Hero.jsx |  |
| HOME-cta2 | Hero CTA | View Packages | /packages | /packages | WORKING | Hero.jsx |  |
| HOME-search | Hero destination search | Look for search input in hero | Destination search field | 0 search/date inputs; search, autocomplete, date and guest handlers exist in code but no UI renders them | NOT IMPLEMENTED | Hero.jsx:18-110 | SH-HOME-01 |
| HOME-dest | Destination cards "Explore" | Click Explore on Goa card | Goa-specific page | Goes to generic /destinations; all 6 cards link to the same URL | BROKEN | Home.jsx:367 | SH-HOME-03 |
| HOME-destcard | Destination card body | Click card image (pointer cursor) | Opens destination | Route stays / | NOT IMPLEMENTED | Home.jsx:286 | SH-HOME-06 |
| HOME-all | "Explore All 29 States" | Click | /explore-india | /explore-india | WORKING | Home.jsx |  |
| HOME-pkg | Package card "Book Now" | Click on Royal Rajasthan Circuit | Booking with that package preselected | Goes to /packages; "Royal Rajasthan Circuit" present there: false | BROKEN | Home.jsx:438 | SH-HOME-03 |
| HOME-exp | Experience cards | Click a card (pointer cursor) | Some action | Nothing happens; route / | NOT IMPLEMENTED | Home.jsx:530-550 | SH-HOME-06 |
| HOME-gal | Gallery lightbox | Open a gallery image, close with button | Opens and closes | opened=1, open after close=0 | WORKING | Home.jsx:575-618 |  |
| HOME-gal-kbd | Gallery keyboard | Focus thumbnails, press Escape in lightbox | Keyboard operable | thumbnail tabIndex=-1; lightbox open after Escape=true; no dialog role | BROKEN | Home.jsx:567 | SH-A11Y-03 |
| HOME-tst-arrows | Testimonial arrows and thumbnails | Next arrow, then Vikram thumbnail | Review changes | Priya Sharma -> Arjun Mehta -> Vikram Singh | WORKING | Home.jsx:749-789 |  |
| HOME-video | Video testimonial | Click play, inspect &lt;video> | Video plays | Modal opens; video readyState=0, error code=4 (asset host returns 403) | BROKEN | Home.jsx:157-187,818 | SH-HOME-05 |
| HOME-news | Home newsletter | Submit a valid email | Subscription request and confirmation | POST requests: 0; field still "qa@example.com"; no message | NOT IMPLEMENTED | Home.jsx:632 | SH-HOME-04 |
| FOOT-news | Footer newsletter | Submit a valid email | Subscription stored, confirmation | Button shows "✓ Done!" but POST requests: 0 (false success; address discarded) | BROKEN | Footer.jsx:61-64 | SH-HOME-04 |
| FOOT-links | Footer legal/company links | Inspect About, Blog, Privacy, Terms | Real pages | 9 links point to "#": About Us, Blog, Privacy Policy, Terms of Service, Privacy, Terms; socials Instagram, Facebook, Twitter / X | NOT IMPLEMENTED | Footer.jsx:6-12,197-198 | SH-FOOT-01, SH-TRUST-05 |
| FOOT-dest | Footer destination links | Click "Kerala" | Kerala page | Goes to generic /explore-india | BROKEN | Footer.jsx:13-18 | SH-FOOT-01 |
| FOOT-support | Footer support links | Contact Us, Packages | Correct routes | /contact, /packages | WORKING | Footer.jsx:19-24 |  |

## Destinations

| Test | Feature | Test case | Expected result | Actual result | Status | Related file | Issue |
|---|---|---|---|---|---|---|---|
| DST-search-manali | Search | Type "manali" | 1 result(s) | 1 results Manali | WORKING | Destinations.jsx:327-333 |  |
| DST-search-rajasthan | Search | Type "rajasthan" | 2 result(s) | 2 results Jaipur \| Udaipur | WORKING | Destinations.jsx:327-333 |  |
| DST-search-jun | Search | Type "jun" | Season substring match | 5 results Manali \| Rishikesh \| Leh-Ladakh \| Shimla \| Darjeeling | WORKING | Destinations.jsx:327-333 |  |
| DST-search-zzzz | Search | Type "zzzz" | 0 result(s) | 0 results  | WORKING | Destinations.jsx:327-333 |  |
| DST-search-goa | Search | Type "  goa  " | Goa found despite spaces | 0 results  | BROKEN | Destinations.jsx:327-333 | SH-DST-02 |
| DST-Region-North India | Region filter | Select "North India" | 6 results | 6 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Region-South India | Region filter | Select "South India" | 1 results | 1 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Region-West India | Region filter | Select "West India" | 3 results | 3 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Region-East India | Region filter | Select "East India" | 1 results | 1 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Region-Islands | Region filter | Select "Islands" | 1 results | 1 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Region-All | Region filter | Select "All" | 12 results | 12 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Style-Adventure | Travel Style filter | Select "Adventure" | 3 results | 3 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Style-Beach | Travel Style filter | Select "Beach" | 2 results | 2 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Style-Heritage | Travel Style filter | Select "Heritage" | 2 results | 2 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Style-Romantic | Travel Style filter | Select "Romantic" | 2 results | 2 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Style-Spiritual | Travel Style filter | Select "Spiritual" | 1 results | 1 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Style-Hill Station | Travel Style filter | Select "Hill Station" | 2 results | 2 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Category-Short Trip | Trip Category filter | Select "Short Trip" | 6 results | 6 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Category-Week Away | Trip Category filter | Select "Week Away" | 5 results | 5 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Category-Extended | Trip Category filter | Select "Extended" | Non-empty list, or option hidden | 0 results | BROKEN | Destinations.jsx:335-344 | SH-DST-01 |
| DST-Duration-2–3 Days | Duration filter | Select "2–3 Days" | 6 results | 6 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Duration-4–5 Days | Duration filter | Select "4–5 Days" | 5 results | 5 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Duration-5–7 Days | Duration filter | Select "5–7 Days" | 3 results | 3 results | WORKING | Destinations.jsx:335-344 |  |
| DST-Duration-7+ Days | Duration filter | Select "7+ Days" | Non-empty list, or option hidden | 0 results | BROKEN | Destinations.jsx:335-344 | SH-DST-01 |
| DST-clear | Clear all filters | Look for reset control after filtering | A "Clear all" action | 0 clear/reset buttons; empty state has none | NOT IMPLEMENTED | Destinations.jsx | SH-DST-03 |
| DST-sort-MostPopular | Sorting | Sort by Most Popular | First card Goa | First: Goa | WORKING | Destinations.jsx:346-352 |  |
| DST-sort-HighestRated | Sorting | Sort by Highest Rated | First card Manali | First: Manali | WORKING | Destinations.jsx:346-352 |  |
| DST-sort-Newest | Sorting | Sort by Newest | First card Leh-Ladakh | First: Leh-Ladakh | WORKING | Destinations.jsx:346-352 |  |
| DST-sort-MostBooked | Sorting | Sort by Most Booked | First card Agra | First: Agra | WORKING | Destinations.jsx:346-352 |  |
| DST-sort-outside | Sort dropdown | Click outside / Escape | Closes | Menu stays open | BROKEN | Destinations.jsx:546 | SH-DST-08 |
| DST-map | Map view | Switch to Map, count pins | 12 pins | 12 pins | WORKING | Destinations.jsx:681-1048 |  |
| DST-pin | Map pin | Click a list entry then back | Detail panel and return | detail opened=true | WORKING | Destinations.jsx:830-1014 |  |
| DST-pin-svg | Map pin (SVG) | Mouse click on the Goa pin | Detail panel for Goa | No response: decorative overlay div (absolute inset-0 opacity-[0.03]) covers the SVG and takes every click | BROKEN | Destinations.jsx:733-739 | SH-DST-04 |
| DST-pin-kbd | Map pins keyboard | Count focusable pins | Pins focusable and named | 0 of 12 pins focusable | BROKEN | Destinations.jsx:830 | SH-DST-04 |
| DST-fav | Favorites | Heart Goa, reload | State persists | 1 filled heart after reload; key safaryatri_wishlist | WORKING | Destinations.jsx:299-322 |  |
| DST-fav-view | Saved destinations list | Look for a saved/wishlist view | View of saved items | 0 controls to view saved items | NOT IMPLEMENTED | Destinations.jsx | SH-DST-06 |
| DST-fav-corrupt | Favorites storage robustness | localStorage safaryatri_wishlist = "5", open page | Page renders | Blank page: A.includes is not a function | BROKEN | Destinations.jsx:300-306 | SH-DST-05 |
| DST-enq | Card "Enquire Now" | Click with a specific destination/package in context | Inquiry form carrying that context | /explore-india; toast "Please select at least one attraction first to begin booking."; context lost | BROKEN | Destinations.jsx / Packages.jsx | SH-NAV-02 |
| DST-banner | "Plan This Trip" banner | Click with a specific destination/package in context | Inquiry form carrying that context | /explore-india; toast "Please select at least one attraction first to begin booking."; context lost | BROKEN | Destinations.jsx / Packages.jsx | SH-NAV-02 |
| DST-rec | "Plan Trip" recommendation | Click with a specific destination/package in context | Inquiry form carrying that context | /explore-india; toast "Please select at least one attraction first to begin booking."; context lost | BROKEN | Destinations.jsx / Packages.jsx | SH-NAV-02 |
| DST-expert | "Talk To An Expert" | Click with a specific destination/package in context | Inquiry form carrying that context | /explore-india; toast "Please select at least one attraction first to begin booking."; context lost | BROKEN | Destinations.jsx / Packages.jsx | SH-NAV-02 |
| DST-detail | Destination detail from card | Click card title | Opens /destination/&lt;slug> | Route /destinations | NOT IMPLEMENTED | Destinations.jsx:1074 | SH-DST-06 |

## Explore India

| Test | Feature | Test case | Expected result | Actual result | Status | Related file | Issue |
|---|---|---|---|---|---|---|---|
| EXP-list | State list | Count state cards and hero counters | 29 cards in data; correct totals | 29 state cards; no Union Territory section | WORKING | ExploreIndia.jsx |  |
| EXP-search | Search | Search "fort" | Filtered states/cities | Found 49 places in 33 cities | WORKING | ExploreIndia.jsx:409-429 |  |
| EXP-search-none | Search empty state | Search "zzzz", press Clear Search | Empty state then reset | empty=1, cards after clear=29 | WORKING | ExploreIndia.jsx:795 |  |
| EXP-state | State selection and back | Quick jump Rajasthan, Back to All States | Detail then list | detail=1, URL while in state=/explore-india | WORKING | ExploreIndia.jsx |  |
| EXP-url | Shareable state/city URL | Open a state, check URL; use browser Back | URL per state; Back returns to list | URL stays /explore-india; browser Back leaves to / | NOT IMPLEMENTED | ExploreIndia.jsx:306 | SH-EXP-03 |
| EXP-plan-empty | State card "Plan Trip" without selection | Click on first state | Guidance to select | Please select at least one attraction in Uttarakhand first to plan your trip! | WORKING | ExploreIndia.jsx:342 |  |
| EXP-add | Add and remove attraction | Add Hawa Mahal then tap again | Count 1 then 0 | after add: 1 Selected; after remove: 0 inquiry buttons | WORKING | ExploreIndia.jsx:444-451 |  |
| EXP-expandall | "Explore Cities" | Expand all cities | 8 city panels | 8 panels | WORKING | ExploreIndia.jsx:471 |  |
| EXP-cross | Cross-state selection | Select in Rajasthan and Kerala | Both retained | 2 selected across 2 states | WORKING | ExploreIndia.jsx |  |
| EXP-dupe | Same-named attractions | Select Jaipur "City Palace", open Udaipur | Udaipur City Palace not selected | Udaipur card shows "Added" (1 Selected · Send Inquiry); tapping it leaves 0 selections | BROKEN | ExploreIndia.jsx:444-452,1055 | SH-EXP-02 |
| EXP-persist | Selection persistence | Select, reload | Selection kept | Selections lost on reload or navigation | NOT IMPLEMENTED | ExploreIndia.jsx:315 | SH-EXP-06 |
| EXP-modal | Inquiry modal | Open, close with backdrop, reopen | Opens/closes, data retained | closed=true, name retained="QA" | WORKING | ExploreIndia.jsx:1142 |  |
| EXP-modal-a11y | Modal accessibility | Role, initial focus, Tab, Escape | Dialog semantics, focus trap, Escape | role=dialog: 0; focus moved in: false; Tab stops outside modal: 8/8; open after Escape: true | BROKEN | ExploreIndia.jsx:1142-1180 | SH-A11Y-03 |
| EXP-kbd-select | Keyboard selection | Are attraction/state cards focusable? | Cards operable by keyboard | attraction card tabIndex=0 (mouse/touch only) | WORKING | ExploreIndia.jsx:814,1057 |  |
| EXP-req | Required fields | Submit empty modal | Errors, no request | 8 field errors, 0 requests | WORKING | ExploreIndia.jsx:493-519 |  |
| EXP-email | Validation | invalid email "abc@" | Rejected, no request | Rejected | WORKING | ExploreIndia.jsx:500-503 |  |
| EXP-phone-short | Validation | phone "12345" | Rejected, no request | Rejected | WORKING | ExploreIndia.jsx:500-503 |  |
| EXP-phone-zero | Validation | phone "0000000000" | Rejected, no request | Accepted: request sent (intercepted) | BROKEN | ExploreIndia.jsx:500-503 | SH-EXP-05 |
| EXP-submit | Submission request | Valid data, network blocked | Correct payload; error shown | 1 POST with 21 fields; toast "Something went wrong. Please try again." | WORKING | ExploreIndia.jsx:526-563 |  |
| EXP-delivery | Inquiry delivery | Real delivery to inbox | Email received | Not sent: submissions to the live relay were out of scope | UNVERIFIED | Web3Forms | SH-FORM-01 |
| EXP-date | Travel date field | Inspect modal | Travel date input | 0 date inputs; no travel date collected | NOT IMPLEMENTED | ExploreIndia.jsx:1205-1270 | SH-EXP-04 |
| EXP-pdf | PDF guide | Click "PDF Guide" | PDF downloads | SafarHamara_India_Destinations_Complete_Guide.pdf 1137 KB (content defects recorded separately) | WORKING | generatePDF.js |  |
| EXP-bottom | "Plan My Trip" bottom CTA | Click with no selection | Guidance and scroll | Please select at least one attraction first to plan your trip! | WORKING | ExploreIndia.jsx:360 |  |
| EXP-mobile-320 | State view at 320px | Open Rajasthan | Page fits the viewport | page width 1742px, layout viewport 1280px on a 320px screen | BROKEN | ExploreIndia.jsx:790-793,964 | SH-EXP-01 |
| EXP-mobile-390 | State view at 390px | Open Rajasthan | Page fits the viewport | page width 1742px, layout viewport 1560px on a 390px screen | BROKEN | ExploreIndia.jsx:790-793,964 | SH-EXP-01 |
| EXP-mobile-414 | State view at 414px | Open Rajasthan | Page fits the viewport | page width 1742px, layout viewport 1656px on a 414px screen | BROKEN | ExploreIndia.jsx:790-793,964 | SH-EXP-01 |
| EXP-mobile-768 | State view at 768px | Open Rajasthan | Page fits the viewport | page width 1766px, layout viewport 1766px on a 768px screen | BROKEN | ExploreIndia.jsx:790-793,964 | SH-EXP-01 |
| EXP-mobile-modal | Inquiry modal at 390px | Select an attraction, open inquiry | Modal visible on screen | dialog top-left at x=268, y=1142 on a 390x740 screen: user sees only a blurred page | BROKEN | ExploreIndia.jsx:1144 | SH-EXP-01 |
| EXP-double | Duplicate submission | Click Send 3 times while pending | One request | 1 request (intercepted) | WORKING | ExploreIndia.jsx:1281 |  |

## Destination detail

| Test | Feature | Test case | Expected result | Actual result | Status | Related file | Issue |
|---|---|---|---|---|---|---|---|
| DET-load | Route | Open /destination/jaipur | City page | H1 Jaipur | WORKING | DestinationPage.jsx |  |
| DET-filter | Type filter | Filter "Fort" | Only forts | Amber Fort, Nahargarh Fort, Jaigarh Fort | WORKING | DestinationPage.jsx:686 |  |
| DET-add | Add, remove, clear all | Add 2 then Clear all | Count 2 then 0 | 2 selected=true; cleared=true | WORKING | DestinationPage.jsx:676 |  |
| DET-tabs | Nearby tab | Open Nearby and Explore one | Other city opens at planner | /destination/udaipur?date=&guests=2%20Guests; planner tab shown=false (stays on Nearby) | BROKEN | DestinationPage.jsx:1104 | SH-DET-01 |
| DET-leak | Selection isolation between cities | Select Hawa Mahal, go to Nearby > another city | New city starts empty | Udaipur inquiry still contains Jaipur's "Hawa Mahal" | BROKEN | DestinationPage.jsx:251 | SH-DET-01 |
| DET-back | Hero "Back" button | Click Back (desktop) | Navigates back | Not clickable: navbar intercepts pointer events | BROKEN | DestinationPage.jsx:540 | SH-NAV-01 |
| DET-share | Hero "Share" button | Click Share | Link copied | Not clickable: navbar/"Book Now" covers it | BROKEN | DestinationPage.jsx:554 | SH-NAV-01 |
| DET-sticky | Sticky tab bar | Scroll down, click "Nearby" tab | Tab bar stays usable | Tab bar is stuck at top:0 underneath the fixed navbar (tab top=0px) | BROKEN | DestinationPage.jsx:609 | SH-NAV-01 |
| DET-req | Required fields | Submit empty | Errors, no request | 8 errors, 0 requests | WORKING | DestinationPage.jsx:347 |  |
| DET-noplace | No attraction selected | Valid form, no places | Blocked with message | Please select at least one attraction to visit. | WORKING | DestinationPage.jsx:373 |  |
| DET-submit | Submission request | Valid data, network blocked | Payload sent; error shown | 1 POST; toast "Something went wrong. Please try again." | WORKING | DestinationPage.jsx:363-428 |  |
| DET-phone0 | Validation | phone "0000000000" | Rejected | Accepted: request sent (intercepted) | BROKEN | DestinationPage.jsx:355 | SH-EXP-05 |
| DET-pop-Goa | "Popular destinations" link | /search then click "Goa" | City page | /destination/goa -> Destination Not Found | BROKEN | searchDestinations.js:122-133 | SH-DET-02 |
| DET-pop-Kerala | "Popular destinations" link | /search then click "Kerala" | City page | /destination/kerala -> Destination Not Found | BROKEN | searchDestinations.js:122-133 | SH-DET-02 |
| DET-pop-Varanasi | "Popular destinations" link | /search then click "Varanasi" | City page | /destination/varanasi -> Destination Not Found | BROKEN | searchDestinations.js:122-133 | SH-DET-02 |
| DET-pop-Manali | "Popular destinations" link | /search then click "Manali" | City page | /destination/manali -> Manali | WORKING | searchDestinations.js:122-133 |  |
| DET-pop-Jaipur | "Popular destinations" link | /search then click "Jaipur" | City page | /destination/jaipur -> Jaipur | WORKING | searchDestinations.js:122-133 |  |
| DET-pop-Rishikesh | "Popular destinations" link | /search then click "Rishikesh" | City page | /destination/rishikesh -> Rishikesh | WORKING | searchDestinations.js:122-133 |  |
| DET-pop-Udaipur | "Popular destinations" link | /search then click "Udaipur" | City page | /destination/udaipur -> Udaipur | WORKING | searchDestinations.js:122-133 |  |
| DET-pop-Shimla | "Popular destinations" link | /search then click "Shimla" | City page | /destination/shimla -> Shimla | WORKING | searchDestinations.js:122-133 |  |
| DET-pop-Mussoorie | "Popular destinations" link | /search then click "Mussoorie" | City page | /destination/mussoorie -> Mussoorie | WORKING | searchDestinations.js:122-133 |  |
| DET-pop-Darjeeling | "Popular destinations" link | /search then click "Darjeeling" | City page | /destination/darjeeling -> Darjeeling | WORKING | searchDestinations.js:122-133 |  |

## Search

| Test | Feature | Test case | Expected result | Actual result | Status | Related file | Issue |
|---|---|---|---|---|---|---|---|
| SRCH-submit | Search results | Type "shimla", press Enter | 1 result | 1 result for "shimla" | WORKING | SearchResults.jsx |  |
| SRCH-bar | Search bar visibility | Click the search field at 1366px | Clickable | Search bar (top:0, z-20) sits under the fixed navbar; input, Back and Search cannot be clicked | BROKEN | SearchResults.jsx:49 | SH-NAV-01 |
| SRCH-none | No results | ?destination=zzzz | Empty state with suggestions | No results for "zzzz" | WORKING | SearchResults.jsx:187 |  |
| SRCH-xss | Reflected input | ?destination=&lt;img src=x onerror=...> | Rendered as text | Escaped by React, not executed | WORKING | SearchResults.jsx |  |
| SRCH-baddate | Malformed date parameter | ?destination=goa&date=abc | Date hidden | "Invalid Date" shown to user | BROKEN | SearchResults.jsx:124 | SH-SRCH-01 |

## Packages

| Test | Feature | Test case | Expected result | Actual result | Status | Related file | Issue |
|---|---|---|---|---|---|---|---|
| PKG-search-rajasthan | Package search | "rajasthan" (advertised on page) | At least one matching package | Gold Experience | WORKING | Packages.jsx:189-192 |  |
| PKG-search-goa | Package search | "goa" (advertised on page) | At least one matching package | Silver Getaway | WORKING | Packages.jsx:189-192 |  |
| PKG-search-kerala | Package search | "kerala" (advertised on page) | At least one matching package | No Packages Match | BROKEN | Packages.jsx:189-192 | SH-PKG-02 |
| PKG-search-kashmir | Package search | "kashmir" (advertised on page) | At least one matching package | No Packages Match | BROKEN | Packages.jsx:189-192 | SH-PKG-02 |
| PKG-search-5-star | Package search | "5-star" (advertised on page) | At least one matching package | Gold Experience | WORKING | Packages.jsx:189-192 |  |
| PKG-Tier-Weekend Escape | Trip Tier filter | Select "Weekend Escape" | 1 package(s) | 3: Silver Getaway, Gold Experience, Platinum Journey | BROKEN | Packages.jsx:186-207 | SH-PKG-01 |
| PKG-Tier-Heritage Circuit | Trip Tier filter | Select "Heritage Circuit" | 1 package(s) | 3: Silver Getaway, Gold Experience, Platinum Journey | BROKEN | Packages.jsx:186-207 | SH-PKG-01 |
| PKG-Tier-Ultra-Premium India | Trip Tier filter | Select "Ultra-Premium India" | 1 package(s) | 3: Silver Getaway, Gold Experience, Platinum Journey | BROKEN | Packages.jsx:186-207 | SH-PKG-01 |
| PKG-Tiers-3-5 Days | Duration Tiers filter | Select "3-5 Days" | 1 package(s) | 1: Silver Getaway | WORKING | Packages.jsx:186-207 |  |
| PKG-Tiers-5-7 Days | Duration Tiers filter | Select "5-7 Days" | 1 package(s) | 1: Gold Experience | WORKING | Packages.jsx:186-207 |  |
| PKG-Tiers-7-14 Days | Duration Tiers filter | Select "7-14 Days" | 2 package(s) | 2: Gold Experience, Platinum Journey | WORKING | Packages.jsx:186-207 |  |
| PKG-Style-Beach | Travel Style filter | Select "Beach" | 1 package(s) | 1: Silver Getaway | WORKING | Packages.jsx:186-207 |  |
| PKG-Style-Heritage | Travel Style filter | Select "Heritage" | 1 package(s) | 1: Gold Experience | WORKING | Packages.jsx:186-207 |  |
| PKG-Style-Ultra-Luxury | Travel Style filter | Select "Ultra-Luxury" | 1 package(s) | 1: Platinum Journey | WORKING | Packages.jsx:186-207 |  |
| PKG-Style-Luxury | Travel Style filter | Select "Luxury" | Matching packages, or option not offered | 0 packages | BROKEN | Packages.jsx:186-207 | SH-PKG-02 |
| PKG-Style-Romantic | Travel Style filter | Select "Romantic" | Matching packages, or option not offered | 0 packages | BROKEN | Packages.jsx:186-207 | SH-PKG-02 |
| PKG-Style-Adventure | Travel Style filter | Select "Adventure" | Matching packages, or option not offered | 0 packages | BROKEN | Packages.jsx:186-207 | SH-PKG-02 |
| PKG-Style-Spiritual | Travel Style filter | Select "Spiritual" | Matching packages, or option not offered | 0 packages | BROKEN | Packages.jsx:186-207 | SH-PKG-02 |
| PKG-Destinations-Goa | Destinations filter | Select "Goa" | 1 package(s) | 1: Silver Getaway | WORKING | Packages.jsx:186-207 |  |
| PKG-Destinations-Rajasthan | Destinations filter | Select "Rajasthan" | 1 package(s) | 1: Gold Experience | WORKING | Packages.jsx:186-207 |  |
| PKG-Destinations-Multi-State | Destinations filter | Select "Multi-State" | 1 package(s) | 1: Platinum Journey | WORKING | Packages.jsx:186-207 |  |
| PKG-reset | Reset filters | Empty state says "Try resetting filters" | Reset button | 0 reset buttons | NOT IMPLEMENTED | Packages.jsx:420-429 | SH-DST-03 |
| PKG-details | "Details" button | Click Details on Silver Getaway | Itinerary shown to the user | itinerary switched=true; in viewport=false; scroll 1441->1046 (no visible feedback) | BROKEN | Packages.jsx:536 | SH-PKG-05 |
| PKG-tabs | Itinerary tabs | Choose Platinum | Platinum timeline and review | shown | WORKING | Packages.jsx:648 |  |
| PKG-compare | Comparison table at 320px | Scroll horizontally | Readable via scroll | table 395px in 238px scroll container | WORKING | Packages.jsx:581 |  |
| PKG-fav | Package wishlist | Heart first card, reload | Persists | 1 filled | WORKING | Packages.jsx:160-183 |  |
| PKG-price | Pricing | Search page for price or quote wording | Price or "on request" per package | 1 price/quote mentions | WORKING | Packages.jsx:11-130 |  |
| PKG-book | Package "Book Now" | Click with a specific destination/package in context | Inquiry form carrying that context | /explore-india; toast "Please select at least one attraction first to begin booking."; context lost | BROKEN | Destinations.jsx / Packages.jsx | SH-NAV-02 |
| PKG-offer | Offer "Enquire Now" | Click with a specific destination/package in context | Inquiry form carrying that context | /explore-india; toast "Please select at least one attraction first to begin booking."; context lost | BROKEN | Destinations.jsx / Packages.jsx | SH-NAV-02 |
| PKG-custom | "Plan Custom Trip" | Click with a specific destination/package in context | Inquiry form carrying that context | /explore-india; toast "Please select at least one attraction first to begin booking."; context lost | BROKEN | Destinations.jsx / Packages.jsx | SH-NAV-02 |
| PKG-phone | "Speak with Advisors" | Read tel: target | Agency number +91 96507 82439 | tel:+18005551234 (placeholder 555 number) | BROKEN | Packages.jsx:804 | SH-TRUST-04 |
| PKG-addon | Add-on cards | Click a card (pointer cursor) | Detail or inquiry | Nothing happens | NOT IMPLEMENTED | Packages.jsx:745 | SH-PKG-06 |

## Accessibility

| Test | Feature | Test case | Expected result | Actual result | Status | Related file | Issue |
|---|---|---|---|---|---|---|---|
| A11Y-motion | Reduced motion | prefers-reduced-motion: reduce on home | Marquee and loops stop | partner marquee still running=true | BROKEN | PartnerLogos.jsx:192, Hero.jsx:182 | SH-A11Y-04 |

## Contact

| Test | Feature | Test case | Expected result | Actual result | Status | Related file | Issue |
|---|---|---|---|---|---|---|---|
| CON-cat | Category card | Click "Honeymoon" | Select updates | Honeymoon | WORKING | Contact.jsx:123 |  |
| CON-req1 | Step 1 required fields | Continue with empty destination/style | Stays on step 1 | Advanced to "STEP 2: TRAVELER DETAILS" | BROKEN | Contact.jsx:560-566 | SH-CON-01 |
| CON-req2 | Empty inquiry | Continue, Continue, pick date, Submit | Blocked | Request sent (intercepted) with empty email, phone, destination | BROKEN | Contact.jsx:129-161 | SH-CON-01 |
| CON-email | Email validation | Step 2 email "abc", Continue, submit | Rejected | "abc" accepted and sent (intercepted) | BROKEN | Contact.jsx:450 | SH-CON-01 |
| CON-phone | Phone validation | Phone "abc", submit | Rejected | "abc" accepted and sent (intercepted) | BROKEN | Contact.jsx:462 | SH-CON-01 |
| CON-past | Date constraint | Date 2020-01-01 | Rejected (min = today) | Past date accepted and sent (intercepted) | BROKEN | Contact.jsx:500-507 | SH-CON-01 |
| CON-enter | Enter key on step 1 | Fill destination + style, press Enter | No submission before details | Inquiry sent from step 1 with no name/email/phone (intercepted) | BROKEN | Contact.jsx:353,380 | SH-CON-01 |
| CON-state | Back/Continue state | Fill, continue, back | Values persist | Kerala, qa@example.com | WORKING | Contact.jsx |  |
| CON-neterr | Submission failure feedback | Valid form, network blocked | Visible error message | 1 POST; no message at all, form looks idle | BROKEN | Contact.jsx:148-160 | SH-CON-02 |
| CON-double | Duplicate submission | Click Submit 3 times while request pending | One request | 3 requests (all intercepted) | BROKEN | Contact.jsx:569-576 | SH-CON-02 |
| CON-delivery | Inquiry delivery | Real delivery | Email received | Not sent to the live relay | UNVERIFIED | Web3Forms | SH-FORM-01 |
| CON-labels | Label association | Click "First Name" label | Focuses input | focus on BODY | BROKEN | Contact.jsx:423 | SH-A11Y-02 |
| CON-faq | FAQ accordion | Open and close first FAQ | Answer toggles | open=1, after close=0 | WORKING | Contact.jsx:728 |  |
| CON-wa | WhatsApp link | Read href | wa.me/919650782439 | https://wa.me/919650782439 | WORKING | Contact.jsx:220 |  |
| CON-tel | "Talk To Travel Specialist" | Read tel: target | Agency number | tel:+18001234567 (not the agency number) | BROKEN | Contact.jsx:793 | SH-TRUST-04 |
