# 04. Pricing, Quotation, Inclusions & Exclusions Report (Phase 16)

Date: 2026-12-29

## 1. Pricing Honesty Verification
- **Configured verified prices in catalog:** `0 / 10` packages contain verified numeric commercial fares.
- **Displayed status on every `/packages/:slug`:** **`Request Personalized Quote`** (`pricing.verified = false`, `pricing.amount = null`).
- **Prohibited patterns verified absent (automated in `tests/package-detail.test.js`):** Zero fake INR/USD prices, strikethrough original prices, percentage discounts, countdown timers, scarcity counters, or fake confirmed booking statuses.
- **Clear distinction:** Every hero, sidebar, quotation card, PDF, and mobile bar explicitly frames actions as **inquiry / quotation requests**, never completed reservations.

## 2. Inclusions, Logistics & Consistency Matrix
Derived from the exact same `resolveMealPlan`, `resolveFlightStatus`, and `resolveTransferStatus` helpers used by `/packages` cards and side-by-side comparison (`src/domain/packageDiscovery.js`), ensuring **zero drift**:

| Package | Meal Plan | Flights | Transfers | Inclusions Count | Owner Audit Notice |
|---|---|---|---|---:|---|
| `silver-getaway` | `Daily Breakfast` | Not included / optional add-on | Shared airport transfers | `5` | Legacy inclusion `"Standard Travel Insurance"` flagged for owner confirmation |
| `gold-experience` | `All Meals Included` | Included (confirm class on quote) | Private transfers included | `6` | None |
| `platinum-journey` | `Confirm on quotation (custom dining)` | Included (confirm class on quote) | Private transfers included | `7` | Premium scope (`helicopter`, `butler`, `unlimited`) flagged for confirmation on quote |
| `kerala-backwater-bliss` | `All Meals Included` | Not specified | Not specified | `5` | None |
| `royal-rajasthan-circuit` | Not specified | Not specified | Transfers included | `5` | None |
| `goa-beach-escape` | Not specified | Not specified | Transfers included | `5` | None |
| `himalayan-adventure-trek` | Not specified | Not specified | Not specified | `0` | Owner to supply inclusions/exclusions |
| `kashmir-valley-tour` | Not specified | Not specified | Not specified | `0` | Owner to supply inclusions/exclusions |
| `varanasi-spiritual-journey` | Not specified | Not specified | Not specified | `0` | Owner to supply inclusions/exclusions |
| `kerala-backwater-luxury-escape` | Not specified | Not specified | Not specified | `0` | Owner to supply inclusions/exclusions |

## 3. Exclusions Handling
Because `packages.js` currently leaves `exclusions: []` on all 10 records, the visually distinct Terracotta **Exclusions / Confirm on Quote** panel states standard transparent non-inclusion disclosures (personal expenses, gratuities, optional activities, entry fees unless confirmed in writing, taxes, unconfigured flights/rail, and any items not listed under Configured Inclusions) — zero invented refund windows, visa guarantees, or cancellation percentages.
