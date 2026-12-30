import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  DRAFT_SCHEMA_VERSION,
  MAX_TRAVELERS,
  addAttractionToDraft,
  addCityToDraft,
  addDay,
  assignAttractionToDay,
  buildItineraryFilename,
  buildItineraryInquiryPayload,
  computeItineraryWarnings,
  createEmptyDraft,
  diffDaysInclusive,
  generateSuggestedSchedule,
  getBudgetDisplayText,
  getUnassignedAttractionIds,
  moveAttractionBetweenDays,
  removeAttractionFromDraft,
  removeCityFromDraft,
  removeDay,
  reorderAttractionInDay,
  reorderDays,
  sanitizeDraft,
  syncDaysToDuration,
  unassignAttraction,
  updateDayNote,
  validateDateRange,
  validatePlannerStep,
  validateTravelers,
} from '../src/domain/itineraryBuilder.js';
import { buildItineraryPdfDocument } from '../src/utils/generateItineraryPDF.js';

const STATES = [
  { id: 'state:rajasthan', slug: 'rajasthan', name: 'Rajasthan', region: 'West India', coordinates: { lat: 26.9124, lng: 75.7873 } },
  { id: 'state:goa', slug: 'goa', name: 'Goa', region: 'West India', coordinates: { lat: 15.2993, lng: 74.124 } },
  { id: 'state:kerala', slug: 'kerala', name: 'Kerala', region: 'South India', coordinates: { lat: 9.9312, lng: 76.2673 } },
  { id: 'state:ladakh', slug: 'ladakh', name: 'Ladakh', region: 'North India', coordinates: { lat: 34.1526, lng: 77.5771 } },
];

const CITIES = [
  { id: 'city:jaipur', stateId: 'state:rajasthan', name: 'Jaipur' },
  { id: 'city:udaipur', stateId: 'state:rajasthan', name: 'Udaipur' },
  { id: 'city:north-goa', stateId: 'state:goa', name: 'North Goa' },
];

const ATTRACTIONS = [
  { id: 'attr:rajasthan:jaipur:amber-fort', cityId: 'city:jaipur', stateId: 'state:rajasthan', cityName: 'Jaipur', stateName: 'Rajasthan', name: 'Amber Fort', canonicalCategory: 'Heritage' },
  { id: 'attr:rajasthan:jaipur:hawa-mahal', cityId: 'city:jaipur', stateId: 'state:rajasthan', cityName: 'Jaipur', stateName: 'Rajasthan', name: 'Hawa Mahal', canonicalCategory: 'Heritage' },
  { id: 'attr:rajasthan:jaipur:city-palace', cityId: 'city:jaipur', stateId: 'state:rajasthan', cityName: 'Jaipur', stateName: 'Rajasthan', name: 'City Palace', canonicalCategory: 'Heritage' },
  { id: 'attr:rajasthan:udaipur:city-palace', cityId: 'city:udaipur', stateId: 'state:rajasthan', cityName: 'Udaipur', stateName: 'Rajasthan', name: 'City Palace', canonicalCategory: 'Heritage' },
  { id: 'attr:goa:north-goa:baga-beach', cityId: 'city:north-goa', stateId: 'state:goa', cityName: 'North Goa', stateName: 'Goa', name: 'Baga Beach', canonicalCategory: 'Beaches' },
  { id: 'attr:ladakh:leh-ladakh:pangong-tso', cityId: 'city:leh-ladakh', stateId: 'state:ladakh', cityName: 'Leh-Ladakh', stateName: 'Ladakh', name: 'Pangong Tso', canonicalCategory: 'Lakes & Water' },
  { id: 'attr:kerala:munnar:tea-gardens', cityId: 'city:munnar', stateId: 'state:kerala', cityName: 'Munnar', stateName: 'Kerala', name: 'Tea Gardens', canonicalCategory: 'Nature' },
];

const MAPS = {
  statesById: new Map(STATES.map((s) => [s.id, s])),
  citiesById: new Map(CITIES.map((c) => [c.id, c])),
  attractionsById: new Map(ATTRACTIONS.map((a) => [a.id, a])),
};

