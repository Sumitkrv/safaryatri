import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  SLUG_ALIASES,
  DESTINATION_TRANSPORT_GUIDE,
  buildSeasonalCalendar,
  buildSuggestedItinerary,
  getRelatedPackages,
  getRelatedDestinations,
  buildDestinationFaqs,
  buildDestinationSeo,
  resolveDestinationDetail,
} from '../src/domain/destinationDetail.js';

// Standalone inline fixtures so tests execute cleanly independently of external image manifest files.
const FEATURED = [
  { id: 1, name: 'Manali', country: 'Himachal Pradesh', region: 'North India', tag: 'Adventure', tripType: 'Adventure Package', durationDays: 4, bestSeason: 'Mar – Jun', desc: 'Snow-capped peaks and Solang Valley.', image: '/images/destinations/manali-960.jpg', popularScore: 99 },
  { id: 2, name: 'Goa', country: 'Goa', region: 'West India', tag: 'Beach', tripType: 'Beach Escape', durationDays: 4, bestSeason: 'Oct – Mar', desc: 'Beaches, heritage churches, and sunsets.', image: '/images/destinations/goa-960.jpg', popularScore: 100 },
  { id: 3, name: 'Jaipur', country: 'Rajasthan', region: 'West India', tag: 'Heritage', tripType: 'Heritage Tour', durationDays: 3, bestSeason: 'Oct – Mar', desc: 'The Pink City — Hawa Mahal and Amber Fort.', image: '/images/destinations/jaipur-960.jpg', popularScore: 96 },
  { id: 4, name: 'Rishikesh', country: 'Uttarakhand', region: 'North India', tag: 'Adventure', tripType: 'Adventure & Spiritual', durationDays: 3, bestSeason: 'Sep – Jun', desc: 'Yoga, rafting, and Ganga Aarti.', image: '/images/destinations/rishikesh-960.jpg', popularScore: 95 },
  { id: 5, name: 'Kerala', country: 'Kerala', region: 'South India', tag: 'Romantic', tripType: 'Nature Retreat', durationDays: 5, bestSeason: 'Sep – Mar', desc: 'Backwaters, tea gardens, and beaches.', image: '/images/destinations/kerala-960.jpg', popularScore: 97 },
  { id: 6, name: 'Leh-Ladakh', country: 'Jammu & Kashmir', region: 'North India', tag: 'Adventure', tripType: 'High-Altitude Adventure', durationDays: 7, bestSeason: 'Jun – Sep', desc: 'High passes and ancient monasteries.', image: '/images/destinations/leh-ladakh-960.jpg', popularScore: 93 },
  { id: 7, name: 'Varanasi', country: 'Uttar Pradesh', region: 'North India', tag: 'Spiritual', tripType: 'Spiritual Journey', durationDays: 3, bestSeason: 'Oct – Mar', desc: 'Ancient ghats and Ganga Aarti.', image: '/images/destinations/varanasi-960.jpg', popularScore: 94 },
  { id: 8, name: 'Shimla', country: 'Himachal Pradesh', region: 'North India', tag: 'Hill Station', tripType: 'Hill Station Escape', durationDays: 3, bestSeason: 'Mar – Jun', desc: 'The Ridge, Mall Road, and Toy Train.', image: '/images/destinations/shimla-960.jpg', popularScore: 92 },
  { id: 9, name: 'Udaipur', country: 'Rajasthan', region: 'West India', tag: 'Romantic', tripType: 'Romantic Getaway', durationDays: 3, bestSeason: 'Oct – Mar', desc: 'City of Lakes and palaces.', image: '/images/destinations/udaipur-960.jpg', popularScore: 91 },
  { id: 10, name: 'Agra', country: 'Uttar Pradesh', region: 'North India', tag: 'Heritage', tripType: 'Heritage Must-See', durationDays: 2, bestSeason: 'Oct – Mar', desc: 'Taj Mahal and Agra Fort.', image: '/images/destinations/agra-960.jpg', popularScore: 98 },
  { id: 11, name: 'Darjeeling', country: 'West Bengal', region: 'East India', tag: 'Hill Station', tripType: 'Hill Station Escape', durationDays: 4, bestSeason: 'Mar – Jun', desc: 'Tiger Hill sunrise and tea gardens.', image: '/images/destinations/darjeeling-960.jpg', popularScore: 87 },
  { id: 12, name: 'Andaman', country: 'Andaman & Nicobar', region: 'Islands', tag: 'Beach', tripType: 'Island Paradise', durationDays: 5, bestSeason: 'Oct – May', desc: 'Radhanagar Beach and coral reefs.', image: '/images/destinations/andaman-960.jpg', popularScore: 90 },
];

