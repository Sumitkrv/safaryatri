# Phase 19 — 01. Communication Architecture

**Project:** Safar Hamara — Travel Agency  
**Live Website:** `https://safar-hamara-travel.vercel.app/`  
**Phase Status:** Code-complete & locally verified (external provider credentials and production deployment pending)

---

## 1. Architecture Overview

Phase 19 layers a zero-extra-dependency customer communication system directly on top of the Phase 18 Vercel-compatible backend (`api/index.js` + `server/`) and centralized contact configuration (`src/config/business.js`).

```
Browser (React 19 + Vite)
 ├── WhatsAppFloat.jsx        ──► Click-to-chat (wa.me, context-aware, zero automated bot)
 ├── Footer.jsx               ──► POST /api/newsletter/subscribe (explicit consent + honeypot)
 ├── UnifiedInquiryFlow.jsx   ──► POST /api/inquiries (queues ack + admin_new_lead)
 └── AdminDashboardPage.jsx
      ├── Leads CRM Tab       ──► Lead Drawer: Communications timeline + Send Verified Quotation
      ├── Newsletter Tab      ──► Subscriber search/filter + admin-only safe CSV export
      └── Comms Status Tab    ──► GET /api/admin/communications/settings (zero secrets)

Serverless API (server/router.js)
 ├── server/config.js                        (strictly server-side process.env)
 ├── server/services/notificationService.js  (durable 7-state outbox, idempotency, retries)
 ├── server/communications/emailTemplates.js (table-based HTML + plain text, XSS/CRLF safe)
 ├── server/communications/emailProvider.js  (Resend REST adapter via native fetch)
 ├── server/communications/whatsappProvider.js (Meta Graph Cloud API template adapter)
 ├── server/communications/webhooks.js       (challenge, HMAC-SHA256, Svix replay, unsub HMAC)
 └── server/repositories/fileRepository.js   (local/test atomic store; webhook & newsletter persistence)
```

---

## 2. Core Engineering Principles Enforced

1. **Zero Extra Dependencies:** All provider integrations (`Resend`, `Meta WhatsApp Cloud API`), webhook signature checks, and signed unsubscribe tokens use Node built-ins (`fetch`, `crypto`, `AbortController`).
2. **Honest Delivery State Machine:** Outbox records never report `sent` or `DELIVERED` without verified provider evidence. Missing credentials return `PENDING` (`PROVIDER_NOT_CONFIGURED`).
3. **Dual-Mode Frontend Integrity:** When `isBackendApiEnabled()` is false on a static deploy, `subscribeNewsletter()` explicitly refuses with `CONFIG_ERROR` instead of simulating success.
4. **Centralized Contact Source:** `src/config/business.js` remains the single source of truth (`+91 96507 82439`, `safarhumara05@gmail.com`). Zero scattered international placeholder numbers remain in `src/`.
5. **Raw Wire-Body Security:** Added `readRawJsonBody()` in `server/security/httpSecurity.js` so webhook HMAC checks verify exact incoming request bytes instead of re-serialized JSON.

---

## 3. Defects Found & Resolved During Phase 19

| Defect | Fix Applied |
| :--- | :--- |
| Wrong relative imports in `server/services/notificationService.js` (`./emailTemplates.js` etc.) | Fixed to `../communications/{emailTemplates,emailProvider,whatsappProvider}.js` |
| Webhooks verified HMAC against `JSON.stringify(parsed)` instead of raw bytes | Added `readRawJsonBody()` and wired both webhook POST handlers to raw bytes |
| Status change notifications in `changeLeadStatus()` omitted `templateId`, `recipientRef`, `meta` | Added `booking_status_update` template, recipient email, unique idempotency key, and safe meta |
| `AdminDashboardPage.jsx` built `wa.me` links without `91` prefix for 10-digit Indian mobiles | Added `formatWaDigits()` normalizing 10-digit and `0`-prefixed 11-digit numbers |
| Newsletter subscribe endpoint queued confirmation without attempting dispatch when configured | Triggers `deliverNotification()` immediately if `RESEND_API_KEY` + `NOTIFICATION_FROM_EMAIL` exist |

---

## 4. Storage & Deployment Notes

- Local development and automated tests run against the atomic file repository (`server/repositories/fileRepository.js`).
- Production deployment on Vercel requires provisioning external PostgreSQL (`DATABASE_URL`) and migrating schema extensions for `newsletter_subscriptions`, `notification_records`, and `processed_webhook_ids`.
- No secrets exist in the repository or frontend bundles.
