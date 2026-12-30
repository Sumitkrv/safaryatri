// Canonical normalized travel catalog — single runtime source of truth.
// Derived from indiaDestinations, featuredDestinations, and packages without
// duplicating data or breaking backward compatibility with existing pages.

import indiaDestinations, { getStats } from './indiaDestinations.js';
import featuredDestinations from './featuredDestinations.js';
import { allPackageRecords } from './packages.js';
import {
  slugify,
  normalizeStateRecord,
  normalizeCityRecord,
  normalizeAttractionRecord,
  normalizeDestinationRecord,
  normalizePackageRecord,
} from '../domain/travelSchema.js';

const THEMES = [
  { name: 'Himalayan Adventures', tripStyle: 'Adventure & Trekking' },
  { name: 'Royal Heritage Trail', tripStyle: 'Heritage & Culture Tour' },
  { name: 'Spiritual India', tripStyle: 'Spiritual Journey' },
];

// Build normalized graph once at module load.
function buildCatalog() {
  const states = [];
  const cities = [];
  const attractions = [];
  const statesById = new Map();
  const statesBySlug = new Map();
  const statesByName = new Map();
  const citiesById = new Map();
  const citiesBySlug = new Map();
  const attractionsById = new Map();

  for (const rawState of indiaDestinations) {
    const stateRecord = normalizeStateRecord(rawState);
    states.push(stateRecord);
    statesById.set(stateRecord.id, stateRecord);
    statesBySlug.set(stateRecord.slug, stateRecord);
    statesByName.set(stateRecord.name, stateRecord);

    for (const rawCity of rawState.cities || []) {
      const cityRecord = normalizeCityRecord(rawCity, stateRecord);
      cities.push(cityRecord);
      citiesById.set(cityRecord.id, cityRecord);
      citiesBySlug.set(cityRecord.slug, cityRecord);

      for (const rawPlace of rawCity.places || []) {
        const attractionRecord = normalizeAttractionRecord(rawPlace, cityRecord, stateRecord);
        attractions.push(attractionRecord);
        attractionsById.set(attractionRecord.id, attractionRecord);
      }
    }
  }

  const destinations = [];
  const destinationsById = new Map();
  const destinationsBySlug = new Map();

  for (const rawDest of featuredDestinations) {
    const destRecord = normalizeDestinationRecord(rawDest, { statesByName, statesById, citiesBySlug });
    destinations.push(destRecord);
    destinationsById.set(destRecord.id, destRecord);
    destinationsBySlug.set(destRecord.slug, destRecord);
  }

  const packages = [];
  const packagesById = new Map();
  const packagesBySlug = new Map();

  for (const { raw, kind } of allPackageRecords) {
    const pkgRecord = normalizePackageRecord(raw, { kind });
    packages.push(pkgRecord);
    packagesById.set(pkgRecord.id, pkgRecord);
    packagesBySlug.set(pkgRecord.slug, pkgRecord);
  }

  const themesBySlug = new Map(
    THEMES.map((t) => [slugify(t.name), { slug: slugify(t.name), theme: t.name, tripStyle: t.tripStyle }])
  );

  // Backfill relatedPackageIds on destinations from package destinationIds.
  for (const pkg of packages) {
    for (const refId of pkg.destinationIds) {
      const dest = destinationsById.get(refId);
      if (dest && !dest.relatedPackageIds.includes(pkg.id)) {
        dest.relatedPackageIds.push(pkg.id);
      }
    }
  }

  const stats = getStats(indiaDestinations);

  return {
    states,
    cities,
    attractions,
    destinations,
    packages,
    statesById,
    statesBySlug,
    statesByName,
    citiesById,
    citiesBySlug,
    attractionsById,
    destinationsById,
    destinationsBySlug,
    packagesById,
    packagesBySlug,
    themesBySlug,
    stats,
  };
}

export const travelCatalog = buildCatalog();

export function getCatalogStats() {
  return travelCatalog.stats;
}

export function getStateImageByName(stateName) {
  return travelCatalog.statesByName.get(stateName)?.imageRef || '';
}

// Single source of truth for the 6 featured cards displayed on Home.jsx.
// Prevents region, rating, duration, or image drift against featuredDestinations / indiaDestinations.
const HOME_FEATURED_SPECS = [
  { kind: 'destination', slug: 'goa', stateQuery: 'Goa' },
  { kind: 'destination', slug: 'kerala', stateQuery: 'Kerala' },
  { kind: 'state', slug: 'rajasthan', label: 'Rajasthan', stateQuery: 'Rajasthan', tag: 'Heritage', tripType: 'Heritage Tour', duration: '6 Nights', bestSeason: 'Oct – Mar' },
  { kind: 'state', slug: 'jammu-kashmir', label: 'Kashmir', stateQuery: 'Jammu & Kashmir', tag: 'Paradise', tripType: 'Romantic Getaway', duration: '5 Nights', bestSeason: 'Mar – Oct' },
  { kind: 'state', slug: 'uttarakhand', label: 'Uttarakhand', stateQuery: 'Uttarakhand', tag: 'Mountains & Spiritual', tripType: 'Spiritual Journey', duration: '4 Nights', bestSeason: 'Mar – Jun' },
  { kind: 'state', slug: 'himachal-pradesh', label: 'Himachal Pradesh', stateQuery: 'Himachal Pradesh', tag: 'Adventure', tripType: 'Adventure Package', duration: '5 Nights', bestSeason: 'Mar – Jun' },
];

export function getHomeFeaturedCards() {
  return HOME_FEATURED_SPECS.map((spec) => {
    if (spec.kind === 'destination') {
      const dest = travelCatalog.destinationsBySlug.get(spec.slug);
      if (!dest) return null;
      return {
        id: dest.id,
        slug: dest.slug,
        name: dest.name,
        region: dest.region,
        image: dest.image,
        rating: dest.rating,
        duration: dest.durationLabel,
        tripType: dest.travelStyle,
        visa: dest.visa || 'No Visa',
        bestSeason: dest.bestSeason,
        tag: dest.category,
        desc: dest.description,
        stateQuery: spec.stateQuery,
      };
    }

    const state = travelCatalog.statesBySlug.get(spec.slug);
    if (!state) return null;
    return {
      id: state.id,
      slug: state.slug,
      name: spec.label || state.name,
      region: state.region,
      image: state.imageRef,
      rating: null,
      duration: spec.duration,
      tripType: spec.tripType,
      visa: 'No Visa',
      bestSeason: spec.bestSeason,
      tag: spec.tag,
      desc: state.description,
      stateQuery: spec.stateQuery,
    };
  }).filter(Boolean);
}
