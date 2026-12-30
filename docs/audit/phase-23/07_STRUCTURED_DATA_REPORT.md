# Phase 23 — 07. Structured Data Report

**Module:** `src/domain/structuredData.js` + static JSON-LD in `index.html`

| Schema Type | Where Emitted | Truthful Fields Included | Intentionally Omitted (Not Verified) |
| :--- | :--- | :--- | :--- |
| `Organization` + `TravelAgency` | `index.html` (`#sh-org-jsonld`) | `name`, `alternateName`, `url`, `logo`, `telephone`, `email`, `areaServed: India`, `contactPoint` | `address`, `openingHours`, `foundingDate`, `sameAs`, `aggregateRating`, `review` |
| `WebSite` | `index.html` (`#sh-org-jsonld`) | `name`, `url`, `inLanguage: en-IN`, `SearchAction` (`/search?destination={search_term_string}`) | — |
| `BreadcrumbList` | `SeoManager`, `DestinationDetailPage`, `PackageDetailPage` | Exact visible route hierarchy | — |
| `TouristDestination` | `DestinationDetailPage` | `name`, `description`, `url`, `image`, verified `geo`, `containsPlace` (`TouristAttraction`, up to 10) | `aggregateRating` |
| `TouristTrip` | `PackageDetailPage` | `name`, `description`, `url`, `image`, `provider`, `itinerary` (`ItemList`) | `offers` / prices, availability, `aggregateRating` |
| `FAQPage` | `/`, `/contact`, `/faqs`, detail pages | Visible Q&A matching UI text verbatim | *(Note: Google limits FAQPage rich results primarily to authoritative gov/health sites, though markup stays valid for semantics)* |

**Next Owner Validation Step (after deployment):** Run live URLs through Google Rich Results Test (`https://search.google.com/test/rich-results`) and Schema Markup Validator (`https://validator.schema.org/`).