const STATES = [
  { id: 'state:rajasthan', slug: 'rajasthan', name: 'Rajasthan', administrativeType: 'state', region: 'West India', description: 'Forts and desert culture.', imageRef: '/images/states/rajasthan-960.jpg' },
  { id: 'state:jammu-kashmir', slug: 'jammu-kashmir', name: 'Jammu & Kashmir', administrativeType: 'union-territory', region: 'North India', description: 'Lakes and alpine valleys.', imageRef: '/images/states/jammu-kashmir-960.jpg' },
  { id: 'state:uttar-pradesh', slug: 'uttar-pradesh', name: 'Uttar Pradesh', administrativeType: 'state', region: 'North India', description: 'Heritage and sacred rivers.', imageRef: '/images/states/uttar-pradesh-960.jpg' },
  { id: 'state:goa', slug: 'goa', name: 'Goa', administrativeType: 'state', region: 'West India', description: 'Coastal heritage.', imageRef: '/images/states/goa-960.jpg' },
  { id: 'state:kerala', slug: 'kerala', name: 'Kerala', administrativeType: 'state', region: 'South India', description: 'Backwaters and hills.', imageRef: '/images/states/kerala-960.jpg' },
];

const CITIES = [
  { id: 'city:jaipur', stateId: 'state:rajasthan', slug: 'jaipur', name: 'Jaipur', type: 'Heritage', description: 'Historic capital of Rajasthan.', imageRef: '/images/destinations/jaipur-960.jpg' },
  { id: 'city:udaipur', stateId: 'state:rajasthan', slug: 'udaipur', name: 'Udaipur', type: 'Lakes', description: 'Lake city in Mewar.', imageRef: '/images/destinations/udaipur-960.jpg' },
  { id: 'city:jaisalmer', stateId: 'state:rajasthan', slug: 'jaisalmer', name: 'Jaisalmer', type: 'Desert', description: 'Golden sandstone city.', imageRef: '/images/states/rajasthan-960.jpg' },
  { id: 'city:varanasi-banaras', stateId: 'state:uttar-pradesh', slug: 'varanasi-banaras', name: 'Varanasi (Banaras)', type: 'Spiritual', description: 'Ancient ghats along the Ganga.', imageRef: '/images/destinations/varanasi-960.jpg' },
  { id: 'city:leh-ladakh', stateId: 'state:jammu-kashmir', slug: 'leh-ladakh', name: 'Leh-Ladakh', type: 'Adventure', description: 'High-altitude desert.', imageRef: '/images/destinations/leh-ladakh-960.jpg' },
];

const ATTRACTIONS = [
  { id: 'attr:rajasthan:jaipur:amber-fort', cityId: 'city:jaipur', stateId: 'state:rajasthan', cityName: 'Jaipur', stateName: 'Rajasthan', name: 'Amber Fort', category: 'Heritage', description: 'Hilltop sandstone fort.' },
  { id: 'attr:rajasthan:jaipur:hawa-mahal', cityId: 'city:jaipur', stateId: 'state:rajasthan', cityName: 'Jaipur', stateName: 'Rajasthan', name: 'Hawa Mahal', category: 'Heritage', description: 'Palace of Winds facade.' },
  { id: 'attr:rajasthan:jaipur:city-palace', cityId: 'city:jaipur', stateId: 'state:rajasthan', cityName: 'Jaipur', stateName: 'Rajasthan', name: 'City Palace', category: 'Royal', description: 'Historic royal residence.' },
  { id: 'attr:rajasthan:udaipur:city-palace', cityId: 'city:udaipur', stateId: 'state:rajasthan', cityName: 'Udaipur', stateName: 'Rajasthan', name: 'City Palace', category: 'Royal', description: 'Palace overlooking Lake Pichola.' },
  { id: 'attr:rajasthan:jaisalmer:sonar-qila', cityId: 'city:jaisalmer', stateId: 'state:rajasthan', cityName: 'Jaisalmer', stateName: 'Rajasthan', name: 'Sonar Qila', category: 'Fort', description: 'Living golden fort.' },
];

const PACKAGES = [
  { id: 'pkg:silver-getaway', slug: 'silver-getaway', name: 'Silver Getaway', destinationLabel: 'Goa', destinationIds: ['dest:goa', 'state:goa'], durationText: '3 Days / 2 Nights', inclusions: ['Resort stay'] },
  { id: 'pkg:kerala-backwater-bliss', slug: 'kerala-backwater-bliss', name: 'Kerala Backwater Bliss', destinationLabel: 'Kerala', destinationIds: ['dest:kerala', 'state:kerala'], durationText: '5 Days / 4 Nights', inclusions: ['Houseboat'] },
  { id: 'pkg:legacy-shape', slug: 'legacy-shape', name: 'Legacy Goa Plan', destination: 'Goa', destinationIds: [], durationText: '2 Days', features: ['Transfer'] },
];

