# 03. Content, Imagery & Trust Verification (Phase 07)

## 1. Trust & Honesty Remediation
| Item | Previous State | Phase 07 Action | Status |
|---|---|---|---|
| Airline/Hotel Marquee (`SH-TRUST-03`) | Hand-drawn Emirates, Qatar Airways, Hilton, Marriott, Hyatt, Taj logos with no evidence of partnership | Removed from `Home.jsx`; replaced by `CoverageStrip.jsx` with computed catalog facts | **Resolved** |
| Customer Testimonials (`SH-TRUST-01`) | 4 fabricated reviews with Unsplash stock portraits and `5★` stars | Removed from `Home.jsx`; replaced by honest `"Verified Traveler Stories"` editorial notice inviting direct contact | **Resolved** |
| Video Testimonials (`SH-HOME-05`) | Mixkit 403 broken videos (previously cleared to `''`) | Dead modal & video state removed cleanly; no non-functional play buttons | **Resolved** |
| Package Pricing | Ambiguous labels | Every homepage package explicitly states `"Request a Quote"` (no fabricated `₹`/`$` prices) | **Resolved** |
| Star Ratings & Booking Counts | `4.8`/`4.9` ratings displayed on homepage cards | Omitted on homepage cards (`DestinationFeatureCard`) for transparency | **Resolved** |
| Refund / Insurance Promises | FAQ claimed `"full refund up to 30 days"`, `"50% refund"`, and `"Basic travel insurance is included"` | Replaced with honest wording directing travelers to obtain written terms prior to confirming | **Resolved** |
| Duplicate Newsletter Strip | Cyan mid-page strip repeating WhatsApp/Email | Removed; honest newsletter status remains once in Footer | **Resolved** |
| Pre-Footer CTA Duplication | Home + Footer would show two dark Forest Green CTA bands back-to-back | `HomeCtaBand` renders only on `/`; `Footer` receives `showPreFooter={pathname !== ROUTES.HOME}` | **Resolved** |

## 2. Visual Photo Verification Audit (Chrome QA)
Every photo displayed on `/` was visually inspected inside Chrome during QA:

| Slot / Label | Source ID | Visual Assessment | Action Taken |
|---|---|---|---|
| Hero Collage | `src/assets/hero-india.jpg` | Illustrated collage (`Taj Mahal`, `Hawa Mahal`, `Himalayas`, `Kerala`, `Hampi`, baked-in text) | Preserved intact; moved headline/search into clean `#0B2722` band below collage |
| Kerala / Backwaters & Nature | `photo-1602216056096-3b40cc0c9944` | Houseboat in palm backwaters (Kerala) | **PASS** — kept |
| Rajasthan / Amber Fort, Jaipur | `photo-1599661046289-e31897846e41` | **Amber Fort** ramparts & lake reflection (previously mislabeled `"Hawa Mahal, Jaipur"` in gallery!) | **FIXED** — gallery caption renamed to `"Amber Fort, Jaipur"` |
| Goa / Goa Coastline | `photo-1512343879784-a960bf40e7f2` | Palm-lined coastal beach | **PASS** — kept |
| Kashmir | `''` | No verified image | Honest Forest Green `"PHOTO COMING SOON"` fallback |
| Uttarakhand / Mountain Adventures | `photo-1626621341517-bbf3d9990a23` | Snowy Himalayan mountain ridge | **PASS** — Uttarakhand badge updated to `"Mountains & Spiritual"` |
| Himachal Pradesh / Romantic Escapes | `photo-1597074866923-dc0589150358` | Shimla hillside town | **PASS** — subtitle adjusted to `"Hill stations, scenic escapes & quiet retreats"` + richer scrim |
| North India | `photo-1514222134-b57cbb8ce073` | Golden Temple (Harmandir Sahib), Amritsar, Punjab | **PASS** — added `Punjab` state chip |
| West India | `photo-1570168007204-dfb528c6958f` | Gateway of India, Mumbai, Maharashtra | **PASS** — added `Maharashtra` state chip |
| South India / Temple Architecture | `photo-1582510003544-4d00b7f74220` | Colorful South Indian Dravidian temple gopuram (Tamil Nadu) | **PASS** — kept |
| East India / Kolkata Heritage | `photo-1558431382-27e303142255` | Victoria Memorial, Kolkata, West Bengal | **PASS** — kept |
| Central India | `photo-1507041957456-9c397ce39c97` | **FAIL:** Generic Pacific Northwest conifer/pine forest | **FIXED** — cleared `imageState: null` for honest `"PHOTO COMING SOON"` fallback |
| Northeast India | `photo-1506905925346-21bda4d32df4` | **FAIL:** European Alps/Dolomites peaks above clouds | **FIXED** — cleared `imageState: null` for honest `"PHOTO COMING SOON"` fallback |
| Taj Mahal / Heritage & Culture | `photo-1564507592333-c60657eea523` | Taj Mahal, Agra | **PASS** — kept |
| Andaman & Nicobar / Beach Holidays | `photo-1507525428034-b723cf961d3e` | **WARN:** Generic sunrise beach wave (not identifiable as Radhanagar Beach) | Kept temporarily; flagged for dedicated licensed visual-assets phase |

## 3. Owner Confirmation Items
- Confirm official email spelling: `safarhumara05@gmail.com` (`humara` vs brand name `Hamara`) — preserved untouched from existing `src/config/business.js`.
- Supply licensed authentic photography for `Kashmir`, `Central India`, `Northeast India`, and identifiable `Andaman (Radhanagar Beach)`.
- Supply genuine consented traveler reviews (if desired) and verified legal/policy pages (`Privacy Policy`, `Terms`, `Cancellation & Refund`).
- Inner-page body copy cleanup pending upcoming phases: `/destinations` (`"4.9★"`, `"50,000+ Travelers"`), `/contact` (`"10,000+ Travelers"`, `"50+ Countries"`, unconfirmed addresses, yacht hero, stock avatars).
