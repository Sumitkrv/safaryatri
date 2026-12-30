# 05. Real API Integration Verification (Phase 17)

Date: 2026-12-29 · Service: [inquiryService.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/services/inquiryService.js) · Config: [env.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/config/env.js)

## 1. Discovered Delivery Channel
- **Active production channel:** **Web3Forms** (`POST https://api.web3forms.com/submit`), configured via `VITE_WEB3FORMS_ENDPOINT` and `VITE_WEB3FORMS_ACCESS_KEY` (public browser access key — no secret value printed in reports).
- **Custom database backend (`VITE_API_BASE_URL`):** **Not yet configured** (`''`).
- **Payment gateway:** **None** — inquiry-based travel agency model preserved (zero fake checkout or simulated transactions).

## 2. Verified Request/Response & Error Handling
- `submitInquiry()` sends JSON `POST` via centralized `httpRequest()` with configurable timeout (`VITE_API_TIMEOUT_MS`, default `20000ms`).
- Resolves **ONLY** when HTTP `2xx` **AND** JSON body includes `success: true`.
- Rejects cleanly on:
  - HTTP `200` with `{ success: false }`
  - HTTP `500` even if body claims `{ success: true }`
  - Malformed non-JSON HTML responses
  - Offline / network `TypeError`
  - Timeout (`ERROR_CODES.TIMEOUT_ERROR`)
  - Missing configuration (`ERROR_CODES.CONFIG_ERROR`)
- All failure modes tested automatically in `tests/inquiry.test.js` and `tests/unified-inquiry.test.js` using mocked `globalThis.fetch` (zero fake leads submitted to production!).

## 3. Payment Boundary
No payment checkout, transaction IDs, or "Booking Confirmed" states exist anywhere in the codebase.
