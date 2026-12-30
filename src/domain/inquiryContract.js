// Unified inquiry data contract supporting all four inquiry types:
//   A. general      — General travel inquiry
//   B. destination  — Destination-specific inquiry
//   C. package      — Predefined package inquiry (no attraction selection required)
//   D. custom       — Custom theme or attraction-based itinerary inquiry
//
// Pure JS (Node-testable, zero React/DOM dependencies).

import {
  clean,
  validateName,
  validateEmail,
  validatePhone,
  validateDate,
  onlyErrors,
} from '../utils/validation.js';

export const INQUIRY_TYPES = Object.freeze({
  GENERAL: 'general',
  DESTINATION: 'destination',
  PACKAGE: 'package',
  CUSTOM: 'custom',
  CONSULTATION: 'consultation',
});

export const INQUIRY_TYPE_LABELS = Object.freeze({
  [INQUIRY_TYPES.GENERAL]: 'General',
  [INQUIRY_TYPES.DESTINATION]: 'Destination',
  [INQUIRY_TYPES.PACKAGE]: 'Package',
  [INQUIRY_TYPES.CUSTOM]: 'Custom trip',
  [INQUIRY_TYPES.CONSULTATION]: 'Consultation',
});

export const UNIFIED_INQUIRY_TYPE_CARDS = Object.freeze([
  { id: INQUIRY_TYPES.GENERAL, label: 'General Inquiry', desc: 'Questions, multi-city advice, or early trip ideas' },
  { id: INQUIRY_TYPES.PACKAGE, label: 'Tour Package', desc: 'Request a quote for a listed Safar Hamara package' },
  { id: INQUIRY_TYPES.DESTINATION, label: 'Destination Trip', desc: 'Plan a stay around one state, UT, or city' },
  { id: INQUIRY_TYPES.CUSTOM, label: 'Custom Itinerary', desc: 'Send your handpicked stops or day-by-day draft' },
  { id: INQUIRY_TYPES.CONSULTATION, label: 'Consultation', desc: 'Schedule a 1-on-1 call or WhatsApp planning chat' },
]);

export const INQUIRY_VEHICLES = Object.freeze([
  'Need assistance',
  'Sedan (up to 4)',
  'SUV / MUV (up to 6)',
  'Tempo Traveller',
  'Bus / Coach',
  'Luxury vehicle',
  'No vehicle required',
]);

export const INQUIRY_STAYS = Object.freeze([
  'Need assistance',
  'Budget',
  'Standard',
  'Premium',
  'Luxury',
  'Heritage property',
  'Resort',
  'Already arranged',
]);

export const INQUIRY_GROUPS = Object.freeze([
  'Couple',
  'Family',
  'Friends / Group',
  'Solo',
]);

export const INQUIRY_BUDGET_MODES = Object.freeze([
  { value: 'assist', label: 'Request budgeting assistance' },
  { value: 'flexible', label: 'Flexible budget' },
  { value: 'total', label: 'Target total trip budget (INR)' },
  { value: 'per-person', label: 'Target per-person budget (INR)' },
]);

export const INQUIRY_CONTACT_METHODS = Object.freeze([
  'WhatsApp',
  'Phone Call',
  'Email',
]);

export const INQUIRY_MAX_TRAVELERS = 50;

export const ATTRACTION_INQUIRY_LABELS = Object.freeze({
  MULTI_CITY: 'Attraction itinerary',
  SINGLE_CITY: 'Destination itinerary',
});

