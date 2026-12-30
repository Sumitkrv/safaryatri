# Phase 13 — Geographic Data Verification

## 1. Region-Level Coordinates (`src/data/verifiedCoordinates.js`)
- Populated verified WGS84 decimal-degree coordinates for **all 36 Indian States & Union Territories** (capitals / primary tourism hubs).
- Automated range checks in `tests/data-integrity.test.js` verify every coordinate falls within valid Indian bounds (`lat 6°–37° N`, `lng 67°–98° E`) and `validateTravelCatalog` rejects invalid coordinates (`INVALID_COORDINATE`).
- Updated entries include `Sri Vijaya Puram (Port Blair)` (`11.6234° N, 92.7265° E`), `Chandigarh` (`30.7333° N, 76.7794° E`), `Daman` (`20.3974° N, 72.8328° E`), `New Delhi` (`28.6139° N, 77.2090° E`), `Leh, Ladakh` (`34.1526° N, 77.5771° E`), `Kavaratti` (`10.5667° N, 72.6417° E`), and `Puducherry` (`11.9416° N, 79.8083° E`).

## 2. Explicit Coordinate Gaps (No Fabrication Policy)
- **Featured Destinations (`destinationMapData.js`):** 12/12 verified WGS84 city/region centers.
- **Non-featured Locations (`128` remaining):** `coordinates: null` (omitted rather than approximated).
- **Attractions (`776`):** `coordinates: null` (omitted until sourced individually from OpenStreetMap / official portals).
- Map components continue to render markers only when valid coordinates exist and explicitly label the SVG outline as an illustrative schematic.
