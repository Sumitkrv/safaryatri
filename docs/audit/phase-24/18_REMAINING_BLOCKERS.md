# Phase 24 — 18. Remaining Blockers & Launch Dependencies

**Application Code Readiness:** Safe locally; **NOT ready for final commercial production launch** until the external owner/legal items below are cleared:

1. **Database & Runtime (`P0` launch blocker):** Provision managed PostgreSQL (`DATABASE_URL`), install `pg` adapter (`npm install pg`), run migrations, set `ADMIN_SESSION_SECRET` (`32+` random bytes), `ALLOWED_ORIGINS`, and `VITE_API_MODE=same-origin` on Vercel.
2. **Owner Business Verification (`P1`):** Confirm `+91 96507 82439`, email spelling (`safarhumara05@gmail.com`), legal entity name/GSTIN, physical office address (or service-area status), operating hours, and official social URLs.
3. **Legal Approval (`P1`):** Sign off on all 6 draft policy pages (`/privacy-policy`, `/terms-of-service`, `/booking-policy`, `/cancellation-policy`, `/refund-policy`, `/cookie-policy`) before removing Draft banners and flipping `noindex, follow` → `index, follow`.
4. **Live Messaging Providers (`P2`):** Configure Resend (`RESEND_API_KEY`, verified domain SPF/DKIM/DMARC, webhook secret) and optional Meta WhatsApp Cloud API credentials; perform one controlled internal inbox test.
5. **Search Console & Optional Analytics (`P2`):** Verify GSC property, submit `sitemap.xml`, run Rich Results Test; optionally configure consent-gated analytics.
6. **Non-Blocking Cleanup (`P3`):** Archive unimported `PartnerLogos.jsx` and legacy unrendered `rating`/`testimonials`/`travelersBooked` fields in `packages.js`/`featuredDestinations.js`; optionally regenerate 3 bespoke `/about` images once `image-generator` 429 quota resets; consider prerendering/Edge OG injection for non-JS scrapers.
