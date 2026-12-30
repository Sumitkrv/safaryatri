# Phase 14 — Itinerary Architecture

## 1. Module Separation
| Layer | File | Responsibility |
| --- | --- | --- |
| Domain Engine | `src/domain/itineraryBuilder.js` | Pure JS (zero React/DOM/`imageManifest`): canonical trip draft model (`DRAFT_SCHEMA_VERSION = 1`), date/duration validation, multi-destination & attraction deduplication, day-wise CRUD/reordering, rule-based city-grouping scheduler, feasibility warnings, draft sanitizer, budget display text, and Web3Forms payload formatter. |
| PDF Service | `src/utils/generateItineraryPDF.js` | Distinct branded **Proposed Custom Itinerary PDF** generator (`buildItineraryPdfDocument`, `downloadPersonalizedItineraryPDF`). Uses Phase 04 `PDF_RGB` tokens and verified `BUSINESS` contact details; zero PII embedded. |
| Storage | `src/services/storageService.js` | Added allowlisted key `STORAGE_KEYS.ITINERARY_DRAFT` (`'safarhamara_itinerary_draft_v1'`) strictly for non-PII draft state. |
| Page Shell | `src/pages/TripPlanner.jsx` | Mounts 5-step planner at `/plan-your-trip`; merges incoming `?state=`, `?city=`, `?destination=` context and existing `STORAGE_KEYS.TRIP_SELECTION` session attractions. |
| UI Components | `src/components/planner/*.jsx` | `PlannerStepper`, `StepDestinations`, `StepDates`, `StepItinerary`, `StepPreferences`, `StepReview`, `PlannerSummaryRail`. |
| Route & Entry Wiring | `routes.js`, `App.jsx`, `navigation.js`, `WhatsAppFloat.jsx`, `TripSummaryCard.jsx`, `DestinationDetailPage.jsx`, `ExploreStateView.jsx` | Exposes `ROUTES.PLAN_TRIP`, `buildPlanTripUrl`, context-aware Navbar CTA (`getPlanTripHref`), footer link, Explore India `"Build Itinerary"` button, TripSummaryCard `"Open Day-by-Day Planner"`, and Destination Detail `"Customize Itinerary"`. |

## 2. Canonical Data Reuse
Reuses Phase 13's `travelCatalog` (`36` States/UTs, `140` locations, `776` attractions), `REGION_COORDINATES`, `buildOpenStreetMapUrl`, `validateName`/`validateEmail`/`validatePhone`, `submitInquiry`, and `useAsyncStatus`. Zero conflicting secondary travel datasets created.
