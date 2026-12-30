// Pure, canonical Custom Itinerary Builder engine (Phase 14).
// Zero React/DOM/imageManifest dependencies so all tests run directly in Node.
// Never invents prices, driving times, attraction visit durations, or AI claims.

import { REGION_COORDINATES } from '../data/verifiedCoordinates.js';
import { slugify } from './travelSchema.js';

export const DRAFT_SCHEMA_VERSION = 1;
export const MAX_TRAVELERS = 50;
export const MAX_DAYS = 21;
export const OVERLOADED_DAY_THRESHOLD = 4;

export const VEHICLE_OPTIONS = Object.freeze([
  'Sedan (up to 4)',
  'SUV / MUV (up to 6)',
  'Tempo Traveller',
  'Mini Bus / Coach',
  'Luxury Vehicle',
  'No Vehicle Required',
  'Need Advice',
]);

export const ACCOMMODATION_OPTIONS = Object.freeze([
  'Need Accommodation',
  'Already Arranged',
  'Budget Stay',
  'Standard Stay',
  'Premium Stay',
  'Luxury Stay',
  'Heritage Property',
  'Resort',
  'Homestay',
]);

export const TRAVEL_PACE_OPTIONS = Object.freeze([
  'Relaxed',
  'Balanced',
  'Fast-paced',
]);

export const GROUP_TYPE_OPTIONS = Object.freeze([
  'Solo',
  'Couple',
  'Family',
  'Friends / Group',
]);

export const TRIP_STYLE_TAGS = Object.freeze([
  'Heritage',
  'Spiritual',
  'Adventure',
  'Nature',
  'Relaxation',
  'Family-friendly',
  'Honeymoon',
  'Wildlife',
  'Local Culture',
]);

export const BUDGET_OPTIONS = Object.freeze([
  { id: 'flexible', label: 'Flexible Budget' },
  { id: 'per-person', label: 'Target Per-Person Budget' },
  { id: 'total', label: 'Target Total Trip Budget' },
  { id: 'assist', label: 'Need Help Budgeting' },
]);

