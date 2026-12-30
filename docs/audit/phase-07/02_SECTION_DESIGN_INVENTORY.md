# 02. Homepage Section Design Inventory (Phase 07)

Rhythmic surface alternation: **Deep Forest → Surface → Warm Ivory → Soft Sage → Warm Ivory → Surface → Forest Green → Warm Ivory → Soft Sage → Warm Ivory → Deep Forest Photo Band → Deep Forest Footer**.

| # | Section | Component / ID | Surface | Key Layout & Functional Pattern |
|---|---|---|---|---|
| 01 | Cinematic Hero & Travel Search | `Hero.jsx` | `#0B2722` | Unobstructed `hero-india.jpg` collage above Deep Forest band with semantic `<h1>`, eyebrow, working autocomplete combobox (`#hero-destination-search`), `Explore All States` & `View Packages` links |
| 02 | Factual Coverage Strip | `CoverageStrip.jsx` | `#FFFDFA` | 4-column hairline strip showing computed catalog stats: `28 + 1` States & UT Entry, `127` Cities Indexed, `732+` Tourist Places, `Direct` Human Trip Planning |
| 03 | Popular Destinations | `Home.jsx` (`#destinations`) | `#F8F5EF` | Asymmetric editorial showcase: 2 lead cards (`Kerala` 7 cols, `Rajasthan` 5 cols) + 4 supporting cards (`Goa`, `Kashmir` honest fallback, `Uttarakhand`, `Himachal Pradesh`); zero star ratings |
| 04 | Explore India by Region | `Home.jsx` (`#regions`) | `#E6EFE9` | 3×2 grid covering all 6 accurate catalog regions (`North`, `West`, `South`, `East`, `Central`, `Northeast`) with sibling state chips + horizontal `Andaman & Nicobar Islands` highlight strip |
| 05 | Curated Travel Packages | `Home.jsx` (`#packages`) | `#F8F5EF` | 3-card focal layout using `PackageCardShell` (`Kerala Backwater Bliss` featured in Forest Green with gold ring), honest inclusions, `"Trip Style"` metadata, and Terracotta/Gold `Request a Quote` actions |
| 06 | Discover Travel Experiences | `Home.jsx` (`#experiences`) | `#FFFDFA` | Varied 4-col bento grid (`Heritage & Culture` 2-col lead, 4 standard tiles, `Romantic Escapes` 2-col wide), high-contrast top corner pills, richer Forest Green text scrim |
| 07 | Personalized Planning & How It Works | `Home.jsx` (`#plan-your-trip`) | `#123D36` | Consolidated 2-col editorial split: pitch + `Build My Itinerary` & `Share Requirements` CTAs alongside 4-step hairline timeline (`01`–`04`) in Champagne Gold numerals |
| 08 | Why Choose Safar Hamara | `Home.jsx` (`#why-us`) | `#F8F5EF` | Spacious 4-pillar hairline strip (no generic 6-card glass grid): Tailored Itineraries, Pan-India Guide Depth, Flexible Trip Planning, Direct Human Support |
| 09 | Curated Travel Gallery | `GalleryLightbox.jsx` (`#gallery`) | `#E6EFE9` | Explicit 12-col, 2-row bento (`lg:grid-rows-[250px_250px]`, flush `520px` left column `Amber Fort, Jaipur`), verified photos only, full keyboard-accessible lightbox |
| 10 | Verified Stories Policy & FAQs | `Home.jsx` (`#faq`) | `#F8F5EF` | 2-col split: transparent `"Verified Traveler Stories"` editorial notice (no fake reviews/stock avatars) + accessible `<Accordion />` (6 honest FAQs, Q1 open by default) |
| 11 | Final Conversion Band | `HomeCtaBand.jsx` | `#0B2722` | Subtle architectural backdrop with AAA Forest Green scrim, `"Let's turn your travel plans into your next adventure."`, `Plan My Trip`, `Speak to a Travel Expert`, `WhatsApp` (Footer pre-footer suppressed on `/`) |
| 12 | Main Footer | `Footer.jsx` | `#0B2722` | Reused Phase 05 footer with mobile accordions, factual pillars, honest newsletter status, zero `#` links, and `pb-20 sm:pb-8` WhatsApp FAB clearance |

## Typography & Token Compliance
- Display headings: `Playfair Display` (`var(--font-display)`), fluid responsive clamp scale.
- Body, labels, buttons, navigation: `Manrope` (`var(--font-sans)`).
- Palette strictly limited to approved Phase 04 tokens (`#123D36`, `#0B2722`, `#B64E32`, `#E7BE7B`, `#F8F5EF`, `#172822`, `#D6E4DB`, `#E6EFE9`, `#FFFDFA`, `#E4DFD5`).
- Zero nested interactive buttons inside `<Link>` elements.
