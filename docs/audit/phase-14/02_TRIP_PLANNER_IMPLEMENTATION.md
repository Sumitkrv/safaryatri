# Phase 14 — Trip Planner Implementation

## 1. Five-Step Progressive Workflow (`/plan-your-trip`)
1. **Destinations (`StepDestinations.jsx`):** Trip title, live search across all `36` States/UTs, `140` locations, and `776` attractions, multi-state/multi-city selection chips, duplicate-safe attraction toggles, and cascading city removal.
2. **Dates & Duration (`StepDates.jsx`):** Flexible dates toggle, local-calendar ISO start/end pickers (preventing past dates, inverted ranges, and `>21`-day self-planned overflow), quick duration presets (`2D`–`14D`), and explicit **Days / Nights** readout.
3. **Day Plan (`StepItinerary.jsx`):** Unassigned attraction pool, day cards with stable IDs independent of position, **both** HTML5 pointer drag-and-drop (grab handles + dashed drop indicators) **and** full keyboard controls (`Move Up`, `Move Down`, `Move to Day` dropdown, `Unassign`), Add/Remove day with safe confirmation moving populated stops to Unassigned, per-day notes, honest rule-based **`Suggest City Grouping`** button, planning warnings banner, and verified region hub coordinates with OpenStreetMap links.
4. **Preferences (`StepPreferences.jsx`):** Adults/children/group type validation (`adults >= 1`, `children >= 0`, total `<= 50`), vehicle/pickup/drop-off/intercity preferences, accommodation & room preferences, guide toggle, travel pace, interest style chips, meal & accessibility notes, and budget preference selector explicitly showing **`Personalized quotation required`**.
5. **Review & Quote (`StepReview.jsx`):** Full proposed plan recap with direct Edit links back to Steps 1–4, unassigned warning, branded PDF download button, and inline quotation inquiry form collecting customer contact details securely in React state (never written to Web Storage).

## 2. Entry Points Connected
- `getPlanTripHref()` in `src/config/navigation.js` → Navbar `"Plan My Trip"` routes to `/plan-your-trip` (with `?city=` on `/destination/:slug` and `?destination=` on `/destinations/:slug`).
- `Footer.jsx` (`getFooterSections`) → `Custom Itinerary Builder` (`/plan-your-trip`).
- `DestinationDetailPage.jsx` → `Customize Itinerary` (`/plan-your-trip?destination=:slug`).
- `ExploreStateView.jsx` → `Build Itinerary` (`/plan-your-trip?state=:slug`).
- `TripSummaryCard.jsx` → `Open Day-by-Day Planner` (`/plan-your-trip`), importing existing `TRIP_SELECTION` session IDs automatically.
- `Home.jsx` left untouched to avoid clobbering concurrent `19:23` external edits.
