# Phase 19 — 06. Newsletter System Report

**Frontend Form:** `src/components/Footer.jsx`  
**Frontend Client:** `subscribeNewsletter()` in `src/services/inquiryService.js`  
**Backend Routes:** `POST /api/newsletter/subscribe`, `GET /api/newsletter/unsubscribe`, `GET /api/admin/newsletter`, `GET /api/admin/newsletter/export`

---

## 1. Consent & Privacy Separation

- Marketing newsletter consent is strictly separate from transactional inquiry consent.
- The footer checkbox (`#footer-newsletter-consent`) starts **unchecked** by default.
- Server enforces `body.consent === true` (`422` otherwise) — client checks cannot be bypassed.
- Hidden honeypot (`#footer-nl-botcheck`, `name="botcheck"`) silently drops bot submissions (`202`) without storing records.
- Rate limited to `10` attempts per `15`-minute window per client IP (`429` + `Retry-After`).

---

## 2. End-to-End Flows

| Flow | Behavior |
| :--- | :--- |
| Static deployment (`isBackendApiEnabled() === false`) | Displays honest message: *"Email sign-up connects once the backend API is enabled on this host."* Calling `subscribeNewsletter()` throws `CONFIG_ERROR` (never fakes success). |
| New subscription (backend active, Resend unconfigured) | `201 Created`, stores `status: 'active'`, queues `newsletter_confirmation` as `PENDING`, returns `emailDeliveryConfigured: false`. Footer tells user welcome emails await provider setup. |
| New subscription (backend active, Resend configured) | `201 Created`, queues & attempts confirmation email containing signed HMAC unsubscribe link. |
| Duplicate active email | `200 OK` (`duplicate: true`), no duplicate row or email sent. |
| Resubscribe after unsubscribe | Reactivates record cleanly (`duplicate: false`, clears `unsubscribedAt`). |
| Unsubscribe via signed link | `GET /api/newsletter/unsubscribe?token=...` verifies timing-safe HMAC-SHA256 token and sets `status: 'unsubscribed'`, `consented: false`. Invalid/tampered token returns `400`. |
| Bounce / complaint webhook | Resend `email.bounced` or `email.complained` automatically suppresses the recipient (`unsubscribed`) via `repo.unsubscribeNewsletter()`. |

---

## 3. Admin CRM Management (`AdminDashboardPage.jsx` → Newsletter Tab)

- Displays real KPI counts (`Total`, `Active`, `Unsubscribed`).
- Search by email and filter by status (`All`, `Active`, `Unsubscribed`).
- Admin-only **Export CSV** (`GET /api/admin/newsletter/export`), protected by RBAC (`403` for `agent` role) and spreadsheet formula-injection sanitization (`buildSafeCsv`).
