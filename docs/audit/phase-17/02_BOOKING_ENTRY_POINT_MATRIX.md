# 02. Booking & Inquiry Entry Point Matrix (Phase 17)

Date: 2026-12-29

| Entry Point | Target Route / Action | Context Preserved | Verified |
|---|---|---|---|
| Navbar `Plan My Trip` | `/plan-your-trip` (context-aware `?city=`, `?destination=`, `?package=`) | Yes | Automated (`navigation.test.js`) |
| Navbar `Contact` | `/contact` (highlights cleanly on `/contact` and `/inquiry*`) | — | Automated |
| Homepage Hero search | `/destination/:slug` or `/search` | Query | Existing QA |
| Homepage Featured Packages (`Request a Quote`) | `/contact?type=package&package=<slug>` | Package slug & metadata | Unified 5-step flow |
| Homepage Featured Packages (`View Details`) | `/packages/:slug` | Package slug | Phase 16 QA |
| Destinations listing & cards | `/destinations/:slug` | Destination slug | Phase 10/11 QA |
| Destination Detail (`Request a Quote` / Sticky / Mobile bar) | `/inquiry/destination/:slug` | `destinationId`, `stateId`, `cityId`, duration, image | Phase 17 wired |
| Explore India & selected attractions | `/plan-your-trip` & inline inquiry modal | Canonical `attractionIds` | Phase 12/14 QA |
| Tour Packages listing & Compare table | `/packages/:slug` + `/contact?type=package&package=<slug>` | Package slug | Phase 15/16 QA |
| Package Detail (`Request a Quote` / Hero / Mobile bar) | `/inquiry/package/:slug?[flexible/date/travelers/group/stay]` | Package + non-PII prefs (starts at Step 2) | Phase 17 wired |
| Contact page (`/contact`) | Embedded `UnifiedInquiryFlow` (all 5 types) | Query params + custom draft | Phase 17 rebuilt |
| WhatsApp alternative (Summary Card / Header / Footer) | `https://wa.me/...` with customer-reviewed non-PII message | Type, subject, travelers, dates, stay/vehicle | Automated (`unified-inquiry.test.js`) |
| `WhatsAppFloat` | Hidden on `/contact` and `/inquiry*` | — | Prevents button overlap |