// Validates any contact-form step against the active inquiry type.
// Package inquiries do NOT require trip style or attraction selection.
export function validateContactStep(step, form, context = { type: INQUIRY_TYPES.GENERAL }) {
  if (step === 1) {
    return onlyErrors({
      destination: clean(form.destination) ? '' : 'Destination is required',
      budget: form.budget || context.type === INQUIRY_TYPES.PACKAGE ? '' : 'Choose a trip style',
    });
  }
  if (step === 2) {
    const message = clean(form.message);
    return onlyErrors({
      firstName: validateName(form.firstName, 'First name'),
      lastName: validateName(form.lastName, 'Last name'),
      email: validateEmail(form.email),
      phone: validatePhone(form.phone),
      message: !message
        ? 'Message is required'
        : message.length > 2000
          ? 'Keep the message under 2000 characters'
          : '',
    });
  }
  return onlyErrors({
    consultationDate: validateDate(form.consultationDate, { label: 'Preferred date' }),
  });
}

// Validates a complete structured inquiry record by inquiry type.
// Supports both the multi-step Contact inquiry and attraction-based itineraries.
export function validateInquiryContract(payload = {}) {
  const type = payload.inquiryType || INQUIRY_TYPES.GENERAL;
  if (!Object.values(INQUIRY_TYPES).includes(type)) {
    return { inquiryType: 'Unsupported inquiry type' };
  }

  const errors = {};
  const customer = payload.customer || {};

  if (payload.mode === 'attraction-itinerary') {
    const attractions = Array.isArray(payload.selectedAttractionIds) ? payload.selectedAttractionIds : [];
    if (attractions.length === 0) {
      errors.selectedAttractions = 'Please select at least one attraction';
    }
    const trip = payload.trip || {};
    if (!trip.days) errors.days = 'Required';
    if (!trip.travelers) errors.travelers = 'Required';
    if (!trip.vehicle) errors.vehicle = 'Required';
    const dateErr = validateDate(trip.travelDate, { required: false, label: 'Travel date' });
    if (dateErr) errors.travelDate = dateErr;
    const pickup = clean(trip.pickupLocation);
    if (!pickup) errors.pickupLocation = 'Pickup location is required';
    else if (pickup.length > 200) errors.pickupLocation = 'Pickup location is too long';
    if ((trip.specialRequirements || '').length > 2000) {
      errors.specialRequirements = 'Keep this under 2000 characters';
    }
    const nameErr = validateName(customer.name, 'Full name');
    if (nameErr) errors.name = nameErr;
    const phoneErr = validatePhone(customer.phone);
    if (phoneErr) errors.phone = phoneErr;
    const waErr = validatePhone(customer.whatsapp, { required: false, label: 'WhatsApp number' });
    if (waErr) errors.whatsapp = waErr;
    const emailErr = validateEmail(customer.email);
    if (emailErr) errors.email = emailErr;
    const city = clean(customer.city);
    if (!city) errors.city = 'Your city is required';
    else if (city.length > 80) errors.city = 'City name is too long';
    return errors;
  }

  // Standard inquiry types (general, destination, package, custom)
  if (type === INQUIRY_TYPES.PACKAGE && !payload.packageId) {
    errors.packageId = 'Package ID is required for package inquiries';
  }
  if (type === INQUIRY_TYPES.DESTINATION && !payload.destinationId && !clean(payload.destination)) {
    errors.destination = 'Destination is required for destination inquiries';
  }
  if (!clean(payload.destination)) {
    errors.destination = 'Destination is required';
  }
  if (type !== INQUIRY_TYPES.PACKAGE && !clean(payload.budget)) {
    errors.budget = 'Choose a trip style';
  }

  const firstErr = validateName(customer.firstName, 'First name');
  if (firstErr) errors.firstName = firstErr;
  const lastErr = validateName(customer.lastName, 'Last name');
  if (lastErr) errors.lastName = lastErr;
  const emailErr = validateEmail(customer.email);
  if (emailErr) errors.email = emailErr;
  const phoneErr = validatePhone(customer.phone);
  if (phoneErr) errors.phone = phoneErr;
  const msg = clean(payload.message);
  if (!msg) errors.message = 'Message is required';
  else if (msg.length > 2000) errors.message = 'Keep the message under 2000 characters';
  const dateErr = validateDate(payload.consultationDate, { label: 'Preferred date' });
  if (dateErr) errors.consultationDate = dateErr;

  return errors;
}

