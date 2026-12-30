import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  INQUIRY_TYPES,
  buildUnifiedInquiryPayload,
  buildWhatsAppInquiryMessage,
  formatUnifiedWeb3FormsFields,
  validateUnifiedInquiryStep,
} from '../src/domain/inquiryContract.js';
import { buildInquiryUrl, ROUTES } from '../src/config/routes.js';
import { submitInquiry, getInquiryErrorMessage } from '../src/services/inquiryService.js';
import { AppError, ERROR_CODES } from '../src/domain/errors.js';
import { resolveInquiry } from '../src/data/inquiryContext.js';
import { todayISO } from '../src/utils/validation.js';

const FUTURE_DATE = (() => {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return todayISO(d);
})();
const FUTURE_END = (() => {
  const d = new Date();
  d.setDate(d.getDate() + 35);
  return todayISO(d);
})();

const VALID_STATE = {
  inquiryType: INQUIRY_TYPES.PACKAGE,
  packageId: 'gold-experience',
  packageName: 'Gold Experience',
  destination: 'Rajasthan',
  flexibleDates: false,
  startDate: FUTURE_DATE,
  endDate: FUTURE_END,
  adults: 2,
  children: 1,
  groupType: 'Family',
  accommodation: 'Heritage property',
  vehicle: 'SUV / MUV (up to 6)',
  budgetMode: 'total',
  budgetAmount: '120000',
  pickupLocation: 'Jaipur Airport',
  mealPreference: 'Vegetarian',
  guideRequired: 'Yes',
  accessibility: 'Step-free room preferred',
  specialRequirements: 'Celebrating anniversary.',
  customerName: 'Aarav Verma',
  customerPhone: '+91 98765 43210',
  customerWhatsApp: '',
  customerEmail: 'aarav@example.com',
  departureCity: 'Delhi',
  preferredContactMethod: 'WhatsApp',
  consent: true,
  sourcePage: '/inquiry/package/gold-experience',
};

test('supports all 5 inquiry types with context-appropriate step 1 validation', () => {
  assert.deepEqual(
    Object.values(INQUIRY_TYPES).sort(),
    ['consultation', 'custom', 'destination', 'general', 'package']
  );

  // Package requires packageId (never attractions)
  assert.ok(validateUnifiedInquiryStep(1, { inquiryType: 'package', packageId: '' }).packageId);
  assert.deepEqual(validateUnifiedInquiryStep(1, { inquiryType: 'package', packageId: 'gold-experience' }), {});

  // Destination requires destination
  assert.ok(validateUnifiedInquiryStep(1, { inquiryType: 'destination', destination: '' }).destination);
  assert.deepEqual(validateUnifiedInquiryStep(1, { inquiryType: 'destination', destination: 'Kerala' }), {});

  // Custom allows pre-loaded attractionIds without typed text
  assert.ok(validateUnifiedInquiryStep(1, { inquiryType: 'custom', destination: '', attractionIds: [] }).destination);
  assert.deepEqual(validateUnifiedInquiryStep(1, { inquiryType: 'custom', destination: '', attractionIds: ['attr:1'] }), {});

  // General & Consultation allow blank destination without forcing itinerary
  assert.deepEqual(validateUnifiedInquiryStep(1, { inquiryType: 'general', destination: '' }), {});
  assert.deepEqual(validateUnifiedInquiryStep(1, { inquiryType: 'consultation', destination: '' }), {});

  // Consultation context recognized by resolveInquiry
  const ctx = resolveInquiry('?type=consultation');
  assert.equal(ctx.type, 'consultation');
  assert.equal(ctx.label, 'Travel consultation');
});

test('validates dates, travelers, budget, and rejects invalid/past/malformed input', () => {
  // Past and reversed dates rejected
  assert.ok(validateUnifiedInquiryStep(2, { flexibleDates: false, startDate: '2020-01-01', adults: 2 }).startDate);
  assert.ok(validateUnifiedInquiryStep(2, { flexibleDates: false, startDate: FUTURE_END, endDate: FUTURE_DATE, adults: 2 }).endDate);
  // Missing date + month rejected for non-consultation
  assert.ok(validateUnifiedInquiryStep(2, { inquiryType: 'package', flexibleDates: false, startDate: '', approxMonth: '', adults: 2 }).startDate);
  // Flexible skips date requirement
  assert.deepEqual(validateUnifiedInquiryStep(2, { flexibleDates: true, adults: 2, children: 0 }), {});
  // Traveler limits
  assert.ok(validateUnifiedInquiryStep(2, { flexibleDates: true, adults: 0, children: 0 }).adults);
  assert.ok(validateUnifiedInquiryStep(2, { flexibleDates: true, adults: 2, children: -1 }).children);
  assert.ok(validateUnifiedInquiryStep(2, { flexibleDates: true, adults: 40, children: 15 }).adults);

  // Budget validation only enforced for target modes
  assert.ok(validateUnifiedInquiryStep(3, { budgetMode: 'total', budgetAmount: '' }).budgetAmount);
  assert.ok(validateUnifiedInquiryStep(3, { budgetMode: 'per-person', budgetAmount: '-500' }).budgetAmount);
  assert.ok(validateUnifiedInquiryStep(3, { budgetMode: 'total', budgetAmount: 'abc' }).budgetAmount);
  assert.deepEqual(validateUnifiedInquiryStep(3, { budgetMode: 'assist', budgetAmount: '' }), {});
  assert.deepEqual(validateUnifiedInquiryStep(3, { budgetMode: 'total', budgetAmount: '75,000' }), {});
});

