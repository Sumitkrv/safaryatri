# Phase 19 — 04. Email Template Inventory

**Renderer Module:** `server/communications/emailTemplates.js`  
**Brand Palette:** Forest Green `#123D36`, Terracotta `#B64E32`, Champagne Gold `#E7BE7B`, Warm Ivory `#F8F5EF`, Deep Charcoal `#172822`, Soft Sage `#D6E4DB`  
**Layout:** Email-safe HTML `<table>` layout with inline CSS + plain-text fallback for every template

---

## 1. Template Inventory

| Template ID | Audience | Subject Pattern | Required / Optional Fields | Safety Notes |
| :--- | :--- | :--- | :--- | :--- |
| `inquiry_acknowledgement` | Customer | `We've received your travel inquiry \| Safar Hamara` | `referenceId`, `customerName`, `inquiryType`, `tripFocus`, `dates`, `travelers` | Explicitly states **"quotation request, not a confirmed booking"**; no payment claimed |
| `admin_new_lead` | Operations team | `[New Lead] <ref> — <type> inquiry` | `referenceId`, `customerName`, `inquiryType`, `tripFocus`, `dates`, `travelers`, `submittedAt` | Minimal PII — directs staff to sign in at `/admin` |
| `quotation_sent` | Customer | `Personalized quotation for <tripFocus> \| Safar Hamara` | `referenceId`, `customerName`, `tripFocus`, `duration`, `travelers`, `accommodation`, `transportation`, `priceDisplay`, `taxes`, `validUntil`, `inclusions`, `exclusions`, `paymentTerms`, `cancellationTerms` | Uses strictly staff-entered verified pricing — never computed or invented |
| `booking_status_update` | Customer | `Inquiry update: <status> (<ref>) \| Safar Hamara` | `referenceId`, `customerName`, `status`, optional `note` | Status label formatted cleanly from lifecycle enum |
| `newsletter_confirmation` | Subscriber | `Subscribed to Safar Hamara Travel Notes` | Optional `unsubscribeUrl` | Omits unsubscribe button cleanly if URL absent |

Unsupported template IDs throw explicitly (`Unsupported email template: <id>`).

---

## 2. Security Controls Verified

- **`escapeHtml()`:** Escapes `&`, `<`, `>`, `"`, `'` on every dynamic heading, table label, value, preheader, URL, and footer field.
- **`sanitizeHeader()`:** Strips `\r` and `\n` characters from all `Subject` lines to prevent email header injection.
- **Plain-Text Fallback:** Every template returns `{ subject, html, text }` with readable non-empty plain text.
- **Automated Coverage:** All 5 templates tested against `<script>`, `<img onerror>`, `<b>`, and `CRLF` injection payloads in `tests/communications-phase19.test.js`.

---

## 3. Planned Future Templates (Not Yet Implemented)

- Pre-departure travel reminder emails (requires scheduled cron runner + verified departure dates in Postgres)
- Double opt-in newsletter verification link email (optional hardening for high-volume campaigns)
