# Phase 14 — Route & Budget Limitations

## 1. Route Visualization Honesty
- `StepItinerary.jsx` displays verified **region-level WGS84 reference hubs** (`REGION_COORDINATES`) linked out to OpenStreetMap (`buildOpenStreetMapUrl`).
- **Not implemented (intentionally):** Automatic turn-by-turn road routing, driving durations, or straight-line distance claims. No paid routing API (Google Maps Directions, Mapbox, etc.) was activated without authorization.
- UI explicitly states: *"Approximate regional hubs only — live road routes and driving times are not calculated automatically here."*
- **To enable real road routing later:** Authorize a routing provider (e.g., OSRM / OpenRouteService / Mapbox Directions API), add verified server-side credentials, and populate city/attraction-level WGS84 coordinates (Phase 13 gap: 128 locations & 776 attractions still lack individual coordinates).

## 2. Budget & Pricing Honesty
- Verified supplier/package/hotel/vehicle pricing is not configured in the repository.
- Consequently, the planner **does not invent cost estimates**, nightly hotel rates, or fuel totals.
- Step 4, the summary rail, the review step, and the exported PDF all clearly state **`Personalized quotation required`** alongside the customer's optional INR target preference (`Flexible`, `Target Per-Person`, `Target Total`, or `Need Help Budgeting`).
- **`generateSuggestedSchedule`** is transparently documented and labeled as a **rule-based city-grouping suggestion**, not AI optimization.
