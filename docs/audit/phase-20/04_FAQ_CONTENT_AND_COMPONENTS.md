# Phase 20 — 04. FAQ Content & Components

**Central Data Source:** `src/data/faqs.js`  
**Explorer Component:** `src/components/institutional/FaqExplorer.jsx`  
**Dedicated Page:** `src/pages/FaqsPage.jsx` (`/faqs`)  
**Accordion Primitive:** `src/components/ui/Overlays.jsx` (`Accordion`)

---

## 1. Centralized FAQ Architecture

- **Total Verified FAQs:** **26** unique Q&A entries
- **Categories Covered (11 content categories + `all`):**
  1. General Travel Inquiries (`3`)
  2. Tour Packages (`3`)
  3. Personalized Itineraries (`3`)
  4. Booking Process (`3`)
  5. Payments (`2`)
  6. Accommodation (`2`)
  7. Transportation (`2`)
  8. Cancellation & Refunds (`3`)
  9. Family Travel (`1`)
  10. Group Travel (`1`)
  11. Customer Support (`3`)
- **Single-Source Re-Exports:**
  - `src/data/homeContent.js` re-exports `HOME_FAQS` via `getFaqsByIds(HOME_FAQ_IDS)` (`6` items)
  - `src/pages/Contact.jsx` imports `getFaqsByIds(CONTACT_FAQ_IDS)` (`4` items)
  - Zero duplicate conflicting FAQ answers between Homepage, Contact, and `/faqs`.

---

## 2. `FaqExplorer.jsx` Features

- Accessible labeled live search input (`#faq-search-input`) matching question, answer, and category
- Clear search button (`aria-label="Clear FAQ search"`)
- Category filter chip group with real-time item counts
- Live `aria-live="polite"` result summary counter
- `Reset filters` action
- Empty search results recovery card with `Show all questions` + `Ask on WhatsApp`
- Keyboard-accessible accordion (`aria-expanded`, smooth `AnimatePresence` respecting `MotionConfig reducedMotion="user"`)
- Bottom direct contact CTA card linking to `/contact`

---

## 3. Factual Guardrails Tested

Automated tests (`tests/institutional-phase20.test.js`) verify zero invented refund percentages, fixed prices (`₹`/`$`), `24/7` hotline claims, or fabricated founding dates appear inside any FAQ entry.
