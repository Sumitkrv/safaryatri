// Pure domain helpers for Explore India (/explore-india, Phase 12).
// Dependency-free of React, DOM, and imageManifest so unit tests run directly in Node.

import { normalizeText } from './destinationSearch.js';
import { slugify, STATE_ADMIN_META, ADMIN_TYPES } from './travelSchema.js';

export const EXPLORE_REGIONS = Object.freeze([
  'All Regions',
  'North India',
  'South India',
  'West India',
  'East India',
  'Central India',
  'Northeast India',
  'Union Territories',
]);

export function getStateSlug(stateName) {
  return slugify(stateName);
}

export function getCitySlug(cityName) {
  return slugify(cityName);
}

export function getStateMeta(stateName) {
  const meta = STATE_ADMIN_META[stateName] || {};
  return {
    administrativeType: meta.administrativeType || ADMIN_TYPES.STATE,
    administrativeLabel:
      meta.administrativeType === ADMIN_TYPES.UNION_TERRITORY ? 'Union Territory' : 'State',
    region: meta.region || 'Unclassified',
    classificationNote: meta.classificationNote || null,
  };
}

/**
 * Computes strictly accurate counts from the actual state/city/place dataset.
 * Never claims full national coverage (India has 28 states & 8 UTs nationally).
 */
export function computeExploreStats(states = []) {
  let totalStates = 0;
  let totalUnionTerritories = 0;
  let totalCities = 0;
  let totalPlaces = 0;
  const byRegion = { 'All Regions': states.length, 'Union Territories': 0 };

  for (const s of states) {
    const meta = getStateMeta(s.state);
    if (meta.administrativeType === ADMIN_TYPES.UNION_TERRITORY) {
      totalUnionTerritories++;
      byRegion['Union Territories'] = (byRegion['Union Territories'] || 0) + 1;
    } else {
      totalStates++;
    }
    if (meta.region && meta.region !== 'Unclassified') {
      byRegion[meta.region] = (byRegion[meta.region] || 0) + 1;
    }
    const cities = s.cities || [];
    totalCities += cities.length;
    for (const c of cities) {
      totalPlaces += (c.places || []).length;
    }
  }

  return {
    totalStates,
    totalUnionTerritories,
    totalEntries: states.length,
    totalCities,
    totalPlaces,
    byRegion,
  };
}

export function getStateTotals(stateObj) {
  const cities = stateObj?.cities || [];
  let placesCount = 0;
  const categoryCounts = new Map();
  for (const c of cities) {
    for (const p of c.places || []) {
      placesCount++;
      const cat = p.type || 'Other';
      categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
    }
  }
  const topCategories = [...categoryCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  return { citiesCount: cities.length, placesCount, topCategories };
}

export function filterStatesByRegion(states = [], region = 'All Regions') {
  if (!region || region === 'All Regions') return states;
  if (region === 'Union Territories') {
    return states.filter((s) => getStateMeta(s.state).administrativeType === ADMIN_TYPES.UNION_TERRITORY);
  }
  return states.filter((s) => getStateMeta(s.state).region === region);
}

/**
 * Grouped live search suggestions across states/UTs, cities, attractions, and categories.
 * Every hit carries exact parent state/city slugs so selecting jumps to the right level.
 */
export function buildExploreSuggestions(query, states = [], { limitPerGroup = 5 } = {}) {
  const normQ = normalizeText(query);
  if (!normQ) {
    return { states: [], cities: [], attractions: [], categories: [], total: 0 };
  }

  const stateHits = [];
  const cityHits = [];
  const attrHits = [];
  const categoryCounts = new Map();

  for (const s of states) {
    const stateSlug = getStateSlug(s.state);
    const meta = getStateMeta(s.state);
    const sNorm = normalizeText(`${s.state} ${s.nickname || ''}`);

    if (sNorm.includes(normQ) && stateHits.length < limitPerGroup) {
      stateHits.push({
        id: `s:${stateSlug}`,
        type: 'state',
        label: s.state,
        meta: `${meta.administrativeLabel} · ${meta.region}`,
        stateName: s.state,
        stateSlug,
      });
    }

    for (const c of s.cities || []) {
      const citySlug = getCitySlug(c.name);
      const cNorm = normalizeText(`${c.name} ${c.type || ''}`);
      if (cNorm.includes(normQ) && cityHits.length < limitPerGroup) {
        cityHits.push({
          id: `c:${stateSlug}:${citySlug}`,
          type: 'city',
          label: c.name,
          meta: `${c.type || 'City'} · ${s.state}`,
          stateName: s.state,
          stateSlug,
          cityName: c.name,
          citySlug,
        });
      }

      for (const p of c.places || []) {
        const cat = p.type || '';
        if (cat) {
          categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
        }
        if (normQ.length >= 2 && attrHits.length < limitPerGroup) {
          const pNorm = normalizeText(`${p.name} ${p.type || ''}`);
          if (pNorm.includes(normQ)) {
            attrHits.push({
              id: `a:${stateSlug}:${citySlug}:${slugify(p.name)}`,
              type: 'attraction',
              label: p.name,
              meta: `${c.name}, ${s.state} · ${p.type || 'Attraction'}`,
              stateName: s.state,
              stateSlug,
              cityName: c.name,
              citySlug,
              attractionName: p.name,
            });
          }
        }
      }
    }
  }

  const catHits = [...categoryCounts.entries()]
    .filter(([cat]) => normalizeText(cat).includes(normQ))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limitPerGroup)
    .map(([cat, count]) => ({
      id: `cat:${slugify(cat)}`,
      type: 'category',
      label: cat,
      meta: `Category · ${count} attraction${count === 1 ? '' : 's'}`,
      value: cat,
    }));

  const total = stateHits.length + cityHits.length + attrHits.length + catHits.length;
  return { states: stateHits, cities: cityHits, attractions: attrHits, categories: catHits, total };
}

