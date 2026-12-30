# Phase 19 — 02. WhatsApp Integration Report

**Primary Mode:** Official click-to-chat (`https://wa.me/919650782439?text=...`)  
**Optional Automated Mode:** Official Meta WhatsApp Cloud API (`v21.0`) template adapter (`server/communications/whatsappProvider.js`)  
**Unapproved/Unofficial Libraries Used:** None

---

## 1. Contact Configuration Verification

Audit across `src/`, `index.html`, and `server/` confirmed:

| Location | Value / Derivation | Status |
| :--- | :--- | :--- |
| `src/config/business.js` | `+91 96507 82439` / `+919650782439` | Centralized single source (owner confirmation still advised) |
| `src/components/Navbar.jsx` | Derived from `BUSINESS.phoneDisplay` | Verified |
| `src/components/Footer.jsx` | Uses `whatsappHref(...)` & `telHref` | Verified |
| `src/components/WhatsAppFloat.jsx` | Uses `whatsappHref(msg)` & `BUSINESS.phoneDisplay` | Verified |
| `index.html` | Meta description references `+91 96507 82439` | Verified |
| `src/pages/AdminDashboardPage.jsx` | Uses `formatWaDigits()` for outbound lead follow-up | Fixed for 10-digit Indian mobiles |
| `server/communications/emailTemplates.js` | Safe fallback `+91 96507 82439` when `business` omitted | Verified |

No international placeholder phone numbers exist anywhere in `src/`.

---

## 2. Floating Quick-Support Widget (`src/components/WhatsAppFloat.jsx`)

Upgraded from a plain single link to an accessible quick-support dialog:

- **Trigger:** Preserves `aria-label="Chat with Safar Hamara on WhatsApp"`, `aria-expanded`, and `aria-controls="wa-support-panel"`.
- **Keyboard & Dismiss:** `Escape` closes the panel and returns focus to the trigger button; clicking outside dismisses cleanly; route changes auto-close.
- **Transparency Notice:** Explicitly displays *"Opens WhatsApp chat (no automated bot)."* plus `BUSINESS.responseExpectation`.
- **4 Context-Aware Quick Actions:**
  1. `Ask about a tour` (injects active city/destination/package name when on detail routes)
  2. `Customize my trip`
  3. `Request a quotation`
  4. `General assistance`
- **No Sensitive Data in URLs:** Message templates contain only trip focus and `[TBD]` placeholders — zero phone numbers, emails, notes, or customer IDs.
- **Overlap Guards:** Hidden automatically on `/contact`, `/inquiry`, `/inquiry/*`, `/admin`, `/admin/*`, and hidden below `lg` on sticky-bar pages (`/explore-india`, `/plan-your-trip`, `/destination/:slug`, `/destinations/:slug`, `/packages/:slug`).

---

## 3. Meta WhatsApp Cloud API Adapter

File: `server/communications/whatsappProvider.js`

- Endpoint: `https://graph.facebook.com/{apiVersion}/{phoneNumberId}/messages` (default `v21.0`).
- Sends **approved template messages only** (`type: 'template'`).
- Strips non-digits from recipient E.164 (`toE164`).
- Timeout protection via `AbortController` (`10,000 ms` default).
- Injectable `fetchImpl` for offline unit testing.
- Honest status mapping:
  - Missing `WHATSAPP_CLOUD_TOKEN` or `WHATSAPP_PHONE_NUMBER_ID` -> `PENDING` (`PROVIDER_NOT_CONFIGURED`)
  - Missing recipient or template name -> `FAILED` (`INVALID_RECIPIENT_OR_TEMPLATE`)
  - HTTP `2xx` with `messages[0].id` -> `ACCEPTED` + `providerMessageId`
  - HTTP error -> `FAILED` (`HTTP_<status>`)
  - Timeout / network failure -> `FAILED` (`TIMEOUT` / `NETWORK_ERROR`)

Current workspace status: **unconfigured** (no Meta Cloud API credentials exist). Click-to-chat remains fully operational.
