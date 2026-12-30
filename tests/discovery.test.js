import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  normalizeText,
  tokenizeQuery,
  levenshtein,
  scoreDestination,
  searchDestinations,
  buildSearchSuggestions,
} from '../src/domain/destinationSearch.js';
import {
  expandSeasonMonths,
  matchesSeason,
  matchesDuration,
  filterAndSortDestinations,
  parseDiscoveryParams,
  serializeDiscoveryParams,
  sanitizeSavedIds,
} from '../src/domain/destinationFilters.js';
import {
  DESTINATION_COORDS,
  isValidLatLng,
  latLngToSvg,
  buildOpenStreetMapUrl,
  getMapMarkers,
  computeFitViewBox,
  computeZoomViewBox,
} from '../src/domain/destinationMapData.js';

// Standalone fixtures matching featuredDestinations.js schema so tests execute cleanly
// independently of external image manifest modules.
const FIXTURES = [
  { id: 1, name: 'Manali', country: 'Himachal Pradesh', region: 'North India', tag: 'Adventure', tripType: 'Adventure Package', durationDays: 4, bestSeason: 'Mar – Jun', desc: 'Snow-capped peaks, Solang Valley adventures, Rohtang Pass.', popularScore: 99 },
  { id: 2, name: 'Goa', country: 'Goa', region: 'West India', tag: 'Beach', tripType: 'Beach Escape', durationDays: 4, bestSeason: 'Oct – Mar', desc: 'Sun-kissed beaches, Portuguese heritage, vibrant nightlife.', popularScore: 100 },
  { id: 3, name: 'Jaipur', country: 'Rajasthan', region: 'West India', tag: 'Heritage', tripType: 'Heritage Tour', durationDays: 3, bestSeason: 'Oct – Mar', desc: 'The Pink City — Hawa Mahal, Amber Fort, royal hospitality.', popularScore: 96 },
  { id: 4, name: 'Rishikesh', country: 'Uttarakhand', region: 'North India', tag: 'Adventure', tripType: 'Adventure & Spiritual', durationDays: 3, bestSeason: 'Sep – Jun', desc: 'Yoga capital — white water rafting, bungee jumping, Ganga Aarti.', popularScore: 95 },
  { id: 5, name: 'Kerala', country: 'Kerala', region: 'South India', tag: 'Romantic', tripType: 'Nature Retreat', durationDays: 5, bestSeason: 'Sep – Mar', desc: 'Serene backwaters, Ayurveda spas, tea gardens, Malabar beaches.', popularScore: 97 },
  { id: 6, name: 'Leh-Ladakh', country: 'Jammu & Kashmir', region: 'North India', tag: 'Adventure', tripType: 'High-Altitude Adventure', durationDays: 7, bestSeason: 'Jun – Sep', desc: 'Pangong Lake, Nubra Valley, Khardung La, ancient monasteries.', popularScore: 93 },
  { id: 7, name: 'Varanasi', country: 'Uttar Pradesh', region: 'North India', tag: 'Spiritual', tripType: 'Spiritual Journey', durationDays: 3, bestSeason: 'Oct – Mar', desc: 'Oldest living city — mesmerizing Ganga Aarti, ancient ghats.', popularScore: 94 },
  { id: 8, name: 'Shimla', country: 'Himachal Pradesh', region: 'North India', tag: 'Hill Station', tripType: 'Hill Station Escape', durationDays: 3, bestSeason: 'Mar – Jun', desc: 'Queen of Hill Stations — The Ridge, Mall Road, Toy Train.', popularScore: 92 },
  { id: 9, name: 'Udaipur', country: 'Rajasthan', region: 'West India', tag: 'Romantic', tripType: 'Romantic Getaway', durationDays: 3, bestSeason: 'Oct – Mar', desc: 'City of Lakes — Lake Pichola, City Palace, sunset boat rides.', popularScore: 91 },
  { id: 10, name: 'Agra', country: 'Uttar Pradesh', region: 'North India', tag: 'Heritage', tripType: 'Heritage Must-See', durationDays: 2, bestSeason: 'Oct – Mar', desc: 'Home of the Taj Mahal, Agra Fort, Fatehpur Sikri.', popularScore: 98 },
  { id: 11, name: 'Darjeeling', country: 'West Bengal', region: 'East India', tag: 'Hill Station', tripType: 'Hill Station Escape', durationDays: 4, bestSeason: 'Mar – Jun', desc: 'Tiger Hill sunrise, Toy Train ride, tea gardens.', popularScore: 87 },
  { id: 12, name: 'Andaman', country: 'Andaman & Nicobar', region: 'Islands', tag: 'Beach', tripType: 'Island Paradise', durationDays: 5, bestSeason: 'Oct – May', desc: 'Turquoise waters, Radhanagar Beach, scuba diving, coral reefs.', popularScore: 90 },
  { id: 99, name: 'Incomplete Test Place', country: 'Unknown', region: 'North India', tag: '', tripType: '', durationDays: null, bestSeason: '', desc: '', popularScore: 1 },
];

