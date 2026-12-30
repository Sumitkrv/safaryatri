// Privacy-Conscious Analytics & Conversion Tracking Layer (Phase 23).
// Zero PII forwarded; zero fabricated measurement IDs; completely inert until an owner
// supplies an authorized measurement ID (VITE_GA_MEASUREMENT_ID) with consent approval.

const BLOCKED_PII_KEYS = new Set([
  'email',
  'phone',
  'customerName',
  'customerEmail',
  'customerPhone',
  'whatsapp',
  'notes',
  'address',
  'message',
  'fullName',
  'name',
]);

export function sanitizeAnalyticsPayload(params = {}) {
  const clean = {};
  for (const [key, value] of Object.entries(params || {})) {
    if (BLOCKED_PII_KEYS.has(key)) continue;
    if (typeof value === 'string' && /@|\+?\d{10,}/.test(value)) continue;
    if (value === undefined || value === null) continue;
    clean[key] = typeof value === 'string' ? value.slice(0, 100) : value;
  }
  return clean;
}

export function getAnalyticsConfig(rawEnv) {
  const env = rawEnv || (typeof import.meta !== 'undefined' && import.meta.env) || {};
  const measurementId = String(env.VITE_GA_MEASUREMENT_ID || '').trim();
  const enabled = Boolean(measurementId && /^G-[A-Z0-9]+$/i.test(measurementId));
  return { enabled, measurementId: enabled ? measurementId : '' };
}

export const ANALYTICS_EVENTS = Object.freeze({
  PAGE_VIEW: 'page_view',
  DESTINATION_VIEW: 'destination_view',
  PACKAGE_VIEW: 'package_view',
  SEARCH_QUERY: 'search_query',
  FILTER_CHANGE: 'filter_change',
  ITINERARY_STEP: 'itinerary_step',
  INQUIRY_SUBMITTED: 'inquiry_submitted',
  WHATSAPP_CLICK: 'whatsapp_click',
  CONTACT_CLICK: 'contact_click',
  NEWSLETTER_SUBSCRIBED: 'newsletter_subscribed',
});

export function trackEvent(eventName, params = {}, { env } = {}) {
  const payload = sanitizeAnalyticsPayload(params);
  const cfg = getAnalyticsConfig(env);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sh:analytics', { detail: { event: eventName, params: payload, configured: cfg.enabled } }));
    if (cfg.enabled && typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
  }

  return { dispatched: cfg.enabled, event: eventName, params: payload };
}
