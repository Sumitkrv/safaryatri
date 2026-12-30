import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  MAX_COMPARE_PACKAGES,
  PACKAGE_FAQS,
  buildUnifiedPackageCatalog,
  filterAndSortPackages,
  getPackageFilterOptions,
  parsePackageParams,
  resolveMealPlan,
  serializePackageParams,
  toggleCompareSlug,
} from '../src/domain/packageDiscovery.js';

const MOCK_TIERS = [
  {
    id: 1,
    slug: 'silver-getaway',
    name: 'Silver Getaway',
    destination: 'Goa',
    style: 'Beach',
    tripType: 'Weekend Escape',
    durationDays: 3,
    durationText: '3 Days / 2 Nights',
    hotelTier: '4-Star Beach Resort',
    flightsIncluded: false,
    mealsIncluded: true, // legacy misleading flag — must resolve to Daily Breakfast from features!
    transfersIncluded: true,
    features: ['4-Star Beach Resort Stay', 'Daily Buffet Breakfast', 'Airport Shared Transfers'],
    exclusions: [],
  },
  {
    id: 2,
    slug: 'gold-experience',
    name: 'Gold Experience',
    destination: 'Rajasthan',
    style: 'Heritage',
    tripType: 'Heritage Circuit',
    durationDays: 7,
    durationText: '7 Days / 6 Nights',
    hotelTier: '5-Star Heritage Resort',
    flightsIncluded: true,
    mealsIncluded: true,
    transfersIncluded: true,
    features: ['5-Star Heritage Palace Stay', 'All-Inclusive Authentic Meals', 'Private AC Car Transfers'],
    exclusions: [],
  },
  {
    id: 3,
    slug: 'platinum-journey',
    name: 'Platinum Journey',
    destination: 'Multi-State',
    style: 'Ultra-Luxury',
    tripType: 'Ultra-Premium India',
    durationDays: 14,
    durationText: '14 Days / 13 Nights',
    hotelTier: 'Private Luxury Suite',
    flightsIncluded: true,
    mealsIncluded: true,
    transfersIncluded: true,
    features: ['Private Luxury Suite at Every Stop', 'Private Helicopter & Luxury Car'],
    exclusions: [],
  },
];

const MOCK_ADDONS = [
  { slug: 'kerala-backwater-bliss', name: 'Kerala Backwater Bliss', destination: 'Kerala', style: 'Nature', durationDays: 5, durationText: '5 Days / 4 Nights', features: ['Premium Houseboat', 'All Meals Included'] },
  { slug: 'kashmir-valley-tour', name: 'Kashmir Valley Tour', destination: 'Kashmir', style: 'Romantic', durationDays: 5, durationText: '5 Days / 4 Nights' },
];

const MOCK_FEATURED = [
  { slug: 'kerala-backwater-bliss', name: 'Kerala Backwater Bliss', destination: 'Kerala', style: 'Nature', durationDays: 5, duration: '5 Days / 4 Nights', features: ['Premium Houseboat', 'All Meals Included'] },
  { slug: 'goa-beach-escape', name: 'Goa Beach Escape', destination: 'Goa', style: 'Beach', durationDays: 4, duration: '4 Days / 3 Nights' },
];

const MOCK_OFFER = {
  slug: 'kerala-backwater-luxury-escape',
  name: 'Kerala Backwater Luxury Escape',
  destination: 'Kerala',
  style: 'Nature',
  description: 'Houseboat and spa inquiry offer.',
};

test('unified catalog deduplicates kerala-backwater-bliss and fixes Silver meal contradiction', () => {
  const catalog = buildUnifiedPackageCatalog({
    packages: MOCK_TIERS,
    addons: MOCK_ADDONS,
    featuredPackages: MOCK_FEATURED,
    featuredOffer: MOCK_OFFER,
  });
  assert.equal(catalog.length, 7);
  assert.equal(catalog.filter((p) => p.slug === 'kerala-backwater-bliss').length, 1);

  const silver = catalog.find((p) => p.slug === 'silver-getaway');
  assert.equal(silver.kind, 'tier');
  assert.equal(silver.mealPlan, 'Daily Breakfast');
  assert.equal(silver.flightStatus, 'Not included / optional add-on');
  assert.equal(silver.transferStatus, 'Shared airport transfers');

  const gold = catalog.find((p) => p.slug === 'gold-experience');
  assert.equal(gold.mealPlan, 'All Meals Included');

  assert.equal(resolveMealPlan({ features: ['Daily Breakfast'], mealsIncluded: true }), 'Daily Breakfast');
});

