# Phase 25 — 16. Production Deployment Guide (Vercel)

> **Do NOT deploy until owner authorizes deployment and external prerequisites clear.**

1. **Provision Database:** Create managed PostgreSQL database; apply `db/migrations/001_*.sql` (and Phase 19 newsletter/outbox/webhook tables); install `pg` adapter (`npm install pg`) and wire PostgreSQL repository inside `server/repositories/index.js`.
2. **Create First Admin User:** Run `scripts/create-admin.mjs` against the isolated/production database with a strong unique password (never committed to Git).
3. **Configure Vercel Environment Variables:** Set all required entries from `15_PRODUCTION_ENVIRONMENT_CHECKLIST.md` in Vercel Project Settings (`Production` environment). Never prefix server secrets with `VITE_`.
4. **Verify Vercel Build Settings:**
   - Framework Preset: `Vite`
   - Build Command: `npm run generate:sitemap && npm run build`
   - Output Directory: `dist`
   - Node Runtime: `20.x`
5. **Deploy & Smoke Check (post-authorization):**
   - Confirm HTTP `200` on `/`, `/destinations`, `/destinations/jaipur`, `/packages/gold-experience`, `/about`, `/faqs`, `/contact`, `/sitemap.xml`, `/robots.txt`, `/api/health`.
   - Confirm `/api/admin/inquiries` returns `401` unauthenticated.
   - Sign in at `/admin/login`, submit **one** clearly marked internal test inquiry to an owner inbox, verify DB persistence + email delivery state, then close/remove the internal test record.
   - Verify Search Console & submit `sitemap.xml`.
6. **Optional Custom Domain:** Update DNS (`A`/`CNAME`), enforce HTTPS redirect, update `SITE_URL` / `VITE_SITE_URL`, re-run `npm run generate:sitemap`, and configure Resend SPF/DKIM/DMARC records.