const CORE = FIXTURES.slice(0, 12);
const VALID_REGIONS = ['North India', 'West India', 'South India', 'East India', 'Islands'];
const VALID_TAGS = ['Adventure', 'Beach', 'Heritage', 'Romantic', 'Spiritual', 'Hill Station'];

test('search normalization, exact priority, multi-keyword, aliases, and typo tolerance', () => {
  assert.equal(normalizeText('  Goa!!!  '), 'goa');
  assert.deepEqual(tokenizeQuery('trip to rajasthan heritage in india'), ['rajasthan', 'heritage']);
  assert.equal(levenshtein('jaipr', 'jaipur', 2), 1);

  // Exact match strongly outranks description mention
  const goaScore = scoreDestination(CORE[1], 'Goa');
  assert.ok(goaScore >= 140);

  // Multi-keyword real travel queries
  assert.equal(searchDestinations(CORE, 'Kerala beach').results[0].name, 'Kerala');
  assert.ok(searchDestinations(CORE, 'Rajasthan heritage').results.some((d) => d.name === 'Jaipur'));
  assert.ok(searchDestinations(CORE, 'Himachal adventure').results.some((d) => d.name === 'Manali'));
  assert.ok(searchDestinations(CORE, 'Rishikesh rafting').results.some((d) => d.name === 'Rishikesh'));
  assert.ok(searchDestinations(CORE, 'Varanasi spiritual').results.some((d) => d.name === 'Varanasi'));

  // Verified aliases
  assert.ok(searchDestinations(CORE, 'Banaras').results.some((d) => d.name === 'Varanasi'));
  assert.ok(searchDestinations(CORE, 'kashi').results.some((d) => d.name === 'Varanasi'));
  assert.ok(searchDestinations(CORE, 'pink city').results.some((d) => d.name === 'Jaipur'));
  assert.ok(searchDestinations(CORE, 'city of lakes').results.some((d) => d.name === 'Udaipur'));

  // Gentle typo tolerance
  assert.ok(searchDestinations(CORE, 'jaipr').results.some((d) => d.name === 'Jaipur'));
  assert.ok(searchDestinations(CORE, 'varanassi').results.some((d) => d.name === 'Varanasi'));

  // Empty & nonsense queries
  assert.equal(searchDestinations(CORE, '   ').results.length, 12);
  assert.equal(searchDestinations(CORE, 'zzzznotaplace').results.length, 0);
  // Weak unrelated multi-word combination returns 0
  assert.equal(searchDestinations(CORE, 'goa snow').results.length, 0);
});

