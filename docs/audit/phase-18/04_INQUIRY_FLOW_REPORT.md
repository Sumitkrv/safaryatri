# 04. Inquiry Flow & Frontend-Backend Integration Report (Phase 18)

Date: 2026-12-29

## 1. Dual-Mode Submission Strategy (`src/services/inquiryService.js`)
- **Backend API mode (`VITE_API_BASE_URL` set OR `VITE_API_MODE=same-origin`):**
  - Sends canonical JSON payload + per-session `Idempotency-Key` header + `X-Requested-With: SafarHamara` directly to `POST /api/inquiries` (or `POST /api/contact`).
  - **Zero silent fallback:** if the backend fails or returns `503`, the UI displays an actionable error, keeps every entered field intact, and allows safe retry using the **same `Idempotency-Key`**.
  - On HTTP `201` / `200`, displays **`"Your trip inquiry has been received."`** along with the **real server-generated `SH-YYYY-XXXXXXXX` reference**.
- **Static email-forward mode (current default when `VITE_API_BASE_URL` is empty):**
  - Preserves existing real **Web3Forms** delivery without fabricating any reference ID or database persistence claim.

## 2. All Supported Inquiry Types (10 Backend Types)
`general`, `destination`, `package`, `custom`, `quotation`, `consultation`, `group`, `family`, `corporate`, `honeymoon` — all validated strictly against canonical `travelCatalog` / `packages` data with `pricingBasis: 'quotation_required'` (client-supplied spoofed `confirmedPrice` / `status` / `referenceId` are ignored).
