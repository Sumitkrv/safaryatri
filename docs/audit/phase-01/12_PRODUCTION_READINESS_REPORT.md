# 12. Production readiness report

Audit date: 2026-12-29 · Commit `65072c0` · Production: https://safar-hamara-travel.vercel.app/

## Verdict: **not production ready**

Two critical blockers and 21 high-priority issues remain.

| Severity | Count |
|---|---|
| P0 | 2 |
| P1 | 21 |
| P2 | 35 |
| P3 | 18 |
| P4 | 1 |
| **Total** | **77** |

By status: 54 confirmed, 4 suspected, 4 unverified, 15 not implemented.

## Blockers
1. **SH-DEP-01** Inner pages return 404 on direct load or refresh.
2. **SH-EXP-01** Explore India and its inquiry form break on phones.

## Also required before marketing the site
- Buttons that lead to an inquiry actually open one (SH-NAV-02).
- The Contact form validates and reports failure (SH-CON-01, 02).
- Real phone numbers only (SH-TRUST-04).
- A verified test inquiry reaches the inbox (SH-FORM-01).
- Unsupported testimonials, logos, ratings and counts removed or evidenced (SH-TRUST-01 to 03).
- Privacy policy, terms and cancellation policy (SH-TRUST-05).
- Broken and wrong photos replaced (SH-IMG-01, 02).

## Readiness by area

| Area | State |
|---|---|
| Deployment and routing | Fails |
| Lead capture | Fails; delivery unverified |
| Mobile | Fails on the main flow |
| Content accuracy and trust | Fails |
| Legal pages | Absent |
| SEO | Basic |
| Accessibility | Many automated and keyboard failures |
| Performance | Poor on mobile |
| Security | Acceptable for a static site apart from headers, spam and dependencies |
| Engineering safety net | No tests, lint or CI |

## Build and test baseline

Run in a scratch copy so tracked `node_modules` and `dist` stayed untouched.

| Step | Result |
|---|---|
| `npm ci` | Pass, 112 packages |
| `npm ls --depth=0` | Clean |
| `npm run build` | Pass, 2567 modules, 5.06 s, large-chunk warning, stale browserslist data notice |
| Lint / type check | Not configured |
| Unit / integration / end-to-end tests | None in the project |
| Audit browser tests | 175: 94 working, 64 broken, 15 not implemented, 2 unverified |
| `npm audit` | Exit 1, 11 vulnerabilities |
| Git | Tree clean at start; this audit adds only `docs/` |

The live JavaScript bundle matched a local build apart from one chunk filename hash, so production appears to run the current source. The live CSS differs slightly in size (91,019 against 89,165 bytes); the cause was not established. The committed `dist/` is from a different build.

## Limitations and unverified items

- **Hercules could not start.** The project instructions require it for UI tests. The only `.mcp.json` found is in the parent folder and points to `/Users/shauryapratapsingh/.local/bin/hercules`, which does not exist on this machine, and no `hercules` command is installed. Playwright scripts were used instead.
- No real inquiry was sent; success screens after real submission are unverified.
- Chromium only; no physical devices, Safari, Firefox or screen readers.
- One Lighthouse run per target; INP and memory not measured.
- Vercel settings, Web3Forms account and GitHub visibility not accessible or not checked.
- Four benchmark sites not read; official government state list not reached.
- Business facts (ratings, traveller numbers, partnerships, testimonials, office addresses) cannot be verified from the project.
- About 106 superlative travel claims not fact-checked.
