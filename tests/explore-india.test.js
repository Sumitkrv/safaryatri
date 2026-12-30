import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  EXPLORE_REGIONS,
  computeExploreStats,
  getStateTotals,
  filterStatesByRegion,
  filterStatesByCategory,
  buildExploreSuggestions,
  getCityCategories,
  filterCityAttractions,
  groupSelectedByStateAndCity,
  parseExploreParams,
  serializeExploreParams,
} from '../src/domain/exploreIndia.js';

const MOCK_STATES = [
  {
    state: 'Uttarakhand',
    nickname: 'Dev Bhoomi',
    cities: [
      {
        name: 'Haridwar',
        type: 'Pilgrimage',
        places: [
          { name: 'Har Ki Pauri', desc: 'Sacred ghat on the Ganges', type: 'Temple/Ghat' },
          { name: 'Mansa Devi Temple', desc: 'Hilltop temple', type: 'Temple' },
          { name: 'Rajaji National Park', desc: 'Wildlife sanctuary', type: 'Wildlife' },
        ],
      },
      {
        name: 'Rishikesh',
        type: 'Adventure & Spiritual',
        places: [
          { name: 'Lakshman Jhula', desc: 'Suspension bridge', type: 'Landmark' },
        ],
      },
    ],
  },
  {
    state: 'Rajasthan',
    nickname: 'Land of Kings',
    cities: [
      {
        name: 'Jaipur',
        type: 'Heritage',
        places: [
          { name: 'Amber Fort', desc: 'Hilltop fort', type: 'Heritage' },
          { name: 'City Palace', desc: 'Royal residence', type: 'Heritage' },
        ],
      },
    ],
  },
  {
    state: 'Jammu & Kashmir',
    nickname: 'Paradise on Earth',
    cities: [
      {
        name: 'Srinagar',
        type: 'Lakes & Gardens',
        places: [{ name: 'Dal Lake', desc: 'Famous lake', type: 'Lake' }],
      },
    ],
  },
];

test('computeExploreStats separates States and UT entries accurately', () => {
  const stats = computeExploreStats(MOCK_STATES);
  assert.equal(stats.totalStates, 2);
  assert.equal(stats.totalUnionTerritories, 1);
  assert.equal(stats.totalEntries, 3);
  assert.equal(stats.totalCities, 4);
  assert.equal(stats.totalPlaces, 7);
  assert.equal(stats.byRegion['North India'], 2);
  assert.equal(stats.byRegion['West India'], 1);
  assert.equal(stats.byRegion['Union Territories'], 1);
});

test('regional and category filtering work accurately', () => {
  assert.ok(EXPLORE_REGIONS.includes('Union Territories'));
  assert.equal(filterStatesByRegion(MOCK_STATES, 'All Regions').length, 3);
  assert.equal(filterStatesByRegion(MOCK_STATES, 'North India').length, 2);
  assert.equal(filterStatesByRegion(MOCK_STATES, 'West India')[0].state, 'Rajasthan');
  assert.equal(filterStatesByRegion(MOCK_STATES, 'Union Territories')[0].state, 'Jammu & Kashmir');
  assert.equal(filterStatesByCategory(MOCK_STATES, 'Wildlife')[0].state, 'Uttarakhand');
  assert.equal(filterStatesByCategory(MOCK_STATES, 'Heritage')[0].state, 'Rajasthan');

  const totals = getStateTotals(MOCK_STATES[0]);
  assert.equal(totals.citiesCount, 2);
  assert.equal(totals.placesCount, 4);
  assert.ok(totals.topCategories.length >= 3);
});

test('buildExploreSuggestions groups states, cities, attractions, and categories with parent slugs', () => {
  const g1 = buildExploreSuggestions('Har', MOCK_STATES);
  assert.ok(g1.cities.some((c) => c.label === 'Haridwar' && c.stateSlug === 'uttarakhand' && c.citySlug === 'haridwar'));
  assert.ok(g1.attractions.some((a) => a.label === 'Har Ki Pauri' && a.citySlug === 'haridwar' && a.stateSlug === 'uttarakhand'));

  const g2 = buildExploreSuggestions('Heritage', MOCK_STATES);
  assert.ok(g2.categories.some((cat) => cat.value === 'Heritage'));

  const g3 = buildExploreSuggestions('Kashmir', MOCK_STATES);
  assert.ok(g3.states.some((s) => s.stateSlug === 'jammu-kashmir'));

  const empty = buildExploreSuggestions('   ', MOCK_STATES);
  assert.equal(empty.total, 0);
});