// Formats context fields for Web3Forms email delivery (preserving Phase 02 field names).
export function formatInquiryContextFields(context) {
  return Object.fromEntries(
    Object.entries({
      'Inquiry Type': INQUIRY_TYPE_LABELS[context.type],
      'Package ID': context.packageId,
      'Package Name': context.packageName,
      'Package Duration': context.duration,
      'Preferred Date': context.flexibleDates ? 'Flexible' : context.preferredDate,
      Travelers: context.travelers,
      'Group Type': context.groupType,
      'Stay Preference': context.stayPreference,
      'Destination ID': context.destinationId,
      State: context.state,
      City: context.city,
      Theme: context.theme,
    }).filter(([, value]) => value)
  );
}

// Formats an attraction-based itinerary inquiry payload consistently for both
// Explore India (multi-city) and individual city pages.
export function buildAttractionSubmissionFields({
  inquiryTypeLabel,
  selectedPlaces,
  tripForm,
  customerForm,
  singleCity = null,
}) {
  const submittedAt = new Date().toLocaleString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const name = clean(customerForm.name);
  const cities = singleCity
    ? singleCity.name
    : [...new Set(selectedPlaces.map((p) => p.cityName || p.city))].join(', ');
  const states = singleCity
    ? singleCity.stateName || singleCity.state
    : [...new Set(selectedPlaces.map((p) => p.stateName || p.state))].join(', ');
  const attractionSummary = singleCity
    ? selectedPlaces.map((p) => (typeof p === 'string' ? p : p.name)).join(', ')
    : selectedPlaces.map((p) => `${p.name} (${p.cityName || p.city})`).join(', ');
  const attractionIds = selectedPlaces
    .map((p) => (typeof p === 'object' && p?.id ? p.id : null))
    .filter(Boolean);

  return {
    subject: `New Trip Inquiry — ${cities} (${states})`,
    from_name: name,
    name,
    email: clean(customerForm.email),
    'Inquiry Type': inquiryTypeLabel,
    'Customer Name': name,
    'Phone Number': clean(customerForm.phone),
    'WhatsApp Number': clean(customerForm.whatsapp) || 'Not provided',
    'Email Address': clean(customerForm.email),
    'Customer City': clean(customerForm.city),
    ...(singleCity ? { Destination: cities, State: states } : { 'Destination(s)': cities, 'State(s)': states }),
    ...(singleCity?.id ? { 'City ID': singleCity.id } : {}),
    ...(singleCity?.stateId ? { 'State ID': singleCity.stateId } : {}),
    'Selected Attractions': attractionSummary,
    ...(attractionIds.length ? { 'Selected Attraction IDs': attractionIds.join(', ') } : {}),
    'Travel Date': tripForm.travelDate || 'Not decided',
    'Number of Days': tripForm.days,
    'Number of Travelers': tripForm.travelers,
    'Vehicle Required': tripForm.vehicle,
    'Hotel Required': tripForm.hotelRequired,
    'Guide Required': tripForm.guideRequired,
    'Pickup Location': clean(tripForm.pickupLocation),
    'Special Requirements': (tripForm.specialRequirements || '').trim() || 'None',
    'Submitted At': submittedAt,
  };
}

/**
 * Validates any step (1..5) of the Phase 17 Unified 5-Step Inquiry Flow.
 * Dynamically relaxes requirements by inquiryType so package/consultation users
 * are never forced through unrelated fields or attraction pickers.
 */
