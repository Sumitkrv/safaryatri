// Pure Tour Packages Discovery, Comparison & Normalization Engine (Phase 15).
// Zero React/DOM/imageManifest dependencies so tests execute directly in Node.
// Unifies Service Tiers (Silver/Gold/Platinum) and Destination Packages with zero drift,
// zero fabricated pricing/ratings, and zero inclusion contradictions.

import { normalizeText, tokenizeQuery } from './destinationSearch.js';

export const MAX_COMPARE_PACKAGES = 3;

export const PACKAGE_DURATION_OPTIONS = Object.freeze([
  { value: 'All', label: 'All Durations' },
  { value: '1-3', label: '1–3 Days' },
  { value: '4-5', label: '4–5 Days' },
  { value: '6-7', label: '6–7 Days' },
  { value: '8+', label: '8+ Days' },
]);

export const PACKAGE_SORT_OPTIONS = Object.freeze([
  { value: 'recommended', label: 'Recommended' },
  { value: 'duration-asc', label: 'Shortest Duration' },
  { value: 'duration-desc', label: 'Longest Duration' },
  { value: 'name-asc', label: 'Name: A–Z' },
]);

export const PACKAGE_KIND_OPTIONS = Object.freeze([
  { value: 'All', label: 'All Types' },
  { value: 'tier', label: 'Service Tiers' },
  { value: 'destination', label: 'Destination Packages' },
]);

/**
 * Derives an honest, contradiction-free meal plan label directly from package features/flags.
 * Fixes the legacy contradiction where Silver Getaway showed both "All Meals Included" and "Daily Buffet Breakfast".
 */
export function resolveMealPlan(pkg) {
  const feats = (pkg.inclusions || pkg.features || []).map((f) => String(f).toLowerCase());
  if (feats.some((f) => f.includes('all meals') || f.includes('all-inclusive'))) return 'All Meals Included';
  if (feats.some((f) => f.includes('breakfast'))) return 'Daily Breakfast';
  if (pkg.slug === 'platinum-journey') return 'Confirm on quotation (custom dining)';
  if (pkg.mealsIncluded === true) return 'Meals included (confirm plan on quote)';
  return 'Not specified';
}

export function resolveFlightStatus(pkg) {
  if (pkg.flightsIncluded === true) return 'Included (confirm class on quote)';
  if (pkg.flightsIncluded === false) return 'Not included / optional add-on';
  return 'Not specified';
}

export function resolveTransferStatus(pkg) {
  const feats = (pkg.inclusions || pkg.features || []).map((f) => String(f).toLowerCase());
  if (feats.some((f) => f.includes('private') && (f.includes('car') || f.includes('transfer') || f.includes('helicopter')))) {
    return 'Private transfers included';
  }
  if (feats.some((f) => f.includes('shared') && f.includes('transfer'))) {
    return 'Shared airport transfers';
  }
  if (feats.some((f) => f.includes('transfer'))) return 'Transfers included';
  if (pkg.transfersIncluded === true) return 'Transfers included';
  return 'Not specified';
}

/**
 * Normalizes a raw or catalog package record into one consistent display/comparison object.
 */
