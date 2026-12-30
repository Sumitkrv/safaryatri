# Phase 14 — Phase 15 Readiness Decision

## Decision: **CONDITIONAL / BLOCKED ON EXTERNAL CONCURRENT EDIT**

The **Phase 14 Custom Itinerary Builder (`/plan-your-trip`) is code-complete, syntax-verified (`17/17`), PDF-verified, and standalone unit-tested (`30/30` passing across Phases 10–14)**. Full `npm test`, production `npm run build`, and live Chrome QA remain **blocked** by the pre-existing concurrent external edit outside Phase 14 scope (`src/data/imageManifest.js` → missing `./imageKeys.js`, `src/pages/PhotoCredits.jsx` → missing `../data/imageCredits.json`).

## Checklist Before Starting Phase 15
1. Reconcile or supply `src/data/imageKeys.js` and `src/data/imageCredits.json` so `npm test` and `npm run build` pass cleanly.
2. Source authorized local cover photos for the 5 newly added UTs from Phase 13 (`Chandigarh`, `DNH & Daman and Diu`, `Delhi`, `Lakshadweep`, `Puducherry`).
3. Execute live Chrome QA for `/plan-your-trip` Journeys A–D across `320px–1920px` (drag-and-drop, keyboard controls, draft persistence across refresh, PDF download).
4. Optionally wire `Home.jsx` `"Plan My Trip"` button to `ROUTES.PLAN_TRIP` once concurrent `19:23` edits settle.
5. **Do not commit, deploy, or start Phase 15 until the external build blocker is resolved and live verification passes.**
