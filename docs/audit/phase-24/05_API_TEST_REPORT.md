# Phase 24 — 05. API Test Report

All endpoints tested against isolated in-process HTTP servers (`server/router.js`):
- Valid requests: `200`/`201` with strict JSON envelopes
- Unauthenticated admin requests: `401`
- Unauthorized role (`agent` exporting CSV or confirming bookings): `403`
- Cross-origin CSRF attempts & unauthorized `DELETE`: `403`
- Malformed JSON: `400`
- Malformed percent-encoded URL params (`%E0%A4%A`): `400` *(fixed in Phase 24)*
- Malformed percent-encoded cookie values (`%E0%A4%A`): `401` *(fixed in Phase 24)*
- Validation errors (bad phone `"abc"`, bad email, unknown `packageId`, unexpected fields, `consent: false`): `422`
- Oversized bodies (`>maxBodyBytes`): `413`
- Rate limits (login brute force): `429`
- Concurrent `Idempotency-Key` × 5: **1** persisted row, **1** unique reference, **2** idempotent notifications
- Production missing DB guard (`isProduction: true`, no `DATABASE_URL`): `503 DB_NOT_CONFIGURED`
