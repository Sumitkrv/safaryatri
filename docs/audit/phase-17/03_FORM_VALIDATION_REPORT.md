# 03. Form Validation Report (Phase 17)

Date: 2026-12-29 · Shared modules: [validation.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/utils/validation.js) + [inquiryContract.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/domain/inquiryContract.js)

| Rule / Field | Validation Behavior | Invalid Example Tested | Result |
|---|---|---|---|
| `inquiryType` | Allowlist of 5 canonical types | `'toString'`, unknown | Rejected / guarded |
| `packageId` (type=`package`) | Required & catalog-verified | `''`, `'nope'` | Rejected / Not Found |
| `destination` (type=`destination`) | Required, max `160` chars | `''` | Rejected |
| `destination` (`custom`) | Required unless `attractionIds.length > 0` | both empty | Rejected |
| `startDate` / `endDate` | Local ISO date, rejects past dates, `end >= start`, max +2y | `'2020-01-01'`, reversed range | Rejected |
| `adults` / `children` | Integers: `adults >= 1`, `children >= 0`, total `<= 50` | `0` adults, `-1` child, `55` total | Rejected |
| `budgetAmount` | Required positive finite INR only for `total` / `per-person` | `''`, `'-500'`, `'abc'` | Rejected |
| `customerName` | Unicode letters + spaces/dots/apostrophes/hyphens, max `60` | `'12345'` | Rejected |
| `customerPhone` | Indian 10-digit (`+91`/`91`/`0` optional) or international `+<cc>`, rejects repeated digits | **`'abc'`**, `'9999999999'`, `'12345'` | **Rejected** |
| `customerWhatsApp` | Optional; if entered, same strict phone validation | `'invalid'` | Rejected |
| `customerEmail` | RFC-style email format, max `254` chars | `'not-an-email'` | Rejected |
| `consent` | Explicit checkbox acknowledging inquiry ≠ booking | `false` | Rejected |
| Atomic Step 5 submit | Re-validates Steps 1–4 before calling `submitInquiry()` | Manipulated step jump | Routes back to earliest invalid step & focuses field |

- **Server-side note:** Web3Forms provides basic email/key checks; full server-side schema validation belongs in Phase 18 backend API (documented in `10_PHASE_18_BACKEND_REQUIREMENTS.md`).
