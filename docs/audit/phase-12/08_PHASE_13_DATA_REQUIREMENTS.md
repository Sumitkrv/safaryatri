# Phase 12 — Phase 13 Data Requirements

Exact dataset findings audited directly from `src/data/indiaDestinations.js` via `getStats(indiaDestinations)` on 2026-12-29:

## 1. Reconciled Baseline Counts
- **States:** `28`
- **Union Territory entries:** `1` (`Jammu & Kashmir`)
- **Total top-level entries:** `29`
- **Cities:** `127` (`0` empty cities, `0` single-place cities)
- **Attractions:** **`732`** *(reconciles Phase 11's naive single-line regex estimate of `714`, which missed `18` records)*
- **Missing attraction descriptions:** `0`
- **Distinct attraction categories:** `33` (top: `Heritage: 152`, `Temple: 100`, `Nature: 96`, `Wildlife: 47`, `Lake: 46`, `Fort: 33`, `Viewpoint: 30`, `Museum: 28`, `Landmark: 26`, `Beach: 23`, `Monastery: 18`, `Culture: 18`).

## 2. Priority Data Corrections Required for Phase 13
1. **Separate Ladakh from Jammu & Kashmir:** Ladakh became a separate Union Territory on 31 Oct 2019. Add `Ladakh` as its own UT entry while preserving `/destination/leh-ladakh` and `/destinations/leh-ladakh` alias compatibility.
2. **Add Missing 7 Union Territories:**
   - Andaman & Nicobar Islands *(already in `featuredDestinations.js`!)*
   - Chandigarh
   - Dadra & Nagar Haveli and Daman & Diu
   - Delhi (NCT)
   - Ladakh (split from J&K)
   - Lakshadweep
   - Puducherry
3. **Standardize 33 Attraction Categories:** Consolidate near-synonyms (e.g., `Temple/Ghat` vs `Temple` vs `Ghat`, `Pilgrimage` vs `Shrine`) into a clean controlled taxonomy without losing nuance.
4. **Preserve Canonical IDs Across 9 Same-Named Attractions:**
   - `Mall Road` (Mussoorie vs Shimla)
   - `Dal Lake` (Dharamshala-McLeodGanj vs Srinagar)
   - `Raghunath Temple` (Kullu vs Jammu)
   - `City Palace` (Jaipur vs Udaipur)
   - `Birla Mandir` (Jaipur vs Hyderabad)
   - `Bhadrakali Temple` (Kurukshetra vs Warangal)
   - `Marine Drive` (Kochi vs Mumbai)
   - `Tea Gardens` (Munnar vs Darjeeling)
   *(Plus 1 additional duplicate confirmed in the 9-count audit.)*
5. **Reconcile Legacy Unverified Fields in `featuredDestinations.js` & `packages.js`:** Clean legacy `rating`, `travelersCount`, `travelersBooked`, `visa: 'No Visa'`, `tagBadge: 'Best Seller'`/`'Most Booked'`, and `accentColor: '#00CFC8'`.
6. **Add Verified City/Attraction Coordinates:** Only 12 featured destinations currently have verified WGS84 coordinates in `destinationMapData.js`. Adding verified lat/lng coordinates for key cities unlocks an accurate interactive map inside Explore India without fabricating pins.
7. **Remove Legacy Gradient Field:** `indiaDestinations.js` still includes unused `#0EA5E9` / `#06B6D4` CSS gradient strings. Safe to remove once Phase 13 updates schemas & any legacy consumers.
