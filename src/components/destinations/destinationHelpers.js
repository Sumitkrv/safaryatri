// Helpers and canonical configuration for /destinations (Phase 09).
// Derived strictly from featuredDestinations, travelCatalog, and live routes.

import destinations from '../../data/featuredDestinations.js';
import { BANNER_IMAGE_MAP } from '../../data/imageManifest.js';
import { travelCatalog } from '../../data/travelCatalog.js';
import { slugify } from '../../data/inquiryContext.js';
import { buildContactUrl, buildDestinationPageUrl } from '../../config/routes.js';

export function getDestinationExploreHref(dest) {
  return buildDestinationPageUrl(slugify(dest.name));
}

export function getDestinationExploreLabel() {
  return 'Explore Destination';
}

export function getDestinationInquiryHref(dest) {
  return buildContactUrl({ type: 'destination', destinationSlug: slugify(dest.name) });
}

const REGION_ORDER = ['North India', 'West India', 'South India', 'East India', 'Islands'];

export const REGION_OPTIONS = [
  'All',
  ...REGION_ORDER.filter((r) => destinations.some((d) => d.region === r)),
];

export const STYLE_OPTIONS = (() => {
  const counts = new Map();
  for (const d of destinations) {
    counts.set(d.tag, (counts.get(d.tag) || 0) + 1);
  }
  const order = ['Adventure', 'Beach', 'Heritage', 'Romantic', 'Spiritual', 'Hill Station'];
  return [
    { value: 'All', label: 'All Destinations', count: destinations.length },
    ...order
      .filter((t) => counts.has(t))
      .map((t) => ({ value: t, label: t, count: counts.get(t) })),
  ];
})();

export const DURATION_OPTIONS = Object.freeze([
  'All',
  '2–3 Days',
  '4–5 Days',
  '5–7 Days',
  '7+ Days',
]);

// Verifiable sorting criteria only (excludes unverified ratings & booking counts from public UI).
export const HONEST_SORT_OPTIONS = Object.freeze([
  'Recommended',
  'Duration: Short to Long',
  'Duration: Long to Short',
  'Alphabetical',
]);

export function normalizeUiSort(param) {
  return HONEST_SORT_OPTIONS.includes(param) ? param : 'Recommended';
}

// Harmonized Phase 04 earthy palette for schematic map pins
export const TAG_PIN_COLORS = Object.freeze({
  Beach: '#1A5E56',
  Heritage: '#B64E32',
  Spiritual: '#6E5026',
  Adventure: '#123D36',
  Romantic: '#8F3F36',
  'Hill Station': '#2C6A54',
});

export const CURATED_COLLECTIONS = Object.freeze([
  {
    id: 'himalayan-adventures',
    title: 'Himalayan Adventures',
    desc: 'High passes, rafting rivers, mountain treks, and alpine stays.',
    image: BANNER_IMAGE_MAP['collection-himalaya'],
    locations: ['Manali', 'Rishikesh', 'Leh-Ladakh'],
    to: buildContactUrl({ type: 'custom', themeSlug: 'himalayan-adventures' }),
  },
  {
    id: 'royal-heritage-trail',
    title: 'Royal Heritage Trail',
    desc: 'Historic forts, lake palaces, sandstone havelis, and desert culture.',
    image: BANNER_IMAGE_MAP['collection-royal'],
    locations: ['Jaipur', 'Udaipur'],
    to: buildContactUrl({ type: 'custom', themeSlug: 'royal-heritage-trail' }),
  },
  {
    id: 'spiritual-india',
    title: 'Spiritual India',
    desc: 'Ancient river ghats, temple circuits, yoga retreats, and sacred towns.',
    image: BANNER_IMAGE_MAP['collection-spiritual'],
    locations: ['Varanasi', 'Rishikesh'],
    to: buildContactUrl({ type: 'custom', themeSlug: 'spiritual-india' }),
  },
]);

export const FEATURED_ESCAPE = (() => {
  const udaipur = destinations.find((d) => d.name === 'Udaipur');
  if (!udaipur) return null;
  return {
    dest: udaipur,
    eyebrow: 'Featured Escape',
    title: 'Udaipur Royal Escape',
    desc: 'Lake Pichola views, historic palace walks, and calm heritage evenings in southern Rajasthan. Ideal between October and March.',
    exploreHref: getDestinationExploreHref(udaipur),
    inquiryHref: getDestinationInquiryHref(udaipur),
  };
})();
