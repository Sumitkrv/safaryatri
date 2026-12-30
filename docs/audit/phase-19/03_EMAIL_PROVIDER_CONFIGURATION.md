# Phase 19 — 03. Email Provider Configuration

**Selected Provider:** Resend (`https://api.resend.com/emails`)  
**Adapter File:** `server/communications/emailProvider.js`  
**Dependencies Added:** Zero (uses native Node `fetch`)  
**Live Credentials Present:** No (`.env` absent; unconfigured state verified honestly)

---

## 1. Why Resend

- Simple stateless HTTPS REST API ideal for Vercel Serverless Functions (no long-lived SMTP sockets or connection pools).
- Native `Idempotency-Key` header support to avoid duplicate transactional emails during retries.
- Signed webhooks (Svix HMAC-SHA256) for real delivery, bounce, and complaint synchronization.
- Works cleanly with verified domain SPF, DKIM, and DMARC records.

---

## 2. Environment Variables Required (Server-Side Only)

Documented in `.env.example` — never prefixed with `VITE_`:

| Variable | Required For | Purpose |
| :--- | :--- | :--- |
| `RESEND_API_KEY` | Sending emails | Bearer token for `api.resend.com/emails` |
| `NOTIFICATION_FROM_EMAIL` | Sending emails | Verified sender address (e.g. `Safar Hamara <bookings@yourdomain.com>`) |
| `ADMIN_NOTIFICATION_EMAILS` | Internal lead alerts | Comma-separated operations recipient addresses |
| `RESEND_WEBHOOK_SECRET` | Delivery/bounce sync | Svix `whsec_...` signing secret for `POST /api/webhooks/email` |
| `UNSUBSCRIBE_SECRET` | Newsletter links | Minimum 16-char HMAC key (falls back to `ADMIN_SESSION_SECRET`) |

---

## 3. Adapter Behavior & Error Taxonomy

| Scenario | Returned Status | `errorCategory` | Notes |
| :--- | :--- | :--- | :--- |
| Missing `apiKey` or `from` | `PENDING` | `PROVIDER_NOT_CONFIGURED` | Never claims sent |
| Empty recipient list | `FAILED` | `NO_RECIPIENT` | Guards team alerts if `ADMIN_NOTIFICATION_EMAILS` empty |
| HTTP `2xx` with `data.id` | `ACCEPTED` | `null` | Awaits webhook for `DELIVERED` |
| HTTP `4xx` / `5xx` or missing `id` | `FAILED` | `HTTP_<status>` | Eligible for bounded retry (max 3 attempts) |
| Abort timeout (`10s`) | `FAILED` | `TIMEOUT` | Eligible for retry |
| Network rejection | `FAILED` | `NETWORK_ERROR` | Eligible for retry |

---

## 4. Sender Domain & Deliverability Setup (Owner Action)

Before switching live sending on:

1. Verify a custom sending domain in Resend (do not send customer transactional email from free Gmail addresses).
2. Add Resend-issued **SPF** (`TXT`) and **DKIM** (`TXT`/`CNAME`) DNS records.
3. Add a **DMARC** record starting with monitoring: `v=DMARC1; p=none; rua=mailto:<dmarc-report-inbox>`.
4. Configure webhook URL `https://<your-domain>/api/webhooks/email` subscribed to `email.delivered`, `email.bounced`, `email.failed`, and `email.complained`.
5. Confirm whether `safarhumara05@gmail.com` (`humara` spelling) is the permanent public inbox before marketing launches.
