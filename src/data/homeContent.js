// Canonical Homepage Content Module (Phase 07)
// Strictly derived from verified catalog data, live routes, and real business capabilities.
// Contains NO fabricated testimonials, star ratings, prices, partner logos, or refund guarantees.

import { Compass, MapPin, CalendarRange, Headphones, Landmark, Mountain, Waves, Sparkles, Heart, Trees } from 'lucide-react';
import { ROUTES, buildExploreStateUrl, buildContactUrl } from '../config/routes.js';
import { BUSINESS } from '../config/business.js';
import { getFaqsByIds, HOME_FAQ_IDS } from './faqs.js';
import { travelCatalog, getCatalogStats } from './travelCatalog.js';
import { packages, featuredPackages } from './packages.js';
import { EXPERIENCE_IMAGE_MAP, GALLERY_IMAGE_MAP, BANNER_IMAGE_MAP } from './imageManifest.js';

const stats = getCatalogStats();

// 1. Coverage Strip (replaces unverified airline/hotel logo marquee — SH-TRUST-03)
export const COVERAGE_ITEMS = Object.freeze([
  {
    value: `${stats.totalStates} + ${stats.totalUnionTerritories}`,
    label: 'States & Union Territories',
    sublabel: 'All-India catalog coverage',
  },
  {
    value: `${stats.totalCities}`,
    label: 'Locations Indexed',
    sublabel: 'Structured destination guides',
  },
  {
    value: `${stats.totalPlaces}`,
    label: 'Tourist Places',
    sublabel: 'Selectable for itineraries',
  },
  {
    value: 'Direct',
    label: 'Human Trip Planning',
    sublabel: 'Phone, WhatsApp & email',
  },
]);

// 2. Explore India by Region — computed dynamically from travelCatalog.states
const REGION_CONFIG = [
  {
    region: 'North India',
    tagline: 'Himalayan peaks, sacred rivers & Mughal heritage',
    imageState: 'Punjab',
    representativeState: 'Uttar Pradesh',
    destinationsFilter: 'North India',
    highlights: ['Himachal Pradesh', 'Uttarakhand', 'Jammu & Kashmir', 'Punjab'],
  },
  {
    region: 'West India',
    tagline: 'Royal forts, Thar dunes, coastal sands & vibrant cities',
    imageState: 'Maharashtra',
    representativeState: 'Rajasthan',
    destinationsFilter: 'West India',
    highlights: ['Rajasthan', 'Goa', 'Maharashtra', 'Gujarat'],
  },
  {
    region: 'South India',
    tagline: 'Tranquil backwaters, temple towns & misty hill ranges',
    imageState: 'Tamil Nadu',
    representativeState: 'Kerala',
    destinationsFilter: 'South India',
    highlights: ['Kerala', 'Karnataka', 'Tamil Nadu'],
  },
  {
    region: 'East India',
    tagline: 'Colonial avenues, tea slopes, coastal shrines & Buddhist trails',
    imageState: 'West Bengal',
    representativeState: 'West Bengal',
    destinationsFilter: 'East India',
    highlights: ['West Bengal', 'Odisha', 'Bihar'],
  },
  {
    region: 'Central India',
    tagline: 'Historic fortresses, forested plateaus & waterfall valleys',
    imageState: 'Madhya Pradesh',
    representativeState: 'Madhya Pradesh',
    destinationsFilter: null,
    highlights: ['Madhya Pradesh', 'Chhattisgarh'],
  },
  {
    region: 'Northeast India',
    tagline: 'High passes, living valleys & distinct cultural landscapes',
    imageState: 'Arunachal Pradesh',
    representativeState: 'Assam',
    destinationsFilter: null,
    highlights: ['Assam', 'Meghalaya', 'Sikkim'],
  },
];

export const INDIA_REGIONS = REGION_CONFIG.map((cfg) => {
  const states = travelCatalog.states.filter((s) => s.region === cfg.region);
  const stateIdSet = new Set(states.map((s) => s.id));
  const cityCount = states.reduce((acc, s) => acc + s.cityIds.length, 0);
  const placeCount = travelCatalog.attractions.filter((a) => stateIdSet.has(a.stateId)).length;
  const imgState = cfg.imageState ? travelCatalog.statesByName.get(cfg.imageState) : null;
  return {
    id: cfg.region.toLowerCase().replace(/\s+/g, '-'),
    region: cfg.region,
    tagline: cfg.tagline,
    image: imgState?.imageRef || '',
    stateCount: states.length,
    cityCount,
    placeCount,
    to: cfg.destinationsFilter
      ? `${ROUTES.DESTINATIONS}?region=${encodeURIComponent(cfg.destinationsFilter)}`
      : buildExploreStateUrl(cfg.representativeState),
    stateLinks: cfg.highlights
      .filter((name) => travelCatalog.statesByName.has(name))
      .map((name) => ({ label: name === 'Jammu & Kashmir' ? 'Kashmir' : name, to: buildExploreStateUrl(name) })),
  };
});