let idCounter = 1;
export function makeLocalId(prefix = 'id') {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

// Local calendar date ISO string YYYY-MM-DD (avoids UTC off-by-one shifts).
export function todayLocalISO(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidISODate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function addDaysISO(iso, delta) {
  if (!isValidISODate(iso)) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + delta);
  return todayLocalISO(dt);
}

export function diffDaysInclusive(startISO, endISO) {
  if (!isValidISODate(startISO) || !isValidISODate(endISO)) return null;
  const [y1, m1, d1] = startISO.split('-').map(Number);
  const [y2, m2, d2] = endISO.split('-').map(Number);
  const ms = new Date(y2, m2 - 1, d2).getTime() - new Date(y1, m1 - 1, d1).getTime();
  return Math.round(ms / 86400000) + 1;
}

export function validateDateRange({ startDate, endDate, flexibleDates }, today = todayLocalISO()) {
  const errors = {};
  if (flexibleDates) return errors;
  if (!startDate) {
    errors.startDate = 'Choose a start date or select Flexible dates';
    return errors;
  }
  if (!isValidISODate(startDate)) {
    errors.startDate = 'Enter a valid start date';
    return errors;
  }
  if (startDate < today) {
    errors.startDate = 'Start date cannot be in the past';
  }
  if (endDate) {
    if (!isValidISODate(endDate)) {
      errors.endDate = 'Enter a valid end date';
    } else if (endDate < startDate) {
      errors.endDate = 'End date must be on or after the start date';
    } else if (diffDaysInclusive(startDate, endDate) > MAX_DAYS) {
      errors.endDate = `Keep self-planned itineraries within ${MAX_DAYS} days (or use Custom Trip Inquiry)`;
    }
  }
  return errors;
}

export function validateTravelers({ adults = 1, children = 0 } = {}) {
  const errors = {};
  const a = Number(adults);
  const c = Number(children);
  if (!Number.isInteger(a) || a < 1) errors.adults = 'At least 1 adult traveler is required';
  if (!Number.isInteger(c) || c < 0) errors.children = 'Children count cannot be negative';
  if (!errors.adults && !errors.children && a + c > MAX_TRAVELERS) {
    errors.travelers = `For groups over ${MAX_TRAVELERS} travelers, please submit a direct group inquiry.`;
  }
  return errors;
}

export function createDay(dayNumber, { id, date = '', cityName = '', stateName = '', attractionIds = [], notes = '' } = {}) {
  return {
    id: id || makeLocalId('day'),
    dayNumber,
    date,
    cityName,
    stateName,
    attractionIds: [...new Set(attractionIds)],
    notes: String(notes || '').slice(0, 500),
  };
}

export function createEmptyDraft({ title = 'My Custom India Trip', durationDays = 3 } = {}) {
  const safeDays = Math.max(1, Math.min(MAX_DAYS, durationDays));
  return {
    schemaVersion: DRAFT_SCHEMA_VERSION,
    tripId: makeLocalId('trip'),
    title,
    selectedStateIds: [],
    selectedCityIds: [],
    selectedAttractionIds: [],
    flexibleDates: true,
    startDate: '',
    endDate: '',
    durationDays: safeDays,
    days: Array.from({ length: safeDays }, (_, i) => createDay(i + 1)),
    adults: 2,
    children: 0,
    groupType: 'Couple',
    travelStyles: [],
    transport: {
      vehicle: 'Need Advice',
      pickupLocation: '',
      dropLocation: '',
      luggageNote: '',
      intercityMode: '',
    },
    accommodation: {
      preference: 'Need Accommodation',
      roomsNote: '',
    },
    guideRequired: 'No',
    pace: 'Balanced',
    mealPreference: '',
    specialRequirements: '',
    budget: {
      mode: 'assist',
      currency: 'INR',
      amount: '',
    },
  };
}

function renumberDays(days, startDate = '', flexibleDates = true) {
  return days.map((day, i) => ({
    ...day,
    dayNumber: i + 1,
    date: !flexibleDates && isValidISODate(startDate) ? addDaysISO(startDate, i) : '',
  }));
}

export function syncDaysToDuration(draft, targetDays) {
  const count = Math.max(1, Math.min(MAX_DAYS, Math.round(Number(targetDays) || 1)));
  let nextDays = [...draft.days];
  if (count > nextDays.length) {
    while (nextDays.length < count) {
      nextDays.push(createDay(nextDays.length + 1));
    }
  } else if (count < nextDays.length) {
    // Only truncate trailing days cleanly; UI confirms first if populated.
    nextDays = nextDays.slice(0, count);
  }
  return {
    ...draft,
    durationDays: count,
    endDate: !draft.flexibleDates && isValidISODate(draft.startDate) ? addDaysISO(draft.startDate, count - 1) : draft.endDate,
    days: renumberDays(nextDays, draft.startDate, draft.flexibleDates),
  };
}

export function getUnassignedAttractionIds(draft) {
  const assigned = new Set();
  for (const d of draft.days) {
    for (const id of d.attractionIds) assigned.add(id);
  }
  return draft.selectedAttractionIds.filter((id) => !assigned.has(id));
}

export function addAttractionToDraft(draft, attraction) {
  if (!attraction?.id) return draft;
  if (draft.selectedAttractionIds.includes(attraction.id)) return draft;
  return {
    ...draft,
    selectedStateIds: draft.selectedStateIds.includes(attraction.stateId)
      ? draft.selectedStateIds
      : [...draft.selectedStateIds, attraction.stateId].filter(Boolean),
    selectedCityIds: draft.selectedCityIds.includes(attraction.cityId)
      ? draft.selectedCityIds
      : [...draft.selectedCityIds, attraction.cityId].filter(Boolean),
    selectedAttractionIds: [...draft.selectedAttractionIds, attraction.id],
  };
}

export function removeAttractionFromDraft(draft, attractionId) {
  return {
    ...draft,
    selectedAttractionIds: draft.selectedAttractionIds.filter((id) => id !== attractionId),
    days: draft.days.map((d) => ({
      ...d,
      attractionIds: d.attractionIds.filter((id) => id !== attractionId),
    })),
  };
}

export function addCityToDraft(draft, city) {
  if (!city?.id) return draft;
  return {
    ...draft,
    selectedStateIds: draft.selectedStateIds.includes(city.stateId)
      ? draft.selectedStateIds
      : [...draft.selectedStateIds, city.stateId].filter(Boolean),
    selectedCityIds: draft.selectedCityIds.includes(city.id)
      ? draft.selectedCityIds
      : [...draft.selectedCityIds, city.id],
  };
}

export function removeCityFromDraft(draft, cityId, attractionsById = new Map()) {
  const keptAttrIds = draft.selectedAttractionIds.filter((id) => {
    const attr = attractionsById.get(id);
    return attr ? attr.cityId !== cityId : true;
  });
  const keptSet = new Set(keptAttrIds);
  return {
    ...draft,
    selectedCityIds: draft.selectedCityIds.filter((id) => id !== cityId),
    selectedAttractionIds: keptAttrIds,
    days: draft.days.map((d) => ({
      ...d,
      attractionIds: d.attractionIds.filter((id) => keptSet.has(id)),
    })),
  };
}

export function addDay(draft) {
  if (draft.days.length >= MAX_DAYS) return draft;
  const nextDays = [...draft.days, createDay(draft.days.length + 1)];
  return {
    ...draft,
    durationDays: nextDays.length,
    endDate: !draft.flexibleDates && isValidISODate(draft.startDate) ? addDaysISO(draft.startDate, nextDays.length - 1) : draft.endDate,
    days: renumberDays(nextDays, draft.startDate, draft.flexibleDates),
  };
}

export function removeDay(draft, dayId, { keepAttractions = true } = {}) {
  if (draft.days.length <= 1) return draft;
  const target = draft.days.find((d) => d.id === dayId);
  if (!target) return draft;
  const remaining = draft.days.filter((d) => d.id !== dayId);
  const droppedSet = new Set(keepAttractions ? [] : target.attractionIds);
  return {
    ...draft,
    durationDays: remaining.length,
    selectedAttractionIds: keepAttractions
      ? draft.selectedAttractionIds
      : draft.selectedAttractionIds.filter((id) => !droppedSet.has(id)),
    endDate: !draft.flexibleDates && isValidISODate(draft.startDate) ? addDaysISO(draft.startDate, remaining.length - 1) : draft.endDate,
    days: renumberDays(remaining, draft.startDate, draft.flexibleDates),
  };
}

export function reorderDays(draft, fromIndex, toIndex) {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= draft.days.length || toIndex >= draft.days.length) {
    return draft;
  }
  const nextDays = [...draft.days];
  const [moved] = nextDays.splice(fromIndex, 1);
  nextDays.splice(toIndex, 0, moved);
  return {
    ...draft,
    days: renumberDays(nextDays, draft.startDate, draft.flexibleDates),
  };
}