export function validateUnifiedInquiryStep(step, state = {}) {
  const type = state.inquiryType || INQUIRY_TYPES.GENERAL;

  if (step === 1) {
    const errors = {};
    if (!Object.values(INQUIRY_TYPES).includes(type)) {
      errors.inquiryType = 'Select a valid inquiry type';
    }
    if (type === INQUIRY_TYPES.PACKAGE && !clean(state.packageId)) {
      errors.packageId = 'Select a tour package to continue';
    }
    if (type === INQUIRY_TYPES.DESTINATION && !clean(state.destination)) {
      errors.destination = 'Choose or enter a destination';
    }
    if (type === INQUIRY_TYPES.CUSTOM && !clean(state.destination) && (!Array.isArray(state.attractionIds) || state.attractionIds.length === 0)) {
      errors.destination = 'Enter your destination(s) or build an itinerary first';
    }
    if (clean(state.destination).length > 160) {
      errors.destination = 'Keep destination under 160 characters';
    }
    return onlyErrors(errors);
  }

  if (step === 2) {
    const errors = {};
    if (!state.flexibleDates) {
      if (state.startDate) {
        errors.startDate = validateDate(state.startDate, { label: 'Preferred start date' });
      } else if (!clean(state.approxMonth) && type !== INQUIRY_TYPES.CONSULTATION) {
        errors.startDate = 'Choose a start date, approximate month, or mark dates as flexible';
      }
      if (state.endDate) {
        const endErr = validateDate(state.endDate, { label: 'End date' });
        if (endErr) errors.endDate = endErr;
        else if (state.startDate && state.endDate < state.startDate) {
          errors.endDate = 'End date must be on or after start date';
        }
      }
    }
    const adults = Number(state.adults);
    const children = Number(state.children ?? 0);
    if (!Number.isInteger(adults) || adults < 1) {
      errors.adults = 'At least 1 adult traveler is required';
    }
    if (!Number.isInteger(children) || children < 0) {
      errors.children = 'Children cannot be negative';
    }
    if (!errors.adults && !errors.children && adults + children > INQUIRY_MAX_TRAVELERS) {
      errors.adults = `For groups over ${INQUIRY_MAX_TRAVELERS}, please call us directly for group coordination`;
    }
    if (state.groupType && !INQUIRY_GROUPS.includes(state.groupType)) {
      errors.groupType = 'Select a valid group type';
    }
    return onlyErrors(errors);
  }

  if (step === 3) {
    const errors = {};
    if (state.budgetMode === 'total' || state.budgetMode === 'per-person') {
      const rawAmt = String(state.budgetAmount ?? '').trim();
      if (!rawAmt) {
        errors.budgetAmount = 'Enter a target INR budget or switch to Flexible / Assistance';
      } else {
        const num = Number(rawAmt.replace(/,/g, ''));
        if (!Number.isFinite(num) || num <= 0 || num > 100_000_000) {
          errors.budgetAmount = 'Enter a valid positive amount in INR';
        }
      }
    }
    if (String(state.pickupLocation || '').length > 160) {
      errors.pickupLocation = 'Keep pickup location under 160 characters';
    }
    if (String(state.mealPreference || '').length > 120) {
      errors.mealPreference = 'Keep meal preference under 120 characters';
    }
    if (String(state.accessibility || '').length > 300) {
      errors.accessibility = 'Keep accessibility notes under 300 characters';
    }
    if (String(state.specialRequirements || '').length > 2000) {
      errors.specialRequirements = 'Keep additional notes under 2000 characters';
    }
    return onlyErrors(errors);
  }

  if (step === 4) {
    return onlyErrors({
      customerName: validateName(state.customerName, 'Full name'),
      customerPhone: validatePhone(state.customerPhone, { required: true, label: 'Phone number' }),
      customerWhatsApp: validatePhone(state.customerWhatsApp, { required: false, label: 'WhatsApp number' }),
      customerEmail: validateEmail(state.customerEmail),
      departureCity: clean(state.departureCity).length > 80 ? 'City name is too long' : '',
      preferredContactMethod: INQUIRY_CONTACT_METHODS.includes(state.preferredContactMethod || 'WhatsApp')
        ? ''
        : 'Select a valid contact method',
      consent: state.consent === true ? '' : 'Please confirm this is an inquiry request for a personalized quotation',
    });
  }

  // Step 5 (Review & Submit): validate all prior steps atomically
  return onlyErrors({
    ...validateUnifiedInquiryStep(1, state),
    ...validateUnifiedInquiryStep(2, state),
    ...validateUnifiedInquiryStep(3, state),
    ...validateUnifiedInquiryStep(4, state),
  });
}