test('in-city category/query filters and trip workspace grouping work cleanly', () => {
  const haridwar = MOCK_STATES[0].cities[0];
  const cats = getCityCategories(haridwar);
  assert.equal(cats[0].value, 'All');
  assert.equal(cats[0].count, 3);

  assert.equal(filterCityAttractions(haridwar.places, { category: 'Wildlife' }).length, 1);
  assert.equal(filterCityAttractions(haridwar.places, { query: 'pauri' })[0].name, 'Har Ki Pauri');
  assert.equal(filterCityAttractions(haridwar.places, { query: 'zzzz' }).length, 0);

  const grouped = groupSelectedByStateAndCity([
    { id: '1', name: 'Har Ki Pauri', city: 'Haridwar', state: 'Uttarakhand' },
    { id: '2', name: 'Mansa Devi Temple', city: 'Haridwar', state: 'Uttarakhand' },
    { id: '3', name: 'Amber Fort', city: 'Jaipur', state: 'Rajasthan' },
  ]);
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].state, 'Uttarakhand');
  assert.equal(grouped[0].cities[0].places.length, 2);
});

test('URL codec supports legacy ?state=Goa, deep city links, and detects invalid params', () => {
  // Legacy state query
  const legacy = parseExploreParams('?state=Uttarakhand', MOCK_STATES);
  assert.equal(legacy.stateSlug, 'uttarakhand');
  assert.equal(legacy.invalidState, false);

  // Full deep link
  const deep = parseExploreParams('?state=uttarakhand&city=haridwar&highlight=Har%20Ki%20Pauri', MOCK_STATES);
  assert.equal(deep.cityObj.name, 'Haridwar');
  assert.equal(deep.highlightAttraction, 'Har Ki Pauri');

  // Invalid state / city reported cleanly
  const badState = parseExploreParams('?state=atlantis', MOCK_STATES);
  assert.equal(badState.invalidState, true);
  assert.equal(badState.stateObj, null);

  const badCity = parseExploreParams('?state=uttarakhand&city=nowhere', MOCK_STATES);
  assert.equal(badCity.invalidCity, true);
  assert.equal(badCity.stateObj.state, 'Uttarakhand');

  // Round-trip serialization omits defaults
  const qs = serializeExploreParams({ region: 'All Regions', state: 'uttarakhand', city: 'haridwar' });
  assert.equal(qs.toString(), 'state=uttarakhand&city=haridwar');
});

test('Phase 12 UI components eliminate legacy cyan/Outfit/Inter, hover-only remove, and fake claims', () => {
  const files = [
    'src/domain/exploreIndia.js',
    'src/pages/ExploreIndia.jsx',
    'src/components/explore/ExploreSearchBar.jsx',
    'src/components/explore/ExploreHero.jsx',
    'src/components/explore/ExploreStateView.jsx',
    'src/components/explore/ExploreCityView.jsx',
    'src/components/explore/ExploreInquiryModal.jsx',
    'src/components/trip/TripSummaryCard.jsx',
  ];

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(/#00CFC8|#00b5af|#0EA5E9|#0A0F1E|#F8FAFC|\bOutfit\b|['"]Inter['"]|font-family[^\n]*Inter/i.test(src), false, `Legacy style in ${file}`);
    assert.equal(/50,000\+|4\.9★|Google Verified|Best Seller|Most Booked|Limited Seats|₹|\$\d/.test(src), false, `Unverified claim in ${file}`);
    assert.equal(src.includes('lg:opacity-0'), false, `Hover-only control in ${file}`);
  }

  const page = fs.readFileSync('src/pages/ExploreIndia.jsx', 'utf8');
  assert.ok(page.includes('useTripSelection'));
  assert.ok(page.includes('generateIndiaDestinationsPDF'));
  assert.ok(page.includes("BANNER_IMAGE_MAP['explore-cta']"));
  assert.ok(page.includes('<Drawer'));
  assert.ok(page.includes('aria-pressed'));

  const hero = fs.readFileSync('src/components/explore/ExploreHero.jsx', 'utf8');
  assert.equal((hero.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(hero.includes('aria-label="Breadcrumb"'));
  assert.ok(hero.includes('28 states and 8 Union Territories'));
});
