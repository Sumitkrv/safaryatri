# 01. Backend Architecture Report (Phase 18)

Date: 2026-12-29 · Runtime: Node `v20.20.2` (zero extra npm dependencies added)

## 1. Pre-Phase-18 Reality Check
Before Phase 18, the repository contained **zero** backend code (`NO api/`, `NO server/`), **zero** database packages, **zero** `.env` files, and relied solely on client-side Web3Forms email forwarding. `vercel.json` also rewrote all non-`/assets/` paths to `/index.html`, which would have intercepted `/api/*` functions.

## 2. Implemented Architecture (Modular, Vercel-Compatible)

| Layer | File(s) | Status |
|---|---|---|
| **Vercel Serverless Entry** | [api/index.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/api/index.js), [vercel.json](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/vercel.json) | Implemented & build-verified (externally unverified until Vercel deploy) |
| **Local / Staging Server** | [server/dev-server.mjs](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/dev-server.mjs) (`npm run api`) | Implemented & tested via HTTP |
| **Unified Router** | [server/router.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/router.js) | Implemented & verified (`tests/backend-phase18.test.js`) |
| **Config** | [server/config.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/config.js) | Implemented (reads server-side `process.env` only) |
| **Security Middleware** | [crypto.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/security/crypto.js), [httpSecurity.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/security/httpSecurity.js), [rateLimit.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/security/rateLimit.js) | Implemented & verified |
| **Domain & Validation** | [leadLifecycle.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/domain/leadLifecycle.js), [serverValidation.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/domain/serverValidation.js) | Reuses canonical `validation.js`, `travelCatalog.js`, `packages.js` |
| **Services** | [inquiryBackendService.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/services/inquiryBackendService.js), [notificationService.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/services/notificationService.js) | Implemented & verified |
| **Repositories** | [fileRepository.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/repositories/fileRepository.js), [index.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/server/repositories/index.js) | Atomic JSON store verified locally; Postgres SQL ready (driver pending `DATABASE_URL`) |
| **Database SQL Migrations** | [001_initial_schema.sql](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/db/migrations/001_initial_schema.sql), [001_rollback.sql](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/db/migrations/001_rollback.sql) | Ready for PostgreSQL 15+ (Neon/Supabase/RDS) |
| **Admin Bootstrap CLI** | [scripts/create-admin.mjs](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/scripts/create-admin.mjs) | Env-var driven (zero hardcoded credentials) |
| **Frontend Dual-Mode Client** | [inquiryService.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/services/inquiryService.js), [adminService.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/services/adminService.js) | Implemented & build-verified |
| **Admin CRM UI** | [AdminLoginPage.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/AdminLoginPage.jsx), [AdminDashboardPage.jsx](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/pages/AdminDashboardPage.jsx) | Lazy-loaded, code-split (`22.63 kB` + `3.76 kB`) |

## 3. Production Honesty Boundary
- `server/repositories/index.js` **refuses** to silently fall back to ephemeral file storage in production on Vercel (`503 DB_NOT_CONFIGURED`).
- When `DATABASE_URL` is provided without installing `pg`, it fails explicitly (`503 DB_ADAPTER_PENDING`).
- Until PostgreSQL and `ADMIN_SESSION_SECRET` are provisioned, public inquiries honestly continue using the real configured Web3Forms channel (`VITE_API_MODE=web3forms`).
