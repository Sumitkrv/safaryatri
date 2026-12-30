# 06. Package Inquiry & Booking Context Verification (Phase 16)

Date: 2026-12-29

## 1. Context Preservation Contract
Clicking **Request a Quote / Request Personalized Quote** from any `/packages/:slug` action routes to `/contact?type=package&package=<slug>[&flexible=1|&date=YYYY-MM-DD][&travelers=N][&group=...][&stay=...]`.

### Non-PII Safety Rule
`buildPackageInquiryUrl()` strictly allowlists non-PII trip preferences (`flexible`, ISO `date`, integer `travelers` `1–50`, enum `groupType`, enum `stay`). Customer names, emails, phones, and WhatsApp numbers are **never** placed in URLs.

### Verified End-to-End Field Mapping
| Source Field (`PackageInquiryPanel`) | URL Query Param | `resolveInquiry()` Property | `formatInquiryContextFields()` Email Field | Contact Form Prefill |
|---|---|---|---|---|
| Package slug | `package` | `packageId`, `canonicalPackageId`, `packageName`, `duration`, `destination` | `Package ID`, `Package Name`, `Package Duration` | `destination`, `budget` (`tripStyle`) |
| Flexible checkbox | `flexible=1` | `flexibleDates: true` | `Preferred Date: Flexible` | Appended in `message` |
| Start date picker | `date=YYYY-MM-DD` | `preferredDate` | `Preferred Date` | `consultationDate` |
| Travelers input (`1–50`) | `travelers=N` | `travelers` | `Travelers` | Appended in `message` |
| Group Type select | `group=...` | `groupType` | `Group Type` | Appended in `message` |
| Stay Preference select | `stay=...` | `stayPreference` | `Stay Preference` | Appended in `message` |

- **Unconfigured / Invalid Package IDs:** `resolveInquiry()` rejects any slug absent from `travelCatalog.packagesBySlug`, returning `{ type: 'general', unknown: true }`.
- **No Fake Submissions:** Inquiry delivery continues using the existing `submitInquiry()` backend service — no simulated confirmation or fake booking IDs were added.
