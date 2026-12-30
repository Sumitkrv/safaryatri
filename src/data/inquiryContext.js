// Turns /contact?type=…&package=…&destination=… into a trusted description of
// what the visitor clicked. Only IDs found in travelCatalog are accepted, so
// nothing typed into the URL is echoed back or sent as a product name.
import { travelCatalog } from './travelCatalog.js';
import { slugify } from '../domain/travelSchema.js';
import { INQUIRY_TYPES, formatInquiryContextFields } from '../domain/inquiryContract.js';

export { slugify };

const STYLE_TO_TRIP_STYLE = {
  Beach: 'Beach & Island Escape',
  Heritage: 'Heritage & Culture Tour',
  Adventure: 'Adventure & Trekking',
  Nature: 'Nature & Wildlife',
  Spiritual: 'Spiritual Journey',
  Romantic: 'Romantic Getaway',
  'Hill Station': 'Nature & Wildlife',
};

const destinationLookup = new Map();
const registerDestination = (name, extra) => {
  const key = slugify(name);
  if (!destinationLookup.has(key)) {
    destinationLookup.set(key, { destinationId: key, destination: name, ...extra });
  }
};

for (const d of travelCatalog.destinations) {
  registerDestination(d.name, {
    canonicalDestinationId: d.id,
    stateId: d.stateId || undefined,
    cityId: d.cityId || undefined,
    state: d.country,
    tripStyle: STYLE_TO_TRIP_STYLE[d.category] || '',
  });
}
for (const s of travelCatalog.states) {
  registerDestination(s.name, {
    canonicalDestinationId: s.id,
    stateId: s.id,
    state: s.name,
  });
}
for (const c of travelCatalog.cities) {
  registerDestination(c.name, {
    canonicalDestinationId: c.id,
    stateId: c.stateId,
    cityId: c.id,
    state: c.stateName,
    city: c.name,
  });
}

const GENERAL = {
  type: INQUIRY_TYPES.GENERAL,
  label: '',
  destination: '',
  tripStyle: '',
  unknown: false,
};

export function resolveInquiry(search) {
  const params = new URLSearchParams(search);
  const type = params.get('type');

  if (type === INQUIRY_TYPES.PACKAGE) {
    const pkg = travelCatalog.packagesBySlug.get(params.get('package'));
    if (!pkg) return { ...GENERAL, unknown: true };
    const rawDate = params.get('date') || '';
    const preferredDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '';
    const flexibleDates = params.get('flexible') === '1';
    const rawTravelers = Number(params.get('travelers'));
    const travelers = Number.isInteger(rawTravelers) && rawTravelers >= 1 && rawTravelers <= 50 ? String(rawTravelers) : '';
    const rawGroup = params.get('group') || '';
    const groupType = ['Solo', 'Couple', 'Family', 'Friends / Group'].includes(rawGroup) ? rawGroup : '';
    const stayPreference = (params.get('stay') || '').trim().slice(0, 60);
    return {
      ...GENERAL,
      type,
      packageId: pkg.slug,
      canonicalPackageId: pkg.id,
      packageName: pkg.name,
      duration: pkg.durationText,
      destination: pkg.destinationLabel,
      tripStyle: STYLE_TO_TRIP_STYLE[pkg.style] || '',
      preferredDate,
      flexibleDates,
      travelers,
      groupType,
      stayPreference,
      label: [pkg.name, pkg.durationText].filter(Boolean).join(' · '),
    };
  }

  if (type === INQUIRY_TYPES.DESTINATION) {
    const found = destinationLookup.get(params.get('destination'));
    if (!found) return { ...GENERAL, unknown: true };
    return { ...GENERAL, ...found, type, label: found.destination };
  }

  if (type === INQUIRY_TYPES.CUSTOM) {
    const theme = travelCatalog.themesBySlug.get(params.get('theme'));
    return {
      ...GENERAL,
      ...(theme ? { theme: theme.theme, tripStyle: theme.tripStyle } : {}),
      type,
      label: theme ? `Custom trip: ${theme.theme}` : 'Custom trip',
    };
  }

  if (type === INQUIRY_TYPES.CONSULTATION) {
    return {
      ...GENERAL,
      type,
      label: 'Travel consultation',
    };
  }

  return GENERAL;
}

// Extra fields sent with the inquiry so the agency sees what was clicked.
export function inquiryFields(context) {
  return formatInquiryContextFields(context);
}
