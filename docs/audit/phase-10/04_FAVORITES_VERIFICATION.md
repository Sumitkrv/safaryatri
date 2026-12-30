# 04. Favorites & Saved Destinations Verification (Phase 10)

Components: `src/services/storageService.js`, `sanitizeSavedIds()` in `src/domain/destinationFilters.js`, `src/components/destinations/SavedDestinationsDrawer.jsx`, `src/pages/Destinations.jsx`.

## 1. Safety & Persistence Architecture
- Stored strictly in `localStorage` under allowlisted non-sensitive key `STORAGE_KEYS.DESTINATION_WISHLIST` (`'safaryatri_wishlist'`, preserving returning visitors' legacy saved items). Zero customer PII stored.
- **Sanitization (`sanitizeSavedIds`):**
  - Deduplicates repeated IDs (`[3, 3, 5, 5]` → `[3, 5]`).
  - Drops invalid types (`'bad-id'`) and IDs no longer present in the live catalog (`999`).
  - Handles malformed JSON or non-array values safely (`[]`).
- **Consistent state:** Card heart buttons, Saved sidebar toggle, sticky strip `Saved (N)` button, and map preview Save toggle all share a single React state synchronized with `localStorage`.

## 2. Saved Destinations Drawer (`SavedDestinationsDrawer.jsx`)
- Opens from the sticky strip `Saved (N)` pill (Phase 04 focus-trapped `<Drawer side="right">`).
- Lists saved destinations with thumbnail, name, state, nights, individual **Remove** (`Trash2`), **Explore**, and **Enquire** links.
- Includes **Filter Grid to Saved (`N`)** shortcut, clean **Empty saved state** with `"Back to Discovery"`, and **inline-confirmed `Clear Saved List`** (no jarring `window.confirm()`).
- **Verified in unit tests (`tests/discovery.test.js`):** deduplication, invalid/removed ID stripping, non-array safety. Browser E2E re-verification pending workspace unblock.
