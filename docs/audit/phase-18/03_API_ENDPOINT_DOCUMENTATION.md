# 03. API Endpoint Documentation (Phase 18)

Date: 2026-12-29 · Router: [server/router.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/router.js)

## 1. Public Endpoints
| Method | Path | Behavior | Status Codes |
|---|---|---|---|
| `GET` | `/api/health` | Non-secret diagnostics (`postgresConfigured`, `sessionAuthConfigured`, etc.) | `200` |
| `GET` | `/api/destinations` | Returns `statesCount: 28`, `unionTerritoriesCount: 8`, 12 featured destinations | `200` |
| `GET` | `/api/destinations/:slug` | Single featured destination by slug | `200`, `404` |
| `GET` | `/api/packages` | All 10 canonical packages (`pricingStatus: 'quotation_required'`) | `200` |
| `GET` | `/api/packages/:slug` | Single canonical package by slug | `200`, `404` |
| `POST` | `/api/inquiries` | Validates, rate-limits, checks `Idempotency-Key`, generates `SH-YYYY-XXXXXXXX`, persists customer/inquiry/activity/pending notification | `201`, `200` (dup), `202` (honeypot), `400`, `413`, `422`, `429`, `503` |
| `POST` | `/api/contact` | Same unified persistence pipeline with `channel: 'contact_form'` | Same as above |

## 2. Protected Admin Endpoints (HttpOnly Signed Session Cookie Required)
| Method | Path | Role | Behavior | Status Codes |
|---|---|---|---|---|
| `POST` | `/api/admin/auth/login` | Public (rate-limited `5/15m`) | `scrypt` password check, creates revocable session, sets `HttpOnly` `SameSite=Lax` cookie | `200`, `401`, `403` (CSRF), `429`, `503` |
| `POST` | `/api/admin/auth/logout` | Any | Revokes session server-side, clears cookie | `200`, `403` |
| `GET` | `/api/admin/auth/me` | Authenticated | Current authenticated staff profile | `200`, `401`, `503` |
| `GET` | `/api/admin/staff` | Authenticated | Active staff directory (no password hashes!) | `200`, `401` |
| `GET` | `/api/admin/inquiries/statistics` | Authenticated | Live DB counts (`total`, `new`, `follow-ups`, `quotations`, `active`, `confirmed`, `closed`, distributions, 5 recent) | `200`, `401` |
| `GET` | `/api/admin/inquiries` | Authenticated | Server-side `page`, `pageSize`, `q`, `status`, `inquiryType`, `destination`, `dateFrom`, `dateTo`, `sort` | `200`, `401` |
| `GET` | `/api/admin/inquiries/:id` | Authenticated | Full lead detail + private `notes` + `activities` | `200`, `401`, `404` |
| `PATCH` | `/api/admin/inquiries/:id/status` | Authenticated (`admin` only for `BOOKING_CONFIRMED`) | Enforces valid state machine transition + appends audit activity + queues pending notification | `200`, `401`, `403`, `404`, `422` |
| `POST` | `/api/admin/inquiries/:id/notes` | Authenticated | Adds private staff note (`1–2000` chars) + timeline entry | `201`, `401`, `404`, `422` |
| `PATCH` | `/api/admin/inquiries/:id/assignment` | Authenticated | Updates `assignedTo` and `followUpDate` (`YYYY-MM-DD`) + timeline entry + pending notification | `200`, `401`, `404`, `422` |
| `GET` | `/api/admin/inquiries/export` | **`admin` only** | Formula-injection-safe CSV download (`safar-hamara-leads.csv`) | `200`, `401`, `403` |