/**
 * Produces the canonical normalized Phase 17 inquiry payload.
 * Never includes client-authoritative prices, passport/IDs, or internal secrets.
 */
export function buildUnifiedInquiryPayload(state = {}, context = {}) {
  const adults = Number(state.adults) || 1;
  const children = Number(state.children) || 0;
  const totalTravelers = adults + children;
  const budgetMode = state.budgetMode || 'assist';
  const budgetAmt = (budgetMode === 'total' || budgetMode === 'per-person')
    ? String(state.budgetAmount || '').replace(/,/g, '').trim()
    : '';

  return {
    inquiryType: state.inquiryType || INQUIRY_TYPES.GENERAL,
    packageId: state.packageId || context.packageId || null,
    destinationIds: Array.isArray(state.destinationIds) ? state.destinationIds : context.destinationId ? [context.destinationId] : [],
    regionIds: Array.isArray(state.regionIds) ? state.regionIds : context.stateId ? [context.stateId] : [],
    cityIds: Array.isArray(state.cityIds) ? state.cityIds : context.cityId ? [context.cityId] : [],
    attractionIds: Array.isArray(state.attractionIds) ? state.attractionIds : [],
    customItinerary: state.customItinerary || null,
    travelDates: state.flexibleDates
      ? { startDate: null, endDate: null, approxMonth: clean(state.approxMonth) || null }
      : { startDate: state.startDate || null, endDate: state.endDate || null, approxMonth: clean(state.approxMonth) || null },
    flexibleDates: Boolean(state.flexibleDates),
    duration: clean(state.duration || context.duration) || null,
    travelers: {
      adults,
      children,
      total: totalTravelers,
      groupType: state.groupType || 'Couple',
    },
    accommodationPreferences: {
      category: state.accommodation || 'Need assistance',
      roomsNote: clean(state.roomsNote) || null,
    },
    transportPreferences: {
      vehicle: state.vehicle || 'Need assistance',
      pickupLocation: clean(state.pickupLocation) || null,
    },
    budgetPreference: {
      mode: budgetMode,
      currency: 'INR',
      amount: budgetAmt || null,
    },
    specialRequirements: {
      mealPreference: clean(state.mealPreference) || null,
      guideRequired: state.guideRequired === 'Yes' ? 'Yes' : 'No',
      accessibility: clean(state.accessibility) || null,
      notes: String(state.specialRequirements || '').trim() || null,
    },
    customerName: clean(state.customerName),
    customerPhone: clean(state.customerPhone),
    customerEmail: clean(state.customerEmail),
    customerWhatsApp: clean(state.customerWhatsApp) || null,
    departureCity: clean(state.departureCity) || null,
    preferredContactMethod: state.preferredContactMethod || 'WhatsApp',
    sourcePage: clean(state.sourcePage || '/inquiry'),
    consentAccepted: Boolean(state.consent),
    pricingBasis: 'quotation_required',
  };
}

/**
 * Formats the canonical payload into Web3Forms fields (current real delivery channel).
 */
