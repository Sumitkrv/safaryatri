# Phase 25 — 19. Admin User Manual (Staff Guide)

1. **Signing In:** Open `/admin/login` and enter your authorized work email & password created by the business administrator. *(Never share passwords or store them in spreadsheets.)*
2. **Leads CRM Tab:**
   - View live KPI totals (`Total`, `New`, `Follow-ups`, `Quotations`, `Active`, `Confirmed`, `Closed`).
   - Filter by reference ID, customer name/email/phone, status, or inquiry type.
   - Click **Manage** on any row to open the Lead Details panel.
3. **Managing a Lead:**
   - Use **Call / Email / WhatsApp** buttons for direct customer contact (10-digit Indian numbers automatically format with `91`).
   - Advance status using valid transition buttons (only `admin` role may select `BOOKING_CONFIRMED`).
   - Assign staff member and set `YYYY-MM-DD` follow-up date.
   - Add **Internal Notes** (private — never shown to customers).
   - Use **Send Verified Quotation** to record verified price, taxes, validity, inclusions, exclusions, payment terms, and cancellation terms. Honest email status (`PENDING`, `ACCEPTED`, `DELIVERED`, `FAILED`) appears under **Communication History**.
4. **Newsletter Tab:** Monitor `Total`, `Active`, and `Unsubscribed` counts, filter by email/status, and export CSV (`admin` role only).
5. **Comms Status Tab:** Check which email/WhatsApp/webhook integrations are configured (`Configured` vs `Pending`) and review outbox counts across all 7 states.
6. **Signing Out:** Always click **Sign Out** when finished to revoke your session on the server.
