# 07. Package Itinerary PDF Verification (Phase 16)

Date: 2026-12-29 · Module: [generatePackagePDF.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/utils/generatePackagePDF.js)

## 1. Architecture & Brand Alignment
- Reuses existing `jsPDF` + `jspdf-autotable` stack (zero new dependencies).
- Branded with Phase 04 `PDF_RGB` palette: Forest Green header band (`#0B2722`), Champagne Gold top rule/accent (`#E7BE7B`), Warm Ivory zebra rows (`#F8F5EF`), Terracotta labels (`#B64E32`), Deep Charcoal text (`#172822`).
- Footer renders verified `BUSINESS.name`, `BUSINESS.email`, `BUSINESS.phoneDisplay`, and dynamic page numbering on every page.

## 2. Document Contents
1. **Header Band:** Offering type (`SERVICE TIER` / `DESTINATION PACKAGE`), package title, destination(s), duration, travel style.
2. **Package Summary Table:** Name, Destination(s), Duration, Travel Style, Accommodation category, Meal Plan, Flights, Transfers, Pricing (`Request Personalized Quote`).
3. **Inclusions & Exclusions Table:** Mirrors exact configured package inclusions and transparent exclusions notice.
4. **Day-Wise Proposed Itinerary Table:** Rendered automatically when day blocks exist (`silver-getaway`, `gold-experience`, `platinum-journey`).
5. **Quotation & Availability Disclaimer Box:** States clearly that the PDF is a proposed tour outline, NOT a confirmed booking, tax invoice, or guaranteed fare.

## 3. Automated Test Verification
- `tests/package-detail.test.js` invokes `buildPackagePdfDocument()` on `kerala-backwater-bliss` and verifies a valid non-empty PDF `ArrayBuffer` (`> 2,000` bytes) plus sanitized filename (`safar-hamara-kerala-backwater-bliss-itinerary.pdf`).
- Zero unconfirmed prices, zero fabricated hotel names, and zero private customer PII embedded.