const COORDS = {
  2: { lat: 15.2993, lng: 74.124, place: 'Panaji region, Goa' },
  3: { lat: 26.9124, lng: 75.7873, place: 'Jaipur, Rajasthan' },
  12: { lat: 11.6234, lng: 92.7265, place: 'Port Blair region, Andaman & Nicobar' },
};

const CATALOG = {
  featuredDestinations: FEATURED,
  states: STATES,
  cities: CITIES,
  attractions: ATTRACTIONS,
  packages: PACKAGES,
  coordsMap: COORDS,
};

test('resolveDestinationDetail resolves all 12 featured destinations, aliases, states, and cities', () => {
  const expectedSlugs = [
    'manali', 'goa', 'jaipur', 'rishikesh', 'kerala', 'leh-ladakh',
    'varanasi', 'shimla', 'udaipur', 'agra', 'darjeeling', 'andaman',
  ];
  for (const slug of expectedSlugs) {
    const model = resolveDestinationDetail(slug, CATALOG);
    assert.ok(model, `Expected destination to resolve: ${slug}`);
    assert.equal(model.kind, 'destination');
    assert.equal(model.slug, slug);
  }

  // Aliases
  assert.equal(SLUG_ALIASES.kashmir, 'jammu-kashmir');
  const kashmir = resolveDestinationDetail('kashmir', CATALOG);
  assert.equal(kashmir.kind, 'state');
  assert.equal(kashmir.slug, 'jammu-kashmir');

  const banaras = resolveDestinationDetail('banaras', CATALOG);
  assert.equal(banaras.slug, 'varanasi-banaras');

  const leh = resolveDestinationDetail('leh', CATALOG);
  assert.equal(leh.slug, 'leh-ladakh');

  // State & non-featured city
  const rajasthan = resolveDestinationDetail('rajasthan', CATALOG);
  assert.equal(rajasthan.kind, 'state');
  assert.ok(rajasthan.relatedCities.some((c) => c.slug === 'jaisalmer'));
  assert.ok(rajasthan.attractions.some((a) => a.id === 'attr:rajasthan:jaipur:city-palace'));
  assert.ok(rajasthan.attractions.some((a) => a.id === 'attr:rajasthan:udaipur:city-palace'));

  const jaisalmer = resolveDestinationDetail('jaisalmer', CATALOG);
  assert.equal(jaisalmer.kind, 'city');
  assert.equal(jaisalmer.stateName, 'Rajasthan');
  assert.equal(jaisalmer.attractions.length, 1);
  assert.deepEqual(jaisalmer.itinerary, []); // <2 attractions never fabricates itinerary
});

test('resolveDestinationDetail returns null for invalid, empty, and traversal slugs', () => {
  assert.equal(resolveDestinationDetail('unknown-place', CATALOG), null);
  assert.equal(resolveDestinationDetail('', CATALOG), null);
  assert.equal(resolveDestinationDetail('   ', CATALOG), null);
  assert.equal(resolveDestinationDetail('../etc/passwd', CATALOG), null);
});

