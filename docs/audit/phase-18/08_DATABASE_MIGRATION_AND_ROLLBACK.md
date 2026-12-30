# 08. Database Migration, Provisioning & Rollback Guide (Phase 18)

Date: 2026-12-29

## 1. Files
- **Forward Migration:** [001_initial_schema.sql](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/db/migrations/001_initial_schema.sql) (non-destructive `CREATE TABLE IF NOT EXISTS` & `CREATE INDEX IF NOT EXISTS`, covers 16 tables)
- **Rollback Script:** [001_rollback.sql](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/db/migrations/001_rollback.sql) (drops tables in FK-safe reverse order; take a full backup first!)

## 2. Production Provisioning Steps (When Authorized)
1. Provision a managed PostgreSQL 15+ instance (e.g., Neon or Supabase — no paid service provisioned in this session).
2. Run migration:
   ```bash
   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/migrations/001_initial_schema.sql
   ```
3. Install PostgreSQL driver (`npm install pg`) and implement `server/repositories/postgresRepository.js` matching the exact contract of `fileRepository.js`, wired in `server/repositories/index.js`.
4. Configure Vercel Environment Variables (Production): `DATABASE_URL`, `ADMIN_SESSION_SECRET`, `ALLOWED_ORIGINS=https://safar-hamara-travel.vercel.app`, `VITE_API_MODE=same-origin`.
5. Bootstrap the initial admin user securely (never commit credentials!).
6. Redeploy on Vercel — `vercel.json` already routes `/api/*` → `/api/index.js` while serving `/assets/*`, `/images/*`, and SPA routes cleanly.

## 3. Local Isolated Dev / Verification Run
```bash
SAFAR_DB_PATH=/tmp/sh-dev.json ADMIN_SESSION_SECRET="$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")" npm run api
```
Create a local test admin:
```bash
SAFAR_DB_PATH=/tmp/sh-dev.json ADMIN_EMAIL=owner@example.com ADMIN_NAME="Local Owner" ADMIN_PASSWORD="StrongPassword123!" ADMIN_ROLE=admin node scripts/create-admin.mjs
```
Then run `VITE_API_BASE_URL=http://127.0.0.1:4180 npm run dev` and visit `/admin/login`.