export function formatUnifiedWeb3FormsFields(payload) {
  const label = INQUIRY_TYPE_LABELS[payload.inquiryType] || 'General';
  const focus = payload.packageId || payload.destinationIds?.[0] || label;
  const dateText = payload.flexibleDates
    ? payload.travelDates.approxMonth
      ? `Flexible (${payload.travelDates.approxMonth})`
      : 'Flexible'
    : [payload.travelDates.startDate, payload.travelDates.endDate].filter(Boolean).join(' to ') || 'Not specified';
  const budgetText =
    payload.budgetPreference.mode === 'assist'
      ? 'Request budgeting assistance'
      : payload.budgetPreference.mode === 'flexible'
        ? 'Flexible budget'
        : `INR ${payload.budgetPreference.amount} (${payload.budgetPreference.mode === 'per-person' ? 'per person' : 'total'}) — target only`;

  const itinerarySummary = Array.isArray(payload.customItinerary?.days) && payload.customItinerary.days.length > 0
    ? payload.customItinerary.days
        .map((d) => `Day ${d.dayNumber}: ${(d.stops || d.attractionIds || []).join(', ') || 'Open'}${d.notes ? ` (${d.notes})` : ''}`)
        .join('\n')
    : '';

  return Object.fromEntries(
    Object.entries({
      subject: `New ${label} Inquiry — ${focus} (${payload.travelers.total} traveler${payload.travelers.total === 1 ? '' : 's'})`,
      from_name: payload.customerName,
      name: payload.customerName,
      email: payload.customerEmail,
      'Inquiry Type': label,
      'Package ID': payload.packageId || '',
      'Destination IDs': payload.destinationIds.join(', '),
      'Region IDs': payload.regionIds.join(', '),
      'City IDs': payload.cityIds.join(', '),
      'Attraction IDs': payload.attractionIds.join(', '),
      'Travel Dates': dateText,
      Duration: payload.duration || 'Flexible',
      Travelers: `${payload.travelers.adults} Adults, ${payload.travelers.children} Children (${payload.travelers.groupType})`,
      Accommodation: payload.accommodationPreferences.category,
      'Rooms Note': payload.accommodationPreferences.roomsNote || '',
      Transport: payload.transportPreferences.vehicle,
      'Pickup Location': payload.transportPreferences.pickupLocation || '',
      'Budget Preference': budgetText,
      'Meal Preference': payload.specialRequirements.mealPreference || '',
      'Guide Required': payload.specialRequirements.guideRequired,
      Accessibility: payload.specialRequirements.accessibility || '',
      'Additional Notes': payload.specialRequirements.notes || '',
      'Custom Itinerary': itinerarySummary,
      'Customer Name': payload.customerName,
      'Phone Number': payload.customerPhone,
      'WhatsApp Number': payload.customerWhatsApp || 'Not provided',
      'Email Address': payload.customerEmail,
      'Departure City': payload.departureCity || 'Not provided',
      'Preferred Contact': payload.preferredContactMethod,
      'Source Page': payload.sourcePage,
      'Pricing Status': 'Quotation requested (not a confirmed booking)',
    }).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
}

/**
 * Builds a customer-reviewed WhatsApp draft containing ONLY non-PII trip context.
 */
export function buildWhatsAppInquiryMessage(state = {}, context = {}) {
  const typeLabel = INQUIRY_TYPE_LABELS[state.inquiryType] || 'Travel';
  const subject = context.packageName || state.packageName || state.destination || context.destination || 'an India trip';
  const dates = state.flexibleDates
    ? state.approxMonth ? `flexible around ${state.approxMonth}` : 'flexible dates'
    : state.startDate ? `starting ${state.startDate}` : 'dates TBD';
  const count = (Number(state.adults) || 1) + (Number(state.children) || 0);
  const parts = [
    `Hi Safar Hamara, I would like to submit a ${typeLabel.toLowerCase()} inquiry for ${subject}.`,
    `Travelers: ${count} (${state.groupType || 'Couple'}).`,
    `Dates: ${dates}.`,
  ];
  if (state.accommodation && state.accommodation !== 'Need assistance') {
    parts.push(`Stay preference: ${state.accommodation}.`);
  }
  if (state.vehicle && state.vehicle !== 'Need assistance') {
    parts.push(`Transport preference: ${state.vehicle}.`);
  }
  return parts.join(' ');
}
