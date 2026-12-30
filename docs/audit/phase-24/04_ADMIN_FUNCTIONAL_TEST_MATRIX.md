# Phase 24 — 04. Admin Functional Test Matrix

All admin flows verified against isolated temporary file repositories in `tests/backend-phase18.test.js`, `tests/communications-phase19.test.js`, and `tests/security-phase24.test.js`:

| Admin Feature | Tested? | Result |
| :--- | :---: | :--- |
| Valid / invalid login + `HttpOnly` cookie | Yes | PASS (`401` on invalid, `HttpOnly` on valid) |
| CSRF `Origin` check on login/logout/mutations | Yes | PASS (`403` on cross-origin) |
| Brute-force login rate limit | Yes | PASS (`429`) |
| Server-side logout session revocation | Yes | PASS (`401` after logout) |
| Lead statistics computed from DB | Yes | PASS (exact counts) |
| List, search (`q`), pagination (`pageSize`) | Yes | PASS |
| Lifecycle state-machine validation (`NEW -> COMPLETED` rejected) | Yes | PASS (`422`) |
| Internal private notes & activity timeline | Yes | PASS |
| Staff assignment & follow-up date validation | Yes | PASS |
| Lead CSV export (`>100` rows pagination + formula-injection guard) | Yes | PASS (`105` rows + `X-Export-Truncated: false` + `'=CMD()`) |
| Newsletter list, filter & admin-only CSV export | Yes | PASS (`403` for `agent`) |
| Quotation dispatch & Communication History (`meta` stripped) | Yes | PASS (honest `PENDING` when unconfigured) |
| Comms diagnostics (`0` secrets leaked) | Yes | PASS |
| Authenticated `/admin` live browser UI | **No** | Not executed live (requires backend + session cookie) |
