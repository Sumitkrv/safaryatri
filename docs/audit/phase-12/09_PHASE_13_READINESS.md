# Phase 12 — Phase 13 Readiness Decision

## Decision: **CONDITIONAL / BLOCKED ON EXTERNAL CONCURRENT EDIT**

The **Phase 12 Explore India transformation is code-complete, syntax-verified (`8/8`), PDF-engine-verified (`29` pages, `732` places), and standalone unit-tested (`19/19` passing across Phases 10–12)**. However, **full `npm test`, production `npm run build`, and live Chrome E2E verification remain blocked** by the pre-existing concurrent external edit outside Phase 12 scope.

## 1. External Blocker Summary
- `src/data/imageManifest.js` (`19:21`) imports missing `./imageKeys.js`.
- `src/pages/PhotoCredits.jsx` (`19:19`) imports missing `../data/imageCredits.json`.

Per rules, Phase 12 preserved `BANNER_IMAGE_MAP['explore-cta']`, did **not** fabricate `imageKeys.js` / `imageCredits.json`, and did **not** revert concurrent edits.

## 2. Checklist Before Starting Phase 13
1. Reconcile or supply `src/data/imageKeys.js` and `src/data/imageCredits.json` so `npm run build` and all `npm test` suites pass.
2. Execute live Chrome QA on `/explore-india` (Journeys A–F, `320px–1920px`, keyboard combobox, `<Drawer>` focus trap, PDF file download).
3. Review `08_PHASE_13_DATA_REQUIREMENTS.md` to scope the 7 missing Union Territories, Ladakh split, category normalization, and verified coordinates.
4. **Do not commit, deploy, or begin Phase 13 until the build blocker is resolved and live verification passes.**
