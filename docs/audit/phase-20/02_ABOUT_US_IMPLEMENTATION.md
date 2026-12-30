# Phase 20 — 02. About Us Implementation Report

**Route:** `/about`  
**Component:** `src/pages/AboutPage.jsx`  
**Chunk Size:** `15.51 kB` (`4.73 kB` gzip, lazy-loaded)  
**Design System:** Forest Green `#123D36`, Terracotta `#B64E32`, Champagne Gold `#E7BE7B`, Warm Ivory `#F8F5EF`, Deep Charcoal `#172822`, Soft Sage `#D6E4DB`; `Playfair Display` & `Manrope`

---

## 1. Editorial Section Structure

Designed with distinct alternating visual compositions (avoiding repetitive card grids):

1. **Cinematic Editorial Hero** — Full-bleed dark-overlaid hero with breadcrumb, Playfair Display H1 (*"Beyond Destinations. Journeys That Stay With You."*), concise supporting lead, and single primary CTA (`Start Planning Your Trip`).
2. **Our Story & Purpose** — Asymmetric 6/6 split editorial narrative paired with a framed 4:3 visual and honest attribution caption linking to `/photo-credits`.
3. **Travel Philosophy, Mission & Vision** — Deep Forest Green typographic statement band with Champagne Gold editorial rule and side-by-side border-accented Mission/Vision columns.
4. **What Makes Our Approach Different** — Sticky visual paired with a clean numbered typographic index (`01`–`04`) detailing flexible pacing, transparent written quotations, human communication, and structured multi-state discovery.
5. **Destination Coverage** — Soft Sage section displaying **strictly computed catalog metrics** from `getCatalogStats()` (`28 + 8` States & UTs, `totalCities`, `totalPlaces`) with direct links to `/explore-india` and `/destinations`.
6. **How We Plan Your Journey** — Reusable `HowItWorksTimeline` (`01`–`05` matching real inquiry-to-travel workflow).
7. **Transparency Standard** — Clear commitment stating unverified team portraits, founding dates, awards, office locations, and fabricated reviews are intentionally omitted until verified by the business owner.
8. **Consultation CTA** — Terracotta CTA (`Contact Our Team`), verified telephone link, and WhatsApp chat link.

---

## 2. Factual Honesty Safeguards

Explicitly **NOT** invented on `/about`:
- Founding year
- Founder names or biographies
- Team headcount or employee photos
- Customer counts or booking totals
- Awards, ISO/ministry certifications, or unauthorized partnerships
- Physical office address

---

## 3. Imagery & Generation Quota Disclosure

Three dedicated `image-generator` subagents were invoked for bespoke About Us artwork (Himalayan winding road, Rajasthan arched courtyard, and editorial travel-planning flatlay). **All three requests failed immediately with `RESOURCE_EXHAUSTED (code 429)`.**

Rather than fabricating placeholder URLs or leaving broken slots, `/about` reuses existing authorized local high-resolution assets from `src/data/imageManifest.js` (all complete with `480/960/1600` AVIF + `960` JPEG variants and credited in `src/data/imageCredits.json`):
- Hero: `BANNER_IMAGE_MAP['collection-himalaya']` (Safar Hamara AI editorial artwork)
- Story: `BANNER_IMAGE_MAP['collection-royal']` (Safar Hamara AI editorial artwork)
- Difference: `BANNER_IMAGE_MAP['collection-spiritual']` (Safar Hamara AI editorial artwork)
- Coverage: `EXPERIENCE_IMAGE_MAP['backwaters-nature']` (Wikimedia Commons CC/PD credited)

Bespoke About Us artwork generation remains available as an optional follow-up once image-generation quota resets.
