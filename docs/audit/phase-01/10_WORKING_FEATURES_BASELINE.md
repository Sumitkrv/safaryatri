# 10. Working features baseline

These passed testing on the local build and **must keep working**. Re-run them after each phase. Per-test detail is in `03_FUNCTIONALITY_TEST_MATRIX.md` (94 passing tests).

## Navigation and layout
- Navbar links and logo; mobile menu open, close and backdrop close
- Deep links on the local server (not on production)
- Footer support links; WhatsApp link

## Home
- Hero buttons; "Explore All 29 States"
- Gallery open and close button
- Testimonial arrows and thumbnails

## Destinations
- Search (name, state, season, no-match message)
- Region and travel-style filters
- Duration filters Short Trip, Week Away, 2-3, 4-5, 5-7 days
- All 4 sort options
- Grid and map toggle; 12 pins drawn; map side list, detail and back
- Favourites persist after reload

## Explore India
- 29 cards; search and clear; open state and go back
- Expand cities; add and remove attractions; selections across states
- Guidance when nothing is selected
- Modal opens; backdrop close keeps typed data
- Required-field errors, invalid email and short phone rejected with no request sent
- Submit builds the correct payload, sends once, shows an error message if the network fails
- PDF downloads (content is defective, SH-PDF-01)

## City page
- Page loads; type filter; add and clear all
- Required fields; blocked with no places; submit
- Popular links Manali, Jaipur, Rishikesh, Udaipur, Shimla, Mussoorie, Darjeeling

## Search results
- Submit when the field has focus; empty state; script input shown as text

## Packages
- Search for Rajasthan, Goa, 5-star
- Duration filters; Goa, Rajasthan, Multi-State, Beach, Heritage, Ultra-Luxury filters
- Itinerary tabs; comparison table scrolls at 320 px; wishlist

## Contact
- Category select; back and continue keep values; FAQ accordion

## Not covered by this baseline
Real inquiry delivery and the success screen after a real submission.

## Data to preserve
127 cities and 732 places in `src/data/indiaDestinations.js`, the 12 destinations, the 3 packages, and visitors' wishlist storage keys `safaryatri_wishlist` and `safaryatri_package_wishlist`.
