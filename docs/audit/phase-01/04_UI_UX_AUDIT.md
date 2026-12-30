# 04. UI / UX audit

Based on rendered pages (Chromium, desktop and phone widths), screenshots in `screenshots/`, and source. Judgements about taste are the auditor's and are not user-research findings.

## Overall

The site has a consistent card style and a clear section rhythm on desktop. It reads as a polished template more than an established Indian travel brand: the content promises more than the product does, several images are wrong or missing, and the main action (send an inquiry) frequently fails or dead-ends.

## What works and should be kept

- Clear top-level navigation and a persistent call and book area.
- State to city to attraction selection is a genuinely useful and distinctive idea.
- Destination filters, sorting and grid/map toggle.
- Itinerary tabs and a package comparison table.
- Mobile menu and a selection summary bar on small screens.

## Journey problems

| Journey | Problem | Issues |
|---|---|---|
| Buy a package | Every button leads to an unrelated page with an error toast | SH-NAV-02 |
| Plan by state on a phone | Layout breaks and the form is off screen | SH-EXP-01 |
| Contact | Accepts blank input; silent on failure | SH-CON-01, SH-CON-02 |
| Search | No search box on the home page | SH-HOME-01 |
| Trust the agency | Stock testimonials, partner logos, placeholder phone numbers, no policies | SH-TRUST-01 to 05 |
| Share with family | No shareable state or package pages; deep links 404 | SH-DEP-01, SH-EXP-03, SH-PKG-04 |

## By page

- **Home:** headline is inside the image and cropped on phones; very long (16,677 px at 390 px); repeated imagery; cards look clickable where they are not; package names differ from the Packages page.
- **Destinations:** dense filter panel with two overlapping duration filters and no reset; three broken cards; map is decorative (pins inert).
- **Explore India:** strongest feature, weakest on phones. Hero card stack overlaps.
- **Packages:** no prices; tier filter inert; urgency banner; inconsistent inclusions.
- **Contact:** international, luxury voice that does not match the rest of the site.
- **City page and search:** navbar covers their top controls.

## Visual consistency

- Teal on white and light grey text fail contrast (SH-A11Y-01).
- Emoji used as icons alongside an icon library; emoji break in the PDF.
- Many gradients, glass panels and motion effects, which the target direction asks to reduce.
- Frequent text below 12 px on phones.

## Design-system migration: affected areas (for a later phase; nothing changed)

Target: Forest Green `#123D36`, Terracotta `#B64E32`, Champagne Gold `#E7BE7B`, Warm Ivory `#F8F5EF`, Deep Charcoal `#172822`, Soft Sage `#D6E4DB`; Playfair Display and Manrope.

| Where | What depends on the current system |
|---|---|
| `src/index.css` | `@theme` colours, navbar tokens (`--nav-accent`), gradient utilities, scrollbar, itinerary line, font `@import` |
| `index.html` | Google Fonts link (Inter, Outfit), dark `body` classes |
| All 5 components and 7 pages | Hardcoded `#00CFC8`, `#0F172A`, slate and teal utility classes, inline gradient styles |
| `src/pages/Destinations.jsx` | SVG map colours and `fontFamily="Outfit"` attributes |
| `src/utils/generatePDF.js` | RGB brand colours, built-in Helvetica (custom fonts must be embedded) |
| `src/data/indiaDestinations.js` | Per-state `gradient` values |
| `public/logo.png`, `src/assets/hero-india.png` | Logo and baked-in hero typography in old colours |

Recommended order: define tokens, replace hardcoded values with tokens without changing appearance, then switch the values, then fonts. Gold on ivory and terracotta on sage need contrast checks before use as text.

## Limits

No user testing, no analytics, no Safari, Firefox or physical devices.
