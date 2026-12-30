# Phase 20 — 06. Legal Policy Review Checklist

**Registry File:** `src/data/legalPolicies.js`  
**Shared Renderer:** `src/pages/LegalPolicyPage.jsx`  
**Last Updated Stamp:** `2026-12-29`  
**Approval Status Across All 6 Policies:** `draft_pending_review` (**NOT legally approved**)

---

## 1. Published Draft Pages Inventory

| Route | Document | Matches Actual Code Behavior? | Requires Legal / Owner Approval? |
| :--- | :--- | :--- | :--- |
| `/privacy-policy` | Privacy Policy | Yes — accurately covers inquiry form, optional newsletter, Web3Forms vs backend API, Resend/WhatsApp adapters, `/admin` HttpOnly auth, zero ad trackers | **YES** |
| `/terms-of-service` | Terms and Conditions | Yes — informational guide scope, inquiry ≠ booking, Wikimedia photo credits, acceptable use | **YES** |
| `/booking-policy` | Booking Policy | Yes — 7 distinct stages from inquiry to confirmation, zero online payment collection | **YES** |
| `/cancellation-policy` | Cancellation Policy | Yes — free inquiry withdrawal; zero invented flat cancellation fees or windows | **YES** |
| `/refund-policy` | Refund Policy | Yes — zero online payments; zero invented refund percentages or payout day counts | **YES** |
| `/cookie-policy` | Cookie & Storage Policy | Yes — exact keys verified against `STORAGE_KEYS` (`sh_favorites`, `sh_itinerary_draft`, `sh_selected_places`) + `sh_admin_session` cookie | Review before adding analytics |

---

## 2. Mandatory Legal Review Checklist Before Removing Draft Banners

- [ ] Insert registered legal entity name, corporate structure / registration number (GSTIN, Udyam, or incorporation details if applicable)
- [ ] Insert verified registered business address & correspondence address
- [ ] Name a Grievance Officer / Privacy Contact with official email and statutory response SLA (review against India's DPDP Act, 2023 obligations where applicable)
- [ ] Finalize concrete data retention & deletion timelines for inquiries, quotations, and newsletter records
- [ ] Define governing law, court jurisdiction, dispute resolution, and limitation of liability clauses
- [ ] Approve exact booking advance percentages, balance deadlines, accepted payment methods, and GST/invoice disclosure
- [ ] Approve exact cancellation fee slabs, notice windows, peak-season blackout exceptions, and force majeure wording
- [ ] Approve exact refund eligibility formula, payout method, and business-day processing timeline
- [ ] Review cross-border processing disclosures if Resend, Vercel, or PostgreSQL hosts operate outside India
- [ ] Update `POLICY_LAST_UPDATED` and switch `approvalStatus` only after signed owner + legal counsel sign-off