export function normalizeUnifiedPackage(raw, kind = 'destination') {
  const isTier = kind === 'tier' || ['silver-getaway', 'gold-experience', 'platinum-journey'].includes(raw.slug);
  const features = Array.isArray(raw.inclusions)
    ? raw.inclusions
    : Array.isArray(raw.features)
      ? raw.features
      : [];
  const exclusions = Array.isArray(raw.exclusions) ? raw.exclusions : [];
  const durationDays = typeof raw.durationDays === 'number' ? raw.durationDays : null;
  const durationNights = durationDays && durationDays > 0 ? durationDays - 1 : null;
  const durationLabel =
    raw.durationText ||
    raw.duration ||
    (durationDays ? `${durationDays} Days / ${durationNights} Nights` : 'Flexible duration');
  const destination = raw.destinationLabel || raw.destination || 'India';
  const style = raw.style || 'Custom';

  const normalized = {
    id: raw.id || `pkg:${raw.slug}`,
    slug: raw.slug,
    name: raw.name,
    kind: isTier ? 'tier' : 'destination',
    kindLabel: isTier ? 'Service Tier' : 'Destination Package',
    destination,
    destinationIds: Array.isArray(raw.destinationIds) ? raw.destinationIds : [],
    tripType: raw.tripType || style,
    style,
    durationDays,
    durationNights,
    durationLabel,
    description: raw.description || '',
    hotelTier: raw.hotelTier || null,
    flightsIncluded: typeof raw.flightsIncluded === 'boolean' ? raw.flightsIncluded : null,
    transfersIncluded: typeof raw.transfersIncluded === 'boolean' ? raw.transfersIncluded : null,
    inclusions: features,
    exclusions,
    itinerary: Array.isArray(raw.itinerary) ? raw.itinerary : [],
    image: raw.image || raw.img || '',
    pricingStatus: 'Request a Quote',
    pricingVerified: false,
  };

  normalized.mealPlan = resolveMealPlan(normalized);
  normalized.flightStatus = resolveFlightStatus(normalized);
  normalized.transferStatus = resolveTransferStatus(normalized);
  return normalized;
}

/**
 * Merges and deduplicates packages, addons, featuredPackages, and featuredOffer
 * into one authoritative runtime list preserving exact slugs.
 */
export function buildUnifiedPackageCatalog({ packages = [], addons = [], featuredPackages = [], featuredOffer = null } = {}) {
  const seen = new Set();
  const out = [];
  const push = (raw, kind) => {
    if (!raw?.slug || seen.has(raw.slug)) return;
    seen.add(raw.slug);
    out.push(normalizeUnifiedPackage(raw, kind));
  };
  for (const p of packages) push(p, 'tier');
  for (const p of featuredPackages) push(p, 'destination');
  for (const p of addons) push(p, 'destination');
  if (featuredOffer) push(featuredOffer, 'destination');
  return out;
}

export function matchesPackageDuration(pkg, range) {
  if (!range || range === 'All') return true;
  if (typeof pkg.durationDays !== 'number') return false;
  if (range === '1-3') return pkg.durationDays >= 1 && pkg.durationDays <= 3;
  if (range === '4-5') return pkg.durationDays >= 4 && pkg.durationDays <= 5;
  if (range === '6-7') return pkg.durationDays >= 6 && pkg.durationDays <= 7;
  if (range === '8+') return pkg.durationDays >= 8;
  return true;
}

export function matchesPackageQuery(pkg, query) {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return true;
  const haystack = normalizeText([
    pkg.name,
    pkg.destination,
    pkg.tripType,
    pkg.style,
    pkg.hotelTier || '',
    pkg.durationLabel,
    pkg.description,
    pkg.mealPlan,
    ...pkg.inclusions,
    ...pkg.itinerary.flatMap((d) => [d.title || '', d.desc || '']),
  ].join(' '));
  return tokens.every((tok) => haystack.includes(tok));
}

export function filterAndSortPackages(
  list = [],
  { q = '', kind = 'All', style = 'All', dest = 'All', duration = 'All', sort = 'recommended' } = {}
) {
  const filtered = list.filter((pkg) => {
    if (kind !== 'All' && pkg.kind !== kind) return false;
    if (style !== 'All' && pkg.style !== style) return false;
    if (dest !== 'All' && pkg.destination.toLowerCase() !== dest.toLowerCase()) return false;
    if (!matchesPackageDuration(pkg, duration)) return false;
    if (!matchesPackageQuery(pkg, q)) return false;
    return true;
  });

  const sorted = [...filtered];
  if (sort === 'duration-asc') {
    sorted.sort((a, b) => (a.durationDays ?? 999) - (b.durationDays ?? 999) || a.name.localeCompare(b.name));
  } else if (sort === 'duration-desc') {
    sorted.sort((a, b) => (b.durationDays ?? -1) - (a.durationDays ?? -1) || a.name.localeCompare(b.name));
  } else if (sort === 'name-asc') {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  }
  return sorted;
}

