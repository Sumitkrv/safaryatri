# 02. Package Route Matrix (Phase 16)

Date: 2026-12-29 · Source: `allPackageRecords` (`src/data/packages.js`) + `resolvePackageDetail`

| # | Route | Offering Type | Destination | Duration | Day Blocks | Attractions Linked | Gallery Items | WGS84 Stops | Inclusions | Missing Refs |
|---:|---|---|---|---|---:|---:|---:|---:|---:|---:|
| 1 | `/packages/silver-getaway` | Service Tier | Goa | 3 Days / 2 Nights | `3` | `4` | `3` | `1` (Panaji region, Goa) | `5` | `0` |
| 2 | `/packages/gold-experience` | Service Tier | Rajasthan | 7 Days / 6 Nights | `7` | `16` | `4` | `2` (Jaipur, Udaipur) | `6` | `0` |
| 3 | `/packages/platinum-journey` | Service Tier | Multi-State | 14 Days / 13 Nights | `6` | `8` | `6` | `5` (Srinagar, Kochi, Jaipur, Goa, Lucknow) | `7` | `0` |
| 4 | `/packages/kerala-backwater-bliss` | Destination Package | Kerala | 5 Days / 4 Nights | `0` *(omitted)* | `0` | `3` | `1` (Kochi / Backwaters) | `5` | `0` |
| 5 | `/packages/himalayan-adventure-trek` | Destination Package | Uttarakhand | 6 Days / 5 Nights | `0` *(omitted)* | `0` | `2` | `1` (Dehradun) | `0` | `0` |
| 6 | `/packages/kashmir-valley-tour` | Destination Package | Kashmir | 5 Days / 4 Nights | `0` *(omitted)* | `0` | `2` | `1` (Srinagar) | `0` | `0` |
| 7 | `/packages/varanasi-spiritual-journey` | Destination Package | Uttar Pradesh | 3 Days / 2 Nights | `0` *(omitted)* | `0` | `3` | `2` (Varanasi, Lucknow) | `0` | `0` |
| 8 | `/packages/royal-rajasthan-circuit` | Destination Package | Rajasthan | 7 Days / 6 Nights | `0` *(omitted)* | `0` | `4` | `2` (Jaipur, Udaipur) | `5` | `0` |
| 9 | `/packages/goa-beach-escape` | Destination Package | Goa | 4 Days / 3 Nights | `0` *(omitted)* | `0` | `3` | `1` (Panaji region, Goa) | `5` | `0` |
| 10 | `/packages/kerala-backwater-luxury-escape` | Destination Package | Kerala | Flexible duration | `0` *(omitted)* | `0` | `3` | `1` (Kochi / Backwaters) | `0` | `0` |
| — | `/packages/invalid-package-slug` | Invalid / Unknown | — | — | — | — | — | — | — | Renders **Package Not Found** |

- **Slug uniqueness:** `10 / 10` unique slugs (deduplicated via `allPackageRecords`, preserving `kerala-backwater-bliss`).
- **Vercel SPA compatibility:** Handled automatically by existing `vercel.json` catch-all rewrite.
