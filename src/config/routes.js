// Canonical application routes and URL builders.
// Preserves every existing live route while defining planned SEO route patterns
// for later phases (do NOT mount unfinished planned pages publicly).

export const ROUTES = Object.freeze({
  HOME: '/',
  DESTINATIONS: '/destinations',
  DESTINATION_LIST_ITEM: '/destinations/:slug',
  EXPLORE_INDIA: '/explore-india',
  PLAN_TRIP: '/plan-your-trip',
  INQUIRY: '/inquiry',
  INQUIRY_PACKAGE: '/inquiry/package/:slug',
  INQUIRY_DESTINATION: '/inquiry/destination/:slug',
  PACKAGES: '/packages',
  PACKAGE_DETAIL: '/packages/:slug',
  ABOUT: '/about',
  CONTACT: '/contact',
  FAQS: '/faqs',
  PRIVACY: '/privacy-policy',
  TERMS: '/terms-of-service',
  BOOKING_POLICY: '/booking-policy',
  CANCELLATION_POLICY: '/cancellation-policy',
  REFUND_POLICY: '/refund-policy',
  COOKIE_POLICY: '/cookie-policy',
  DESTINATION_DETAIL: '/destination/:slug',
  SEARCH: '/search',
  PHOTO_CREDITS: '/photo-credits',
  ADMIN: '/admin',
  ADMIN_LOGIN: '/admin/login',
});

// Architectural proposal for later phases (not yet mounted as live routes).
export const PLANNED_ROUTES = Object.freeze({
  EXPLORE_STATE: '/explore-india/:stateSlug',
  EXPLORE_CITY: '/explore-india/:stateSlug/:citySlug',
});

export function buildPackageDetailUrl(slug) {
  const safeSlug = encodeURIComponent(String(slug || '').trim());
  return `${ROUTES.PACKAGES}/${safeSlug}`;
}

export function buildInquiryUrl({ type = 'general', packageSlug = '', destinationSlug = '', themeSlug = '', prefs = {} } = {}) {
  const params = new URLSearchParams();
  if (prefs.flexible === true) params.set('flexible', '1');
  else if (prefs.date && /^\d{4}-\d{2}-\d{2}$/.test(prefs.date)) params.set('date', prefs.date);
  const travelers = Number(prefs.travelers);
  if (Number.isInteger(travelers) && travelers >= 1 && travelers <= 50) {
    params.set('travelers', String(travelers));
  }
  if (prefs.groupType && ['Solo', 'Couple', 'Family', 'Friends / Group'].includes(prefs.groupType)) {
    params.set('group', prefs.groupType);
  }
  if (prefs.stay && typeof prefs.stay === 'string') params.set('stay', prefs.stay.slice(0, 60));

  if (type === 'package' && packageSlug) {
    const qs = params.toString();
    return `${ROUTES.INQUIRY}/package/${encodeURIComponent(String(packageSlug).trim())}${qs ? `?${qs}` : ''}`;
  }
  if (type === 'destination' && destinationSlug) {
    const qs = params.toString();
    return `${ROUTES.INQUIRY}/destination/${encodeURIComponent(String(destinationSlug).trim())}${qs ? `?${qs}` : ''}`;
  }
  params.set('type', type);
  if (type === 'custom' && themeSlug) params.set('theme', themeSlug);
  return `${ROUTES.INQUIRY}?${params.toString()}`;
}

export function buildPlanTripUrl({ state = '', city = '', destination = '', packageSlug = '' } = {}) {
  const params = new URLSearchParams();
  if (state) params.set('state', state);
  if (city) params.set('city', city);
  if (destination) params.set('destination', destination);
  if (packageSlug) params.set('package', packageSlug);
  const qs = params.toString();
  return `${ROUTES.PLAN_TRIP}${qs ? `?${qs}` : ''}`;
}

export function buildExploreStateUrl(stateName) {
  if (!stateName) return ROUTES.EXPLORE_INDIA;
  return `${ROUTES.EXPLORE_INDIA}?state=${encodeURIComponent(stateName)}`;
}

export function buildDestinationPageUrl(slug) {
  const safeSlug = encodeURIComponent(String(slug || '').trim());
  return `${ROUTES.DESTINATIONS}/${safeSlug}`;
}

export function buildDestinationDetailUrl(slug, { date = '', guests = '' } = {}) {
  const safeSlug = encodeURIComponent(String(slug || '').trim());
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (guests) params.set('guests', guests);
  const qs = params.toString();
  return `/destination/${safeSlug}${qs ? `?${qs}` : ''}`;
}

export function buildSearchUrl({ destination = '', date = '', guests = '' } = {}) {
  const params = new URLSearchParams();
  if (destination && destination.trim()) params.set('destination', destination.trim());
  if (date) params.set('date', date);
  if (guests) params.set('guests', guests);
  const qs = params.toString();
  return `${ROUTES.SEARCH}${qs ? `?${qs}` : ''}`;
}

export function buildContactUrl({ type = 'general', packageSlug = '', destinationSlug = '', themeSlug = '' } = {}) {
  const params = new URLSearchParams();
  params.set('type', type);
  if (type === 'package' && packageSlug) params.set('package', packageSlug);
  if (type === 'destination' && destinationSlug) params.set('destination', destinationSlug);
  if (type === 'custom' && themeSlug) params.set('theme', themeSlug);
  return `${ROUTES.CONTACT}?${params.toString()}`;
}
