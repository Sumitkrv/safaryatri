# Phase 25 — 07. API & Database Certification

- **API Architecture:** Single Vercel Serverless entry (`api/index.js`) wrapping `server/router.js` (`24` handlers, zero extra runtime packages).
- **Hardened Behaviors Verified (`security-phase24.test.js`):**
  - Malformed JSON → `400`, malformed URL encoding → `400`, malformed cookie percent-encoding → `401` (zero `URIError` crashes).
  - Oversized payloads (`>maxBodyBytes`) → clean HTTP `413` JSON response (fixed socket-reset bug).
  - Concurrent duplicate submissions (`Idempotency-Key` × 5) → `1` inquiry + `2` idempotent notifications.
  - Bounded rate limiter (`maxBuckets = 5000` + expiry pruning).
  - `sourcePage` restricted to single-`/` relative paths.
- **Database Status:** Schema SQL in `db/migrations/001_*.sql`. Local/test atomic `fileRepository.js` passes all integrity tests. Production fails closed (`503 DB_NOT_CONFIGURED`) without `DATABASE_URL` (`pg` driver adapter pending owner provisioning).
