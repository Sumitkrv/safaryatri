import { test } from 'node:test';
import assert from 'node:assert/strict';
import { travelCatalog, getHomeFeaturedCards, getCatalogStats } from '../src/data/travelCatalog.js';
import { validateTravelCatalog } from '../src/domain/travelValidation.js';
import { filterAndSortDestinations } from '../src/domain/destinationFilters.js';
import { searchCities, getCityBySlug, getAutocompleteSuggestions } from '../src/utils/searchDestinations.js';
import indiaDestinations from '../src/data/indiaDestinations.js';
import featuredDestinations from '../src/data/featuredDestinations.js';
import { addons, featuredPackages } from '../src/data/packages.js';
import { makeAttractionId } from '../src/domain/travelSchema.js';

test('travel catalog passes full structural & relational validation with zero errors', () => {
  const report = validateTravelCatalog(travelCatalog);
  assert.equal(report.valid, true, JSON.stringify(report.errors, null, 2));
  assert.equal(report.errors.length, 0);
});

test('catalog preserves 28 states + 8 UTs and distinguishes states vs UTs', () => {
  const stats = getCatalogStats();
  assert.equal(stats.totalEntries, 36);
  assert.equal(stats.totalStates, 28);
  assert.equal(stats.totalUnionTerritories, 8);
  assert.equal(stats.totalCities, 140);
  assert.equal(stats.totalPlaces, 776);
  assert.equal(travelCatalog.destinations.length, 12);
  assert.equal(travelCatalog.packages.length, 10);
});

test('same-named attractions receive distinct canonical IDs', () => {
  const jaipurPalace = makeAttractionId('rajasthan', 'jaipur', 'city-palace');
  const udaipurPalace = makeAttractionId('rajasthan', 'udaipur', 'city-palace');
  assert.notEqual(jaipurPalace, udaipurPalace);
  assert.ok(travelCatalog.attractionsById.has(jaipurPalace));
  assert.ok(travelCatalog.attractionsById.has(udaipurPalace));
  assert.equal(travelCatalog.attractionsById.get(jaipurPalace).cityName, 'Jaipur');
  assert.equal(travelCatalog.attractionsById.get(udaipurPalace).cityName, 'Udaipur');
});

test('validator genuinely detects duplicate IDs, broken refs, and region mismatches', () => {
  const broken = {
    ...travelCatalog,
    states: [...travelCatalog.states, travelCatalog.states[0]],
    destinations: [
      ...travelCatalog.destinations,
      {
        ...travelCatalog.destinations[0],
        id: 'dest:fake-mismatch',
        slug: 'fake-mismatch',
        name: 'Fake Mismatch',
        region: 'East India',
        stateId: 'state:rajasthan',
        cityId: 'city:does-not-exist',
        relatedPackageIds: ['pkg:nope'],
      },
    ],
  };
  const report = validateTravelCatalog(broken);
  assert.equal(report.valid, false);
  const codes = report.errors.map((e) => e.code);
  assert.ok(codes.includes('DUPLICATE_KEY'));
  assert.ok(codes.includes('REGION_MISMATCH'));
  assert.ok(codes.includes('BROKEN_REF'));
});

test('home featured cards derive consistently from travelCatalog without conflicting data', () => {
  const homeCards = getHomeFeaturedCards();
  assert.equal(homeCards.length, 6);
  for (const card of homeCards) {
    if (card.id.startsWith('dest:')) {
      const dest = travelCatalog.destinationsById.get(card.id);
      assert.equal(card.region, dest.region);
      assert.equal(card.rating, dest.rating);
      assert.equal(card.duration, dest.durationLabel);
      assert.equal(card.image, dest.image);
    } else {
      const state = travelCatalog.statesById.get(card.id);
      assert.equal(card.region, state.region);
      assert.equal(card.image, state.imageRef);
      assert.equal(card.rating, null);
    }
  }
});

test('kerala-backwater-bliss is deduplicated across addons and featuredPackages', () => {
  const fromAddon = addons.find((p) => p.slug === 'kerala-backwater-bliss');
  const fromFeatured = featuredPackages.find((p) => p.slug === 'kerala-backwater-bliss');
  assert.equal(fromAddon, fromFeatured);
  assert.equal(fromFeatured.destination, 'Kerala');
});

test('search and city slug lookup return canonical IDs and handle invalid slugs safely', () => {
  const matches = searchCities('  jaiPur ', indiaDestinations);
  assert.equal(matches.length, 1);
  assert.equal(matches[0].id, 'city:jaipur');
  assert.equal(matches[0].stateId, 'state:rajasthan');

  const city = getCityBySlug('varanasi-banaras', indiaDestinations);
  assert.equal(city.name, 'Varanasi (Banaras)');
  assert.equal(city.state, 'Uttar Pradesh');

  assert.equal(getCityBySlug('nonexistent-city-slug', indiaDestinations), null);
  assert.equal(getCityBySlug('', indiaDestinations), null);

  const suggestions = getAutocompleteSuggestions('ja', indiaDestinations, 5);
  assert.ok(suggestions.length > 0);
  assert.ok(suggestions.every((s) => s.id.startsWith('city:')));
});

test('destination filtering and sorting handle search trimming, durations, and sort order', () => {
  assert.equal(filterAndSortDestinations(featuredDestinations, { searchQuery: '  goa  ' }).length, 1);
  assert.ok(filterAndSortDestinations(featuredDestinations, { duration: '7+ Days' }).length >= 1);
  assert.equal(
    filterAndSortDestinations(featuredDestinations, { region: 'Islands', tag: 'Heritage' }).length,
    0
  );
  const byRating = filterAndSortDestinations(featuredDestinations, { sortBy: 'Highest Rated' });
  assert.ok(byRating[0].rating >= byRating[byRating.length - 1].rating);
  const byPopular = filterAndSortDestinations(featuredDestinations, { sortBy: 'Most Popular' });
  assert.ok(byPopular[0].popularScore >= byPopular[byPopular.length - 1].popularScore);
});
