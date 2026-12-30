// Pure destination filtering, season matching, URL codec, and sorting logic (Phase 10).
// Shared by Destinations.jsx and automated unit tests; zero React or DOM dependencies.
// Note on units: destination.durationDays in featuredDestinations.js represents NIGHTS in UI copy
// (e.g. Manali: 4 Nights, Agra: 2 Nights). Legacy day-label aliases remain accepted for old links.

import { searchDestinations } from './destinationSearch.js';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export const SEASON_OPTIONS = Object.freeze([
  { value: 'All', label: 'Any Season', months: null },
  { value: 'winter', label: 'Winter (Oct–Feb)', months: ['oct', 'nov', 'dec', 'jan', 'feb'] },
  { value: 'summer', label: 'Summer (Mar–Jun)', months: ['mar', 'apr', 'may', 'jun'] },
  { value: 'monsoon', label: 'Monsoon (Jul–Sep)', months: ['jul', 'aug', 'sep'] },
]);

export const DURATION_FILTER_OPTIONS = Object.freeze([
  { value: 'All', label: 'Any Duration' },
  { value: '2-3', label: '2–3 Nights', min: 2, max: 3, legacy: '2–3 Days' },
  { value: '4-5', label: '4–5 Nights', min: 4, max: 5, legacy: '4–5 Days' },
  { value: '6+', label: '6+ Nights', min: 6, max: Infinity, legacy: '7+ Days' },
]);

export const UI_SORT_OPTIONS = Object.freeze([
  { value: 'recommended', label: 'Recommended' },
  { value: 'alpha-asc', label: 'Name: A to Z' },
  { value: 'alpha-desc', label: 'Name: Z to A' },
  { value: 'duration-asc', label: 'Shortest duration' },
  { value: 'duration-desc', label: 'Longest duration' },
]);

/**
 * Expands a season string like "Oct – Mar" or "Sep – Jun" into lowercase month tokens.
 */
export function expandSeasonMonths(seasonStr) {
  if (!seasonStr || typeof seasonStr !== 'string') return [];
  const lower = seasonStr.toLowerCase();
  if (lower.includes('year')) return [...MONTHS];

  const match = lower.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b[\s–-]+\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/);
  if (!match) return MONTHS.filter((m) => lower.includes(m));

  const start = MONTHS.indexOf(match[1]);
  const end = MONTHS.indexOf(match[2]);
  if (start === -1 || end === -1) return [];

  const result = [];
  let i = start;
  for (let steps = 0; steps < 12; steps++) {
    result.push(MONTHS[i]);
    if (i === end) break;
    i = (i + 1) % 12;
  }
  return result;
}

export function matchesSeason(dest, seasonValue) {
  if (!seasonValue || seasonValue === 'All') return true;
  const spec = SEASON_OPTIONS.find((s) => s.value === seasonValue);
  if (!spec || !spec.months) return true;
  const destMonths = expandSeasonMonths(dest.bestSeason);
  if (destMonths.length === 0) return false;
  return spec.months.some((m) => destMonths.includes(m));
}

export function matchesDuration(dest, durationValue) {
  if (!durationValue || durationValue === 'All') return true;
  const nights = typeof dest.durationDays === 'number' ? dest.durationDays : null;
  if (nights === null) return false;

  if (durationValue === '2-3' || durationValue === '2–3 Days') return nights >= 2 && nights <= 3;
  if (durationValue === '4-5' || durationValue === '4–5 Days') return nights >= 4 && nights <= 5;
  if (durationValue === '5–7 Days') return nights >= 5 && nights <= 7;
  if (durationValue === '6+' || durationValue === '7+ Days') return nights >= 6;
  return true;
}

function normalizeSortValue(sortBy) {
  if (sortBy === 'alpha-asc' || sortBy === 'Alphabetical') return 'alpha-asc';
  if (sortBy === 'alpha-desc') return 'alpha-desc';
  if (sortBy === 'duration-asc' || sortBy === 'Duration: Short to Long') return 'duration-asc';
  if (sortBy === 'duration-desc' || sortBy === 'Duration: Long to Short') return 'duration-desc';
  if (sortBy === 'Highest Rated' || sortBy === 'Newest' || sortBy === 'Most Booked') return sortBy;
  return 'recommended';
}

function numericSort(aVal, bVal, dir = 'asc') {
  const aValid = typeof aVal === 'number' && Number.isFinite(aVal);
  const bValid = typeof bVal === 'number' && Number.isFinite(bVal);
  if (!aValid && !bValid) return 0;
  if (!aValid) return 1;
  if (!bValid) return -1;
  return dir === 'asc' ? aVal - bVal : bVal - aVal;
}

/**
 * Predictable combined filtering & sorting:
 * - AND across groups (query AND regions AND tags AND duration AND season AND savedIds)
 * - OR within multi-select groups (regions, tags)
 * - Search query uses destinationSearch relevance scoring (exact > alias > category > desc)
 */
