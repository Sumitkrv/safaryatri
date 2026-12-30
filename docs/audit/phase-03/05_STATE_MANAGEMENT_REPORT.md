# 05. State Management Report

## 1. Decision: No Heavy State Library Added

Because the app is a client-only SPA with 8 routes and no authenticated global session, introducing Redux, Zustand, or MobX would add unnecessary bundle weight and complexity. React local state, URL query parameters, and two small custom hooks (`useTripSelection`, `useAsyncStatus`) paired with `storageService` cleanly own all current state.

## 2. State Ownership Matrix

| State Domain | Owner | Persistence Mechanism | Sensitive? | Notes |
|---|---|---|---|---|
| Destinations search, region, style, duration, sort, view (`grid`/`map`) | `src/pages/Destinations.jsx` | URL query params (`?q=`, `?region=`, `?style=`, `?duration=`, `?sort=`, `?view=`) via `replace: true` | No | Shareable URLs; survives refresh and back/forward |
| Destinations favorites/wishlist | `src/pages/Destinations.jsx` | `localStorage` key `safaryatri_wishlist` via `storageService` | No | Legacy key preserved; array-validated |
| Packages wishlist | `src/pages/Packages.jsx` | `localStorage` key `safaryatri_package_wishlist` via `storageService` | No | Legacy key preserved; array-validated |
| Packages filters, active itinerary tab | `src/pages/Packages.jsx` | Component state | No | Instant local filtering; Reset clears all |
| Explore India selected state | `src/pages/ExploreIndia.jsx` | URL query param `?state=<name>` | No | Fixed `useEffect([selectedState])` so in-page switches auto-expand |
| Explore India attraction basket (multi-city) | `useTripSelection({ persist: true })` | `sessionStorage` key `safarhamara_trip_selection_v1` (canonical attraction IDs only) | No | Survives navigation between pages and tab refresh; invalid IDs dropped on rehydrate |
| City page attraction basket (`DestinationPage`) | `useTripSelection({ persist: false, scopeCityId })` | In-memory component state (resets on city change) | No | Preserves `DET-leak` isolation; Hawa Mahal never leaks into Udaipur |
| Contact inquiry context | `resolveInquiry(location.search)` | Derived from URL `?type=`, `?package=`, `?destination=`, `?theme=` | No | Trusted catalog lookup only; unknown/hostile values fall back to `general` |
| Customer PII form fields (name, email, phone, WhatsApp, message, pickup) | Local form state (`Contact`, `ExploreIndia`, `DestinationPage`) | **Never persisted** in browser storage | **Yes** | Cleared on unmount/reset; `storageService` blocks non-allowlisted keys |
| Async submission status (`idle` / `loading` / `success` / `error`) | `src/hooks/useAsyncStatus.js` | In-memory + synchronous `inFlightRef` | No | Prevents duplicate POST requests on rapid clicks or Enter |
| Dialog focus trap & Escape handling | `src/hooks/useDialog.js` | DOM ref | No | Shared by `Navbar`, `Home` lightbox, `ExploreIndia` inquiry modal |
| Search results query | `src/pages/SearchResults.jsx` | URL query params (`?destination=`, `?date=`, `?guests=`) | No | Artificial 400ms loading delay removed; results render immediately |

## 3. Navigation & Reload Preservation Improvements

- **Explore India basket persistence:** Previously, selecting Jaipur's City Palace and Udaipur's City Palace and navigating away (or refreshing) wiped the selection. Now only canonical IDs (`["attr:rajasthan:jaipur:city-palace","attr:rajasthan:udaipur:city-palace"]`) are stored in `sessionStorage` and rehydrated against `travelCatalog.attractionsById`.
- **Destinations filter persistence:** Previously, reloading `/destinations` reset region/style/duration/search/sort/map view. Filters now sync cleanly to URL params (omitting defaults so `/destinations` remains clean).
- **Explore India state navigation:** Navigating from `/explore-india?state=Rajasthan` to `/explore-india?state=Kerala` via footer links now reliably expands the target state.
- **No PII stored insecurely:** Zero names, phones, emails, messages, or tokens touch `localStorage` or `sessionStorage`.
- **Safe storage corruption handling:** Non-JSON values or wrong array element types fall back to `[]` without throwing.

## 4. Future Considerations

- When user accounts or multi-device itinerary drafts are introduced (post-backend phase), move persisted trip baskets to server-side draft records tied to an authenticated session or signed share token.
- Add optional `URLSearchParams` sync to `Packages.jsx` filters if shareable filtered package URLs are needed in Phase 04/05.
