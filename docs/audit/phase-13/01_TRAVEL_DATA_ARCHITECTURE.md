# Phase 13 — Travel Data Architecture

## 1. Canonical Layer Architecture
| File | Role | Dependencies |
| --- | --- | --- |
| `src/domain/travelTaxonomy.js` | Controlled 10-bucket attraction taxonomy (`CANONICAL_CATEGORIES`, `RAW_TYPE_TO_CATEGORY`) and 9-type location classifier (`LOCATION_TYPES`, `inferLocationType`). | Pure JS |
| `src/data/verifiedCoordinates.js` | Verified WGS84 decimal-degree hub coordinates (`REGION_COORDINATES`) for all 36 Indian States & Union Territories. | Pure JS |
| `src/domain/travelSchema.js` | `STATE_ADMIN_META` (28 States + 8 UTs), `LEGACY_REGION_ALIASES`, `VERIFICATION_DATE` (`2026-12-29`), and normalizers for State/UT, Location, Attraction, Destination, and Package records. | Pure JS (`travelTaxonomy`, `verifiedCoordinates`) |
| `src/domain/travelValidation.js` | Automated validator (`validateTravelCatalog`) checking uniqueness, required fields, `INVALID_ADMIN_TYPE`, `ADMIN_COVERAGE_PARTIAL`, `INVALID_LOCATION_TYPE`, `INVALID_COORDINATE`, `UNMAPPED_CATEGORY`, `BROKEN_REF`, `REGION_MISMATCH`, and `SHARED_DISPLAY_NAME`. | Pure JS |
| `src/data/indiaDestinations.js` | Source dataset now containing all **36 entities** (`28` States + `8` Union Territories), **140 locations**, and **776 attractions**. | `travelSchema`, `imageManifest` |
| `src/data/travelCatalog.js` | Single runtime normalized graph (`states`, `cities`, `attractions`, `destinations`, `packages`, ID/slug/name maps). Passes `statesById` into `normalizeDestinationRecord`. | `indiaDestinations`, `featuredDestinations`, `packages`, `travelSchema` |
| `scripts/validate-travel-data.mjs` | Reusable CLI validator (`node scripts/validate-travel-data.mjs`) outputting structured JSON summary and exit code `0`/`1`. | Pure JS / Node |

## 2. Schema Standardization & Backward Compatibility
All existing fields (`state`, `cities`, `places`, `id`, `slug`, `stateId`, `cityId`, `category`, `description`, `imageRef`) are preserved alongside standardized Phase 13 fields:
- **Administrative Region:** `officialName`, `displayName`, `capital`, `administrativeType`, `geographicRegion`, `coordinates`, `associatedLocationIds`, `verifiedSources`, `verificationDate`.
- **Location:** `regionId`, `locationType`, `coordinates` (nullable — unverified city coords omitted), `attractionIds`, `verifiedSources`.
- **Attraction:** `locationId`, `regionId`, `canonicalCategory`, `originalDescription`, `coordinates`, `recommendedVisitDuration`, `openingInformation`, `entryInformation`, `accessibilityInformation` (all explicitly `null` when unverified — zero fabricated values), `verifiedSources`, `verificationDate`.
