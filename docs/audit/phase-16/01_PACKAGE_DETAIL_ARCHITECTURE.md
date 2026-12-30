# 01. Package Detail Architecture (Phase 16)

Date: 2026-12-29 · Target Route: `/packages/:slug`

## 1. Design Goals
Safar Hamara now provides **one scalable, reusable, data-driven tour package detail architecture** serving all `10` canonical package records (`3` Service Tiers + `7` Destination Packages) with zero duplicated per-package components, honest quotation-based pricing, immutable customization handoff into the Phase 14 Trip Planner, and branded PDF exports.

## 2. Layer Separation

| Layer | Files | Responsibility |
|---|---|---|
| **Routing & Config** | [routes.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/config/routes.js), [navigation.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/config/navigation.js), [App.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/App.jsx) | Live `ROUTES.PACKAGE_DETAIL = '/packages/:slug'`, `buildPackageDetailUrl`, `getNavActiveId`, navbar dropdown links, `getPlanTripHref` |
| **Domain Logic (Pure JS)** | [packageDetail.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/domain/packageDetail.js) | Slug validation, `resolvePackageDetail`, attraction linking, WGS84 stop lookup, honest quotation/logistics normalization, SEO metadata, non-PII inquiry URL builder, immutable Phase 14 draft builder |
| **Inquiry & Planner Contracts** | [inquiryContext.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/data/inquiryContext.js), [inquiryContract.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/domain/inquiryContract.js), [itineraryBuilder.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/domain/itineraryBuilder.js) | Non-PII preference parsing (`date`, `flexible`, `travelers`, `group`, `stay`), `sourcePackageSlug`/`sourcePackageName` draft persistence & payload provenance |
| **PDF Utility** | [generatePackagePDF.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/utils/generatePackagePDF.js) | Branded A4 itinerary outline PDF via existing `jsPDF` + `jspdf-autotable` + `PDF_RGB` tokens |
| **Reusable Presentation** | [PackageSectionNav.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/package-detail/PackageSectionNav.jsx), [PackageGallery.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/package-detail/PackageGallery.jsx), [PackageItinerary.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/package-detail/PackageItinerary.jsx), [PackageInquiryPanel.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/package-detail/PackageInquiryPanel.jsx) | Sticky section nav, gallery + keyboard lightbox, expandable day-wise timeline with Expand/Collapse All, sticky desktop preference/CTA panel + safe-area mobile bar |
| **Page Container** | [PackageDetailPage.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/PackageDetailPage.jsx) | Conditional composition of all 18 sections + clean Package Not Found branch + dynamic SEO tags + `IntersectionObserver` section tracking |
| **Entry Points Updated** | [PackageCard.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/packages/PackageCard.jsx), [PackageComparison.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/packages/PackageComparison.jsx), [Packages.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/Packages.jsx), [Home.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/Home.jsx), [DestinationDetailPage.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/DestinationDetailPage.jsx), [TripPlanner.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/TripPlanner.jsx), [Contact.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/Contact.jsx), [WhatsAppFloat.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/WhatsAppFloat.jsx) | Full site-wide linking directly to `/packages/:slug` & safe customization overwrite prompt |

## 3. Conditional Rendering Policy
Sections render strictly when underlying data exists:
- `gallery` renders only when ≥1 verified local photo resolves.
- `itinerary` renders only when `itineraryDays.length > 0` (omitted cleanly on summary-only destination packages).
- `route` renders only when ≥1 verified WGS84 coordinate resolves (`DESTINATION_COORDS` / `REGION_COORDINATES`).
- `related` renders only when genuinely matched packages exist (never random filler or self-references).
- Unknown, empty, or traversal slugs return `null` from `resolvePackageDetail` and render a dedicated **Package Not Found** view.
