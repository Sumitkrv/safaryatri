# Phase 23 — 11. Analytics & Conversion Tracking

**Module:** `src/services/analyticsService.js`  
**Current Configuration Status:** **Inert / Unconfigured** (zero tracking IDs fabricated, zero third-party cookies loaded).

## Capabilities Built

- **`ANALYTICS_EVENTS` taxonomy:** `page_view`, `destination_view`, `package_view`, `search_query`, `filter_change`, `itinerary_step`, `inquiry_submitted`, `whatsapp_click`, `contact_click`, `newsletter_subscribed`.
- **Privacy Firewall (`sanitizeAnalyticsPayload`):** Automatically drops `email`, `phone`, `customerName`, `customerEmail`, `customerPhone`, `whatsapp`, `notes`, `address`, `message`, `fullName`, `name`, plus any string containing `@` or `10+` consecutive digits.
- **Configuration Gate (`getAnalyticsConfig`):** Only activates if owner sets a valid `VITE_GA_MEASUREMENT_ID` (`G-...`) **and** loads a consent-gated `gtag` script.
- **Local Verification Event:** Always emits `CustomEvent('sh:analytics')` on `window` for safe testing without external data leakage.

## Owner Next Steps

1. Decide whether privacy-first analytics (e.g., Plausible, Vercel Web Analytics, or consent-gated GA4) is desired.
2. Update `/cookie-policy` and add consent banner if introducing optional tracking cookies.
3. Fire `ANALYTICS_EVENTS.INQUIRY_SUBMITTED` strictly inside backend-confirmed success callbacks (never on button click!).
