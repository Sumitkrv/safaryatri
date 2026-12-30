# 06. Booking & Inquiry Data Contract

Implemented in `src/domain/inquiryContract.js` and integrated with `src/data/inquiryContext.js`, `src/pages/Contact.jsx`, `src/pages/ExploreIndia.jsx`, and `src/pages/DestinationPage.jsx`.

## 1. Supported Inquiry Types

| Type Key | Display Label | Entry Route | Context Lookup | Trip Style Required? | Attraction Selection Required? |
|---|---|---|---|---|---|
| `general` | `General` | `/contact?type=general` or `/contact` | None | Yes | No |
| `destination` | `Destination` | `/contact?type=destination&destination=<slug>` | `travelCatalog` (destinations, states, cities) | Yes | No |
| `package` | `Package` | `/contact?type=package&package=<slug>` | `travelCatalog.packagesBySlug` | **No (optional)** | **No** |
| `custom` | `Custom trip` | `/contact?type=custom&theme=<slug>` or attraction builder | `travelCatalog.themesBySlug` or `useTripSelection` | Yes on Contact; N/A on attraction builder | Only when `mode === 'attraction-itinerary'` |

All URL parameters are validated strictly against `travelCatalog` `Map` indexes. Unknown IDs, `__proto__`, `toString`, or HTML/script payloads fall back safely to `general` with `unknown: true` and are never echoed back or sent as product names.

## 2. Logical Payload Shape

```js
// Standard Contact Inquiry (general | destination | package | custom-theme)
{
  inquiryType: 'general' | 'destination' | 'package' | 'custom',
  packageId?: string,          // required when inquiryType === 'package'
  destinationId?: string,
  stateId?: string,
  cityId?: string,
  theme?: string,
  destination: string,         // required
  budget: string,              // trip style; optional for 'package'
  category: string,
  message: string,             // required, <= 2000 chars
  consultationDate: string,    // required ISO date, today..+2 years
  consultationTimeSlot: string,
  contactMethod: 'WhatsApp' | 'Call' | 'Email',
  customer: {
    firstName: string,         // letters/marks/spaces/.'’-, <= 60 chars
    lastName: string,
    email: string,             // <= 254 chars, valid format
    phone: string,             // valid IN mobile or +country code, no repeated digits
  }
}

// Attraction-Based Itinerary Inquiry (ExploreIndia & DestinationPage)
{
  inquiryType: 'custom',
  mode: 'attraction-itinerary',
  selectedAttractionIds: string[], // >= 1 canonical attr:<state>:<city>:<place> IDs
  selectedStateIds: string[],
  selectedCityIds: string[],
  trip: {
    days: string,              // required
    travelers: string,         // required
    vehicle: string,           // required
    travelDate: string,        // optional ISO date, today..+2 years
    hotelRequired: 'Yes' | 'No',
    guideRequired: 'Yes' | 'No',
    pickupLocation: string,    // required, <= 200 chars
    specialRequirements: string // optional, <= 2000 chars
  },
  customer: {
    name: string,              // required, <= 60 chars
    phone: string,             // required
    whatsapp: string,          // optional, validated when present
    email: string,             // required
    city: string               // required, <= 80 chars
  }
}
```

## 3. Outbound Web3Forms Fields (Backward Compatible)

All Phase 02 human-readable email fields are preserved verbatim so existing inbox readers experience zero disruption. Phase 03 adds canonical ID fields for future backend/CRM ingestion:

- **Contact form:** `subject`, `name`, `email`, `phone`, `category`, `destination`, `budget`, `message`, `consultationDate`, `consultationTimeSlot`, `contactMethod`, plus `Inquiry Type`, `Package ID`, `Package Name`, `Package Duration`, `Destination ID`, `State`, `City`, `Theme` (omitted when empty).
- **Explore India (multi-city):** `Inquiry Type: "Attraction itinerary"`, `Destination(s)`, `State(s)`, `Selected Attractions` (`"City Palace (Jaipur), City Palace (Udaipur)"`), **new** `Selected Attraction IDs`.
- **City page (single-city):** `Inquiry Type: "Destination itinerary"`, `Destination`, `State`, **new** `City ID`, **new** `State ID`, `Selected Attractions`, **new** `Selected Attraction IDs`.

## 4. Planned Backend Enhancements (Required Later)

Because Web3Forms is a static email relay with no database:
- Add server-side repetition of `validateInquiryContract()` (never trust browser validation alone).
- Add idempotency keys (`clientRequestId`) to deduplicate retried submissions on unstable mobile networks.
- Add server-side captcha / honeypot / IP rate limiting (`SH-SEC-01`).
- Record persistent lead ID, timestamps, status workflow (`new` → `contacted` → `quoted` → `confirmed` → `closed`), and consent flag.
- Capture explicit optional `budgetPreference` if the business introduces pricing tiers (currently omitted/repurposed as Trip Style in UI so no misleading price values are shown).
- Notify whoever monitors `safarhumara05@gmail.com` about the new `City ID`, `State ID`, and `Selected Attraction IDs` fields.