export function assignAttractionToDay(draft, attractionId, targetDayId) {
  if (!draft.selectedAttractionIds.includes(attractionId)) return draft;
  return {
    ...draft,
    days: draft.days.map((d) => {
      const cleaned = d.attractionIds.filter((id) => id !== attractionId);
      if (d.id === targetDayId) return { ...d, attractionIds: [...cleaned, attractionId] };
      return { ...d, attractionIds: cleaned };
    }),
  };
}

export function unassignAttraction(draft, attractionId) {
  return {
    ...draft,
    days: draft.days.map((d) => ({
      ...d,
      attractionIds: d.attractionIds.filter((id) => id !== attractionId),
    })),
  };
}

export function reorderAttractionInDay(draft, dayId, fromIndex, toIndex) {
  return {
    ...draft,
    days: draft.days.map((d) => {
      if (d.id !== dayId) return d;
      if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= d.attractionIds.length || toIndex >= d.attractionIds.length) {
        return d;
      }
      const next = [...d.attractionIds];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...d, attractionIds: next };
    }),
  };
}

export function moveAttractionBetweenDays(draft, attractionId, targetDayId, targetIndex = null) {
  return {
    ...draft,
    days: draft.days.map((d) => {
      const without = d.attractionIds.filter((id) => id !== attractionId);
      if (d.id !== targetDayId) return { ...d, attractionIds: without };
      const next = [...without];
      const idx = targetIndex === null ? next.length : Math.max(0, Math.min(next.length, targetIndex));
      next.splice(idx, 0, attractionId);
      return { ...d, attractionIds: next };
    }),
  };
}

