// Strict Server-Side Validation & Canonical Catalog Resolution (Phase 18).
// Reuses existing pure validators so frontend and backend enforce identical rules.
// Rejects malformed payloads, invalid package/destination IDs, fake prices, and oversized strings.

import {
  clean,
  validateDate,
  validateEmail,
  validateName,
  validatePhone,
  onlyErrors,
} from '../../src/utils/validation.js';
import { travelCatalog } from '../../src/data/travelCatalog.js';
import { slugify } from '../../src/domain/travelSchema.js';
import { ALL_BACKEND_INQUIRY_TYPES } from './leadLifecycle.js';

const GROUP_TYPES = new Set(['Solo', 'Couple', 'Family', 'Friends / Group', 'Corporate']);
const CONTACT_METHODS = new Set(['WhatsApp', 'Phone Call', 'Email']);
const BUDGET_MODES = new Set(['assist', 'flexible', 'total', 'per-person']);

const ALLOWED_INQUIRY_FIELDS = new Set([
  'inquiryType',
  'packageId',
  'destinationIds',
  'regionIds',
  'cityIds',
  'attractionIds',
  'customItinerary',
  'travelDates',
  'flexibleDates',
  'approxMonth',
  'duration',
  'travelers',
  'adults',
  'children',
  'groupType',
  'accommodationPreferences',
  'accommodation',
  'roomsNote',
  'transportPreferences',
  'transport',
  'vehicle',
  'pickupLocation',
  'budgetPreference',
  'budgetMode',
  'budgetAmount',
  'specialRequirements',
  'mealPreference',
  'guideRequired',
  'accessibility',
  'customerName',
  'customerPhone',
  'customerEmail',
  'customerWhatsApp',
  'departureCity',
  'preferredContactMethod',
  'sourcePage',
  'consentAccepted',
  'marketingConsent',
  'consent',
  'botcheck',
  'pricingBasis',
  'subject',
  'message',
  // Ignore client-attempted prices/statuses strictly (never persisted as authoritative!)
  'confirmedPrice',
  'totalPrice',
  'status',
  'assignedTo',
  'referenceId',
]);

