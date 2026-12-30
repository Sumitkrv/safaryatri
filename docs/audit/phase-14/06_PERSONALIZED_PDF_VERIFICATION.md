# Phase 14 — Personalized PDF Verification

## 1. Distinct Branded Output
- File: `src/utils/generateItineraryPDF.js` (`buildItineraryPdfDocument`, `downloadPersonalizedItineraryPDF`).
- Output filename: `SafarHamara_Custom_Itinerary_<slug>.pdf` (clearly distinguished from the general guide `SafarHamara_India_Destinations_Complete_Guide.pdf`).
- Brand colors: Phase 04 `PDF_RGB` (`forestDeep`, `gold`, `ivory`, `charcoal`, `muted`, `terracotta`, `sageSoft`).
- Includes: Safar Hamara contact info (`BUSINESS`), Trip Title, Duration (`Days / Nights`), Traveler count & group type, Dates / Flexible label, Overview table, Ordered Day-Wise table with notes, Unassigned attractions block (when present), and explicit `"NOT a confirmed booking or final quotation"` disclaimer.
- **Privacy & Licensing:** Contains zero customer contact PII (name/phone/email) and zero unlicensed images.

## 2. Verification Results
- Automated test (`tests/itinerary-builder.test.js`): confirmed valid `%PDF-` header, `>= 1` page rendered, and sanitized filename (`SafarHamara_Custom_Itinerary_goa-3-day-plan.pdf`).
- `esbuild` syntax check: `SYNTAX OK: src/utils/generateItineraryPDF.js`.
- Live Chrome blob download verification deferred until external `src/data/imageKeys.js` resolves and `npm run build` succeeds.
