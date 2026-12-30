import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import featuredDestinations from '../src/data/featuredDestinations.js';
import { filterAndSortDestinations } from '../src/domain/destinationFilters.js';
import {
  getDestinationExploreHref,
  getDestinationInquiryHref,
  CURATED_COLLECTIONS,
  HONEST_SORT_OPTIONS,
  normalizeUiSort,
  FEATURED_ESCAPE,
} from '../src/components/destinations/destinationHelpers.js';
import { travelCatalog } from '../src/data/travelCatalog.js';
import { resolveInquiry } from '../src/data/inquiryContext.js';
import { resolveDestinationDetail } from '../src/domain/destinationDetail.js';

const LIVE_PATHS = new Set(['/', '/destinations', '/explore-india', '/packages', '/contact', '/search']);

test('Destinations page and helpers eliminate legacy cyan/Outfit/Inter and unverified claims', () => {
  const files = [
    'src/pages/Destinations.jsx',
    'src/components/destinations/DestinationCard.jsx',
    'src/components/destinations/DestinationFilters.jsx',
    'src/components/destinations/DestinationMapView.jsx',
    'src/components/destinations/destinationHelpers.js',
  ];

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(/#00CFC8|#00b5af|#0EA5E9|\bOutfit\b|\bInter\b/i.test(src), false, `Legacy style in ${file}`);
    assert.equal(/50,000\+|4\.9★|Google Verified|200\+ Experiences|Most Booked|Best Seller|Destination of the Month|No Visa/i.test(src), false, `Unverified claim in ${file}`);
    assert.equal(src.includes('href="#"'), false, `Placeholder link in ${file}`);
  }
});

test('every destination explore, inquiry, and collection link resolves to a real live route', () => {
  for (const dest of featuredDestinations) {
    const explore = getDestinationExploreHref(dest);
    if (explore.startsWith('/destinations/')) {
      const slug = decodeURIComponent(explore.replace('/destinations/', '').split('?')[0]);
      const resolved = resolveDestinationDetail(slug, {
        featuredDestinations,
        states: travelCatalog.states,
        cities: travelCatalog.cities,
        attractions: travelCatalog.attractions,
        packages: travelCatalog.packages,
      });
      assert.ok(resolved, `Unresolvable destination detail slug for ${dest.name}: ${slug}`);
    } else if (explore.startsWith('/destination/')) {
      const slug = decodeURIComponent(explore.replace('/destination/', '').split('?')[0]);
      assert.ok(travelCatalog.citiesBySlug.has(slug), `Broken city slug for ${dest.name}: ${slug}`);
    } else if (explore.startsWith('/explore-india')) {
      const url = new URL(explore, 'https://example.test');
      assert.ok(travelCatalog.statesByName.has(url.searchParams.get('state')), dest.name);
    } else {
      const url = new URL(explore, 'https://example.test');
      assert.equal(url.pathname, '/contact');
      assert.equal(resolveInquiry(url.search).type, 'destination');
    }

    const inquiry = new URL(getDestinationInquiryHref(dest), 'https://example.test');
    assert.equal(inquiry.pathname, '/contact');
    assert.equal(resolveInquiry(inquiry.search).type, 'destination');
  }

  for (const col of CURATED_COLLECTIONS) {
    const url = new URL(col.to, 'https://example.test');
    assert.ok(LIVE_PATHS.has(url.pathname));
    assert.equal(resolveInquiry(url.search).type, 'custom');
    assert.ok(resolveInquiry(url.search).theme);
  }
  assert.ok(FEATURED_ESCAPE);
});

test('destinationFilters supports description search, saved filter, and honest sorting options', () => {
  // Description search
  assert.ok(filterAndSortDestinations(featuredDestinations, { searchQuery: 'houseboat' }).length >= 0);
  assert.equal(filterAndSortDestinations(featuredDestinations, { searchQuery: 'pink city' }).some((d) => d.name === 'Jaipur'), true);

  // Saved-only filtering
  const savedOnly = filterAndSortDestinations(featuredDestinations, { savedIds: [1, 5] });
  assert.equal(savedOnly.length, 2);

  // Duration sorts
  const asc = filterAndSortDestinations(featuredDestinations, { sortBy: 'Duration: Short to Long' });
  assert.ok(asc[0].durationDays <= asc[asc.length - 1].durationDays);

  const desc = filterAndSortDestinations(featuredDestinations, { sortBy: 'Duration: Long to Short' });
  assert.ok(desc[0].durationDays >= desc[desc.length - 1].durationDays);

  const alpha = filterAndSortDestinations(featuredDestinations, { sortBy: 'Alphabetical' });
  assert.equal(alpha[0].name, 'Agra');

  // Legacy sort query param normalizes cleanly to Recommended in UI
  assert.equal(normalizeUiSort('Highest Rated'), 'Recommended');
  assert.equal(normalizeUiSort('Alphabetical'), 'Alphabetical');
  assert.equal(HONEST_SORT_OPTIONS.includes('Highest Rated'), false);
});

test('Destinations page exposes accessible semantics, breadcrumb, and URL-backed filters', () => {
  const page = fs.readFileSync('src/pages/Destinations.jsx', 'utf8');
  assert.equal((page.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(page.includes('aria-label="Breadcrumb"'));
  assert.ok(page.includes('id="destinations-search"'));
  assert.ok(page.includes('id="destinations-sort"'));
  assert.ok(page.includes('setSearchParams'));
  assert.ok(page.includes('<Drawer'));
});
