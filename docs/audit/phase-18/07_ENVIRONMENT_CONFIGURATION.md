# 07. Environment Configuration Guide (Phase 18)

Date: 2026-12-29 · Template: [.env.example](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/.env.example)

## 1. Frontend Public Variables (`VITE_*` — Safe for Browser)
- `VITE_APP_ENV` (`development` | `staging` | `production`)
- `VITE_SITE_URL` (`https://safar-hamara-travel.vercel.app`)
- `VITE_API_BASE_URL` (leave empty for Web3Forms fallback; set `http://127.0.0.1:4180` for local `npm run api`)
- `VITE_API_MODE` (`web3forms` | `same-origin` | `backend`)
- `VITE_API_TIMEOUT_MS` (default `20000`)
- `VITE_WEB3FORMS_ACCESS_KEY`, `VITE_WEB3FORMS_ENDPOINT` (existing email-forward fallback)

## 2. Server-Side Only Variables (NEVER Prefix with `VITE_`)
- `DATABASE_URL` — PostgreSQL 15+ connection string (Neon / Supabase / RDS, with `?sslmode=require`)
- `ADMIN_SESSION_SECRET` — Cryptographic HMAC secret (`>= 32` random chars; generate via `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `ADMIN_SESSION_TTL_SECONDS` (default `28800` = 8 hours)
- `ALLOWED_ORIGINS` (comma-separated exact origins, e.g. `https://safar-hamara-travel.vercel.app`)
- `SAFAR_DB_PATH` (isolated local/test JSON file path only — never use on Vercel production)
- `ALLOW_LOCAL_FILE_STORE` (`false` by default; must remain `false` in production)
- `INQUIRY_RATE_LIMIT` (`20`), `LOGIN_RATE_LIMIT` (`5`), `MAX_BODY_BYTES` (`65536`), `API_PORT` (`4180`)

## 3. Phase 19 Notification Placeholders (Not Yet Active)
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `NOTIFICATION_FROM_EMAIL`, `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`.

*Zero real secret values are stored in `.env.example`, source code, or reports.*
