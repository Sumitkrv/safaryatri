# 04. Unified Inquiry Data Contract (Phase 17)

Date: 2026-12-29 · Builder: `buildUnifiedInquiryPayload()` in [inquiryContract.js](file:///Users/sumitthakur/Desktop/SafarHamaraTravel/src/domain/inquiryContract.js)

```json
{
  "inquiryType": "general | destination | package | custom | consultation",
  "packageId": "string | null",
  "destinationIds": ["string"],
  "regionIds": ["string"],
  "cityIds": ["string"],
  "attractionIds": ["string"],
  "customItinerary": { "title": "string", "days": [{ "dayNumber": 1, "attractionIds": [], "stops": [], "notes": "" }] },
  "travelDates": { "startDate": "YYYY-MM-DD | null", "endDate": "YYYY-MM-DD | null", "approxMonth": "YYYY-MM | null" },
  "flexibleDates": true,
  "duration": "string | null",
  "travelers": { "adults": 2, "children": 0, "total": 2, "groupType": "Couple | Family | Friends / Group | Solo" },
  "accommodationPreferences": { "category": "string", "roomsNote": "string | null" },
  "transportPreferences": { "vehicle": "string", "pickupLocation": "string | null" },
  "budgetPreference": { "mode": "assist | flexible | total | per-person", "currency": "INR", "amount": "string | null" },
  "specialRequirements": { "mealPreference": "string | null", "guideRequired": "Yes | No", "accessibility": "string | null", "notes": "string | null" },
  "customerName": "string",
  "customerPhone": "string",
  "customerEmail": "string",
  "customerWhatsApp": "string | null",
  "departureCity": "string | null",
  "preferredContactMethod": "WhatsApp | Phone Call | Email",
  "sourcePage": "string",
  "consentAccepted": true,
  "pricingBasis": "quotation_required"
}
```

- **No client-authoritative prices:** `pricingBasis` is always `'quotation_required'`. Client-entered `budgetPreference` is strictly the customer's target preference.
- **No sensitive identity docs:** Passport numbers, Aadhaar/PAN, or payment card fields are intentionally omitted from both UI and payload.
