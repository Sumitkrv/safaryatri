# Phase 13 — Data Source Register

| Source | Type | Used For | Notes |
| --- | --- | --- | --- |
| `india.gov.in` | Official Government Portal | 28 States & 8 Union Territories classification, UT mergers (`Dadra and Nagar Haveli and Daman and Diu`, 26 Jan 2020; `Jammu and Kashmir` / `Ladakh`, 31 Oct 2019), capitals. | Verified via live web search on `2026-12-29`. |
| `incredibleindia.gov.in` | Ministry of Tourism Portal | Major tourism highlights across Andaman & Nicobar Islands, Lakshadweep, Puducherry, DNH & Daman and Diu, Delhi, and states. | Original concise descriptions authored; zero text copied verbatim. |
| `andaman.nic.in` | Official UT Administration | Official naming update `Sri Vijaya Puram` (formerly Port Blair), `Swaraj Dweep`, `Shaheed Dweep`, permit advisory pointer. | No live permit fees or restricted quotas hardcoded. |
| `whc.unesco.org` | UNESCO World Heritage Centre | Designation references (`Capitol Complex` Chandigarh, `Humayun's Tomb`, `Qutub Minar`, `Red Fort`). | Factual heritage context only. |
| OpenStreetMap / WGS84 standard references | Geospatial reference | City/capital hub coordinates in `src/data/verifiedCoordinates.js`. | Approximate city centers only; not for turn-by-turn navigation. |

*Zero invented citations, fees, timings, weather temperatures, or live permit rules.*
