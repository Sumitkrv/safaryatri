# 06. Submission Protection & Confirmation Report (Phase 17)

Date: 2026-12-29

## 1. Duplicate-Submission & Failure Protection
- **Synchronous guard:** `useAsyncStatus` uses `inFlightRef.current` to drop double-clicks immediately while a request is in flight; the Submit button is disabled and shows `Sending Inquiry…` + spinner.
- **Bot honeypot:** Hidden `botcheck` text field silently ignores automated bot submissions without hitting the endpoint.
- **No blind auto-retries:** Consequential POST requests are never retried automatically; the customer must click **`Retry Inquiry`** explicitly.
- **State preservation on error:** All entered fields, selections, and any Phase 14 custom itinerary draft stay intact in memory / storage if a request fails, times out, or goes offline.
- **Actionable recovery:** Displays human-friendly messages (no stack traces or internal keys) alongside direct verified phone (`+91 96507 82439`) and WhatsApp links.

## 2. Confirmation Honesty (`InquiryConfirmation.jsx`)
- Rendered **strictly after** `submission.isSuccess` (real HTTP `2xx` + `{ success: true }`).
- Headline reads: **`"Your trip inquiry has been received."`** (never `"Booking Confirmed"`).
- Displays a Reference ID **only** if the backend response genuinely includes `referenceId`, `reference`, or `data.reference_id` (zero imaginary IDs generated client-side).
- States clearly: *"This is a quotation request, not a confirmed booking or payment receipt."*
- Next actions: Return to Homepage, Continue Exploring, Message Team on WhatsApp, optional Download Itinerary PDF, Send Another Inquiry.
