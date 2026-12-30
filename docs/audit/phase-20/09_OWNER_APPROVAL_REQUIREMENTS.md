# Phase 20 — 09. Owner Approval Requirements

All items below are intentionally left unpopulated, marked as **Draft**, or flagged for approval so Safar Hamara publishes zero inaccurate business, legal, or commercial claims.

---

## 1. Business Identity & Operations (High Priority)

1. Confirm official phone/WhatsApp number: **`+91 96507 82439`**
2. Confirm email spelling: **`safarhumara05@gmail.com`** (and confirm whether a custom domain sender like `bookings@<domain>` will replace Gmail for transactional email)
3. Supply legal entity name, registration details (e.g., GSTIN/incorporation if applicable)
4. Supply verified physical office address (to enable optional OpenStreetMap directions link on `/contact`) — or confirm the agency operates remotely/by appointment
5. Supply actual operating hours & days (e.g., Mon–Sat, 10:00–19:00 IST)
6. Supply official verified social media URLs (Instagram, Facebook, YouTube, X/Twitter)

---

## 2. Brand Content & Credibility (Medium Priority)

1. Supply approved founding story details (year, founders, history) if desired on `/about`
2. Supply real team photographs and bios with employee consent (stock portraits are strictly prohibited)
3. Supply genuine verified customer testimonials (with written permission) to publish a reviews section
4. Decide whether to archive/delete unused `src/components/PartnerLogos.jsx` and legacy unrendered `rating`/`testimonials`/`travelersBooked` fields in `src/data/packages.js` and `src/data/featuredDestinations.js`
5. Optionally approve regenerating 3 bespoke About Us editorial images once `image-generator` HTTP 429 quota resets

---

## 3. Legal & Commercial Policies (Mandatory Before Removing Draft Banners)

1. Legal review of `/privacy-policy`, `/terms-of-service`, and `/cookie-policy` (including Grievance Officer, retention period, jurisdiction, liability clauses)
2. Written approval of `/booking-policy` (advance deposit %, balance schedule, accepted payment modes, tax/GST disclosures)
3. Written approval of `/cancellation-policy` (notice windows, fee slabs, peak-season exceptions, force majeure)
4. Written approval of `/refund-policy` (eligibility formula, payout method, processing days)

---

## 4. Infrastructure Prerequisites Carried From Phases 18–19

1. Provision PostgreSQL (`DATABASE_URL`), `ADMIN_SESSION_SECRET`, and `ALLOWED_ORIGINS` for live CRM persistence
2. Provision Resend (`RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL`, domain SPF/DKIM/DMARC, webhook secret) for live email delivery
3. Optional: Meta WhatsApp Cloud API credentials for automated template messages
