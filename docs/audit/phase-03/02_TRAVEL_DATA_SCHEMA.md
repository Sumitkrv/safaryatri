# 02. Travel Data Schema

## 1. Source-of-Truth Overview

All runtime travel entities are normalized into a single graph by `src/data/travelCatalog.js` using pure builders from `src/domain/travelSchema.js`. Existing raw exports (`indiaDestinations`, `featuredDestinations`, `packages`, `addons`, `featuredPackages`, `featuredOffer`) remain intact for backward compatibility.

| Dataset | Count | Canonical ID Pattern | Primary Index |
|---|---|---|---|
| States & Union Territories | 29 entries (28 states + 1 UT entry) | `state:<slug>` | `travelCatalog.statesById` / `statesBySlug` |
| Cities | 127 | `city:<slug>` | `travelCatalog.citiesById` / `citiesBySlug` |
| Attractions | 732 | `attr:<stateSlug>:<citySlug>:<placeSlug>` | `travelCatalog.attractionsById` |
| Featured Destinations | 12 | `dest:<slug>` | `travelCatalog.destinationsById` / `destinationsBySlug` |
| Packages (deduplicated) | 10 (3 tiers, 4 add-ons, 2 extra featured, 1 offer) | `pkg:<slug>` | `travelCatalog.packagesById` / `packagesBySlug` |
| Custom Themes | 3 | `<slug>` | `travelCatalog.themesBySlug` |

## 2. Entity Schemas

### STATE (`normalizeStateRecord`)
- `id` (`string`, e.g., `state:rajasthan`)
- `slug` (`string`, URL-safe)
- `name` (`string`)
- `administrativeType` (`'state' | 'union-territory'`)
- `region` (`'North India' | 'West India' | 'South India' | 'East India' | 'Central India' | 'Northeast India'`)
- `nickname`, `icon`, `gradient`, `description`, `imageRef`
- `cityIds` (`string[]`)
- `classificationNote` (`string | null`)

### CITY (`normalizeCityRecord`)
- `id` (`string`, e.g., `city:jaipur`)
- `stateId` (`string`, FK → `STATE.id`)
- `stateSlug`, `stateName`
- `slug`, `name`, `type`, `description`, `imageRef`
- `attractionIds` (`string[]`)

### ATTRACTION (`normalizeAttractionRecord`)
- `id` (`string`, e.g., `attr:rajasthan:jaipur:city-palace`)
- `cityId` (`string`, FK → `CITY.id`)
- `stateId` (`string`, FK → `STATE.id`)
- `citySlug`, `cityName`, `stateSlug`, `stateName`
- `slug`, `name`, `category`, `description`, `imageRef`
- `location` (`null` — verified lat/lng coordinates are not yet available and are never fabricated)

### DESTINATION (`normalizeDestinationRecord`)
- `id` (`string`, e.g., `dest:goa`), `legacyId` (`number | null`)
- `slug`, `name`, `country`, `region`
- `stateId` (`string | null`, FK → `STATE.id`)
- `cityId` (`string | null`, FK → `CITY.id`)
- `category`, `travelStyle`, `durationDays`, `durationLabel`, `bestSeason`, `description`
- `imageRefs` (`string[]`), `image`
- `rating` (`number | null`), `ratingVerified: false`
- `travelersCount` (`number | null`), `countsVerified: false`
- `visa`, `inclusions` (`{ flightsIncluded, resort5Star, transfers }`)
- `tagBadge`, `popularScore`, `dateAdded`, `mapCoords`
- `relatedPackageIds` (`string[]`, backfilled from `PACKAGE.destinationIds`)

### PACKAGE (`normalizePackageRecord`)
- `id` (`string`, e.g., `pkg:gold-experience`), `legacyId` (`number | null`)
- `slug`, `kind` (`'tier' | 'addon' | 'featured' | 'offer'`)
- `name`, `description`, `destinationLabel`
- `destinationIds` (`string[]`, FKs → `DESTINATION.id` / `STATE.id` / `CITY.id`)
- `durationDays` (`number | null`), `durationText`, `tripType`, `style`, `hotelTier`
- `itinerary` (`Array<{ day, title, desc }>`)
- `inclusions` (`string[]`), `exclusions` (`string[]`, empty — unconfigured)
- `pricing` (`{ verified: false, amount: null, currency: 'INR' }`)
- `inquiryConfig` (`{ requiresAttractionSelection: false, requiresTripStyle: false, inquiryType: 'package' }`)
- `availability` (`{ supported: false, status: 'on-request' }`)
- `imageRefs` (`string[]`), `image`, `rating`, `ratingVerified: false`, `travelersBooked`, `countsVerified: false`

