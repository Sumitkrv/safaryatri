// Centralized navigation configuration derived from live routes & travelCatalog.
// Contains ONLY real, mounted routes and verified catalog records.
// Unconfirmed social profiles & office locations remain omitted until verified by the owner.

import { ROUTES, buildExploreStateUrl, buildContactUrl, buildPackageDetailUrl, buildPlanTripUrl } from './routes.js';
import { packages } from '../data/packages.js';
import { travelCatalog } from '../data/travelCatalog.js';

export const LOGO_MARK_SRC = '/logo-mark.jpg';
export const LOGO_ALT = 'Safar Hamara Travel Agency emblem';

export const PRIMARY_NAV = Object.freeze([
  { id: 'home', label: 'Home', path: ROUTES.HOME },
  { id: 'destinations', label: 'Destinations', path: ROUTES.DESTINATIONS, dropdown: 'destinations' },
  { id: 'explore', label: 'Explore India', path: ROUTES.EXPLORE_INDIA },
  { id: 'packages', label: 'Tour Packages', path: ROUTES.PACKAGES, dropdown: 'packages' },
  { id: 'about', label: 'About', path: ROUTES.ABOUT },
  { id: 'contact', label: 'Contact', path: ROUTES.CONTACT },
]);

// Only regions that return >=1 real match on /destinations?region=...
export const DESTINATION_REGIONS = (() => {
  const counts = new Map();
  for (const d of travelCatalog.destinations) {
    counts.set(d.region, (counts.get(d.region) || 0) + 1);
  }
  const order = ['North India', 'South India', 'West India', 'East India', 'Islands'];
  return order
    .filter((region) => (counts.get(region) || 0) > 0)
    .map((region) => ({
      label: region,
      count: counts.get(region),
      to: `${ROUTES.DESTINATIONS}?region=${encodeURIComponent(region)}`,
    }));
})();

export const POPULAR_STATE_LINKS = [
  { label: 'Rajasthan', state: 'Rajasthan' },
  { label: 'Kerala', state: 'Kerala' },
  { label: 'Goa', state: 'Goa' },
  { label: 'Himachal Pradesh', state: 'Himachal Pradesh' },
  { label: 'Uttarakhand', state: 'Uttarakhand' },
  { label: 'Kashmir', state: 'Jammu & Kashmir' },
]
  .filter((item) => travelCatalog.statesByName.has(item.state))
  .map((item) => ({
    label: item.label,
    to: buildExploreStateUrl(item.state),
  }));

// Tour package dropdown items derived strictly from src/data/packages.js & live themes.
export const PACKAGE_TIER_LINKS = packages.map((pkg) => ({
  label: pkg.name,
  meta: `${pkg.destination} · ${pkg.durationText}`,
  to: buildPackageDetailUrl(pkg.slug),
}));

export const PACKAGE_THEME_LINKS = [...travelCatalog.themesBySlug.values()].map((theme) => ({
  label: theme.theme,
  to: buildContactUrl({ type: 'custom', themeSlug: theme.slug }),
}));

// Resolves a context-aware "Plan My Trip" link so city detail pages keep their context.
export function getPlanTripHref(pathname) {
  const cityMatch = pathname.match(/^\/destination\/([^/]+)$/);
  if (cityMatch) {
    const slug = decodeURIComponent(cityMatch[1]);
    if (travelCatalog.citiesBySlug.has(slug)) {
      return buildPlanTripUrl({ city: slug });
    }
  }
  const destMatch = pathname.match(/^\/destinations\/([^/]+)$/);
  if (destMatch) {
    const slug = decodeURIComponent(destMatch[1]);
    return buildPlanTripUrl({ destination: slug });
  }
  const pkgMatch = pathname.match(/^\/packages\/([^/]+)$/);
  if (pkgMatch) {
    const slug = decodeURIComponent(pkgMatch[1]);
    if (travelCatalog.packagesBySlug.has(slug)) {
      return buildPlanTripUrl({ packageSlug: slug });
    }
  }
  return ROUTES.PLAN_TRIP;
}

export function getNavActiveId(pathname) {
  if (pathname === ROUTES.HOME) return 'home';
  if (pathname === ROUTES.DESTINATIONS || pathname.startsWith('/destination/') || pathname === ROUTES.SEARCH) {
    return 'destinations';
  }
  if (pathname === ROUTES.EXPLORE_INDIA || pathname === ROUTES.PLAN_TRIP) return 'explore';
  if (pathname === ROUTES.PACKAGES || pathname.startsWith('/packages/')) return 'packages';
  if (pathname === ROUTES.ABOUT) return 'about';
  if (pathname === ROUTES.CONTACT || pathname === ROUTES.INQUIRY || pathname.startsWith('/inquiry/') || pathname === ROUTES.FAQS) {
    return 'contact';
  }
  return null;
}

export function getFooterSections() {
  return [
    {
      id: 'explore',
      title: 'Explore',
      links: [
        { label: 'Destinations', to: ROUTES.DESTINATIONS },
        { label: 'Explore India', to: ROUTES.EXPLORE_INDIA },
        { label: 'Tour Packages', to: ROUTES.PACKAGES },
        { label: 'Customize Your Trip', to: ROUTES.PLAN_TRIP },
      ],
    },
    {
      id: 'company',
      title: 'Company',
      links: [
        { label: 'About Us', to: ROUTES.ABOUT },
        { label: 'Contact Us', to: ROUTES.CONTACT },
        { label: 'FAQs', to: ROUTES.FAQS },
        { label: 'Photo Credits', to: ROUTES.PHOTO_CREDITS },
      ],
    },
    {
      id: 'support',
      title: 'Support',
      links: [
        { label: 'Booking Assistance', to: ROUTES.BOOKING_POLICY },
        { label: 'Travel Inquiries', to: buildContactUrl({ type: 'general' }) },
        { label: 'Customer Support', to: ROUTES.FAQS },
        { label: 'Search Destinations', to: ROUTES.SEARCH },
      ],
    },
    {
      id: 'legal',
      title: 'Legal',
      links: [
        { label: 'Privacy Policy', to: ROUTES.PRIVACY },
        { label: 'Terms and Conditions', to: ROUTES.TERMS },
        { label: 'Cancellation Policy', to: ROUTES.CANCELLATION_POLICY },
        { label: 'Refund Policy', to: ROUTES.REFUND_POLICY },
        { label: 'Cookie Policy', to: ROUTES.COOKIE_POLICY },
      ],
    },
  ];
}
