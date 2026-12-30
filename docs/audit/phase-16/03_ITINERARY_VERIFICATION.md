# 03. Day-Wise Itinerary & Attraction Linking Verification (Phase 16)

Date: 2026-12-29

## 1. Itinerary Structure
Only packages with genuine configured day-wise records in `src/data/packages.js` display the **Proposed Itinerary** expandable timeline (`PackageItinerary.jsx`):
- **`silver-getaway`:** `3` day blocks (`Day 1`, `Day 2`, `Day 3`) — aligns 1:1 with `3 Days / 2 Nights`. **`4` canonical catalog attractions** linked automatically (`Basilica of Bom Jesus`, etc.).
- **`gold-experience`:** `7` day blocks (`Day 1`–`Day 7`) — aligns 1:1 with `7 Days / 6 Nights`. **`16` canonical catalog attractions** linked automatically across Jaipur, Jodhpur, Jaisalmer, and Udaipur.
- **`platinum-journey`:** `6` grouped multi-day blocks (`Day 1-2` through `Day 14`) covering Kashmir, Kerala, Rajasthan, Goa, Varanasi, and Delhi. **`8` canonical catalog attractions** linked automatically.
- **7 Destination Packages:** Do not currently store day-by-day arrays in `src/data/packages.js`. Rather than inventing fictional daily schedules or reservations, the Itinerary section is **conditionally omitted** on those routes, and users are offered `"Customize This Package"` to build a day-wise plan in `/plan-your-trip`.

## 2. Timeline Functionality & Honesty
- Accessible `<button aria-expanded aria-controls>` accordion items per day block.
- **Expand All / Collapse All** toggle control.
- Each expanded day shows only verified data: original description, matched canonical attraction chips linking to `/destinations/:slug` or `/explore-india?state=...`, meal hints only when explicitly mentioned in source text, accommodation category note (`exact property confirmed in quotation`), and configured transfer status.
- Zero fabricated arrival times, confirmed hotel reservations, or unverified attraction opening hours.

## 3. Data Gaps Documented
- Populating curated day-wise schedules for the 7 destination-level packages (`kerala-backwater-bliss`, `royal-rajasthan-circuit`, `goa-beach-escape`, `himalayan-adventure-trek`, `kashmir-valley-tour`, `varanasi-spiritual-journey`, `kerala-backwater-luxury-escape`) is a recommended owner/content follow-up.
