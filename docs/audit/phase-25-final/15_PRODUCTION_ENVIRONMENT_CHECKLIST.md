# Phase 25 — 15. Production Environment Checklist

Reference `.env.example` (zero real secret values in repository):

## Required for Full Production (Backend + Admin CRM)
- [ ] `DATABASE_URL` — Managed PostgreSQL connection string (`?sslmode=require`)
- [ ] `ADMIN_SESSION_SECRET` — Random `32+` byte hex/base64 secret
- [ ] `ALLOWED_ORIGINS` — Exact production origin (`https://safar-hamara-travel.vercel.app` or custom domain)
- [ ] `VITE_API_MODE=same-origin` — Switches frontend from Web3Forms fallback to `/api/*`
- [ ] `SITE_URL` / `VITE_SITE_URL` — Canonical public URL

## Recommended for Email Automation & Newsletter
- [ ] `RESEND_API_KEY` — Server-side Resend token
- [ ] `NOTIFICATION_FROM_EMAIL` — Verified custom-domain sender address
- [ ] `ADMIN_NOTIFICATION_EMAILS` — Operations team alert recipient(s)
- [ ] `RESEND_WEBHOOK_SECRET` — Svix `whsec_...` secret for delivery/bounce sync
- [ ] `UNSUBSCRIBE_SECRET` — Optional separate `16+` char HMAC secret

## Optional Business & Integration Overrides
- [ ] `VITE_BUSINESS_PHONE_DISPLAY` / `VITE_BUSINESS_PHONE_E164` / `VITE_BUSINESS_EMAIL`
- [ ] `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_API_VERSION`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`
- [ ] `VITE_GA_MEASUREMENT_ID` (only with consent + updated `/cookie-policy`)
- [ ] `VITE_WEB3FORMS_ACCESS_KEY` (only if keeping static fallback mode)