test('multi-destination selection prevents duplicates and cascades city removal cleanly', () => {
  let draft = createEmptyDraft({ title: 'Rajasthan & Goa', durationDays: 3 });
  draft = addAttractionToDraft(draft, ATTRACTIONS[0]);
  draft = addAttractionToDraft(draft, ATTRACTIONS[0]); // duplicate ignored
  draft = addAttractionToDraft(draft, ATTRACTIONS[3]); // Udaipur City Palace
  draft = addAttractionToDraft(draft, ATTRACTIONS[2]); // Jaipur City Palace (distinct ID!)
  draft = addCityToDraft(draft, CITIES[2]);

  assert.equal(draft.selectedAttractionIds.length, 3);
  assert.ok(draft.selectedAttractionIds.includes('attr:rajasthan:jaipur:city-palace'));
  assert.ok(draft.selectedAttractionIds.includes('attr:rajasthan:udaipur:city-palace'));

  draft = assignAttractionToDay(draft, ATTRACTIONS[0].id, draft.days[0].id);
  draft = removeCityFromDraft(draft, 'city:jaipur', MAPS.attractionsById);
  assert.equal(draft.selectedAttractionIds.length, 1);
  assert.equal(draft.selectedAttractionIds[0], 'attr:rajasthan:udaipur:city-palace');
  assert.equal(draft.days[0].attractionIds.length, 0);
});

test('date validation, duration sync (days vs nights), and traveler limits', () => {
  assert.equal(diffDaysInclusive('2027-02-01', '2027-02-03'), 3);
  assert.deepEqual(validateDateRange({ flexibleDates: true, startDate: '', endDate: '' }, '2026-12-29'), {});
  assert.ok(validateDateRange({ flexibleDates: false, startDate: '2026-01-01', endDate: '2026-01-03' }, '2026-12-29').startDate);
  assert.ok(validateDateRange({ flexibleDates: false, startDate: '2027-02-10', endDate: '2027-02-05' }, '2026-12-29').endDate);
  assert.ok(validateDateRange({ flexibleDates: false, startDate: '2027-02-01', endDate: '2027-03-15' }, '2026-12-29').endDate);

  let draft = createEmptyDraft({ durationDays: 2 });
  draft = { ...draft, flexibleDates: false, startDate: '2027-02-01' };
  draft = syncDaysToDuration(draft, 4);
  assert.equal(draft.durationDays, 4);
  assert.equal(draft.endDate, '2027-02-04');
  assert.equal(draft.days[3].date, '2027-02-04');

  assert.deepEqual(validateTravelers({ adults: 2, children: 1 }), {});
  assert.ok(validateTravelers({ adults: 0, children: 1 }).adults);
  assert.ok(validateTravelers({ adults: 2, children: -1 }).children);
  assert.ok(validateTravelers({ adults: MAX_TRAVELERS, children: 1 }).travelers);
});

test('day-wise add, remove (keeping stops), reorder, move between days, notes & city grouping', () => {
  let draft = createEmptyDraft({ durationDays: 2 });
  draft = addAttractionToDraft(draft, ATTRACTIONS[0]);
  draft = addAttractionToDraft(draft, ATTRACTIONS[1]);
  draft = addAttractionToDraft(draft, ATTRACTIONS[4]);

  draft = generateSuggestedSchedule(draft, MAPS.attractionsById);
  assert.equal(getUnassignedAttractionIds(draft).length, 0);
  assert.equal(draft.days[0].attractionIds.length, 2); // Jaipur stops grouped together

  // Reorder within Day 1
  const firstBefore = draft.days[0].attractionIds[0];
  draft = reorderAttractionInDay(draft, draft.days[0].id, 0, 1);
  assert.equal(draft.days[0].attractionIds[1], firstBefore);

  // Move attraction to Day 2
  draft = moveAttractionBetweenDays(draft, firstBefore, draft.days[1].id, 0);
  assert.equal(draft.days[1].attractionIds[0], firstBefore);

  // Notes + add day + reorder days preserving IDs
  draft = updateDayNote(draft, draft.days[0].id, 'Start early for cooler weather');
  const day0Id = draft.days[0].id;
  draft = addDay(draft);
  assert.equal(draft.days.length, 3);
  draft = reorderDays(draft, 0, 1);
  assert.equal(draft.days[1].id, day0Id);
  assert.equal(draft.days[1].notes, 'Start early for cooler weather');

  // Remove populated day safely keeps stops in Unassigned
  draft = removeDay(draft, draft.days[0].id, { keepAttractions: true });
  assert.equal(draft.days.length, 2);
  assert.ok(getUnassignedAttractionIds(draft).length >= 1);

  // Unassign & remove attraction
  const aid = draft.selectedAttractionIds[0];
  draft = unassignAttraction(draft, aid);
  assert.ok(getUnassignedAttractionIds(draft).includes(aid));
  draft = removeAttractionFromDraft(draft, aid);
  assert.equal(draft.selectedAttractionIds.includes(aid), false);
});

