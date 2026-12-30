# Phase 19 — 09. External Configuration Checklist

Complete these owner/operator steps **outside source control** before enabling live customer communications in production.

---

## 1. Business Contact Verification

- [ ] Confirm official phone & WhatsApp number (`+91 96507 82439`)
- [ ] Confirm customer-facing email spelling (`safarhumara05@gmail.com` — note `humara` vs `Hamara`)
- [ ] Provide verified business operating hours and legal address (currently `null` / empty in `src/config/business.js`)
- [ ] Provide official privacy policy and terms URLs (required for full marketing compliance)

---

## 2. Database & Backend Hosting (Phase 18 Prerequisites)

- [ ] Provision managed PostgreSQL (`DATABASE_URL`) and run migrations (including `newsletter_subscriptions`, `notification_records`, `processed_webhook_ids`)
- [ ] Set `ADMIN_SESSION_SECRET` (random 32+ bytes) and `ALLOWED_ORIGINS` (production domain)
- [ ] Configure `VITE_API_MODE=same-origin` (or `VITE_API_BASE_URL`) when deploying frontend + API together

---

## 3. Transactional Email (Resend)

- [ ] Create Resend account and verify a dedicated custom domain
- [ ] Publish DNS records: **SPF**, **DKIM**, and **DMARC** (`p=none` initially)
- [ ] Set server-side env vars:
  - `RESEND_API_KEY`
  - `NOTIFICATION_FROM_EMAIL` (e.g. `Safar Hamara <bookings@yourdomain.com>`)
  - `ADMIN_NOTIFICATION_EMAILS`
  - `RESEND_WEBHOOK_SECRET`
  - `UNSUBSCRIBE_SECRET` (optional separate 32+ byte secret)
- [ ] Register webhook `https://<domain>/api/webhooks/email` for `email.delivered`, `email.bounced`, `email.failed`, `email.complained`
- [ ] Send one controlled test inquiry to an owner inbox and confirm CRM status transitions `PENDING` → `ACCEPTED` → `DELIVERED`

---

## 4. Optional: Meta WhatsApp Cloud API

Click-to-chat (`wa.me`) works immediately with zero setup. Only complete if automated WhatsApp templates are desired:

- [ ] Verify Meta Business Manager & register a dedicated WhatsApp Business API phone number
- [ ] Obtain permanent system user token and submit required utility templates for Meta approval
- [ ] Set server-side env vars:
  - `WHATSAPP_CLOUD_TOKEN`
  - `WHATSAPP_PHONE_NUMBER_ID`
  - `WHATSAPP_API_VERSION` (default `v21.0`)
  - `WHATSAPP_WEBHOOK_VERIFY_TOKEN`
  - `WHATSAPP_APP_SECRET`
- [ ] Register webhook `https://<domain>/api/webhooks/whatsapp` and confirm Meta verification challenge succeeds

---

## 5. Follow-Up Cron / Outbox Worker (Optional)

- [ ] Wire a secured scheduled job (e.g., Vercel Cron) calling `processPendingNotifications()` to retry transient `FAILED` / queued `PENDING` notifications within `MAX_NOTIFICATION_ATTEMPTS = 3`.