export const ISLAND_HIGHLIGHT = (() => {
  const andaman = travelCatalog.destinationsBySlug.get('andaman');
  if (!andaman) return null;
  return {
    name: 'Andaman & Nicobar Islands',
    region: 'Islands & Union Territories',
    tagline: 'Turquoise bays, Radhanagar Beach, coral reefs, and island history.',
    image: andaman.image,
    to: `${ROUTES.DESTINATIONS}?region=${encodeURIComponent('Islands')}`,
  };
})();

// 3. Curated Packages (derived from packages.js with honest quotation label)
export const HOME_PACKAGES = featuredPackages.map((pkg) => ({
  ...pkg,
  pricingLabel: 'Request a Quote',
  inquiryHref: buildContactUrl({ type: 'package', packageSlug: pkg.slug }),
  isFeatured: pkg.slug === 'kerala-backwater-bliss',
}));

export const PACKAGE_TIER_COUNT = packages.length;

// 4. Travel Experiences (every tile navigates to a real working filter, state, or theme flow)
// Images deliberately avoid known mislabelled photos from Phase 01 audit (no camper-van Varanasi, no US red-rock desert).
export const TRAVEL_EXPERIENCES = Object.freeze([
  {
    id: 'heritage-culture',
    title: 'Heritage & Culture',
    subtitle: 'Palaces, forts, bazaars & architectural trails',
    to: `${ROUTES.DESTINATIONS}?style=${encodeURIComponent('Heritage')}`,
    image: EXPERIENCE_IMAGE_MAP['heritage-culture'],
    icon: Landmark,
    span: 'lead',
  },
  {
    id: 'mountain-adventures',
    title: 'Mountain Adventures',
    subtitle: 'Alpine passes, hill towns & trekking routes',
    to: buildContactUrl({ type: 'custom', themeSlug: 'himalayan-adventures' }),
    image: EXPERIENCE_IMAGE_MAP['mountain-adventures'],
    icon: Mountain,
    span: 'standard',
  },
  {
    id: 'backwaters-nature',
    title: 'Backwaters & Nature',
    subtitle: 'Living root bridges, tea hills & quiet green escapes',
    to: buildExploreStateUrl('Meghalaya'),
    image: EXPERIENCE_IMAGE_MAP['backwaters-nature'],
    icon: Trees,
    span: 'standard',
  },
  {
    id: 'beach-holidays',
    title: 'Beach Holidays',
    subtitle: 'Coastal retreats in Goa & the Andaman Islands',
    to: `${ROUTES.DESTINATIONS}?style=${encodeURIComponent('Beach')}`,
    image: EXPERIENCE_IMAGE_MAP['beach-holidays'],
    icon: Waves,
    span: 'standard',
  },
  {
    id: 'spiritual-journeys',
    title: 'Spiritual Journeys',
    subtitle: 'Sacred ghats, temples & quiet riverfront towns',
    to: buildContactUrl({ type: 'custom', themeSlug: 'spiritual-india' }),
    image: EXPERIENCE_IMAGE_MAP['spiritual-journeys'],
    icon: Sparkles,
    span: 'standard',
  },
  {
    id: 'romantic-escapes',
    title: 'Romantic Escapes',
    subtitle: 'Lake cities, serene valleys & heritage stays',
    to: `${ROUTES.DESTINATIONS}?style=${encodeURIComponent('Romantic')}`,
    image: EXPERIENCE_IMAGE_MAP['romantic-escapes'],
    icon: Heart,
    span: 'wide',
  },
]);

// 5. Consolidated Personalized Planning Steps (reflects real current app flow)
export const PLANNING_STEPS = Object.freeze([
  {
    step: '01',
    title: 'Discover destinations',
    desc: `Browse ${stats.totalStates} states, ${stats.totalUnionTerritories} union territories, and ${stats.totalCities} cities across India.`,
  },
  {
    step: '02',
    title: 'Select places & style',
    desc: 'Pick attractions inside the Explore India guide, download a PDF summary, or start from a curated package.',
  },
  {
    step: '03',
    title: 'Share trip requirements',
    desc: 'Send your preferred dates, traveler count, stay preferences, and pickup city through our inquiry form.',
  },
  {
    step: '04',
    title: 'Receive personal assistance',
    desc: `We review your details and follow up directly by phone, email, or WhatsApp. ${BUSINESS.responseExpectation}`,
  },
]);