export function updateDayNote(draft, dayId, notes) {
  return {
    ...draft,
    days: draft.days.map((d) => (d.id === dayId ? { ...d, notes: String(notes || '').slice(0, 500) } : d)),
  };
}

/**
 * Rule-based suggested schedule (NOT AI): groups selected attractions strictly by city
 * and distributes them evenly across the configured trip days.
 * Never invents visit durations or road travel times.
 */
export function generateSuggestedSchedule(draft, attractionsById = new Map()) {
  const count = Math.max(1, draft.days.length);
  if (draft.selectedAttractionIds.length === 0) return draft;

  const byCity = new Map();
  for (const id of draft.selectedAttractionIds) {
    const attr = attractionsById.get(id);
    const key = attr?.cityName || 'Selected Places';
    if (!byCity.has(key)) byCity.set(key, { stateName: attr?.stateName || '', ids: [] });
    byCity.get(key).ids.push(id);
  }

  const orderedIds = [...byCity.values()].flatMap((g) => g.ids);
  const perDay = Math.max(1, Math.ceil(orderedIds.length / count));

  const nextDays = draft.days.map((day, idx) => {
    const slice = orderedIds.slice(idx * perDay, (idx + 1) * perDay);
    const primaryAttr = slice.length > 0 ? attractionsById.get(slice[0]) : null;
    return {
      ...day,
      cityName: primaryAttr?.cityName || '',
      stateName: primaryAttr?.stateName || '',
      attractionIds: slice,
    };
  });

  return {
    ...draft,
    days: renumberDays(nextDays, draft.startDate, draft.flexibleDates),
  };
}

/**
 * Computes transparent planning feasibility warnings (estimates & suggestions only).
 */
export function computeItineraryWarnings(draft, { attractionsById = new Map(), statesById = new Map() } = {}) {
  const warnings = [];
  const unassigned = getUnassignedAttractionIds(draft);
  if (unassigned.length > 0) {
    warnings.push({
      code: 'UNASSIGNED_ATTRACTIONS',
      message: `${unassigned.length} selected attraction${unassigned.length === 1 ? '' : 's'} not yet assigned to a day.`,
    });
  }

  for (const d of draft.days) {
    if (d.attractionIds.length > OVERLOADED_DAY_THRESHOLD) {
      warnings.push({
        code: 'BUSY_DAY',
        message: `Day ${d.dayNumber} has ${d.attractionIds.length} attractions — consider spreading stops out for a more comfortable pace.`,
      });
    }
  }

  const stateIds = new Set();
  const regions = new Set();
  for (const id of draft.selectedAttractionIds) {
    const attr = attractionsById.get(id);
    if (attr?.stateId) stateIds.add(attr.stateId);
  }
  for (const sid of draft.selectedStateIds) stateIds.add(sid);
  for (const sid of stateIds) {
    const st = statesById.get(sid);
    if (st?.region) regions.add(st.region);
  }

  if (regions.size >= 3) {
    warnings.push({
      code: 'DISPERSED_REGIONS',
      message: `Your selections span ${regions.size} geographic regions of India — inter-region travel will likely need flights and extra buffer days.`,
    });
  } else if (stateIds.size > draft.durationDays) {
    warnings.push({
      code: 'SHORT_FOR_STATES',
      message: `${stateIds.size} states/UTs selected across ${draft.durationDays} day${draft.durationDays === 1 ? '' : 's'} — consider adding days or focusing on fewer destinations.`,
    });
  }

  const dateErrs = validateDateRange(draft);
  if (Object.keys(dateErrs).length > 0) {
    warnings.push({ code: 'INVALID_DATES', message: Object.values(dateErrs)[0] });
  }

  return warnings;
}

