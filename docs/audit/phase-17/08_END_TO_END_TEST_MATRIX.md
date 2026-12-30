# 08. End-to-End & Automated Test Matrix (Phase 17)

Date: 2026-12-29 · Build: `dist/assets/index-CEPAVHT6.js` (`2,658` modules, `18.45s`)

## 1. Automated Test Suite (`npm test`)
- **Result:** **`98 / 98` PASS, `0` FAIL** (`4,388.58ms`)
- **New Phase 17 Suite ([unified-inquiry.test.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/tests/unified-inquiry.test.js)):**
  - All 5 inquiry types (`general`, `destination`, `package`, `custom`, `consultation`) + `resolveInquiry('?type=consultation')`.
  - Dates (`2020-01-01` rejected, reversed range rejected, flexible allowed), travelers (`0` / `-1` / `55` rejected), INR budget (`''`, `-500`, `'abc'` rejected; `'75,000'` accepted).
  - Contact validation (`'abc'`, `'9999999999'`, `'12345'`, invalid WhatsApp, invalid email, numeric name, unchecked consent all rejected).
  - Canonical payload (`pricingBasis: 'quotation_required'`, no passport fields), Web3Forms serializer, and **non-PII WhatsApp draft** (verified no name/email/phone leak).
  - Dedicated route builders (`/inquiry`, `/inquiry/package/:slug`, `/inquiry/destination/:slug`).
  - Mocked `fetch` tests for real HTTP 2xx `{ success: true }`, `{ success: false }`, offline `TypeError`, timeout, and config errors.
  - Hygiene check confirming zero legacy cyan/Outfit/Inter, zero unverified metrics/reviews, and zero false confirmation text across `Contact.jsx`, `InquiryPage.jsx`, and `src/components/inquiry/*`.

## 2. Live Chrome E2E Journeys (`http://127.0.0.1:4173`, Zero Fake Leads Submitted)

| Journey / Check | Result | Verified Evidence |
|---|---|---|
| **Journey A** (`/packages/gold-experience` → `/inquiry/package/gold-experience?...`) | **PASS** | Starts directly at Step 2 (`Trip Context` checked), `Gold Experience` `7D/6N`, `4 (Family)`, **`Heritage property` preselected on Step 3** (fixed), non-PII WhatsApp summary includes `Stay preference: Heritage property.`, Step 5 Review renders all 4 `Edit` links & preserves edits on `Back` |
| **Journey B** (`/destinations/goa` → `/inquiry/destination/goa`) | **PASS** | Starts directly at Step 2 (`Goa`, `5 Days / 4 Nights`, no forced itinerary builder), `WhatsAppFloat` hidden |
| **Journey C** (Rebuilt `/contact`, `1440×900` & `390×844`) | **PASS** | Zero legacy navy/cyan/Outfit/Inter, zero `10,000+`/`50+`/`4.9★`/Santorini/Swiss Alps/unconfirmed offices, all 5 type cards including `Consultation`, direct verified contact bar |
| **Journey D** (Step 4 validation recovery) | **PASS** | Empty name + `'bad'` email + `'abc'` phone + unchecked consent shows all 4 `role="alert"` inline errors, focuses `FULL NAME *` cleanly below sticky navbar (`scroll-mt-28`), fixes advance cleanly to Step 5 |
| **Journey E** (Network/server failure & safe retry) | **PASS (Automated)** | Tested via mocked `globalThis.fetch` in `unified-inquiry.test.js` & `inquiry.test.js` (no fake leads sent to live Web3Forms inbox) |
| **Journey F** (Mobile `390×844` on `/inquiry/package/silver-getaway`) | **PASS** | Clean compact stepper (`Trip`/`Dates`/`Prefs`/`Contact`/`Review`), zero horizontal overflow, readable fields, responsive summary card, no `WhatsAppFloat` overlap |
| Invalid slug guards (`/inquiry/package/does-not-exist`, `/inquiry/destination/does-not-exist`) | **PASS** | Clean `max-w-2xl` Not Found cards, single-row CTAs, route-specific `<title>` |
| `/inquiry?type=consultation` | **PASS** | Allows advancing past Step 1 (optional destination) and Step 2 (flexible dates) into Step 3 |
| Console errors / warnings / autofill issues | **`0` / `0` / `0`** | Re-check confirmed `<no console messages found>` across `/inquiry/package/gold-experience`, `/contact`, and `/inquiry/destination/does-not-exist` |
