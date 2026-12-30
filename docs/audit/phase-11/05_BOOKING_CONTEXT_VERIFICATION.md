# Phase 11 — Booking Context Verification

## 1. Inquiry URL Context Preservation
All conversion CTAs on `DestinationDetailPage.jsx` and its child components pass structured, allow-listed inquiry parameters built via `src/config/routes.js` (`buildContactUrl` / `buildExploreStateUrl`):

| Control | Location | Target URL | Consumer |
| --- | --- | --- | --- |
| Hero `Plan My Trip` | Hero | `/contact?type=destination&destination={model.slug}` | `resolveInquiry()` in `src/data/inquiryContext.js` |
| Desktop Sidebar `Request a Quote` | `DestinationStickyPanel.jsx` | `/contact?type=destination&destination={model.slug}` | `resolveInquiry()` |
| Desktop Sidebar `Customize Itinerary` | `DestinationStickyPanel.jsx` | `/explore-india?state={model.stateName}` | `ExploreIndia.jsx` |
| Mobile Bar `Plan My Trip` | `DestinationMobileBar` | `/contact?type=destination&destination={model.slug}` | `resolveInquiry()` |
| Package Card `Request a Quote` | `#packages` | `/contact?type=package&package={pkg.slug}` | `resolveInquiry()` |
| No-Package Custom Callout | `#packages` | `/contact?type=destination&destination={model.slug}` | `resolveInquiry()` |
| Suggested Itinerary `Customize This Itinerary` | `#itinerary` | `/explore-india?state={model.stateName}` | `ExploreIndia.jsx` |
| Attraction Shortlist `Open in Trip Builder` | `DestinationAttractions.jsx` | `/explore-india?state={model.stateName}` | `ExploreIndia.jsx` + `useTripSelection` |
| Final CTA `Plan My Trip` | Bottom band | `/contact?type=destination&destination={model.slug}` | `resolveInquiry()` |
| Phone CTA | Sidebar / Bottom band | `telHref` from `src/config/business.js` | System dialer |
| WhatsApp CTA | Sidebar | `whatsappHref('Hi Safar Hamara, I would like to plan a trip to {name}.')` | External WhatsApp |

## 2. Synchronized Wishlist State
- Uses `STORAGE_KEYS.DESTINATION_WISHLIST` (`safaryatri_wishlist`) validated with `isArrayOfStringsOrNumbers` and sanitized via `sanitizeSavedIds` against `featuredDestinations`.
- Available on featured destination pages (`model.featuredId !== null`), keeping saves 100% synchronized with `/destinations` and `SavedDestinationsDrawer`.

## 3. Sharing Truthfulness
`handleShare()` in `DestinationDetailPage.jsx`:
- Uses `navigator.share` when available, otherwise `navigator.clipboard.writeText(canonicalUrl)`.
- Displays `"Link shared"` / `"Link copied"` only when the promise resolves.
- On `AbortError` (user cancels native share sheet), clears status silently.
- On clipboard/share errors or unsupported browsers, shows `"Copy URL from address bar"` — never claims success falsely.

## 4. Known Slug Check
- `resolveInquiry()` registers `featuredDestinations` slugs (`goa`, `kerala`, `jaipur`, `udaipur`, `manali`, `shimla`, `rishikesh`, `varanasi`, `leh-ladakh`, `agra`, `darjeeling`, `andaman`), all `states` (`rajasthan`, `jammu-kashmir`, ...), and all `cities` (`varanasi-banaras`, `jaisalmer`, ...).
- Note: `tests/inquiry.test.js` currently fails only at module load due to the external `src/data/imageKeys.js` import in `src/data/imageManifest.js`.
- **No live Web3Forms submission was executed in Phase 11.**