test('grouped search suggestions cover all real entity types and respect limits', () => {
  const catalog = {
    destinations: CORE,
    states: [
      { id: 'state:rajasthan', slug: 'rajasthan', name: 'Rajasthan', administrativeType: 'State', region: 'West India' },
      { id: 'state:jammu-kashmir', slug: 'jammu-kashmir', name: 'Jammu & Kashmir', administrativeType: 'Union Territory', region: 'North India' },
    ],
    cities: [
      { id: 'city:jaipur', slug: 'jaipur', name: 'Jaipur', stateName: 'Rajasthan' },
      { id: 'city:jaisalmer', slug: 'jaisalmer', name: 'Jaisalmer', stateName: 'Rajasthan' },
    ],
    attractions: [
      { id: 'attr:1', name: 'Jaipur City Palace', cityName: 'Jaipur', citySlug: 'jaipur', stateName: 'Rajasthan' },
    ],
  };

  const sugg = buildSearchSuggestions('jaipur', catalog, { limitPerGroup: 2 });
  assert.ok(sugg.destinations.some((i) => i.label === 'Jaipur'));
  assert.ok(sugg.cities.some((i) => i.label === 'Jaipur'));
  assert.ok(sugg.attractions.some((i) => i.label === 'Jaipur City Palace'));
  assert.ok(sugg.destinations.length <= 2);

  const catSugg = buildSearchSuggestions('honeymoon', catalog);
  assert.ok(catSugg.categories.some((c) => c.value === 'Romantic'));

  const empty = buildSearchSuggestions('xyzunlikely', catalog);
  assert.equal(empty.total, 0);
});

test('multi-filter AND/OR logic, season range expansion, duration nights, and missing fields', () => {
  // Month range wraparound (Oct – Mar)
  assert.deepEqual(expandSeasonMonths('Oct – Mar'), ['oct', 'nov', 'dec', 'jan', 'feb', 'mar']);
  assert.equal(matchesSeason(CORE[1], 'winter'), true); // Goa Oct–Mar
  assert.equal(matchesSeason(CORE[5], 'winter'), false); // Leh-Ladakh Jun–Sep
  assert.equal(matchesSeason(CORE[5], 'monsoon'), true);
  assert.equal(matchesSeason(FIXTURES[12], 'winter'), false); // missing bestSeason

  // Duration nights + legacy string compatibility
  assert.equal(matchesDuration(CORE[9], '2-3'), true); // Agra 2N
  assert.equal(matchesDuration(CORE[0], '4-5'), true); // Manali 4N
  assert.equal(matchesDuration(CORE[5], '6+'), true); // Leh 7N
  assert.equal(matchesDuration(FIXTURES[12], '2-3'), false); // null durationDays

  // OR within multi-select regions
  const westOrSouth = filterAndSortDestinations(CORE, { regions: ['West India', 'South India'] });
  assert.equal(westOrSouth.length, 4); // Goa, Jaipur, Udaipur, Kerala

  // AND across groups: North India + Adventure + 4-5 Nights = Manali only
  const combo = filterAndSortDestinations(CORE, {
    regions: ['North India'],
    tags: ['Adventure'],
    duration: '4-5',
  });
  assert.deepEqual(combo.map((d) => d.name), ['Manali']);

  // Zero-result combination
  assert.equal(
    filterAndSortDestinations(CORE, { regions: ['Islands'], tags: ['Heritage'] }).length,
    0
  );
});

test('sorting is deterministic and pushes missing numerical values to the end', () => {
  const alphaAsc = filterAndSortDestinations(CORE, { sortBy: 'alpha-asc' });
  assert.equal(alphaAsc[0].name, 'Agra');
  assert.equal(alphaAsc[alphaAsc.length - 1].name, 'Varanasi');

  const alphaDesc = filterAndSortDestinations(CORE, { sortBy: 'alpha-desc' });
  assert.equal(alphaDesc[0].name, 'Varanasi');

  const durAsc = filterAndSortDestinations(FIXTURES, { sortBy: 'duration-asc' });
  assert.equal(durAsc[0].name, 'Agra');
  assert.equal(durAsc[durAsc.length - 1].name, 'Incomplete Test Place'); // null pushed last

  const durDesc = filterAndSortDestinations(FIXTURES, { sortBy: 'duration-desc' });
  assert.equal(durDesc[0].name, 'Leh-Ladakh');
  assert.equal(durDesc[durDesc.length - 1].name, 'Incomplete Test Place');
});

