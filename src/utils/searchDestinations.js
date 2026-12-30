// Enhanced city search utilities with canonical IDs & administrative metadata.
// Preserves all existing exports and URL contracts.

import {
  slugify,
  makeStateId,
  makeCityId,
  STATE_ADMIN_META,
  ADMIN_TYPES,
} from '../domain/travelSchema.js';
import { resolveCityImage } from '../data/imageManifest.js';

/**
 * Normalise a query string: trim, lowercase, collapse spaces.
 */
export function normaliseQuery(query) {
  return (query || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Convert a city name to a URL-safe slug.
 * e.g. "Leh-Ladakh" → "leh-ladakh", "Andaman & Nicobar" → "andaman-nicobar"
 */
export function toSlug(name) {
  return slugify(name);
}

function enrichCity(city, state) {
  const stateSlug = toSlug(state.state);
  const citySlug = toSlug(city.name);
  const meta = STATE_ADMIN_META[state.state] || {};
  return {
    ...city,
    id: makeCityId(citySlug),
    slug: citySlug,
    stateId: makeStateId(stateSlug),
    stateSlug,
    state: state.state,
    stateAdministrativeType: meta.administrativeType || ADMIN_TYPES.STATE,
    stateRegion: meta.region || 'Unclassified',
    stateNickname: state.nickname,
    stateIcon: state.icon,
    stateGradient: state.gradient,
    stateImage: resolveCityImage(citySlug, state.image),
    stateDescription: state.description,
  };
}

/**
 * Search all cities across all states.
 * Supports partial, case-insensitive matching.
 * Returns an array of enriched city objects (includes state info & canonical IDs).
 */
export function searchCities(query, data) {
  const q = normaliseQuery(query);
  if (!q) return [];

  return data.flatMap((state) =>
    state.cities
      .filter((city) => city.name.toLowerCase().includes(q))
      .map((city) => enrichCity(city, state))
  );
}

/**
 * Get a single city by its slug.
 * Returns null if not found.
 */
export function getCityBySlug(slug, data) {
  const s = (slug || '').toLowerCase();
  for (const state of data) {
    for (const city of state.cities) {
      if (toSlug(city.name) === s) {
        return {
          ...enrichCity(city, state),
          // Other cities in the same state (nearby)
          nearbyCities: state.cities
            .filter((c) => toSlug(c.name) !== s)
            .slice(0, 5)
            .map((c) => ({
              ...c,
              id: makeCityId(toSlug(c.name)),
              slug: toSlug(c.name),
              state: state.state,
              stateGradient: state.gradient,
              stateImage: resolveCityImage(toSlug(c.name), state.image),
            })),
        };
      }
    }
  }
  return null;
}

/**
 * Get all cities for autocomplete suggestions (max `limit`).
 * Sorts exact prefix matches first, then partial matches.
 */
export function getAutocompleteSuggestions(query, data, limit = 6) {
  const q = normaliseQuery(query);
  if (!q || q.length < 1) return [];

  const results = [];
  for (const state of data) {
    for (const city of state.cities) {
      const name = city.name.toLowerCase();
      if (name.includes(q)) {
        const slug = toSlug(city.name);
        results.push({
          id: makeCityId(slug),
          name: city.name,
          state: state.state,
          icon: state.icon,
          slug,
          isExact: name === q,
          isPrefix: name.startsWith(q),
        });
      }
    }
  }

  // Sort: exact > prefix > partial
  results.sort((a, b) => {
    if (a.isExact !== b.isExact) return a.isExact ? -1 : 1;
    if (a.isPrefix !== b.isPrefix) return a.isPrefix ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return results.slice(0, limit);
}

/**
 * Popular destinations shown when search is blank or no results found.
 */
export const popularDestinations = [
  'Goa',
  'Manali',
  'Jaipur',
  'Rishikesh',
  'Udaipur',
  'Shimla',
  'Kerala',
  'Varanasi',
  'Mussoorie',
  'Darjeeling',
];

// Goa and Kerala are states, and Varanasi's city entry is "Varanasi (Banaras)".
const POPULAR_PATHS = {
  Goa: '/explore-india?state=Goa',
  Kerala: '/explore-india?state=Kerala',
  Varanasi: '/destination/varanasi-banaras',
};

export function popularHref(name, query = '') {
  const path = POPULAR_PATHS[name] ?? `/destination/${toSlug(name)}`;
  return path.includes('?') ? path : path + query;
}