// 6. Why Choose Safar Hamara (4 honest, grounded pillars — no unverified guarantees/insurance claims)
export const WHY_US_PILLARS = Object.freeze([
  {
    icon: Compass,
    title: 'Tailored Itineraries',
    desc: 'Trips are planned around your preferred pace, travel dates, and interests rather than fixed group departures.',
  },
  {
    icon: MapPin,
    title: 'Pan-India Guide Depth',
    desc: `Structured planning across ${stats.totalStates} states, ${stats.totalUnionTerritories} Union Territories, and ${stats.totalPlaces} listed attractions.`,
  },
  {
    icon: CalendarRange,
    title: 'Flexible Trip Planning',
    desc: 'Adjust routes, stay preferences, transport options, and sightseeing stops before anything is finalized.',
  },
  {
    icon: Headphones,
    title: 'Direct Human Support',
    desc: 'Connect straight with our team over phone, WhatsApp, or email whenever you have a question or change.',
  },
]);

// 7. Curated Photographic Gallery — labels describe the subject of each licensed photo
export const GALLERY_ITEMS = Object.freeze([
  {
    id: 'gal-hampi-boulders',
    src: GALLERY_IMAGE_MAP['hampi-boulders'],
    label: 'Lotus Mahal, Hampi',
    region: 'Karnataka · South India',
    aspect: 'portrait',
    to: buildExploreStateUrl('Karnataka'),
  },
  {
    id: 'gal-jodhpur-doorway',
    src: GALLERY_IMAGE_MAP['jodhpur-doorway'],
    label: 'Mehrangarh Fort skyline',
    region: 'Jodhpur · Rajasthan',
    aspect: 'landscape',
    to: buildExploreStateUrl('Rajasthan'),
  },
  {
    id: 'gal-kathakali',
    src: GALLERY_IMAGE_MAP['kathakali'],
    label: 'Kathakali performer',
    region: 'Kerala · South India',
    aspect: 'landscape',
    objectClass: 'object-[50%_20%]',
    to: buildExploreStateUrl('Kerala'),
  },
  {
    id: 'gal-pushkar-fair',
    src: GALLERY_IMAGE_MAP['pushkar-fair'],
    label: 'Pushkar Camel Fair',
    region: 'Rajasthan · West India',
    aspect: 'square',
    objectClass: 'object-left',
    to: buildExploreStateUrl('Rajasthan'),
  },
  {
    id: 'gal-tea-pickers',
    src: GALLERY_IMAGE_MAP['tea-pickers'],
    label: 'Munnar misty hills',
    region: 'Kerala · South India',
    aspect: 'landscape',
    to: buildExploreStateUrl('Kerala'),
  },
  {
    id: 'gal-nubra-valley',
    src: GALLERY_IMAGE_MAP['nubra-valley'],
    label: 'Nubra Valley',
    region: 'Ladakh · North India',
    aspect: 'square',
    to: buildExploreStateUrl('Ladakh'),
  },
  {
    id: 'gal-meenakshi-gopuram',
    src: GALLERY_IMAGE_MAP['meenakshi-gopuram'],
    label: 'View from Meenakshi Temple',
    region: 'Madurai · Tamil Nadu',
    aspect: 'portrait',
    to: buildExploreStateUrl('Tamil Nadu'),
  },
  {
    id: 'gal-chand-baori',
    src: GALLERY_IMAGE_MAP['chand-baori'],
    label: 'Chand Baori stepwell',
    region: 'Rajasthan · West India',
    aspect: 'landscape',
    to: buildExploreStateUrl('Rajasthan'),
  },
  {
    id: 'gal-phool',
    src: GALLERY_IMAGE_MAP['phool'],
    label: 'Marigold blossoms',
    region: 'India · Festival flora',
    aspect: 'landscape',
    to: buildExploreStateUrl('West Bengal'),
  },
  {
    id: 'gal-spice-market',
    src: GALLERY_IMAGE_MAP['spice-market'],
    label: 'Indian culinary spices',
    region: 'Kerala · South India',
    aspect: 'square',
    to: buildExploreStateUrl('Kerala'),
  },
  {
    id: 'gal-peacock',
    src: GALLERY_IMAGE_MAP['peacock'],
    label: 'Indian peacock',
    region: 'National bird of India',
    aspect: 'landscape',
    objectClass: 'object-top',
    to: buildExploreStateUrl('Rajasthan'),
  },
  {
    id: 'gal-dawn-himalaya',
    src: GALLERY_IMAGE_MAP['dawn-himalaya'],
    label: 'Kangchenjunga massif',
    region: 'Sikkim · Northeast India',
    aspect: 'square',
    to: buildExploreStateUrl('Sikkim'),
  },
]);

// 8. Honest FAQ Accordion Items (re-exported from centralized src/data/faqs.js)
export const HOME_FAQS = Object.freeze(getFaqsByIds(HOME_FAQ_IDS));

export const FINAL_CTA_BG = BANNER_IMAGE_MAP['home-cta'];