test('URL state codec normalizes duplicates, rejects invalid/PII params, and omits defaults', () => {
  const messy = new URLSearchParams(
    'q=%20Jaipur%20&region=West%20India,FakeRegion&region=West%20India&style=Heritage,Invalid&duration=7%2B%20Days&season=winter&sort=bogus&view=map&saved=1&email=leak@test.com'
  );
  const parsed = parseDiscoveryParams(messy, { validRegions: VALID_REGIONS, validTags: VALID_TAGS });
  assert.deepEqual(parsed.regions, ['West India']);
  assert.deepEqual(parsed.tags, ['Heritage']);
  assert.equal(parsed.duration, '6+');
  assert.equal(parsed.season, 'winter');
  assert.equal(parsed.sort, 'recommended');
  assert.equal(parsed.view, 'map');
  assert.equal(parsed.saved, true);
  assert.equal('email' in parsed, false);

  const cleanQs = serializeDiscoveryParams(parsed);
  assert.equal(cleanQs.has('email'), false);
  assert.equal(cleanQs.has('sort'), false); // default omitted
  assert.equal(cleanQs.get('region'), 'West India');

  // Empty defaults produce empty query string
  assert.equal(serializeDiscoveryParams({}).toString(), '');
});

test('favorites sanitization deduplicates IDs and drops removed records', () => {
  const safe = sanitizeSavedIds([3, 3, 999, 5, 'bad-id', 5], CORE);
  assert.deepEqual(safe, [3, 5]);
  assert.deepEqual(sanitizeSavedIds('not-an-array', CORE), []);
});

test('WGS84 map data validates coordinates, handles missing coords, and computes zoom/fit bounds', () => {
  assert.equal(Object.keys(DESTINATION_COORDS).length, 12);
  for (const d of CORE) {
    assert.equal(isValidLatLng(DESTINATION_COORDS[d.id]), true, `Invalid coords for ${d.name}`);
  }

  // Projection sanity: Leh (north) has smaller SVG y than Kerala (south); Darjeeling (east) > Jaipur (west)
  const leh = latLngToSvg(DESTINATION_COORDS[6].lat, DESTINATION_COORDS[6].lng);
  const kerala = latLngToSvg(DESTINATION_COORDS[5].lat, DESTINATION_COORDS[5].lng);
  const jaipur = latLngToSvg(DESTINATION_COORDS[3].lat, DESTINATION_COORDS[3].lng);
  const darjeeling = latLngToSvg(DESTINATION_COORDS[11].lat, DESTINATION_COORDS[11].lng);
  assert.ok(leh.y < kerala.y);
  assert.ok(darjeeling.x > jaipur.x);

  // OpenStreetMap link
  assert.ok(buildOpenStreetMapUrl(26.9124, 75.7873).includes('openstreetmap.org'));
  assert.equal(buildOpenStreetMapUrl(999, 75), null);

  // Missing coordinates handled gracefully
  const { markers, missingCoordsCount } = getMapMarkers([...CORE.slice(0, 2), FIXTURES[12]]);
  assert.equal(markers.length, 2);
  assert.equal(missingCoordsCount, 1);

  // Fit & zoom viewBox math stays within 600x720 bounds
  const fit = computeFitViewBox(markers);
  assert.ok(fit.x >= 0 && fit.y >= 0 && fit.x + fit.w <= 600 && fit.y + fit.h <= 720);
  const zoomed = computeZoomViewBox(fit, 2);
  assert.ok(zoomed.w < fit.w && zoomed.h < fit.h);
  assert.deepEqual(computeFitViewBox([]), { x: 0, y: 0, w: 600, h: 720 });
});

test('Phase 10 components eliminate legacy styling, fake trends, and unsafe storage', () => {
  const files = [
    'src/domain/destinationSearch.js',
    'src/domain/destinationFilters.js',
    'src/domain/destinationMapData.js',
    'src/components/destinations/SearchCombobox.jsx',
    'src/components/destinations/SavedDestinationsDrawer.jsx',
    'src/components/destinations/DestinationFilters.jsx',
    'src/components/destinations/DestinationMapView.jsx',
    'src/components/destinations/DestinationCard.jsx',
    'src/pages/Destinations.jsx',
  ];
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    assert.equal(/#00CFC8|#00b5af|#0EA5E9|\bOutfit\b|\bInter\b/i.test(src), false, `Legacy token in ${f}`);
    assert.equal(/window\.confirm|trending searches/i.test(src), false, `Disallowed pattern in ${f}`);
  }
});
