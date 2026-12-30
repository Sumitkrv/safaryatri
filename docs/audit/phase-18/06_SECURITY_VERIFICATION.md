# 06. Security Verification Report (Phase 18)

Date: 2026-12-29

## 1. Controls Implemented & Tested (`tests/backend-phase18.test.js`)
| Security Control | Implementation | Verified |
|---|---|---|
| Password Hashing | `crypto.scryptSync` + 16-byte random salt + `crypto.timingSafeEqual` | Yes (unit/integration) |
| Session Cookies | HMAC-SHA256 signed token, `HttpOnly`, `SameSite=Lax`, `Secure` in prod, server-side revocation table (`adminSessions`), expiry enforcement | Yes (`401` after logout) |
| Zero Hardcoded Credentials | No default admin accounts or secrets in repo; created via `scripts/create-admin.mjs` env vars; `503` if `ADMIN_SESSION_SECRET < 32` chars | Yes |
| RBAC | `admin` vs `agent`: only `admin` can export CSV or transition to `BOOKING_CONFIRMED` | Yes (`403` tested for `agent`) |
| CSRF Origin Guard | Validates `Origin` / `Referer` against `ALLOWED_ORIGINS` (plus same-host) on all write endpoints | Yes (`403` for `https://evil.example`) |
| Rate Limiting | Sliding window (`20/15m` inquiries, `5/15m` login) returning `429` + `Retry-After` | Yes (`429` tested on brute-force login) |
| Request Body & JSON Guards | `64 KB` max body (`413`), malformed JSON (`400`), strict field allowlist (`422` on unexpected properties) | Yes |
| Spoofed Price / Status Defense | Client-supplied `confirmedPrice`, `totalPrice`, `status`, `assignedTo`, `referenceId` are silently ignored; always persists `NEW` & `quotation_required` | Yes |
| Spam / Honeypot | Hidden `botcheck` silently dropped (`202`, zero DB rows) | Yes |
| Duplicate Protection | `Idempotency-Key` returns same `referenceId` (`200 duplicate: true`) without creating duplicate rows | Yes |
| CSV Formula Injection Guard | `sanitizeCsvCell()` prefixes leading `=`, `+`, `-`, `@`, `\t`, `\r` with `'` | Yes (`'=CMD()`) |
| Security Headers | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store` on `/api/admin/*` | Yes |
| Safe Error Redaction | Production 5xx errors return generic message (no stack traces or credentials) | Implemented |
| Private Notes Isolation | Never returned by any public endpoint; strictly behind authenticated `/api/admin/inquiries/:id` | Yes |

## 2. Production Dependency Audit (`npm audit --omit=dev`)
Pre-existing dependencies reported: **`0` critical, `2` high, `1` moderate, `0` low (`total: 3`)**. Zero new npm packages were added in Phase 18. Review & upgrade vulnerable transitive packages cautiously in a dedicated maintenance PR (avoid blind `--force` breaking upgrades).

## 3. Remaining Production Hardening Recommendations
- Replace in-memory `rateLimit.js` with distributed Redis/Upstash rate limiting for multi-region Vercel serverless instances.
- Wire automated password-reset flow once Phase 19 email delivery (SMTP/Resend) is active.
