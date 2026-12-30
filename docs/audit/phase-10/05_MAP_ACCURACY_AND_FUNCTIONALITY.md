# 05. Map Accuracy, Coordinates & Functionality Report (Phase 10)

Modules: `src/domain/destinationMapData.js`, `src/components/destinations/DestinationMapView.jsx`.

## 1. Coordinate Audit & Replacement
- **Previous limitation:** Hand-coded pixel positions (`mapCoords: { x, y }`) on a decorative SVG outline with zero real geographic coordinates.
- **Phase 10 upgrade:** Added verified decimal-degree **WGS84 coordinates** (`DESTINATION_COORDS`) for all 12 destinations (`Manali 32.24°N 77.19°E`, `Goa 15.30°N 74.12°E`, `Jaipur 26.91°N 75.79°E`, `Rishikesh 30.09°N 78.27°E`, `Kerala/Kochi 9.93°N 76.27°E`, `Leh-Ladakh 34.15°N 77.58°E`, `Varanasi 25.32°N 82.97°E`, `Shimla 31.10°N 77.17°E`, `Udaipur 24.59°N 73.71°E`, `Agra 27.18°N 78.01°E`, `Darjeeling 27.04°N 88.27°E`, `Andaman/Port Blair 11.62°N 92.73°E`), projected deterministically via equirectangular `latLngToSvg()` onto the `600×720` canvas.
- **Honest labeling:** Header explicitly states **"Schematic Regional Map — Pins plotted from real WGS84 coordinates (outline illustrative, not for navigation)."**
- **Direct OpenStreetMap link-out:** Each selected preview includes a verified `buildOpenStreetMapUrl(lat, lng)` link (no API key required) so travelers can inspect the authoritative real map.

## 2. Why Slippy Tiles (Leaflet / MapLibre) Were Not Installed
- Avoided adding ~150+ kB of mapping JS and external tile CDN dependencies/keys during this phase without owner approval of a tile provider and licensing policy.
- Recommended future option if an authoritative interactive map is commissioned: **MapLibre GL** or **Leaflet** with an owner-approved commercial tile provider (respecting OSM tile-usage policies and Indian boundary display requirements).

## 3. Synchronization, Controls & Error Handling
- **Shared dataset:** Renders markers directly from the active `filtered` array; markers excluded by active filters disappear immediately, and stale `selectedMarker` auto-clears via effect.
- **Bi-directional highlight sync:** Hovering/focusing a Grid card highlights its marker (`highlightedId`); hovering/focusing a map pin or list item highlights the matching counterpart.
- **Working controls:** Zoom In (`+`), Zoom Out (`−`), **Fit to Results** (`computeFitViewBox`), and **Reset View** (bounded inside `0..600 × 0..720`).
- **Error & empty fallbacks:** `getMapMarkers()` never crashes on missing/invalid coordinates — reports `missingCoordsCount` in an amber notice banner. Zero-result states show a clear **Return to Grid View** button. SVG map never traps mobile page scroll.
