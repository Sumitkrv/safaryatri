# 02. Destination Card System (Phase 09)

Component: `src/components/destinations/DestinationCard.jsx`

## 1. Visual Hierarchy & Metadata
- **Image stage (`aspect-[4/3]`, `SafeImage`):** Self-hosted AVIF (`480w`/`960w`) + JPEG fallback, subtle `group-hover:scale-[1.05]`, Forest Green bottom scrim (`#0B2722/90` → transparent).
- **Top-left category badge:** Single factual `<Badge variant="gold">{dest.tag}</Badge>` (removed unverified `"Best Seller"` / `"Most Booked"` badges).
- **Top-right favorite control:** `<button>` sibling of the image `<Link>` (never nested inside an anchor), `40×40px` hit target, `aria-label="Save/Remove {name} to/from saved destinations"`, `aria-pressed={isSaved}`, toggles Terracotta filled heart when saved.
- **Title overlay:** Country/state eyebrow in Champagne Gold + destination name in `Playfair Display`.
- **Card body:** Region & trip style eyebrow (`#983E25`), concise 2-line description, verified duration (`N Nights`) & best season (`Oct – Mar`).
- **Omitted legacy clutter:** Removed unverified `4.8`/`4.9` star ratings, `travelersCount` booking counts, irrelevant `"Visa: None"` badges, and unverified `"Flights Incl."` / `"5★ Stay"` inclusion pills.
- **Action footer:** Primary `<ButtonLink variant="secondary">` (`Explore City` / `Explore State` / `Plan Trip`) + `<ButtonLink variant="link">` (`Enquire`). Zero nested buttons inside links.

## 2. Canonical Destination Routing
Resolved via `getDestinationExploreHref(dest)` in `destinationHelpers.js`:
- **City detail pages (`/destination/:slug`):** `Manali`, `Jaipur`, `Rishikesh`, `Leh-Ladakh`, `Shimla`, `Udaipur`, `Agra`, `Darjeeling`, and `Varanasi` (aliased cleanly to `/destination/varanasi-banaras`).
- **State guide pages (`/explore-india?state=...`):** `Goa`, `Kerala`.
- **Destination inquiry fallback (`/contact?type=destination&destination=...`):** `Andaman` (not yet a separate entry in `indiaDestinations.js`).
