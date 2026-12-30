# Phase 23 — 08. Internal Linking Report

- **Primary Navigation (`PRIMARY_NAV`):** `Home`, `Destinations` (dropdown to Regions + Popular States), `Explore India`, `Tour Packages` (dropdown to all 10 packages + themes), `About`, `Contact`, `Plan My Trip`.
- **Footer Link Architecture (`Explore`, `Company`, `Support`, `Legal`):** Connects every institutional, planning, FAQ, photo credit, and draft policy route with **0** `href="#"` placeholders.
- **Cross-Entity Linking:**
  - `Home` → Regions, Featured Destinations, Curated Packages, Experiences, Gallery, FAQs, About/Contact.
  - `/destinations/:slug` → Related destinations, related packages, `/plan-your-trip?destination=...`, `/inquiry/destination/:slug`.
  - `/packages/:slug` → Related packages, `/plan-your-trip?package=...`, `/inquiry/package/:slug`.
  - `/explore-india` → State/City/Attraction selection → PDF export & `/plan-your-trip`.
  - `/faqs` ↔ `/contact` ↔ draft legal policies.
- **Orphan Check:** Every URL in `public/sitemap.xml` (`30` URLs) is reachable directly from Navbar, Footer, `/destinations`, or `/packages` listing pages (`0` orphaned sitemap entries).