export function filterAndSortDestinations(
  destinations,
  {
    searchQuery = '',
    region = 'All',
    regions = null,
    tag = 'All',
    tags = null,
    duration = 'All',
    season = 'All',
    sortBy = 'Recommended',
    savedIds = null,
  } = {}
) {
  const savedSet = Array.isArray(savedIds) ? new Set(savedIds) : null;
  const activeRegions = Array.isArray(regions) && regions.length > 0
    ? new Set(regions)
    : region && region !== 'All'
      ? new Set([region])
      : null;
  const activeTags = Array.isArray(tags) && tags.length > 0
    ? new Set(tags)
    : tag && tag !== 'All'
      ? new Set([tag])
      : null;

  const { results: queryMatches, scores } = searchDestinations(destinations, searchQuery);
  const sortKey = normalizeSortValue(sortBy);

  return queryMatches
    .filter((d) => {
      if (savedSet && !savedSet.has(d.id)) return false;
      if (activeRegions && !activeRegions.has(d.region)) return false;
      if (activeTags && !activeTags.has(d.tag)) return false;
      if (!matchesDuration(d, duration)) return false;
      if (!matchesSeason(d, season)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortKey === 'alpha-asc') return String(a.name || '').localeCompare(String(b.name || ''));
      if (sortKey === 'alpha-desc') return String(b.name || '').localeCompare(String(a.name || ''));
      if (sortKey === 'duration-asc') {
        return numericSort(a.durationDays, b.durationDays, 'asc') || String(a.name || '').localeCompare(String(b.name || ''));
      }
      if (sortKey === 'duration-desc') {
        return numericSort(a.durationDays, b.durationDays, 'desc') || String(a.name || '').localeCompare(String(b.name || ''));
      }
      if (sortKey === 'Highest Rated') return numericSort(b.rating, a.rating, 'asc');
      if (sortKey === 'Newest') return new Date(b.dateAdded || 0) - new Date(a.dateAdded || 0);
      if (sortKey === 'Most Booked') return numericSort(b.travelersCount, a.travelersCount, 'asc');

      // Default 'recommended': prioritize search relevance when a query is present, then popularScore, then name.
      if (scores.size > 0) {
        const scoreDiff = (scores.get(b.id) || 0) - (scores.get(a.id) || 0);
        if (scoreDiff !== 0) return scoreDiff;
      }
      return numericSort(b.popularScore, a.popularScore, 'asc') || String(a.name || '').localeCompare(String(b.name || ''));
    });
}

// ─── Safe URL State Codec (allowlisted, deduplicated, zero PII) ───────────
const DURATION_LEGACY_MAP = {
  '2–3 Days': '2-3',
  '2-3': '2-3',
  '4–5 Days': '4-5',
  '4-5': '4-5',
  '6+': '6+',
  '7+ Days': '6+',
  '5–7 Days': '5–7 Days',
};

const VALID_SORT_VALUES = new Set(UI_SORT_OPTIONS.map((o) => o.value));
const VALID_SEASON_VALUES = new Set(SEASON_OPTIONS.map((o) => o.value));

function parseMultiList(rawAll, validSet) {
  const tokens = rawAll
    .flatMap((v) => String(v || '').split(','))
    .map((s) => s.trim())
    .filter((s) => s && s !== 'All' && validSet.has(s));
  return [...new Set(tokens)];
}

export function parseDiscoveryParams(searchParams, { validRegions = [], validTags = [] } = {}) {
  const regionSet = new Set(validRegions);
  const tagSet = new Set(validTags);

  const rawQ = searchParams.get('q') || '';
  const q = rawQ.slice(0, 100);
  const regions = parseMultiList(searchParams.getAll('region'), regionSet);
  const tags = parseMultiList(searchParams.getAll('style'), tagSet);

  const rawDuration = searchParams.get('duration') || 'All';
  const duration = DURATION_LEGACY_MAP[rawDuration] || 'All';

  const rawSeason = searchParams.get('season') || 'All';
  const season = VALID_SEASON_VALUES.has(rawSeason) ? rawSeason : 'All';

  const rawSort = searchParams.get('sort') || 'recommended';
  const sort = VALID_SORT_VALUES.has(rawSort) ? rawSort : 'recommended';

  const view = searchParams.get('view') === 'map' ? 'map' : 'grid';
  const saved = searchParams.get('saved') === '1';

  return { q, regions, tags, duration, season, sort, view, saved };
}

export function serializeDiscoveryParams({
  q = '',
  regions = [],
  tags = [],
  duration = 'All',
  season = 'All',
  sort = 'recommended',
  view = 'grid',
  saved = false,
} = {}) {
  const params = new URLSearchParams();
  const cleanQ = String(q || '').trim().slice(0, 100);
  if (cleanQ) params.set('q', cleanQ);
  if (regions.length > 0) params.set('region', [...new Set(regions)].join(','));
  if (tags.length > 0) params.set('style', [...new Set(tags)].join(','));
  if (duration && duration !== 'All') params.set('duration', duration);
  if (season && season !== 'All') params.set('season', season);
  if (sort && sort !== 'recommended') params.set('sort', sort);
  if (view === 'map') params.set('view', 'map');
  if (saved) params.set('saved', '1');
  return params;
}

/**
 * Safely deduplicates wishlist IDs and strips IDs no longer present in the live catalog.
 */
export function sanitizeSavedIds(rawIds, destinations) {
  if (!Array.isArray(rawIds)) return [];
  const validIds = new Set(destinations.map((d) => d.id));
  const seen = new Set();
  const out = [];
  for (const id of rawIds) {
    if (!validIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}