/**
 * Returns verified WGS84 approximate hub markers for selected states/UTs only.
 * Explicitly marks straight-line order as illustrative (NOT calculated road routes).
 */
export function getItineraryMapPoints(draft, statesById = new Map()) {
  const seen = new Set();
  const points = [];
  for (const sid of draft.selectedStateIds) {
    const state = statesById.get(sid);
    if (!state || seen.has(state.slug)) continue;
    const coord = state.coordinates || REGION_COORDINATES[state.slug];
    if (!coord) continue;
    seen.add(state.slug);
    points.push({
      id: state.id,
      slug: state.slug,
      name: state.name,
      lat: coord.lat,
      lng: coord.lng,
      place: coord.place || state.name,
      approximate: true,
    });
  }
  return points;
}

export function validatePlannerStep(step, draft) {
  if (step === 1) {
    return draft.selectedCityIds.length === 0 && draft.selectedStateIds.length === 0 && draft.selectedAttractionIds.length === 0
      ? { destinations: 'Select at least one state, city, or attraction to continue (or use Contact for a general inquiry).' }
      : {};
  }
  if (step === 2) return validateDateRange(draft);
  if (step === 4) return validateTravelers(draft);
  return {};
}

/**
 * Safely sanitizes restored browser drafts (drops corrupt fields, PII, and deleted IDs).
 */
