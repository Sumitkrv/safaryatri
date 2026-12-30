# 03. Footer & Pre-Footer Implementation

Implemented in `src/components/Footer.jsx` and `src/config/navigation.js`.

## 1. Pre-Footer Conversion Band
- Forest Green `#123D36` band with subtle Champagne Gold top rule.
- Headline (`Playfair Display`): `"Your next journey starts here."`
- Supporting line: plain, authentic invitation with no urgency countdowns or fabricated claims.
- Actions:
  - Primary Terracotta **`Plan My Trip`** (context-aware via `getPlanTripHref(pathname)`)
  - Secondary **`Speak to a Travel Expert`** (`tel:+919650782439`)
  - Botanical green **`WhatsApp`** button (`whatsappHref(...)`, reviewable prefilled message)

## 2. Main Footer (`<footer>`, `#0B2722`)
- **Section A — Brand:** Circular `logo-mark.jpg` medallion, concise authentic description, verified phone, verified email, and WhatsApp chat link (no unverified social URLs).
- **Sections B–E (Collapsible accordions on `<640px`, always expanded on `sm+`):**
  - `Explore`: All Destinations, Explore India Guide, Tour Packages, Plan Custom Trip
  - `Popular Regions`: Rajasthan, Kerala, Goa, Himachal Pradesh, Uttarakhand
  - `Support`: Contact Us, Send Trip Inquiry, Search Destinations
  - `Guide Coverage`: Dynamic stats (`28 States & 1 UT Entry · 127 Cities · 732+ Tourist Places`) + honest newsletter status note (not active yet; no fake form or success toast).
- **Factual Service Pillars (Replaced Unverified Claims):**
  - Removed unverified `"4.9★ Google Reviews"` and `"10,000+ Travelers"` badges from Footer.
  - Replaced with verifiable facts computed from `travelCatalog`:
    1. `28 States & 1 UT Entry` — Pan-India regional coverage
    2. `127 Cities · 732+ Places` — Structured destination guide
    3. `Custom Itinerary Builder` — Pick attractions & plan directly
    4. `Direct Human Support` — Phone, WhatsApp & email inquiries
- **Omitted Unbuilt Pages (Zero Dead Links):** `About Us`, `Privacy Policy`, `Terms and Conditions`, `Cancellation and Refund Policy`, and unverified social profiles are explicitly omitted until created/confirmed. Bottom bar states transparently: *"Company info & legal policies will be published here once confirmed by the business."*