export function getPackageFilterOptions(list = []) {
  const styleCounts = new Map();
  const destSet = new Set();
  for (const pkg of list) {
    if (pkg.style) styleCounts.set(pkg.style, (styleCounts.get(pkg.style) || 0) + 1);
    if (pkg.destination) destSet.add(pkg.destination);
  }
  return {
    styles: [
      { value: 'All', label: 'All Styles', count: list.length },
      ...[...styleCounts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([value, count]) => ({ value, label: value, count })),
    ],
    destinations: ['All', ...[...destSet].sort((a, b) => a.localeCompare(b))],
  };
}

export function toggleCompareSlug(current = [], slug, max = MAX_COMPARE_PACKAGES) {
  if (!slug) return { list: current, limitReached: false };
  if (current.includes(slug)) {
    return { list: current.filter((s) => s !== slug), limitReached: false };
  }
  if (current.length >= max) {
    return { list: current, limitReached: true };
  }
  return { list: [...current, slug], limitReached: false };
}

export function parsePackageParams(searchParams, { validStyles = [], validDestinations = [] } = {}) {
  const params = searchParams instanceof URLSearchParams ? searchParams : new URLSearchParams(searchParams || '');
  const q = (params.get('q') || '').trim();
  const rawKind = params.get('kind') || 'All';
  const kind = ['tier', 'destination'].includes(rawKind) ? rawKind : 'All';
  const rawStyle = params.get('style') || 'All';
  const style = validStyles.length === 0 || validStyles.includes(rawStyle) ? rawStyle : 'All';
  const rawDest = params.get('destination') || params.get('dest') || 'All';
  const dest =
    validDestinations.length === 0
      ? rawDest
      : validDestinations.find((d) => d.toLowerCase() === rawDest.toLowerCase()) || 'All';
  const rawDur = params.get('duration') || 'All';
  const duration = PACKAGE_DURATION_OPTIONS.some((d) => d.value === rawDur) ? rawDur : 'All';
  const rawSort = params.get('sort') || 'recommended';
  const sort = PACKAGE_SORT_OPTIONS.some((s) => s.value === rawSort) ? rawSort : 'recommended';

  return { q, kind, style, dest, duration, sort };
}

export function serializePackageParams({ q = '', kind = 'All', style = 'All', dest = 'All', duration = 'All', sort = 'recommended' } = {}) {
  const params = new URLSearchParams();
  if (q && q.trim()) params.set('q', q.trim());
  if (kind && kind !== 'All') params.set('kind', kind);
  if (style && style !== 'All') params.set('style', style);
  if (dest && dest !== 'All') params.set('destination', dest);
  if (duration && duration !== 'All') params.set('duration', duration);
  if (sort && sort !== 'recommended') params.set('sort', sort);
  return params;
}

export const PACKAGE_FAQS = Object.freeze([
  {
    id: 'faq-customize',
    question: 'Can these tour packages be customized?',
    answer: 'Yes. You can adjust travel dates, accommodation preferences, transport type, and sightseeing stops — or build a day-by-day plan in our Custom Itinerary Builder.',
  },
  {
    id: 'faq-quote',
    question: 'Why do packages show "Request a Quote" instead of a fixed price?',
    answer: 'Exact pricing depends on travel season, group size, room preferences, and transport choices. Sharing an inquiry lets our team prepare a tailored quotation before anything is confirmed.',
  },
  {
    id: 'faq-inclusions',
    question: 'What is included in each package?',
    answer: 'Each package card, details view, and comparison column lists only the inclusions configured in our catalog. Items not listed — including taxes, flights, and optional activities — are clarified in your quotation.',
  },
  {
    id: 'faq-accommodation',
    question: 'Can I upgrade or change the accommodation style?',
    answer: 'Yes. Mention your preferred stay category (standard, heritage, resort, homestay, or luxury) when submitting your inquiry and we will check suitable options.',
  },
  {
    id: 'faq-dates',
    question: 'Can I travel on flexible dates?',
    answer: 'Yes. You do not need finalized travel dates to request a quotation or customize a package.',
  },
]);