test('warnings detect unassigned stops, busy day, and dispersed multi-region trips', () => {
  let draft = createEmptyDraft({ durationDays: 2 });
  for (const a of ATTRACTIONS.slice(0, 5)) draft = addAttractionToDraft(draft, a);
  draft = addAttractionToDraft(draft, ATTRACTIONS[5]); // Ladakh (North)
  draft = addAttractionToDraft(draft, ATTRACTIONS[6]); // Kerala (South)

  const warnUnassigned = computeItineraryWarnings(draft, MAPS);
  assert.ok(warnUnassigned.some((w) => w.code === 'UNASSIGNED_ATTRACTIONS'));
  assert.ok(warnUnassigned.some((w) => w.code === 'DISPERSED_REGIONS'));

  for (const a of ATTRACTIONS.slice(0, 5)) {
    draft = assignAttractionToDay(draft, a.id, draft.days[0].id);
  }
  const warnBusy = computeItineraryWarnings(draft, MAPS);
  assert.ok(warnBusy.some((w) => w.code === 'BUSY_DAY'));

  // Step 1 validation fails on empty draft
  assert.ok(validatePlannerStep(1, createEmptyDraft()).destinations);
});

test('draft sanitization recovers corrupt/obsolete drafts and drops PII', () => {
  const recovered = sanitizeDraft({ schemaVersion: 999, broken: true }, MAPS);
  assert.equal(recovered.schemaVersion, DRAFT_SCHEMA_VERSION);
  assert.equal(recovered.selectedAttractionIds.length, 0);

  const restored = sanitizeDraft({
    schemaVersion: DRAFT_SCHEMA_VERSION,
    title: 'Saved Goa Trip',
    selectedStateIds: ['state:goa', 'state:deleted'],
    selectedCityIds: ['city:north-goa', 'city:deleted'],
    selectedAttractionIds: ['attr:goa:north-goa:baga-beach', 'attr:deleted:x:y', 'attr:goa:north-goa:baga-beach'],
    days: [{ id: 'd1', attractionIds: ['attr:goa:north-goa:baga-beach', 'attr:deleted:x:y'], notes: 'Relax' }],
    adults: 3,
    children: 1,
    email: 'should-not-persist@example.com',
  }, MAPS);

  assert.equal(restored.title, 'Saved Goa Trip');
  assert.deepEqual(restored.selectedStateIds, ['state:goa']);
  assert.deepEqual(restored.selectedCityIds, ['city:north-goa']);
  assert.deepEqual(restored.selectedAttractionIds, ['attr:goa:north-goa:baga-beach']);
  assert.equal('email' in restored, false);
});

test('budget honesty, inquiry payload preservation, and branded PDF output', () => {
  assert.ok(getBudgetDisplayText({ mode: 'assist' }).includes('quotation required'));
  assert.ok(getBudgetDisplayText({ mode: 'per-person', currency: 'INR', amount: '25000' }).includes('INR 25000'));

  let draft = createEmptyDraft({ title: 'Goa 3-Day Plan', durationDays: 3 });
  draft = addAttractionToDraft(draft, ATTRACTIONS[4]);
  draft = assignAttractionToDay(draft, ATTRACTIONS[4].id, draft.days[0].id);

  const payload = buildItineraryInquiryPayload(
    draft,
    { name: 'Asha Rao', phone: '9876543210', email: 'asha@example.com', city: 'Pune' },
    MAPS
  );
  assert.equal(payload['Inquiry Type'], 'Custom Day-Wise Itinerary Quotation');
  assert.equal(payload['Trip Title'], 'Goa 3-Day Plan');
  assert.ok(payload['Day-Wise Itinerary'].includes('Baga Beach'));
  assert.equal(payload['Number of Days'], '3 Days / 2 Nights');

  assert.equal(buildItineraryFilename('Goa 3-Day Plan'), 'SafarHamara_Custom_Itinerary_goa-3-day-plan.pdf');

  const doc = buildItineraryPdfDocument(draft, MAPS);
  assert.ok(doc.output().startsWith('%PDF-'));
  assert.equal(doc.internal.getNumberOfPages() >= 1, true);
});

test('Phase 14 planner files eliminate legacy cyan/Outfit/Inter and fabricated prices/AI claims', () => {
  const files = [
    'src/domain/itineraryBuilder.js',
    'src/utils/generateItineraryPDF.js',
    'src/pages/TripPlanner.jsx',
    'src/components/planner/PlannerStepper.jsx',
    'src/components/planner/StepDestinations.jsx',
    'src/components/planner/StepDates.jsx',
    'src/components/planner/StepItinerary.jsx',
    'src/components/planner/StepPreferences.jsx',
    'src/components/planner/StepReview.jsx',
    'src/components/planner/PlannerSummaryRail.jsx',
  ];

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(/#00CFC8|#00b5af|#0EA5E9|\bOutfit\b|['"]Inter['"]|font-family[^\n]*Inter/i.test(src), false, `Legacy style in ${file}`);
    assert.equal(/₹\d|powered by AI|AI-generated itinerary|confirmed booking!/i.test(src), false, `Unverified claim in ${file}`);
  }
});
