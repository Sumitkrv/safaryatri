# Phase 19 — 07. Webhook Security Report

**Verification Module:** `server/communications/webhooks.js`  
**Raw Body Reader:** `readRawJsonBody()` in `server/security/httpSecurity.js`  
**Endpoints:** `GET /api/webhooks/whatsapp`, `POST /api/webhooks/whatsapp`, `POST /api/webhooks/email`

---

## 1. Security Controls Matrix

| Control | WhatsApp Webhook | Resend Email Webhook |
| :--- | :--- | :--- |
| Handshake / Challenge | `GET` verifies `hub.mode === 'subscribe'` & timing-safe `hub.verify_token` | N/A |
| Signature Algorithm | HMAC-SHA256 (`X-Hub-Signature-256: sha256=...`) over **exact raw request bytes** | Svix HMAC-SHA256 over `${svix-id}.${svix-timestamp}.${rawBody}` supporting `whsec_` base64 prefix & space-delimited rotated signatures |
| Timing-Safe Comparison | `crypto.timingSafeEqual` with byte-length guard | `crypto.timingSafeEqual` with byte-length guard |
| Replay Protection | Persistent dedup key `wa:<id>:<status>:<timestamp>` in `processedWebhookIds` | `maxAgeSeconds = 300` (5-min timestamp window) + persistent dedup key `em:<svix-id>` |
| Missing Secret Behavior | Fail-closed (`403` challenge / `401` POST) | Fail-closed (`401`) |
| Invalid Signature Response | `401 Invalid webhook signature` | `401 Invalid email webhook signature` |
| Body Size Limit | `config.maxBodyBytes` (default `65,536` bytes -> `413`) | `config.maxBodyBytes` (default `65,536` bytes -> `413`) |
| Secret Leakage Audit | `GET /api/admin/communications/settings` returns booleans only — zero secret values | Verified by test assertion |

---

## 2. Raw-Byte Integrity Fix

During implementation review, `server/router.js` originally passed `JSON.stringify(parsed)` to HMAC verification. This would reject legitimate signed webhooks containing whitespace or differing key order. Replacing it with `readRawJsonBody()` preserves the exact incoming payload string, verified by a pretty-printed multiline JSON webhook test in `tests/communications-phase19.test.js`.

---

## 3. Signed Unsubscribe Token Security

- Format: `<base64url(JSON)>.<base64url(HMAC-SHA256)>`.
- Requires secret length ≥ 16 chars (`UNSUBSCRIBE_SECRET`, falling back to `ADMIN_SESSION_SECRET`).
- Timing-safe verification rejects modified payloads, wrong secrets, and malformed tokens (`400`).
