# Phase 23 — 03. Page Metadata Inventory

All static routes are maintained centrally in `src/config/seo.js`. Automated uniqueness tests verify **0 duplicate titles** and **0 duplicate descriptions**.

| Route | Title | Robots | Canonical | Schema |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `Safar Hamara \| India Tour Packages & Personalized Travel Planning` | `index, follow` | `/` | `Organization`/`TravelAgency`, `WebSite`, `FAQPage` |
| `/destinations` | `India Destinations Guide \| Top Places to Visit \| Safar Hamara` | `index, follow` | `/destinations` | `BreadcrumbList` |
| `/destinations/:slug` *(12)* | `<Name>[, State] Travel Guide \| Safar Hamara` | `index, follow` | `/destinations/:slug` | `TouristDestination`, `BreadcrumbList`, `FAQPage` |
| `/explore-india` | `Explore India: 28 States, 8 Union Territories & Attractions \| Safar Hamara` | `index, follow` | `/explore-india` | `BreadcrumbList` |
| `/plan-your-trip` | `Custom India Itinerary Builder \| Plan Your Trip \| Safar Hamara` | `index, follow` | `/plan-your-trip` | `BreadcrumbList` |
| `/packages` | `India Tour Packages & Side-by-Side Comparison \| Safar Hamara` | `index, follow` | `/packages` | `BreadcrumbList` |
| `/packages/:slug` *(10)* | `<Name> (<Duration>) \| Safar Hamara` | `index, follow` | `/packages/:slug` | `TouristTrip`, `BreadcrumbList`, `FAQPage` |
| `/about` | `About Safar Hamara \| Personalized India Travel Planning` | `index, follow` | `/about` | `BreadcrumbList` |
| `/contact` | `Contact Safar Hamara \| Trip Inquiries & Travel Support` | `index, follow` | `/contact` | `BreadcrumbList`, `FAQPage` |
| `/faqs` | `Travel Planning FAQs & Customer Support \| Safar Hamara` | `index, follow` | `/faqs` | `BreadcrumbList`, `FAQPage` |
| `/destination/:slug` *(legacy)* | Dynamic city planner | `noindex, follow` | Self-canonical | None |
| `/photo-credits` | `Photo Credits & Image Attributions \| Safar Hamara` | `noindex, follow` | `/photo-credits` | None |
| `/privacy-policy` .. `/cookie-policy` *(6)* | `<Policy> (Draft) \| Safar Hamara` | `noindex, follow` | Self-canonical | None (flip after legal sign-off) |
| `/search` | `Search Destinations \| Safar Hamara` | `noindex, follow` | `/search` | None |
| `/inquiry`, `/inquiry/*` | `Trip Inquiry & Quotation Request \| Safar Hamara` | `noindex, follow` | `/inquiry` | None |
| `/admin/login`, `/admin` | `Staff Sign In` / `Admin CRM \| Safar Hamara` | `noindex, nofollow` | *(omitted)* | None |
| `*` (`NotFound`) | `Page not found \| Safar Hamara` | `noindex` | *(omitted)* | None |
