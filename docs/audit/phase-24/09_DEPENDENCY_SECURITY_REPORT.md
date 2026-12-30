# Phase 24 — 09. Dependency Security Report

## Before Fix (`npm audit --omit=dev`)
- `total: 3` (`2` high, `1` moderate, `0` critical):
  - `dompurify <=3.4.18` (**HIGH** — transitive via `jspdf`)
  - `react-router 6.0.0 - 7.18.4` (**HIGH**)
  - `react-router-dom 6.0.0-alpha.0 - 7.17.0` (**MODERATE**)

## Remediation Applied
Ran non-force SemVer-compatible **`npm audit fix --omit=dev`** (`4` packages updated in `19s`). No `--force` flags or breaking major upgrades were used.

## After Fix (`npm audit --omit=dev`)
```json
{ "info": 0, "low": 0, "moderate": 0, "high": 0, "critical": 0, "total": 0 }
```
**`found 0 vulnerabilities`** across all production dependencies.

## Dev-Dependency Note (`npm install` output — build-time only)
`npm audit fix --omit=dev` initially pruned `devDependencies`, so `npm install` was executed immediately to restore `vite` and rebuild cleanly. Re-running full `npm audit` (including `devDependencies`) reported **`8` dev-only advisories** (`3` moderate, `4` high, `1` critical) in build-time packages (not bundled into production output). We deliberately did **not** run `npm audit fix --force` to avoid breaking Vite major-version upgrades.