/**
 * Filter states when a visitor filters by attraction category chip (from search suggestion).
 */
export function filterStatesByCategory(states = [], category = '') {
  const norm = normalizeText(category);
  if (!norm) return states;
  return states.filter((s) =>
    (s.cities || []).some((c) => (c.places || []).some((p) => normalizeText(p.type) === norm))
  );
}

/**
 * Extract sorted unique attraction categories for a single city.
 */
export function getCityCategories(city) {
  const counts = new Map();
  for (const p of city?.places || []) {
    const cat = p.type || 'Other';
    counts.set(cat, (counts.get(cat) || 0) + 1);
  }
  return [
    { value: 'All', label: 'All', count: (city?.places || []).length },
    ...[...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ value: name, label: name, count })),
  ];
}

/**
 * Filter attractions inside a city by category and in-city search text.
 */
export function filterCityAttractions(places = [], { category = 'All', query = '' } = {}) {
  const normQ = normalizeText(query);
  return places.filter((p) => {
    if (category && category !== 'All' && (p.type || 'Other') !== category) return false;
    if (!normQ) return true;
    return normalizeText(`${p.name} ${p.desc || ''} ${p.type || ''}`).includes(normQ);
  });
}

/**
 * Groups selected places by state -> city for clear review in the Trip Workspace.
 */
export function groupSelectedByStateAndCity(selectedPlaces = []) {
  const stateMap = new Map();
  for (const place of selectedPlaces) {
    const stateName = place.state || 'Selected Places';
    const cityName = place.city || 'General';
    if (!stateMap.has(stateName)) stateMap.set(stateName, new Map());
    const cityMap = stateMap.get(stateName);
    if (!cityMap.has(cityName)) cityMap.set(cityName, []);
    cityMap.get(cityName).push(place);
  }
  return [...stateMap.entries()].map(([state, cityMap]) => ({
    state,
    cities: [...cityMap.entries()].map(([city, places]) => ({ city, places })),
  }));
}

/**
 * Safe URL codec supporting both legacy ?state=Goa and slugified ?state=uttarakhand&city=haridwar&region=North+India.
 * Reports invalid state/city params cleanly without crashing or hiding errors.
 */
export function parseExploreParams(searchParams, states = []) {
  const params = searchParams instanceof URLSearchParams ? searchParams : new URLSearchParams(searchParams || '');
  const rawRegion = params.get('region') || '';
  const region = EXPLORE_REGIONS.includes(rawRegion) ? rawRegion : 'All Regions';
  const rawCategory = (params.get('category') || '').trim();
  const rawState = (params.get('state') || '').trim();
  const rawCity = (params.get('city') || '').trim();
  const rawHighlight = (params.get('highlight') || '').trim();

  let stateObj = null;
  let invalidState = false;
  if (rawState) {
    const targetSlug = slugify(rawState);
    stateObj =
      states.find((s) => s.state.toLowerCase() === rawState.toLowerCase() || getStateSlug(s.state) === targetSlug) ||
      null;
    if (!stateObj) invalidState = true;
  }

  let cityObj = null;
  let invalidCity = false;
  if (rawCity && stateObj) {
    const targetCitySlug = slugify(rawCity);
    cityObj =
      (stateObj.cities || []).find(
        (c) => c.name.toLowerCase() === rawCity.toLowerCase() || getCitySlug(c.name) === targetCitySlug
      ) || null;
    if (!cityObj) invalidCity = true;
  } else if (rawCity && !stateObj) {
    invalidCity = true;
  }

  return {
    region,
    category: rawCategory,
    stateObj,
    stateSlug: stateObj ? getStateSlug(stateObj.state) : '',
    cityObj,
    citySlug: cityObj ? getCitySlug(cityObj.name) : '',
    highlightAttraction: rawHighlight,
    invalidState,
    invalidCity,
    bookRequested: params.get('book') === 'true',
  };
}

export function serializeExploreParams({ region = 'All Regions', category = '', state = '', city = '', highlight = '' } = {}) {
  const params = new URLSearchParams();
  if (region && region !== 'All Regions') params.set('region', region);
  if (category) params.set('category', category);
  if (state) params.set('state', state);
  if (city && state) params.set('city', city);
  if (highlight && city && state) params.set('highlight', highlight);
  return params;
}
