# Phase 14 — Trip Persistence Report

## 1. Storage Security & Allowlist
- Added `STORAGE_KEYS.ITINERARY_DRAFT` (`'safarhamara_itinerary_draft_v1'`) to `src/services/storageService.js` allowlist.
- **Zero PII stored:** Customer contact fields (`name`, `phone`, `whatsapp`, `email`, `city`) live strictly in React component state inside `StepReview.jsx` and are never included in `draft`. `sanitizeDraft` explicitly drops any unexpected properties such as `email`.

## 2. Recovery & Schema Versioning
- `DRAFT_SCHEMA_VERSION = 1`.
- Corrupted JSON, missing keys, or mismatched schema versions fall back cleanly to `createEmptyDraft()` without throwing.
- Deleted or obsolete `stateId`, `cityId`, or `attractionId` references are filtered out automatically against live `travelCatalog` maps (`statesById`, `citiesById`, `attractionsById`).
- Duplicate attraction assignments across multiple days are deduplicated during restore.
- Existing `STORAGE_KEYS.TRIP_SELECTION` (`sessionStorage`) selections from `/explore-india` or `/destinations/:slug` merge automatically into the planner draft on load.
- **Start New Trip** displays an explicit confirmation banner (`role="alertdialog"`) before clearing `localStorage` and resetting state.
