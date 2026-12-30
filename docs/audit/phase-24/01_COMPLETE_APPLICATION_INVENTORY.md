# Phase 24 — 01. Complete Application Inventory

**Project:** Safar Hamara — Travel Agency  
**Git HEAD:** `65072c0` (`main`) + uncommitted edits across Phases 01–24  
**Total Mounted Routes:** `22` (`14` public/content + `6` legal drafts + `2` protected admin + `*` 404)

## Public & Content Routes (`src/App.jsx`)
`/`, `/destinations`, `/destinations/:slug` (`12` featured + state/city aliases), `/explore-india`, `/plan-your-trip`, `/packages`, `/packages/:slug` (`10` canonical packages), `/about`, `/contact`, `/faqs`, `/destination/:slug` (legacy city planner), `/search`, `/photo-credits`, `/inquiry`, `/inquiry/package/:slug`, `/inquiry/destination/:slug`, `*` (`NotFound`).

## Draft Legal Routes
`/privacy-policy`, `/terms-of-service`, `/booking-policy`, `/cancellation-policy`, `/refund-policy`, `/cookie-policy`.

## Protected Administrative Routes
`/admin/login`, `/admin` (`Leads CRM`, `Newsletter`, `Comms Status` tabs; Lead Details slide-over with quotation dispatch & communication history).

## Backend API Endpoints (`server/router.js` / `api/index.js`)
- Public GET: `/api/health`, `/api/destinations`, `/api/destinations/:slug`, `/api/packages`, `/api/packages/:slug`, `/api/newsletter/unsubscribe`, `/api/webhooks/whatsapp`
- Public POST: `/api/inquiries`, `/api/contact`, `/api/newsletter/subscribe`, `/api/webhooks/whatsapp`, `/api/webhooks/email`
- Auth: `POST /api/admin/auth/login`, `POST /api/admin/auth/logout`, `GET /api/admin/auth/me`
- Protected Admin: `GET /api/admin/staff`, `GET /api/admin/communications/settings`, `GET /api/admin/newsletter`, `GET /api/admin/newsletter/export`, `GET /api/admin/inquiries/statistics`, `GET /api/admin/inquiries/export`, `GET /api/admin/inquiries`, `GET /api/admin/inquiries/:id`, `PATCH /api/admin/inquiries/:id/status`, `POST /api/admin/inquiries/:id/notes`, `PATCH /api/admin/inquiries/:id/assignment`, `POST /api/admin/inquiries/:id/quotation`

## External Integrations & Status
- **Web3Forms** (public form-forwarding fallback when backend API not enabled) — wired
- **PostgreSQL (`DATABASE_URL`)** — schema migrated in `db/migrations/`, `pg` driver adapter pending owner provisioning
- **Resend Email API** — REST adapter built (`PENDING` until `RESEND_API_KEY` provisioned)
- **Meta WhatsApp Cloud API** — template adapter built (`PENDING` until Meta creds provisioned; click-to-chat live)
- **Analytics (`VITE_GA_MEASUREMENT_ID`)** — PII-safe scaffold, inert until ID + consent approved