## 3. Data Consistency Fixes Applied

1. **Image Source Consolidation:** Eliminated the duplicate `stateImages` map in `ExploreIndia.jsx`. All state images now come exclusively from `src/data/indiaDestinations.js` (preserving the 5 working entries from `ExploreIndia.jsx`: `Himachal Pradesh`, `Punjab`, `Chhattisgarh`, `Arunachal Pradesh`, `Manipur`).
2. **Home vs. Destinations Reconciliation:** `Home.jsx` previously hardcoded 6 destination cards with conflicting regions (`Rajasthan` as `North India` vs. `West India` in `featuredDestinations.js`) and conflicting ratings (`Goa` 4.9 vs. 4.8, `Kerala` 5.0 vs. 4.9). `Home.jsx` now calls `getHomeFeaturedCards()` from `travelCatalog.js`. State-only cards without canonical ratings display no unverified rating badge.
3. **Package Deduplication:** `kerala-backwater-bliss` previously existed twice in `src/data/packages.js` (`addons` and `featuredPackages`), with `destination` missing from `featuredPackages[1]`. Both now reference the single shared definition.
4. **Canonical IDs for Attractions:** `City Palace` (Jaipur vs. Udaipur) and 8 other shared display names now carry distinct composite IDs (`attr:<stateSlug>:<citySlug>:<placeSlug>`).
5. **Accurate Administrative Counts:** `getStats()` now returns `{ totalStates: 28, totalUnionTerritories: 1, totalEntries: 29, totalCities: 127, totalPlaces: 732 }`. Copy in `index.html`, `Home.jsx`, `Footer.jsx`, `Contact.jsx`, `ExploreIndia.jsx`, and `generatePDF.js` no longer claims "29 states".

## 4. Validator Output (`validateTravelCatalog(travelCatalog)`)

Result: **`valid: true` — 0 errors, 26 warnings, 19 info items.**

### Warnings (26)
- `CLASSIFICATION_NOTE` (1): `Jammu & Kashmir` is a Union Territory since 31 Oct 2019; dataset currently nests `Leh-Ladakh` inside it, whereas Ladakh is a separate Union Territory. Records are intentionally kept intact in Phase 03 to preserve `/destination/leh-ladakh`.
- `UNLINKED_STATE` (1): `Andaman` (`Andaman & Nicobar`) in `featuredDestinations.js` has no matching UT entry in `indiaDestinations.js`.
- `MISSING_IMAGE` (24):
  - States (16): Jammu & Kashmir, Madhya Pradesh, Haryana, Karnataka, Andhra Pradesh, Telangana, Gujarat, Bihar, Jharkhand, Odisha, Assam, Meghalaya, Sikkim, Nagaland, Mizoram, Tripura.
  - Destinations (5): Rishikesh, Leh-Ladakh, Varanasi, Udaipur, Darjeeling.
  - Packages (3): Platinum Journey, Kashmir Valley Tour, Varanasi Spiritual Journey.

### Info (19)
- `SHARED_DISPLAY_NAME` (9): Mall Road, Dal Lake, Raghunath Temple, City Palace, Birla Mandir, Bhadrakali Temple, Tea Gardens, Marine Drive, Rock Garden (all disambiguated by canonical ID).
- `UNVERIFIED_PRICING` (10): All 10 package records are marked `pricing.verified = false` (inquiry-only).

## 5. Remaining Data Work (Deferred to Content/Data Expansion Phases)

- Split `Leh-Ladakh` into a separate `Ladakh` Union Territory record (preserving `/destination/leh-ladakh` alias/redirect) and add remaining 6 Union Territories (including `Andaman & Nicobar Islands`, `Delhi`, `Chandigarh`, `Puducherry`, `Lakshadweep`, `Dadra and Nagar Haveli and Daman and Diu`).
- Confirm official name guidance for `Kerala` / `Keralam` (from Phase 01 audit) and `Aurangabad` / `Chhatrapati Sambhajinagar`.
- Reconcile Home's commercial packages (`Royal Rajasthan Circuit`, `Goa Beach Escape`) with `/packages` tiers (`Silver`, `Gold`, `Platinum`) (`SH-HOME-03`).
- Replace unverified ratings, traveler counts, and missing licensed photographs.
