# 10. Phase 18 Backend & Lead Management Requirements

Date: 2026-12-29

## 1. Why a Dedicated Backend Is Needed
The frontend currently delivers inquiries via **Web3Forms** (email inbox forwarding only) with `VITE_API_BASE_URL` unconfigured (`''`). While honest and functional for early lead capture, it cannot provide:
- Server-side database persistence & lead status tracking (`new` → `contacted` → `quoted` → `confirmed` → `closed`).
- Authoritative server-generated reference IDs (e.g., `INQ-2027-0001`).
- True idempotency keys preventing network-retry duplicates server-side.
- Rate limiting, IP/CAPTCHA abuse protection, and full server-side schema re-validation.
- Admin dashboard authentication & role-based access.

## 2. Recommended Backend API Contract (Ready for Phase 18)
- **`POST /api/v1/inquiries`**
  - Accepts the exact JSON payload produced by `buildUnifiedInquiryPayload()` (`04_INQUIRY_DATA_CONTRACT.md`).
  - Re-validates all fields server-side (mirroring `validateUnifiedInquiryStep(5, ...)` — never trusting client prices or unverified IDs).
  - Supports `Idempotency-Key` request header to guarantee duplicate-safe retries.
  - Returns HTTP `201`: `{ "success": true, "referenceId": "SH-...", "status": "received", "createdAt": "..." }` (picked up automatically by `InquiryConfirmation.jsx`!).
  - Returns HTTP `400/422` with structured field errors on validation failure; `429` on rate limit; `500/503` on outage.
- **Database Tables:** `inquiries`, `inquiry_notes`, `inquiry_status_history`, `packages` (optional DB-backed pricing/exclusions/availability), `users` (admin roles).
- **Security Rules:** Keep all DB credentials, SMTP/WhatsApp API keys, and JWT signing secrets strictly server-side; encrypt/protect PII at rest; avoid logging full phone/email/notes in public telemetry.
