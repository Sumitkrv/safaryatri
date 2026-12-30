# Phase 20 — 07. Business Information Verification

**Central Config File:** `src/config/business.js`

| Field | Current Value in Code | Source / Verification State | Owner Action Needed |
| :--- | :--- | :--- | :--- |
| Display Brand Name | `Safar Hamara Travel Agency` / `Safar Hamara` | Project-wide established brand | Confirm exact branding |
| Legal Registered Name | `null` | Unverified — intentionally omitted | Provide registered legal name |
| Registration / GST Number | `null` | Unverified — intentionally omitted | Provide if publishing publicly |
| Primary Phone | `+91 96507 82439` (`+919650782439`) | Centralized in `business.js` (zero competing placeholder numbers in `src/`) | Owner confirmation required |
| WhatsApp Number | `+91 96507 82439` (`wa.me/919650782439`) | Same centralized source | Owner confirmation required |
| Customer Email | `safarhumara05@gmail.com` | Centralized in `business.js` | **Confirm `humara` vs `Hamara` spelling** & consider custom domain email |
| Website URL | `https://safar-hamara-travel.vercel.app` | Live Vercel deployment URL | Update if custom domain attached |
| Verified Office Addresses | `[]` | Unverified — omitted from `/contact`, `/about`, and footer | Provide physical office address (or mark online-only) |
| Operating Hours | `null` | Unverified — omitted from UI | Provide real business hours & time zone |
| Response Expectation | `Our team aims to respond within 24 hours.` | Conservative target across site & FAQs | Confirm realistic SLA |
| Social Profiles (IG/FB/X/YT) | All `null` (only WhatsApp populated) | Unverified — omitted from footer | Provide official URLs only |
| Privacy Notice URL | `null` (new draft live at `/privacy-policy`) | Draft pending legal review | Confirm post-review URL |
| Terms URL | `null` (new draft live at `/terms-of-service`) | Draft pending legal review | Confirm post-review URL |