export function sanitizeDraft(raw, { attractionsById = new Map(), citiesById = new Map(), statesById = new Map() } = {}) {
  if (!raw || typeof raw !== 'object' || raw.schemaVersion !== DRAFT_SCHEMA_VERSION) {
    return createEmptyDraft();
  }
  const base = createEmptyDraft();
  const validAttr = (id) => typeof id === 'string' && (attractionsById.size === 0 || attractionsById.has(id));
  const validCity = (id) => typeof id === 'string' && (citiesById.size === 0 || citiesById.has(id));
  const validState = (id) => typeof id === 'string' && (statesById.size === 0 || statesById.has(id));

  const selectedAttractionIds = [...new Set((Array.isArray(raw.selectedAttractionIds) ? raw.selectedAttractionIds : []).filter(validAttr))];
  const selectedSet = new Set(selectedAttractionIds);
  const assignedSeen = new Set();

  const rawDays = Array.isArray(raw.days) && raw.days.length > 0 ? raw.days.slice(0, MAX_DAYS) : base.days;
  const days = rawDays.map((d, i) => {
    const cleanIds = [];
    for (const id of Array.isArray(d?.attractionIds) ? d.attractionIds : []) {
      if (selectedSet.has(id) && !assignedSeen.has(id)) {
        assignedSeen.add(id);
        cleanIds.push(id);
      }
    }
    return createDay(i + 1, {
      id: typeof d?.id === 'string' ? d.id : undefined,
      date: '',
      cityName: typeof d?.cityName === 'string' ? d.cityName : '',
      stateName: typeof d?.stateName === 'string' ? d.stateName : '',
      attractionIds: cleanIds,
      notes: typeof d?.notes === 'string' ? d.notes.slice(0, 500) : '',
    });
  });

  const flexibleDates = typeof raw.flexibleDates === 'boolean' ? raw.flexibleDates : true;
  const startDate = !flexibleDates && isValidISODate(raw.startDate) ? raw.startDate : '';
  const endDate = !flexibleDates && isValidISODate(raw.endDate) && (!startDate || raw.endDate >= startDate) ? raw.endDate : '';

  return {
    ...base,
    sourcePackageSlug: typeof raw.sourcePackageSlug === 'string' && /^[a-z0-9-]+$/.test(raw.sourcePackageSlug) ? raw.sourcePackageSlug : undefined,
    sourcePackageName: typeof raw.sourcePackageName === 'string' ? raw.sourcePackageName.slice(0, 120) : undefined,
    tripId: typeof raw.tripId === 'string' ? raw.tripId : base.tripId,
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim().slice(0, 120) : base.title,
    selectedStateIds: [...new Set((Array.isArray(raw.selectedStateIds) ? raw.selectedStateIds : []).filter(validState))],
    selectedCityIds: [...new Set((Array.isArray(raw.selectedCityIds) ? raw.selectedCityIds : []).filter(validCity))],
    selectedAttractionIds,
    flexibleDates,
    startDate,
    endDate,
    durationDays: days.length,
    days: renumberDays(days, startDate, flexibleDates),
    adults: Math.max(1, Math.min(MAX_TRAVELERS, Number.isInteger(raw.adults) ? raw.adults : 2)),
    children: Math.max(0, Math.min(MAX_TRAVELERS - 1, Number.isInteger(raw.children) ? raw.children : 0)),
    groupType: GROUP_TYPE_OPTIONS.includes(raw.groupType) ? raw.groupType : 'Couple',
    travelStyles: (Array.isArray(raw.travelStyles) ? raw.travelStyles : []).filter((t) => TRIP_STYLE_TAGS.includes(t)),
    transport: {
      vehicle: typeof raw.transport?.vehicle === 'string' ? raw.transport.vehicle : 'Need Advice',
      pickupLocation: typeof raw.transport?.pickupLocation === 'string' ? raw.transport.pickupLocation.slice(0, 200) : '',
      dropLocation: typeof raw.transport?.dropLocation === 'string' ? raw.transport.dropLocation.slice(0, 200) : '',
      luggageNote: typeof raw.transport?.luggageNote === 'string' ? raw.transport.luggageNote.slice(0, 200) : '',
      intercityMode: typeof raw.transport?.intercityMode === 'string' ? raw.transport.intercityMode.slice(0, 120) : '',
    },
    accommodation: {
      preference: typeof raw.accommodation?.preference === 'string' ? raw.accommodation.preference : 'Need Accommodation',
      roomsNote: typeof raw.accommodation?.roomsNote === 'string' ? raw.accommodation.roomsNote.slice(0, 200) : '',
    },
    guideRequired: raw.guideRequired === 'Yes' ? 'Yes' : 'No',
    pace: TRAVEL_PACE_OPTIONS.includes(raw.pace) ? raw.pace : 'Balanced',
    mealPreference: typeof raw.mealPreference === 'string' ? raw.mealPreference.slice(0, 120) : '',
    specialRequirements: typeof raw.specialRequirements === 'string' ? raw.specialRequirements.slice(0, 1000) : '',
    budget: {
      mode: BUDGET_OPTIONS.some((b) => b.id === raw.budget?.mode) ? raw.budget.mode : 'assist',
      currency: 'INR',
      amount: typeof raw.budget?.amount === 'string' ? raw.budget.amount.slice(0, 40) : '',
    },
  };
}

export function getBudgetDisplayText(budget) {
  if (!budget || budget.mode === 'assist') return 'Need help budgeting — personalized quotation required';
  if (budget.mode === 'flexible') return 'Flexible budget — personalized quotation required';
  const amt = String(budget.amount || '').trim();
  if (!amt) return `${budget.mode === 'per-person' ? 'Per-person' : 'Total'} target not set — personalized quotation required`;
  return `${budget.currency || 'INR'} ${amt} (${budget.mode === 'per-person' ? 'per person' : 'total'}) — quotation required`;
}

