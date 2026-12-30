# Phase 20 — 03. Contact Functionality Report

**Route:** `/contact`  
**Component:** `src/pages/Contact.jsx` + `src/components/inquiry/UnifiedInquiryFlow.jsx`  
**Backend Integration:** Phase 18 (`POST /api/inquiries`, `Idempotency-Key`, honest dual-mode fallback)

---

## 1. Phase 20 Upgrades to `/contact`

- **Single Source FAQs:** Replaced local inline `CONTACT_FAQS` with `getFaqsByIds(CONTACT_FAQ_IDS)` from `src/data/faqs.js` + direct link to `/faqs`.
- **Support Quick-Links Strip:** Added 4 immediate assistance options below the verified contact strip:
  1. New Travel Inquiry (`#inquiry-form-section`)
  2. Existing Inquiry Help (WhatsApp link with `Reference ID: [TBD]` placeholder — zero PII)
  3. Searchable FAQs (`/faqs`)
  4. Policies & Cancellation (`/cancellation-policy`)
- **Office Location & Map Honesty Notice:** Because `BUSINESS.verifiedAddresses` is currently empty, **no map iframe or invented address is rendered**. A clear note explains that verified office location and walk-in hours await owner confirmation.
- **Next-Step Guidance:** Embedded `HowItWorksTimeline` (`compact` mode) showing all 5 real stages from inquiry submission to travel.
- **Zero Duplicate Forms:** Preserved the full Phase 17/18 `UnifiedInquiryFlow` across all 5 inquiry types (`general`, `destination`, `package`, `custom`, `consultation`).

---

## 2. Form Validation & Edge-Case Coverage (Preserved & Verified)

Handled by `src/utils/validation.js`, `src/domain/inquiryContract.js`, `src/services/inquiryService.js`, and `server/domain/serverValidation.js`:

- Invalid phone numbers (rejects `"abc"`, repeated digits, malformed strings)
- Invalid email addresses
- Empty required fields & inline `role="alert"` messages
- Past or invalid calendar travel dates
- Long messages capped cleanly server-side
- Offline / network / timeout error recovery (form data preserved in state)
- Duplicate submission protection (`Idempotency-Key` + submit busy lock)
- Honeypot (`botcheck`) bot filtering
- Backend failure / unconfigured API never reports fake success

---

## 3. Map Integration Decision

Per Phase 20 Section 13: **No paid Maps API or fake office pin was introduced.** When the owner provides a verified physical office address (`BUSINESS.verifiedAddresses`), an OpenStreetMap / static directions link can be enabled safely without API billing.