test('rejects "abc", repeated digits, bad emails, and missing consent on contact step', () => {
  const badPhone = validateUnifiedInquiryStep(4, { ...VALID_STATE, customerPhone: 'abc' });
  assert.ok(badPhone.customerPhone, 'Must reject "abc" as phone number');
  assert.ok(validateUnifiedInquiryStep(4, { ...VALID_STATE, customerPhone: '9999999999' }).customerPhone);
  assert.ok(validateUnifiedInquiryStep(4, { ...VALID_STATE, customerPhone: '12345' }).customerPhone);
  assert.ok(validateUnifiedInquiryStep(4, { ...VALID_STATE, customerWhatsApp: 'invalid' }).customerWhatsApp);
  assert.ok(validateUnifiedInquiryStep(4, { ...VALID_STATE, customerEmail: 'not-an-email' }).customerEmail);
  assert.ok(validateUnifiedInquiryStep(4, { ...VALID_STATE, customerName: '12345' }).customerName);
  assert.ok(validateUnifiedInquiryStep(4, { ...VALID_STATE, consent: false }).consent);

  assert.deepEqual(validateUnifiedInquiryStep(4, VALID_STATE), {});
  assert.deepEqual(validateUnifiedInquiryStep(5, VALID_STATE), {});
});

test('builds canonical payload, Web3Forms fields, and non-PII WhatsApp message', () => {
  const payload = buildUnifiedInquiryPayload(VALID_STATE, { packageName: 'Gold Experience', duration: '7 Days / 6 Nights' });
  assert.equal(payload.inquiryType, 'package');
  assert.equal(payload.packageId, 'gold-experience');
  assert.equal(payload.travelers.total, 3);
  assert.equal(payload.budgetPreference.currency, 'INR');
  assert.equal(payload.budgetPreference.amount, '120000');
  assert.equal(payload.pricingBasis, 'quotation_required');
  assert.equal('passportNumber' in payload, false);

  const fields = formatUnifiedWeb3FormsFields(payload);
  assert.equal(fields['Package ID'], 'gold-experience');
  assert.equal(fields['Pricing Status'], 'Quotation requested (not a confirmed booking)');
  assert.equal(fields['Source Page'], '/inquiry/package/gold-experience');

  // WhatsApp draft must NOT contain customer PII (phone, email, full name)
  const waMsg = buildWhatsAppInquiryMessage(VALID_STATE, { packageName: 'Gold Experience' });
  assert.ok(waMsg.includes('Gold Experience'));
  assert.ok(waMsg.includes('Travelers: 3'));
  assert.equal(waMsg.includes('aarav@example.com'), false);
  assert.equal(waMsg.includes('98765'), false);
  assert.equal(waMsg.includes('Aarav'), false);
});

test('route builders generate clean dedicated inquiry URLs without PII', () => {
  assert.equal(ROUTES.INQUIRY, '/inquiry');
  assert.equal(ROUTES.INQUIRY_PACKAGE, '/inquiry/package/:slug');
  assert.equal(ROUTES.INQUIRY_DESTINATION, '/inquiry/destination/:slug');
  assert.equal(
    buildInquiryUrl({ type: 'package', packageSlug: 'silver-getaway', prefs: { travelers: 4, groupType: 'Family', flexible: true } }),
    '/inquiry/package/silver-getaway?flexible=1&travelers=4&group=Family'
  );
  assert.equal(buildInquiryUrl({ type: 'destination', destinationSlug: 'goa' }), '/inquiry/destination/goa');
  assert.equal(buildInquiryUrl({ type: 'consultation' }), '/inquiry?type=consultation');
});

test('submitInquiry distinguishes success, server rejection, network failure, and config error', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{"success":true,"reference_id":"SH-TEST-1"}', { status: 200 }));
  const ok = await submitInquiry({ name: 'Test' });
  assert.equal(ok.success, true);

  globalThis.fetch.mock.mockImplementation(async () => new Response('{"success":false,"message":"Bad key"}', { status: 200 }));
  await assert.rejects(submitInquiry({ name: 'Test' }));

  globalThis.fetch.mock.mockImplementation(async () => { throw new TypeError('offline'); });
  await assert.rejects(submitInquiry({ name: 'Test' }));

  assert.ok(getInquiryErrorMessage(new AppError({ code: ERROR_CODES.TIMEOUT_ERROR, message: 't' })).includes('details are still here'));
  assert.ok(getInquiryErrorMessage(new AppError({ code: ERROR_CODES.CONFIG_ERROR, message: 'c' })).includes('temporarily unavailable'));
});

test('Contact & Inquiry UI eliminate legacy cyan/Outfit/Inter, fake metrics, and fake reviews', () => {
  const files = [
    'src/pages/Contact.jsx',
    'src/pages/InquiryPage.jsx',
    'src/components/inquiry/UnifiedInquiryFlow.jsx',
    'src/components/inquiry/InquiryStepper.jsx',
    'src/components/inquiry/InquirySummaryCard.jsx',
    'src/components/inquiry/InquiryConfirmation.jsx',
  ];
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(/#00CFC8|#00b5af|#0EA5E9|\bOutfit\b|\bInter\b/i.test(src), false, `Legacy style in ${file}`);
    assert.equal(/10,000\+|50\+ Countries|4\.9★|Santorini|Swiss Alps|Amanda Sterling|Karan & Shruti|Booking Confirmed/i.test(src), false, `Unverified/false claim in ${file}`);
  }
  assert.ok(fs.readFileSync('src/components/inquiry/InquiryConfirmation.jsx', 'utf8').includes('Your trip inquiry has been received.'));
});
