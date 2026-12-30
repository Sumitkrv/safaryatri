# 03. API Integration Matrix

## 1. Summary

The repository currently has **no owned backend server, database, or serverless API routes**. The only live write integration is the browser-side POST to Web3Forms. In Phase 03, network access was centralized behind `src/services/httpClient.js` and `src/services/inquiryService.js` without fabricating any backend endpoints or dummy success responses.

## 2. Active External Integrations

| Integration | Endpoint | Method | Auth | Request Payload | Response Handling | Timeout / Cancellation | Status |
|---|---|---|---|---|---|---|---|
| Web3Forms Inquiry Submission | `ENV.web3formsEndpoint` (default `https://api.web3forms.com/submit`) | `POST` | Public `access_key` (`VITE_WEB3FORMS_ACCESS_KEY`) | JSON with `access_key`, `subject`, `name`, `email`, inquiry fields, canonical IDs | Resolves **only** on HTTP `2xx` **and** `data?.success === true`; otherwise throws `AppError` | Default `20000ms` (`VITE_API_TIMEOUT_MS`), supports external `AbortSignal` chaining | Active in code; **live email delivery still unverified (`SH-FORM-01`)** |
| WhatsApp Deep Link | `https://wa.me/919650782439` | External `GET` link | None | Optional URL-encoded `text` | Opens user's WhatsApp client | N/A | Configured via `whatsappHref()` |
| Telephone Link | `tel:+919650782439` | Protocol link | None | None | Opens device dialer | N/A | Configured via `telHref` |
| Email Link | `mailto:safarhumara05@gmail.com` | Protocol link | None | None | Opens email client | N/A | Configured via `mailHref` |
| Unsplash Images | `https://images.unsplash.com/...` | `GET` | None | Query params (`q`, `w`, `auto=format&fit=crop`) | Wrapped in `SafeImage` fallback panel | Browser default | Hotlinked; owner licensing review pending |
| Google Fonts | `https://fonts.googleapis.com` | `GET` | None | Font families (`Inter`, `Outfit`) | Browser stylesheet | Browser default | Loaded twice (`index.html` + `src/index.css`) — tracked for Phase 04 |

## 3. Centralized Service Layer (`src/services/`)

### `httpClient.js`
- Single `fetch` wrapper for all JSON/text API calls.
- Supports `baseUrl` (throws `CONFIG_ERROR` for relative URLs when `VITE_API_BASE_URL` is unset — never silently hits the wrong origin).
- Chains external `AbortSignal` with internal timeout `AbortController`.
- Normalizes failures into `AppError` codes: `CONFIG_ERROR`, `ABORTED`, `TIMEOUT_ERROR`, `NETWORK_ERROR`, `API_ERROR` (4xx), `SERVER_ERROR` (5xx).
- Supports optional `getAuthHeaders()` hook for future authenticated admin/CRM endpoints without hardcoding tokens.
- Never logs headers, payloads, or access keys.

### `inquiryService.js`
- Real Web3Forms adapter using `httpClient.js` + `requireConfigValue()`.
- Exposes `getInquiryErrorMessage(error)` returning distinct customer-safe copy for timeout, offline/network, config, and server failures (always providing the verified phone number).
- Duplicate submissions prevented synchronously in UI by `useAsyncStatus` `inFlightRef`.

### `storageService.js`
- Allowlisted non-PII storage keys only (`safaryatri_wishlist`, `safaryatri_package_wishlist`, `safarhamara_trip_selection_v1`).
- Throws if a caller attempts to write any unapproved key (prevents accidental PII persistence).
- Handles SSR/Node, private browsing exceptions, corrupted JSON, and shape validation failures.

## 4. Missing Backend Integrations (Documented Contracts Only — NOT Implemented)

No fake endpoints or mocked success handlers were created. The following require a real server/backend (e.g., Vercel Serverless Functions + database/CRM) in a future backend phase:

| Future Capability | Proposed Contract | Required Server-Side Responsibilities |
|---|---|---|
| Lead Persistence & CRM | `POST /api/inquiries`, `GET /api/admin/inquiries` | Server-side schema validation, database storage, idempotency key, rate limiting, Turnstile/hCaptcha verification, audit log, admin auth |
| Email Notifications | Server-triggered via SMTP / Resend / Postmark | Send agency alert + customer acknowledgment with lead reference ID; never expose API keys to browser |
| WhatsApp Business API | Server-triggered webhook / Meta Cloud API | Template messages, delivery receipts, opt-in tracking |
| Newsletter Sign-up | `POST /api/newsletter/subscribe` | Double opt-in, unsubscribe token, privacy consent storage |
| Live Package Availability & Pricing | `GET /api/packages`, `GET /api/packages/:slug` | Authoritative INR pricing, tax breakdown, seasonal dates, seat inventory |
| Admin Content Management | Protected `/api/admin/*` | RBAC authentication, HttpOnly Secure cookies, CSRF protection, CRUD for states/cities/attractions/packages/media |
| Destination / Attraction Media Hosting | Object storage / CDN | Licensed first-party image delivery, responsive `srcset`, WebP/AVIF |

## 5. Verification Status

- Unit-tested (`tests/architecture.test.js` & `tests/inquiry.test.js`): HTTP 2xx success, HTTP 2xx `{ success: false }`, HTTP 400, HTTP 500/503, malformed HTML response, network `TypeError`, timeout `AbortError`, unconfigured relative URL, missing `VITE_WEB3FORMS_ACCESS_KEY`.
- **Not verified:** Real Web3Forms inbox delivery (requires owner authorization or dedicated test key — `SH-FORM-01`).
