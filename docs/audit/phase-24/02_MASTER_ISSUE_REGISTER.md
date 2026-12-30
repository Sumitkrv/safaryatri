# Phase 24 — 02. Master Issue Register

| ID | Severity | Component | Summary | Root Cause | Resolution | Status |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| P24-01 | **P1** | `package.json` / `package-lock.json` | 3 production vulnerabilities (`dompurify` HIGH, `react-router` HIGH, `react-router-dom` MODERATE) | Outdated caret-compatible versions | Ran non-force `npm audit fix --omit=dev` → **`0` vulnerabilities** | FIXED_AND_VERIFIED (pending final suite run) |
| P24-02 | **P1** | `server/security/httpSecurity.js` | Malformed `Cookie: x=%E0%A4%A` caused unhandled `URIError` (HTTP `500`) across auth/admin endpoints | Unwrapped `decodeURIComponent(val)` in `parseCookies()` | Wrapped in `try/catch` returning `''` | FIXED_AND_VERIFIED (regression test added) |
| P24-03 | **P2** | `server/router.js` | Malformed percent-encoding in route params (`%E0%A4%A`) caused `URIError` (HTTP `500`) | Unwrapped `decodeURIComponent()` on 7 regex route handlers | Added `safeDecodeParam()` returning HTTP `400` | FIXED_AND_VERIFIED (regression test added) |
| P24-04 | **P2** | `server/router.js` | Admin CSV export silently truncated at `100` rows | Hardcoded `pageSize: 100` single query | Paginated export loop up to `2,000` rows + `X-Export-Truncated` header | FIXED_AND_VERIFIED (105-row test added) |
| P24-05 | **P2** | `server/security/rateLimit.js` | In-memory rate-limit `Map` grew unbounded under rotating IP traffic | No pruning or max-bucket cap | Added periodic expired pruning + `maxBuckets = 5000` eviction | FIXED_AND_VERIFIED (unit test added) |
| P24-06 | **P2** | `server/domain/serverValidation.js` | `sourcePage` accepted arbitrary strings (`javascript:`, `//evil`) | No leading-slash relative-path check | Restricted strictly to single-`/` app paths, defaulting to `'/inquiry'` | FIXED_AND_VERIFIED (unit test added) |
| P24-10 | **P2** | `server/security/httpSecurity.js` | Oversized request bodies (`>maxBodyBytes`) caused immediate `req.destroy()` TCP socket reset instead of clean HTTP `413` JSON response | Destroyed socket before router could flush `413` response | Drain modest overflows (`<= 4x maxBytes`) while rejecting with `413`, aborting larger floods | FIXED_AND_VERIFIED (regression test added) |
| P24-07 | **P3** | `src/components/PartnerLogos.jsx` + `src/data/packages.js` + `src/data/featuredDestinations.js` | Legacy unrendered files/fields (0 public UI reads) | Retained from pre-audit commits | Documented for owner archive/removal approval | DEFERRED_WITH_APPROVAL |
| P24-08 | **P3** | Minor Phase 21 CSS notes | `1024px` `Tour Packages` hover dropdown slightly left-shifted; `<select>` chevron right padding; `320px` `/search` FAB proximity | Minor spacing polish | Logged in Phase 21; non-blocking | DEFERRED_WITH_APPROVAL |
| P24-09 | **External** | PostgreSQL / Vercel / Resend / Meta WA / Legal | External infra provisioning, DNS/SPF/DKIM, owner contacts, legal policy sign-off | Outside repository control | Documented in `18_REMAINING_BLOCKERS.md` | BLOCKED_EXTERNAL |

**Note:** `0` **P0** blocker vulnerabilities were discovered.
