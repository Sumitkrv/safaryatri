# Phase 14 — Day-Wise Itinerary Tests

Verified directly in `tests/itinerary-builder.test.js` (`7/7` PASS):
- **Duplicate prevention & canonical IDs:** Adding `Amber Fort` twice keeps count `1`; adding `City Palace` in Jaipur (`attr:rajasthan:jaipur:city-palace`) and Udaipur (`attr:rajasthan:udaipur:city-palace`) keeps both as distinct stops.
- **Cascading removal:** Removing `city:jaipur` cleanly deletes Jaipur stops from `selectedAttractionIds` and assigned day lists without touching Udaipur.
- **Rule-based city grouping:** `generateSuggestedSchedule` groups Jaipur stops together before spreading Goa stops across days, clearing the unassigned pool cleanly.
- **Reordering & moving between days:** `reorderAttractionInDay` swaps order within Day 1; `moveAttractionBetweenDays` transfers stops cleanly across days without duplicating or losing items.
- **Stable day IDs on day reorder:** Reordering Day 1 ↔ Day 2 keeps the original day ID and its personal note attached to that day.
- **Safe day removal:** `removeDay(draft, id, { keepAttractions: true })` preserves stops in Unassigned instead of discarding user choices.
- **Planning feasibility warnings:** Confirmed `UNASSIGNED_ATTRACTIONS`, `DISPERSED_REGIONS` (3 regions: West + North + South), and `BUSY_DAY` (`>4` stops assigned to Day 1).
