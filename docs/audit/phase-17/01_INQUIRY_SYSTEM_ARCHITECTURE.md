# 01. Unified Inquiry System Architecture (Phase 17)

Date: 2026-12-29 · Routes: `/contact`, `/inquiry`, `/inquiry/package/:slug`, `/inquiry/destination/:slug`

## 1. Five Unified Inquiry Types
| Code | Label | Purpose | Skips Redundant Steps? |
|---|---|---|---|
| `general` | General Inquiry | Questions, early ideas, multi-city help | Full 5 steps (`1`–`5`) |
| `destination` | Destination Trip | Single state, UT, or city stay | Dedicated `/inquiry/destination/:slug` starts at **Step 2** with destination locked |
| `package` | Tour Package | Predefined package quotation | Dedicated `/inquiry/package/:slug` starts at **Step 2** with package summary & inclusions pinned |
| `custom` | Custom Itinerary | Handpicked stops / Phase 14 draft | Loads non-PII `STORAGE_KEYS.ITINERARY_DRAFT` automatically when available |
| `consultation` | Consultation | 1-on-1 call or WhatsApp planning chat | Blank destination & flexible dates allowed without forcing itinerary |

## 2. Core Components & Modules
- **Domain contract & validation:** [inquiryContract.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/domain/inquiryContract.js) (`validateUnifiedInquiryStep`, `buildUnifiedInquiryPayload`, `formatUnifiedWeb3FormsFields`, `buildWhatsAppInquiryMessage`).
- **Context resolution:** [inquiryContext.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/data/inquiryContext.js) (allowlisted catalog lookup, non-PII preference parsing, `consultation` type).
- **Reusable 5-Step Flow:**
  - [UnifiedInquiryFlow.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/inquiry/UnifiedInquiryFlow.jsx)
  - [InquiryStepper.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/inquiry/InquiryStepper.jsx)
  - [InquirySummaryCard.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/inquiry/InquirySummaryCard.jsx)
  - [InquiryConfirmation.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/components/inquiry/InquiryConfirmation.jsx)
- **Pages:** [InquiryPage.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/InquiryPage.jsx) (`/inquiry`, `/inquiry/package/:slug`, `/inquiry/destination/:slug`) and rebuilt brand-aligned [Contact.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/Contact.jsx).
- **Delivery service:** Existing [inquiryService.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/services/inquiryService.js) + [useAsyncStatus.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/hooks/useAsyncStatus.js) (synchronous double-submit guard, real HTTP 2xx + `{ success: true }` check).