test('search finds Kerala packages, multi-filters combine cleanly, and sorting avoids fake counts', () => {
  const catalog = buildUnifiedPackageCatalog({
    packages: MOCK_TIERS,
    addons: MOCK_ADDONS,
    featuredPackages: MOCK_FEATURED,
    featuredOffer: MOCK_OFFER,
  });

  // Fixes legacy bug where Kerala search returned 0 results
  const keralaHits = filterAndSortPackages(catalog, { q: 'kerala' });
  assert.equal(keralaHits.length, 2);

  // Combined filter: destination packages + Beach + 4-5 days
  const beachShort = filterAndSortPackages(catalog, { kind: 'destination', style: 'Beach', duration: '4-5' });
  assert.equal(beachShort.length, 1);
  assert.equal(beachShort[0].slug, 'goa-beach-escape');

  // Duration sort places missing duration at end
  const sortedAsc = filterAndSortPackages(catalog, { sort: 'duration-asc' });
  assert.equal(sortedAsc[0].slug, 'silver-getaway');
  assert.equal(sortedAsc[sortedAsc.length - 1].slug, 'kerala-backwater-luxury-escape');

  const sortedAlpha = filterAndSortPackages(catalog, { sort: 'name-asc' });
  assert.equal(sortedAlpha[0].name, 'Goa Beach Escape');

  const opts = getPackageFilterOptions(catalog);
  assert.ok(opts.destinations.includes('Kerala'));
});

test('comparison enforces max 3 packages and deduplicates selections', () => {
  let list = [];
  list = toggleCompareSlug(list, 'silver-getaway').list;
  list = toggleCompareSlug(list, 'gold-experience').list;
  list = toggleCompareSlug(list, 'platinum-journey').list;
  assert.equal(list.length, MAX_COMPARE_PACKAGES);

  const blocked = toggleCompareSlug(list, 'goa-beach-escape');
  assert.equal(blocked.limitReached, true);
  assert.equal(blocked.list.length, 3);

  // Toggle existing off removes it cleanly
  const removed = toggleCompareSlug(list, 'gold-experience');
  assert.equal(removed.limitReached, false);
  assert.equal(removed.list.length, 2);
});

test('URL codec sanitizes invalid parameters and omits defaults', () => {
  const parsed = parsePackageParams('?q=goa&kind=tier&duration=1-3&sort=duration-asc&style=Fake', {
    validStyles: ['All', 'Beach', 'Heritage'],
    validDestinations: ['All', 'Goa', 'Kerala'],
  });
  assert.equal(parsed.q, 'goa');
  assert.equal(parsed.kind, 'tier');
  assert.equal(parsed.style, 'All'); // invalid dropped safely

  assert.equal(serializePackageParams({ q: '', kind: 'All', style: 'All', dest: 'All', duration: 'All', sort: 'recommended' }).toString(), '');
  assert.equal(serializePackageParams({ dest: 'Kerala', duration: '4-5' }).toString(), 'destination=Kerala&duration=4-5');
});

test('Phase 15 Packages UI removes legacy styles, fake stats, countdowns, and visa claims', () => {
  const files = [
    'src/domain/packageDiscovery.js',
    'src/pages/Packages.jsx',
    'src/components/packages/PackageCard.jsx',
    'src/components/packages/PackageComparison.jsx',
    'src/components/packages/PackageDetailModal.jsx',
  ];

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(/#00CFC8|#00b5af|#0EA5E9|#F8FAFC|\bOutfit\b|['"]Inter['"]|font-family[^\n]*Inter/i.test(src), false, `Legacy style in ${file}`);
    assert.equal(/98% Score|10,000\+|Limited Availability|Full Visa Assistance|4\.9 Rating|₹0|₹\d/i.test(src), false, `Unverified claim in ${file}`);
  }

  assert.ok(PACKAGE_FAQS.length >= 4);
  const page = fs.readFileSync('src/pages/Packages.jsx', 'utf8');
  assert.equal((page.match(/<h1[\s>]/g) || []).length, 1);
  assert.ok(page.includes('aria-label="Breadcrumb"'));
  assert.ok(page.includes('buildPlanTripUrl'));
});