export function validateInquiryPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, errors: { body: 'Request payload must be a JSON object' }, isBot: false };
  }

  // Honeypot trap
  if (typeof raw.botcheck === 'string' && raw.botcheck.trim().length > 0) {
    return { valid: false, errors: {}, isBot: true };
  }

  const unexpectedKeys = Object.keys(raw).filter((k) => !ALLOWED_INQUIRY_FIELDS.has(k));
  if (unexpectedKeys.length > 0) {
    return {
      valid: false,
      errors: { payload: `Unexpected field(s): ${unexpectedKeys.slice(0, 5).join(', ')}` },
      isBot: false,
    };
  }

  const inquiryType = String(raw.inquiryType || 'general').trim().toLowerCase();
  const errors = {};

  if (!ALL_BACKEND_INQUIRY_TYPES.includes(inquiryType)) {
    errors.inquiryType = `Unsupported inquiry type: ${inquiryType}`;
  }

  const customerName = clean(raw.customerName);
  const customerPhone = clean(raw.customerPhone);
  const customerEmail = clean(raw.customerEmail);
  const customerWhatsApp = clean(raw.customerWhatsApp);
  const departureCity = clean(raw.departureCity);

  errors.customerName = validateName(customerName, 'Full name');
  errors.customerPhone = validatePhone(customerPhone, { required: true, label: 'Phone number' });
  errors.customerWhatsApp = validatePhone(customerWhatsApp, { required: false, label: 'WhatsApp number' });
  errors.customerEmail = validateEmail(customerEmail);
  if (departureCity.length > 80) errors.departureCity = 'Departure city is too long';

  const preferredContactMethod = clean(raw.preferredContactMethod || 'WhatsApp');
  if (!CONTACT_METHODS.has(preferredContactMethod)) {
    errors.preferredContactMethod = 'Unsupported contact method';
  }

  // Canonical package validation
  let resolvedPackage = null;
  const packageId = clean(raw.packageId);
  if (packageId) {
    resolvedPackage = travelCatalog.packagesBySlug.get(packageId);
    if (!resolvedPackage) {
      errors.packageId = `Unknown package ID: ${packageId}`;
    }
  } else if (inquiryType === 'package') {
    errors.packageId = 'Package ID is required for package inquiries';
  }

  // Canonical destination resolution (optional for general/consultation)
  const rawDestIds = Array.isArray(raw.destinationIds) ? raw.destinationIds.map((d) => clean(d)).filter(Boolean).slice(0, 20) : [];
  const rawRegionIds = Array.isArray(raw.regionIds) ? raw.regionIds.map((d) => clean(d)).filter(Boolean).slice(0, 20) : [];
  const rawCityIds = Array.isArray(raw.cityIds) ? raw.cityIds.map((d) => clean(d)).filter(Boolean).slice(0, 30) : [];
  const rawAttractionIds = Array.isArray(raw.attractionIds) ? raw.attractionIds.map((d) => clean(d)).filter(Boolean).slice(0, 60) : [];

  const validRegionIds = rawRegionIds.filter((id) => travelCatalog.statesById.has(id) || travelCatalog.statesBySlug.has(slugify(id)));
  const validCityIds = rawCityIds.filter((id) => travelCatalog.citiesById.has(id) || travelCatalog.citiesBySlug.has(slugify(id)));
  const validAttractionIds = rawAttractionIds.filter((id) => travelCatalog.attractionsById.has(id));

  // Dates
  const flexibleDates = Boolean(raw.flexibleDates);
  const startDate = clean(raw.travelDates?.startDate ?? '');
  const endDate = clean(raw.travelDates?.endDate ?? '');
  const approxMonth = clean(raw.travelDates?.approxMonth ?? raw.approxMonth ?? '');
  if (!flexibleDates) {
    if (startDate) errors.startDate = validateDate(startDate, { label: 'Preferred start date' });
    if (endDate) {
      const e = validateDate(endDate, { label: 'Preferred end date' });
      if (e) errors.endDate = e;
      else if (startDate && endDate < startDate) errors.endDate = 'End date must be on or after start date';
    }
  }
  if (approxMonth && !/^\d{4}-\d{2}$/.test(approxMonth)) {
    errors.approxMonth = 'Approximate month must be YYYY-MM';
  }

  // Travelers
  const adults = Number(raw.travelers?.adults ?? raw.adults ?? 1);
  const children = Number(raw.travelers?.children ?? raw.children ?? 0);
  const groupType = clean(raw.travelers?.groupType ?? raw.groupType ?? 'Couple');
  if (!Number.isInteger(adults) || adults < 1) errors.adults = 'At least 1 adult traveler is required';
  if (!Number.isInteger(children) || children < 0) errors.children = 'Children cannot be negative';
  if (!errors.adults && !errors.children && adults + children > 50) {
    errors.adults = 'Group inquiries over 50 travelers require direct coordination';
  }
  if (groupType && !GROUP_TYPES.has(groupType)) {
    errors.groupType = 'Unsupported group type';
  }

  // Budget (client target ONLY — never authoritative pricing)
  const budgetMode = clean(raw.budgetPreference?.mode ?? raw.budgetMode ?? 'assist');
  if (!BUDGET_MODES.has(budgetMode)) errors.budgetMode = 'Unsupported budget mode';
  const rawAmt = String(raw.budgetPreference?.amount ?? raw.budgetAmount ?? '').replace(/,/g, '').trim();
  let budgetAmount = null;
  if (budgetMode === 'total' || budgetMode === 'per-person') {
    if (rawAmt) {
      const n = Number(rawAmt);
      if (!Number.isFinite(n) || n <= 0 || n > 100_000_000) {
        errors.budgetAmount = 'Target budget must be a positive INR amount';
      } else {
        budgetAmount = String(Math.round(n));
      }
    }
  }

  // Special notes length caps
  const notes = typeof raw.specialRequirements === 'string'
    ? raw.specialRequirements.trim()
    : typeof raw.specialRequirements?.notes === 'string'
      ? raw.specialRequirements.notes.trim()
      : clean(raw.message || '');
  if (notes.length > 2000) errors.specialRequirements = 'Additional notes must be under 2000 characters';

  const consentAccepted = Boolean(raw.consentAccepted ?? raw.consent);
  if (!consentAccepted) errors.consent = 'Transactional inquiry consent is required';

  const filteredErrors = onlyErrors(errors);
  if (Object.keys(filteredErrors).length > 0) {
    return { valid: false, errors: filteredErrors, isBot: false };
  }

  // Sanitize custom itinerary structure if present
  let customItinerary = null;
  if (raw.customItinerary && typeof raw.customItinerary === 'object' && Array.isArray(raw.customItinerary.days)) {
    customItinerary = {
      title: clean(raw.customItinerary.title || 'Custom Itinerary').slice(0, 120),
      days: raw.customItinerary.days.slice(0, 21).map((d, i) => ({
        dayNumber: Number.isInteger(d?.dayNumber) ? d.dayNumber : i + 1,
        attractionIds: Array.isArray(d?.attractionIds) ? d.attractionIds.map((x) => clean(x)).filter(Boolean).slice(0, 20) : [],
        stops: Array.isArray(d?.stops) ? d.stops.map((x) => clean(x)).filter(Boolean).slice(0, 20) : [],
        notes: String(d?.notes || '').trim().slice(0, 500),
      })),
    };
  }

  return {
    valid: true,
    isBot: false,
    data: {
      inquiryType,
      packageId: resolvedPackage ? resolvedPackage.slug : null,
      packageName: resolvedPackage ? resolvedPackage.name : null,
      destinationIds: rawDestIds.map((d) => d.slice(0, 100)),
      regionIds: validRegionIds,
      cityIds: validCityIds,
      attractionIds: validAttractionIds,
      customItinerary,
      travelDates: {
        startDate: flexibleDates ? null : startDate || null,
        endDate: flexibleDates ? null : endDate || null,
        approxMonth: approxMonth || null,
      },
      flexibleDates,
      duration: clean(raw.duration || resolvedPackage?.durationText || '').slice(0, 60) || null,
      travelers: { adults, children, total: adults + children, groupType: groupType || 'Couple' },
      accommodationPreferences: {
        category: clean(raw.accommodationPreferences?.category ?? raw.accommodation ?? 'Need assistance').slice(0, 80),
        roomsNote: clean(raw.accommodationPreferences?.roomsNote ?? raw.roomsNote ?? '').slice(0, 200) || null,
      },
      transportPreferences: {
        vehicle: clean(raw.transportPreferences?.vehicle ?? raw.vehicle ?? 'Need assistance').slice(0, 80),
        pickupLocation: clean(raw.transportPreferences?.pickupLocation ?? raw.pickupLocation ?? '').slice(0, 160) || null,
      },
      budgetPreference: { mode: budgetMode, currency: 'INR', amount: budgetAmount },
      specialRequirements: {
        mealPreference: clean(raw.specialRequirements?.mealPreference ?? raw.mealPreference ?? '').slice(0, 120) || null,
        guideRequired: (raw.specialRequirements?.guideRequired ?? raw.guideRequired) === 'Yes' ? 'Yes' : 'No',
        accessibility: clean(raw.specialRequirements?.accessibility ?? raw.accessibility ?? '').slice(0, 300) || null,
        notes: notes || null,
      },
      customerName,
      customerPhone,
      customerEmail,
      customerWhatsApp: customerWhatsApp || null,
      departureCity: departureCity || null,
      preferredContactMethod,
      sourcePage: (() => {
        const sp = clean(raw.sourcePage || '/inquiry').slice(0, 160);
        return sp.startsWith('/') && !sp.startsWith('//') ? sp : '/inquiry';
      })(),
      consentAccepted: true,
      marketingConsent: Boolean(raw.marketingConsent),
      pricingBasis: 'quotation_required',
    },
  };
}

export function validateContactPayload(raw) {
  return validateInquiryPayload({
    ...raw,
    inquiryType: raw?.inquiryType || 'general',
    consentAccepted: raw?.consentAccepted ?? raw?.consent ?? false,
  });
}
