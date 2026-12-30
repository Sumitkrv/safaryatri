# Phase 25 — 06. Admin & Role Certification

- **Routes:** `/admin/login` (public sign-in, `noindex, nofollow`), `/admin` (protected CRM dashboard, `noindex, nofollow`).
- **Authentication:** `scryptSync` + 16-byte random salt + HMAC-SHA256 `HttpOnly; SameSite=Lax` cookies (`Secure` in production) + server-side session revocation.
- **RBAC Verified:**
  - Unauthenticated: `401` across all `/api/admin/*` routes.
  - `agent`: read/search/notes/assign/quotation/non-confirmation status transitions (`200`/`201`), **`403`** on `BOOKING_CONFIRMED`, lead CSV export, and newsletter CSV export.
  - `admin`: full access including `BOOKING_CONFIRMED` and safe formula-escaped CSV exports (up to `2,000` rows with `X-Export-Truncated`).
- **Pending Live Check:** Authenticated `/admin` browser walkthrough awaits `DATABASE_URL` + owner-created admin account (`scripts/create-admin.mjs`).
