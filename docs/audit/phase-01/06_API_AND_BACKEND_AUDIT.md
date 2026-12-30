# 06. API and backend audit

## Status

**There is no backend.** No server code, serverless functions, database, authentication, admin area, stored leads, rate limiting or server-side validation.

## The one write integration: Web3Forms

`POST https://api.web3forms.com/submit`, called from the browser.

| Form | File | Encoding | Client validation | Loading state | Failure feedback | Duplicate guard |
|---|---|---|---|---|---|---|
| Explore India inquiry | `ExploreIndia.jsx` (about 520-570) | JSON | Required, email, 10 digits | Yes | Error toast | Yes (observed) |
| City page inquiry | `DestinationPage.jsx` (about 355-420) | JSON | Same | Has idle/loading/success/error states | Handled in code | Not separately tested |
| Contact | `Contact.jsx:132-161` | FormData | Effectively none | **No** | **None** | **No** (3 requests) |

- Payload of the Explore form was captured and checked: it was posted once with the selected places. Requests were aborted before leaving the machine.
- **Delivery is UNVERIFIED** (SH-FORM-01). Success screens were not exercised against a real response.
- The access key is public by design for this service but has no spam protection (SH-SEC-01).
- Personal data (name, email, phone, plans) goes to a third party with no privacy notice (SH-TRUST-05).

## Forms that do not send anything

| Form | Behaviour |
|---|---|
| Footer newsletter (`Footer.jsx:61-64`) | Shows success; sends nothing |
| Home newsletter (`Home.jsx:632`) | Does nothing |

## Other external services

| Service | Use | Status |
|---|---|---|
| Unsplash | Images, hotlinked | 15 URL variants return 404 |
| mixkit | Testimonial videos | All 4 return 403 |
| Google Fonts | Fonts | Loaded twice |
| wa.me, tel:, mailto: | Contact links | Link targets checked, not opened |

No payments, maps API, email service, WhatsApp API or analytics are present.

## Not applicable or not testable

CORS between own services, API status codes, server logs, data persistence and access control do not apply. Web3Forms account settings (recipient inbox, domain restriction, quota) were not accessible.

## Recommendation

For Phase 02, keep Web3Forms and fix the client: one shared form module with validation, states and context. Decide later whether leads need storage and follow-up tracking. Do not add a backend only to fix these defects.
