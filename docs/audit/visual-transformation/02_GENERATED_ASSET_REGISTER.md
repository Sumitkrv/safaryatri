# 02. Generated Asset Register (Safar Hamara AI Editorial Artwork)

Date: 2026-12-29 · Generator: Nano Banana (`image-generator` subagent)

## 1. Summary
To achieve cohesive brand art direction aligned with Safar Hamara's approved palette (Forest Green `#123D36`, Terracotta `#B64E32`, Champagne Gold `#E7BE7B`, Warm Ivory `#F8F5EF`, Deep Charcoal `#172822`, Soft Sage `#D6E4DB`), **6 original master editorial artworks** were generated, visually inspected for zero text/watermarks/artifacts, and optimized into **23 local delivery files** (22 responsive hero/banner variants + 1 social OG card).

All 6 artworks are explicitly disclosed on `/photo-credits` as **"Safar Hamara (AI-generated visual)" / "Original brand artwork"** — never presented as documentary photographs of specific real-world monuments.

## 2. Approved AI Master Artworks

| Slot ID | Source Master Artifact | Master Size | Output Files (`public/images/`) | Subject / Art Direction | Visual Inspection |
|---|---|---:|---|---|---|
| `hero/hero-india` | `hero_india_1798555047280.jpg` | `721,336 B` | `hero-india-960.avif` (48.1 KB), `hero-india-1600.avif` (79.4 KB), `hero-india-1920.avif` (91.1 KB), `hero-india-1280.jpg` (216.9 KB) | Golden-hour carved sandstone jharokha balcony overlooking misty green Himalayan valleys & sunlit peaks | Approved — zero text, clean architecture, natural depth |
| `social/og-1200x630` | `hero_india_1798555047280.jpg` (cropped) | `721,336 B` | `social/og-1200x630.jpg` (187.8 KB) | Open Graph & Twitter card (`1200×630`) derived from desktop hero master | Approved — clean framing across social previews |
| `hero/hero-mobile` | `hero_mobile_bg_refined_1798555058343.jpg` | `651,986 B` | `hero-mobile-720.avif` (41.6 KB), `hero-mobile-1080.avif` (58.6 KB) | Portrait dawn palace lake reflection framed with sandstone chhatris & arches | Approved — crisp mobile portrait composition |
| `banners/collection-royal` | `royal_heritage_trail_1798555041010.jpg` | `836,774 B` | `collection-royal-{480,960,1600}.avif`, `960.jpg` (`374.0 KB` total) | Rajasthan scalloped sandstone courtyard in warm editorial light | Approved — no artifacts, palette-matched |
| `banners/collection-himalaya` | `himalayan_adventures_1798555045858.jpg` | `1,054,550 B` | `collection-himalaya-{480,960,1600}.avif`, `960.jpg` (`612.7 KB` total) | Deodar forest trail leading toward sunlit Himalayan peaks | Approved — natural foliage & atmosphere |
| `banners/collection-spiritual` | `spiritual_india_ghats_dawn_1798555046275.jpg` | `844,079 B` | `collection-spiritual-{480,960,1600}.avif`, `960.jpg` (`423.4 KB` total) | Dawn river ghats with floating terracotta diyas and warm mist | Approved — serene editorial mood |
| `banners/contact` | `contact_hero_courtyard_1798555044938.jpg` | `1,076,524 B` | `contact-{480,960,1600}.avif`, `960.jpg` (`635.0 KB` total) | Sandstone heritage courtyard doorway lit by a warm brass lantern | Approved — framed cleanly behind Forest Green gradient scrim |

## 3. Rejected / Superseded Drafts & Rate-Limit Notes
- `hero_mobile_bg_1798555040953.jpg` (`788,715 B`): Superseded by `hero_mobile_bg_refined_1798555058343.jpg` for stronger dawn lighting and mobile viewport balance.
- **Image-generator capacity limits:** During the initial 10-way parallel generation burst, 4 jobs (`destinations` banner, `home-cta`, `explore-cta`, and separate `social-og`) hit `HTTP 429` / `HTTP 503` ("No capacity available"), and 4 follow-up retries also returned `HTTP 503`. Rather than using unverified placeholders, those slots were fulfilled with **verified Wikimedia Commons CC/PD documentary photography** (plus `og-1200x630.jpg` derived from the approved `hero-india` master).