/**
 * Formats full itinerary draft + customer contact details into Web3Forms submission payload.
 * Preserves Phase 02 inquiryContract field names for downstream inbox consistency.
 */
export function buildItineraryInquiryPayload(draft, customer, { attractionsById = new Map(), citiesById = new Map(), statesById = new Map() } = {}) {
  const cities = draft.selectedCityIds.map((id) => citiesById.get(id)?.name).filter(Boolean);
  const states = draft.selectedStateIds.map((id) => statesById.get(id)?.name).filter(Boolean);
  const dayLines = draft.days.map((d) => {
    const names = d.attractionIds.map((id) => attractionsById.get(id)?.name || id).join(', ') || 'Open / flexible day';
    const notePart = d.notes ? ` | Note: ${d.notes}` : '';
    const datePart = d.date ? ` (${d.date})` : '';
    return `Day ${d.dayNumber}${datePart}: ${names}${notePart}`;
  });
  const totalTravelers = draft.adults + draft.children;

  return {
    subject: `Custom Itinerary Quote — ${draft.title} (${totalTravelers} travelers, ${draft.durationDays} days)`,
    from_name: String(customer.name || '').trim(),
    name: String(customer.name || '').trim(),
    email: String(customer.email || '').trim(),
    'Inquiry Type': 'Custom Day-Wise Itinerary Quotation',
    'Trip ID': draft.tripId,
    'Trip Title': draft.title,
    ...(draft.sourcePackageSlug ? { 'Base Package ID': draft.sourcePackageSlug } : {}),
    ...(draft.sourcePackageName ? { 'Base Package Name': draft.sourcePackageName } : {}),
    'Customer Name': String(customer.name || '').trim(),
    'Phone Number': String(customer.phone || '').trim(),
    'WhatsApp Number': String(customer.whatsapp || '').trim() || 'Not provided',
    'Email Address': String(customer.email || '').trim(),
    'Customer City': String(customer.city || '').trim(),
    'State(s)': states.join(', ') || 'Flexible',
    'Destination(s)': cities.join(', ') || states.join(', ') || 'Flexible',
    'Selected Attraction IDs': draft.selectedAttractionIds.join(', ') || 'None',
    'Travel Dates': draft.flexibleDates ? 'Flexible' : `${draft.startDate || 'TBD'} to ${draft.endDate || 'TBD'}`,
    'Number of Days': `${draft.durationDays} Days / ${Math.max(0, draft.durationDays - 1)} Nights`,
    'Number of Travelers': `${draft.adults} Adults, ${draft.children} Children (${draft.groupType})`,
    'Travel Style': draft.travelStyles.join(', ') || 'Not specified',
    'Travel Pace': draft.pace,
    'Vehicle Required': draft.transport.vehicle,
    'Pickup Location': draft.transport.pickupLocation || 'Not specified',
    'Drop-off Location': draft.transport.dropLocation || 'Not specified',
    'Accommodation Preference': `${draft.accommodation.preference}${draft.accommodation.roomsNote ? ` (${draft.accommodation.roomsNote})` : ''}`,
    'Guide Required': draft.guideRequired,
    'Budget Preference': getBudgetDisplayText(draft.budget),
    'Day-Wise Itinerary': dayLines.join('\n'),
    'Meal / Special Requests': [draft.mealPreference, draft.specialRequirements].filter(Boolean).join(' | ') || 'None',
  };
}

export function buildItineraryFilename(title) {
  const safe = slugify(title || 'custom-india-trip').slice(0, 48) || 'custom-india-trip';
  return `SafarHamara_Custom_Itinerary_${safe}.pdf`;
}
