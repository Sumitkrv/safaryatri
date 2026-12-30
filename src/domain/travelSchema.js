// Canonical domain schemas and normalizers for travel data (Phase 03 + Phase 13).
// Pure JavaScript (Node-testable, zero React/DOM/imageManifest dependencies).
// Never fabricates missing prices, ratings, opening hours, entry fees, or coordinates.

import { mapCanonicalCategory, inferLocationType } from './travelTaxonomy.js';
import { REGION_COORDINATES } from '../data/verifiedCoordinates.js';

export const VERIFICATION_DATE = '2026-12-29';

export const ADMIN_TYPES = Object.freeze({
  STATE: 'state',
  UNION_TERRITORY: 'union-territory',
});

export function slugify(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Official India administrative classification: 28 States + 8 Union Territories (36 total).
// Key `'Jammu & Kashmir'` preserves legacy route/image compatibility while officialName holds
// `'Jammu and Kashmir'`. Ladakh and Chandigarh are separated as independent Union Territories.
export const STATE_ADMIN_META = Object.freeze({
  // 28 States
  'Andhra Pradesh': { administrativeType: ADMIN_TYPES.STATE, region: 'South India', officialName: 'Andhra Pradesh', capital: 'Amaravati' },
  'Arunachal Pradesh': { administrativeType: ADMIN_TYPES.STATE, region: 'Northeast India', officialName: 'Arunachal Pradesh', capital: 'Itanagar' },
  Assam: { administrativeType: ADMIN_TYPES.STATE, region: 'Northeast India', officialName: 'Assam', capital: 'Dispur' },
  Bihar: { administrativeType: ADMIN_TYPES.STATE, region: 'East India', officialName: 'Bihar', capital: 'Patna' },
  Chhattisgarh: { administrativeType: ADMIN_TYPES.STATE, region: 'Central India', officialName: 'Chhattisgarh', capital: 'Raipur' },
  Goa: { administrativeType: ADMIN_TYPES.STATE, region: 'West India', officialName: 'Goa', capital: 'Panaji' },
  Gujarat: { administrativeType: ADMIN_TYPES.STATE, region: 'West India', officialName: 'Gujarat', capital: 'Gandhinagar' },
  Haryana: { administrativeType: ADMIN_TYPES.STATE, region: 'North India', officialName: 'Haryana', capital: 'Chandigarh' },
  'Himachal Pradesh': { administrativeType: ADMIN_TYPES.STATE, region: 'North India', officialName: 'Himachal Pradesh', capital: 'Shimla' },
  Jharkhand: { administrativeType: ADMIN_TYPES.STATE, region: 'East India', officialName: 'Jharkhand', capital: 'Ranchi' },
  Karnataka: { administrativeType: ADMIN_TYPES.STATE, region: 'South India', officialName: 'Karnataka', capital: 'Bengaluru' },
  Kerala: { administrativeType: ADMIN_TYPES.STATE, region: 'South India', officialName: 'Kerala', capital: 'Thiruvananthapuram' },
  'Madhya Pradesh': { administrativeType: ADMIN_TYPES.STATE, region: 'Central India', officialName: 'Madhya Pradesh', capital: 'Bhopal' },
  Maharashtra: { administrativeType: ADMIN_TYPES.STATE, region: 'West India', officialName: 'Maharashtra', capital: 'Mumbai' },
  Manipur: { administrativeType: ADMIN_TYPES.STATE, region: 'Northeast India', officialName: 'Manipur', capital: 'Imphal' },
  Meghalaya: { administrativeType: ADMIN_TYPES.STATE, region: 'Northeast India', officialName: 'Meghalaya', capital: 'Shillong' },
  Mizoram: { administrativeType: ADMIN_TYPES.STATE, region: 'Northeast India', officialName: 'Mizoram', capital: 'Aizawl' },
  Nagaland: { administrativeType: ADMIN_TYPES.STATE, region: 'Northeast India', officialName: 'Nagaland', capital: 'Kohima' },
  Odisha: { administrativeType: ADMIN_TYPES.STATE, region: 'East India', officialName: 'Odisha', capital: 'Bhubaneswar' },
  Punjab: {
    administrativeType: ADMIN_TYPES.STATE,
    region: 'North India',
    officialName: 'Punjab',
    capital: 'Chandigarh',
    classificationNote: 'Chandigarh serves as shared capital of Punjab and Haryana and is listed separately as a Union Territory.',
  },
  Rajasthan: { administrativeType: ADMIN_TYPES.STATE, region: 'West India', officialName: 'Rajasthan', capital: 'Jaipur' },
  Sikkim: { administrativeType: ADMIN_TYPES.STATE, region: 'Northeast India', officialName: 'Sikkim', capital: 'Gangtok' },
  'Tamil Nadu': { administrativeType: ADMIN_TYPES.STATE, region: 'South India', officialName: 'Tamil Nadu', capital: 'Chennai' },
  Telangana: { administrativeType: ADMIN_TYPES.STATE, region: 'South India', officialName: 'Telangana', capital: 'Hyderabad' },
  Tripura: { administrativeType: ADMIN_TYPES.STATE, region: 'Northeast India', officialName: 'Tripura', capital: 'Agartala' },
  'Uttar Pradesh': { administrativeType: ADMIN_TYPES.STATE, region: 'North India', officialName: 'Uttar Pradesh', capital: 'Lucknow' },
  Uttarakhand: { administrativeType: ADMIN_TYPES.STATE, region: 'North India', officialName: 'Uttarakhand', capital: 'Dehradun (Winter) / Gairsain (Summer)' },
  'West Bengal': { administrativeType: ADMIN_TYPES.STATE, region: 'East India', officialName: 'West Bengal', capital: 'Kolkata' },

  // 8 Union Territories
  'Andaman and Nicobar Islands': {
    administrativeType: ADMIN_TYPES.UNION_TERRITORY,
    region: 'Islands',
    officialName: 'Andaman and Nicobar Islands',
    capital: 'Sri Vijaya Puram (formerly Port Blair)',
    classificationNote: 'Permit rules apply to certain restricted islands and tribal reserves; verify latest guidelines on andaman.nic.in before travel.',
  },
  Chandigarh: {
    administrativeType: ADMIN_TYPES.UNION_TERRITORY,
    region: 'North India',
    officialName: 'Chandigarh',
    capital: 'Chandigarh',
    classificationNote: 'Union Territory since 1 Nov 1966; also serves as shared capital of Punjab and Haryana.',
  },
  'Dadra and Nagar Haveli and Daman and Diu': {
    administrativeType: ADMIN_TYPES.UNION_TERRITORY,
    region: 'West India',
    officialName: 'Dadra and Nagar Haveli and Daman and Diu',
    capital: 'Daman',
    classificationNote: 'Merged Union Territory effective 26 Jan 2020.',
  },
  Delhi: {
    administrativeType: ADMIN_TYPES.UNION_TERRITORY,
    region: 'North India',
    officialName: 'National Capital Territory of Delhi',
    capital: 'New Delhi',
  },
  'Jammu & Kashmir': {
    administrativeType: ADMIN_TYPES.UNION_TERRITORY,
    region: 'North India',
    officialName: 'Jammu and Kashmir',
    capital: 'Srinagar (Summer) / Jammu (Winter)',
    classificationNote: 'Union Territory since 31 Oct 2019. Ladakh is now listed separately as an independent Union Territory.',
  },
  Ladakh: {
    administrativeType: ADMIN_TYPES.UNION_TERRITORY,
    region: 'North India',
    officialName: 'Ladakh',
    capital: 'Leh',
    classificationNote: 'Union Territory since 31 Oct 2019. High-altitude roads and certain border-area permits remain seasonal; verify official guidelines.',
  },
  Lakshadweep: {
    administrativeType: ADMIN_TYPES.UNION_TERRITORY,
    region: 'Islands',
    officialName: 'Lakshadweep',
    capital: 'Kavaratti',
    classificationNote: 'Entry permits are required for visiting Lakshadweep; confirm current permit rules on official administration portals before booking.',
  },
  Puducherry: {
    administrativeType: ADMIN_TYPES.UNION_TERRITORY,
    region: 'South India',
    officialName: 'Puducherry',
    capital: 'Puducherry',
  },
});

// Safe alias map connecting legacy destination country labels to canonical region IDs.
export const LEGACY_REGION_ALIASES = Object.freeze({
  'andaman & nicobar': 'state:andaman-and-nicobar-islands',
  'andaman and nicobar': 'state:andaman-and-nicobar-islands',
  'jammu and kashmir': 'state:jammu-kashmir',
  'nct of delhi': 'state:delhi',
  pondicherry: 'state:puducherry',
  'daman & diu': 'state:dadra-and-nagar-haveli-and-daman-and-diu',
  'dadra and nagar haveli': 'state:dadra-and-nagar-haveli-and-daman-and-diu',
});

export function makeStateId(stateSlug) {
  return `state:${stateSlug}`;
}

export function makeCityId(citySlug) {
  return `city:${citySlug}`;
}

export function makeAttractionId(stateSlug, citySlug, placeSlug) {
  return `attr:${stateSlug}:${citySlug}:${placeSlug}`;
}

export function makeDestinationId(destSlug) {
  return `dest:${destSlug}`;
}

export function makePackageId(pkgSlug) {
  return `pkg:${pkgSlug}`;
}

export function normalizeStateRecord(rawState) {
  const slug = rawState.slug || slugify(rawState.state);
  const meta = STATE_ADMIN_META[rawState.state] || {};
  const cityIds = (rawState.cities || []).map((c) => makeCityId(c.slug || slugify(c.name)));
  return {
    id: rawState.id || makeStateId(slug),
    slug,
    name: rawState.state,
    displayName: rawState.state,
    officialName: rawState.officialName || meta.officialName || rawState.state,
    capital: meta.capital || null,
    administrativeType: rawState.administrativeType || meta.administrativeType || ADMIN_TYPES.STATE,
    region: rawState.region || meta.region || 'Unclassified',
    geographicRegion: rawState.region || meta.region || 'Unclassified',
    nickname: rawState.nickname || '',
    icon: rawState.icon || '',
    gradient: rawState.gradient || '',
    description: rawState.description || '',
    imageRef: rawState.image || '',
    coordinates: REGION_COORDINATES[slug] || null,
    cityIds,
    associatedLocationIds: cityIds,
    classificationNote: meta.classificationNote || null,
    verifiedSources: rawState.verifiedSources || ['india.gov.in', 'incredibleindia.gov.in'],
    verificationDate: rawState.verificationDate || VERIFICATION_DATE,
  };
}

export function normalizeCityRecord(rawCity, stateRecord) {
  const slug = rawCity.slug || slugify(rawCity.name);
  const cityId = rawCity.id || makeCityId(slug);
  const attractionIds = (rawCity.places || []).map((p) =>
    makeAttractionId(stateRecord.slug, slug, p.slug || slugify(p.name))
  );
  return {
    id: cityId,
    stateId: stateRecord.id,
    regionId: stateRecord.id,
    stateSlug: stateRecord.slug,
    stateName: stateRecord.name,
    slug,
    name: rawCity.name,
    type: rawCity.type || '',
    locationType: rawCity.locationType || inferLocationType(slug, rawCity.type),
    description: rawCity.description || '',
    imageRef: rawCity.image || stateRecord.imageRef || '',
    coordinates: rawCity.coordinates || null,
    attractionIds,
    verifiedSources: rawCity.verifiedSources || ['incredibleindia.gov.in'],
  };
}

export function normalizeAttractionRecord(rawPlace, cityRecord, stateRecord) {
  const slug = rawPlace.slug || slugify(rawPlace.name);
  const rawCategory = rawPlace.type || 'Uncategorized';
  return {
    id: rawPlace.id || makeAttractionId(stateRecord.slug, cityRecord.slug, slug),
    cityId: cityRecord.id,
    locationId: cityRecord.id,
    citySlug: cityRecord.slug,
    cityName: cityRecord.name,
    stateId: stateRecord.id,
    regionId: stateRecord.id,
    stateSlug: stateRecord.slug,
    stateName: stateRecord.name,
    slug,
    name: rawPlace.name,
    category: rawCategory,
    canonicalCategory: mapCanonicalCategory(rawCategory),
    description: rawPlace.desc || '',
    originalDescription: rawPlace.desc || '',
    imageRef: rawPlace.image || '',
    location: rawPlace.location || null,
    coordinates: rawPlace.coordinates || null,
    recommendedVisitDuration: rawPlace.recommendedVisitDuration || null,
    openingInformation: rawPlace.openingInformation || null,
    entryInformation: rawPlace.entryInformation || null,
    accessibilityInformation: rawPlace.accessibilityInformation || null,
    verifiedSources: rawPlace.verifiedSources || ['incredibleindia.gov.in'],
    verificationDate: rawPlace.verificationDate || VERIFICATION_DATE,
  };
}

export function normalizeDestinationRecord(rawDest, { statesByName, statesById, citiesBySlug }) {
  const slug = rawDest.slug || slugify(rawDest.name);
  const countryLower = String(rawDest.country || '').toLowerCase().trim();
  const aliasId = LEGACY_REGION_ALIASES[countryLower] || null;
  let state =
    statesByName.get(rawDest.country) ||
    (aliasId && statesById ? statesById.get(aliasId) : null) ||
    null;

  // Phase 13: Leh-Ladakh belongs to the independent Ladakh UT even if legacy country says Jammu & Kashmir.
  if (slug === 'leh-ladakh' && statesById?.has('state:ladakh')) {
    state = statesById.get('state:ladakh');
  }

  const city = citiesBySlug.get(slug) || citiesBySlug.get(slugify(rawDest.name)) || null;
  return {
    id: rawDest.id && String(rawDest.id).startsWith('dest:') ? rawDest.id : makeDestinationId(slug),
    legacyId: typeof rawDest.id === 'number' ? rawDest.id : null,
    slug,
    name: rawDest.name,
    country: rawDest.country || '',
    region: rawDest.region || state?.region || 'Unclassified',
    stateId: rawDest.stateId || state?.id || null,
    cityId: rawDest.cityId !== undefined ? rawDest.cityId : (city?.id || null),
    category: rawDest.tag || '',
    travelStyle: rawDest.tripType || '',
    durationDays: typeof rawDest.durationDays === 'number' ? rawDest.durationDays : null,
    durationLabel: typeof rawDest.durationDays === 'number' ? `${rawDest.durationDays} Nights` : '',
    bestSeason: rawDest.bestSeason || '',
    description: rawDest.desc || '',
    imageRefs: rawDest.image ? [rawDest.image] : [],
    image: rawDest.image || '',
    rating: typeof rawDest.rating === 'number' ? rawDest.rating : null,
    ratingVerified: false,
    travelersCount: typeof rawDest.travelersCount === 'number' ? rawDest.travelersCount : null,
    countsVerified: false,
    visa: rawDest.visa || '',
    inclusions: {
      flightsIncluded: Boolean(rawDest.flightsIncluded),
      resort5Star: Boolean(rawDest.resort5Star),
      transfers: Boolean(rawDest.transfers),
    },
    tagBadge: rawDest.tagBadge || '',
    popularScore: typeof rawDest.popularScore === 'number' ? rawDest.popularScore : 0,
    dateAdded: rawDest.dateAdded || null,
    mapCoords: rawDest.mapCoords || null,
    relatedPackageIds: rawDest.relatedPackageIds || [],
  };
}

export function normalizePackageRecord(rawPkg, { kind = 'tier' } = {}) {
  const slug = rawPkg.slug || slugify(rawPkg.name);
  const image = rawPkg.image ?? rawPkg.img ?? '';
  const durationText = rawPkg.durationText || rawPkg.duration || '';
  return {
    id: makePackageId(slug),
    legacyId: typeof rawPkg.id === 'number' ? rawPkg.id : null,
    slug,
    kind,
    name: rawPkg.name,
    description: rawPkg.description || '',
    destinationLabel: rawPkg.destination || '',
    destinationIds: Array.isArray(rawPkg.destinationIds) ? [...rawPkg.destinationIds] : [],
    durationDays: typeof rawPkg.durationDays === 'number' ? rawPkg.durationDays : null,
    durationText,
    tripType: rawPkg.tripType || '',
    style: rawPkg.style || '',
    hotelTier: rawPkg.hotelTier || null,
    itinerary: Array.isArray(rawPkg.itinerary) ? rawPkg.itinerary : [],
    inclusions: Array.isArray(rawPkg.features) ? rawPkg.features : [],
    exclusions: Array.isArray(rawPkg.exclusions) ? rawPkg.exclusions : [],
    pricing: {
      verified: false,
      amount: null,
      currency: 'INR',
    },
    inquiryConfig: {
      requiresAttractionSelection: false,
      requiresTripStyle: false,
      inquiryType: 'package',
    },
    availability: {
      supported: false,
      status: 'on-request',
    },
    imageRefs: image ? [image] : [],
    image,
    rating: typeof rawPkg.rating === 'number' ? rawPkg.rating : null,
    ratingVerified: false,
    travelersBooked: typeof rawPkg.travelersBooked === 'number' ? rawPkg.travelersBooked : null,
    countsVerified: false,
  };
}