test('season calendar, suggested itinerary, packages, related destinations, and gallery rules', () => {
  // Wraparound season Oct – Mar
  const cal = buildSeasonalCalendar('Oct – Mar');
  assert.equal(cal.length, 12);
  assert.equal(cal.find((m) => m.key === 'dec').status, 'recommended');
  assert.equal(cal.find((m) => m.key === 'jan').status, 'recommended');
  assert.equal(cal.find((m) => m.key === 'jul').status, 'possible');
  assert.deepEqual(buildSeasonalCalendar(''), []);

  // Suggested itinerary uses real attractions and returns [] when <2 exist
  const itin = buildSuggestedItinerary({ name: 'Jaipur', durationDays: 3, attractions: ATTRACTIONS.slice(0, 3) });
  assert.ok(itin.length >= 2);
  assert.equal(itin[0].stops[0].id, 'attr:rajasthan:jaipur:amber-fort');
  assert.deepEqual(buildSuggestedItinerary({ name: 'Solo', durationDays: 2, attractions: [ATTRACTIONS[0]] }), []);

  // Related packages handle BOTH normalized destinationLabel and legacy destination
  const goa = resolveDestinationDetail('goa', CATALOG);
  assert.equal(goa.relatedPackages.length, 2);
  assert.equal(goa.relatedPackages[0].slug, 'silver-getaway');

  const kerala = resolveDestinationDetail('kerala', CATALOG);
  assert.equal(kerala.relatedPackages.length, 1);
  assert.equal(kerala.relatedPackages[0].slug, 'kerala-backwater-bliss');

  const jaipur = resolveDestinationDetail('jaipur', CATALOG);
  assert.equal(jaipur.relatedPackages.length, 0); // zero unrelated leaks

  // Related destinations exclude self and match region/style
  const related = getRelatedDestinations(jaipur, FEATURED, 3);
  assert.equal(related.some((d) => d.name === 'Jaipur'), false);
  assert.ok(related.some((d) => d.name === 'Udaipur'));

  // Direct package helper check
  assert.equal(getRelatedPackages({ name: 'Andaman', canonicalId: 'dest:andaman', destinationIds: ['dest:andaman'] }, PACKAGES).length, 0);

  // Gallery includes distinct verified images only and excludes duplicate URLs
  assert.equal(jaipur.gallery.length, 2); // Jaipur image + Rajasthan state image
  assert.equal(goa.gallery.length, 2); // Goa destination image + distinct Goa state image
  assert.equal(resolveDestinationDetail('andaman', CATALOG).gallery.length, 1);
  const dupCatalog = {
    ...CATALOG,
    states: CATALOG.states.map((s) =>
      s.slug === 'goa' ? { ...s, imageRef: '/images/destinations/goa-960.jpg' } : s
    ),
  };
  assert.equal(resolveDestinationDetail('goa', dupCatalog).gallery.length, 1); // deduplicated
});

test('FAQs, SEO metadata, and transport guide remain factual without invented claims', () => {
  const goa = resolveDestinationDetail('goa', CATALOG);
  const faqs = buildDestinationFaqs(goa);
  assert.ok(faqs.length >= 3);
  const faqBlob = JSON.stringify(faqs);
  assert.equal(/₹|\$|visa required|free cancellation|guaranteed refund|°C/i.test(faqBlob), false);

  const seo = buildDestinationSeo(goa, 'https://safar-hamara-travel.vercel.app');
  assert.equal(seo.noindex, false);
  assert.equal(seo.canonicalUrl, 'https://safar-hamara-travel.vercel.app/destinations/goa');
  assert.ok(seo.title.includes('Goa'));
  assert.ok(seo.ogImage.startsWith('https://'));

  const missingSeo = buildDestinationSeo(null, 'https://safar-hamara-travel.vercel.app');
  assert.equal(missingSeo.noindex, true);
  assert.equal(missingSeo.canonicalUrl, null);

  assert.equal(Object.keys(DESTINATION_TRANSPORT_GUIDE).length, 13);
  const transportBlob = JSON.stringify(DESTINATION_TRANSPORT_GUIDE);
  assert.equal(/₹|\$|exact fare|minutes guaranteed|daily at \d/i.test(transportBlob), false);
});

test('Phase 11 page and components pass hygiene, single H1, and semantic checks', () => {
  const files = [
    'src/domain/destinationDetail.js',
    'src/pages/DestinationDetailPage.jsx',
    'src/components/destination-detail/DestinationSectionNav.jsx',
    'src/components/destination-detail/DestinationAttractions.jsx',
    'src/components/destination-detail/DestinationSeasonAndTransport.jsx',
    'src/components/destination-detail/DestinationStickyPanel.jsx',
  ];

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(/#00CFC8|#00b5af|#0EA5E9|\bOutfit\b|['"]Inter['"]|font-family[^\n]*Inter/i.test(src), false, `Legacy style in ${file}`);
    assert.equal(/50,000\+|4\.9★|Google Verified|Best Seller|Most Booked|Limited Seats|Only \d+ left|Book Now — ₹/i.test(src), false, `Fabricated claim in ${file}`);
    assert.equal(src.includes('href="#"'), false, `Dead anchor in ${file}`);
  }

  const page = fs.readFileSync('src/pages/DestinationDetailPage.jsx', 'utf8');
  assert.equal((page.match(/<h1[\s>]/g) || []).length, 2, 'Expected 1 H1 in not-found branch and 1 H1 in detail branch');
  assert.ok(page.includes('aria-label="Breadcrumb"'));
  assert.ok(page.includes('useTripSelection({ persist: true })'));
  assert.ok(page.includes('STORAGE_KEYS.DESTINATION_WISHLIST'));
  assert.ok(page.includes('buildOpenStreetMapUrl'));
  assert.ok(page.includes('AbortError'));
});
