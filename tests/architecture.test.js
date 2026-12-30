import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUSINESS, telHref, mailHref, whatsappHref } from '../src/config/business.js';
import { getEnv, requireConfigValue, getConfigStatus } from '../src/config/env.js';
import { buildExploreStateUrl, buildDestinationDetailUrl, buildSearchUrl, buildContactUrl } from '../src/config/routes.js';
import { AppError, ERROR_CODES, normalizeError } from '../src/domain/errors.js';
import {
  INQUIRY_TYPES,
  validateContactStep,
  validateInquiryContract,
  buildAttractionSubmissionFields,
} from '../src/domain/inquiryContract.js';
import { httpRequest } from '../src/services/httpClient.js';
import { getInquiryErrorMessage } from '../src/services/inquiryService.js';
import { STORAGE_KEYS, readStorage, writeStorage, isArrayOfStrings } from '../src/services/storageService.js';
import { buildSelectedAttraction } from '../src/hooks/useTripSelection.js';
import { todayISO } from '../src/utils/validation.js';

test('business config keeps verified details consistent and unconfigured fields explicit', () => {
  assert.equal(telHref, `tel:${BUSINESS.phoneE164}`);
  assert.equal(mailHref, `mailto:${BUSINESS.email}`);
  assert.ok(whatsappHref('Hi & test').includes(BUSINESS.phoneE164.slice(1)));
  assert.ok(whatsappHref('Hi & test').includes('Hi%20%26%20test'));
  assert.equal(BUSINESS.legalName, null);
  assert.deepEqual(BUSINESS.verifiedAddresses, []);
  assert.equal(BUSINESS.socialProfiles.instagram, null);
  assert.equal(BUSINESS.operatingHours, null);
});

test('env config supports safe overrides, validates required keys, and never leaks secrets', () => {
  const custom = getEnv({
    VITE_APP_ENV: 'staging',
    VITE_SITE_URL: 'https://staging.example.com/',
    VITE_API_TIMEOUT_MS: '-5',
  });
  assert.equal(custom.appEnv, 'staging');
  assert.equal(custom.siteUrl, 'https://staging.example.com');
  assert.equal(custom.apiTimeoutMs, 20000);

  assert.throws(() => requireConfigValue('', 'VITE_SECRET_CHECK'), (err) => {
    assert.equal(err instanceof AppError, true);
    assert.equal(err.code, ERROR_CODES.CONFIG_ERROR);
    return true;
  });

  const status = getConfigStatus();
  assert.equal('web3formsAccessKey' in status, false);
  assert.equal(typeof status.web3formsKeyConfigured, 'boolean');
});

test('route builders safely encode params and slugs', () => {
  assert.equal(buildExploreStateUrl('Jammu & Kashmir'), '/explore-india?state=Jammu%20%26%20Kashmir');
  assert.equal(buildDestinationDetailUrl('varanasi-banaras', { date: '2026-12-30', guests: '2 Guests' }), '/destination/varanasi-banaras?date=2026-12-30&guests=2+Guests');
  assert.equal(buildSearchUrl({ destination: ' Goa ' }), '/search?destination=Goa');
  assert.equal(buildContactUrl({ type: 'package', packageSlug: 'gold-experience' }), '/contact?type=package&package=gold-experience');
});

test('inquiry contract validates all four inquiry types without unnecessary required fields', () => {
  const baseCustomer = {
    firstName: 'Asha',
    lastName: 'Rao',
    email: 'asha@example.com',
    phone: '9876543210',
  };

  // Package inquiry succeeds without budget/trip style or attraction selection
  assert.deepEqual(
    validateInquiryContract({
      inquiryType: INQUIRY_TYPES.PACKAGE,
      packageId: 'gold-experience',
      destination: 'Rajasthan',
      budget: '',
      message: 'Please share details',
      consultationDate: todayISO(),
      customer: baseCustomer,
    }),
    {}
  );

  // Package inquiry fails if packageId is missing
  assert.ok(
    validateInquiryContract({
      inquiryType: INQUIRY_TYPES.PACKAGE,
      destination: 'Rajasthan',
      message: 'Please share details',
      consultationDate: todayISO(),
      customer: baseCustomer,
    }).packageId
  );

  // General inquiry requires trip style (budget)
  assert.ok(
    validateContactStep(1, { destination: 'Goa', budget: '' }, { type: INQUIRY_TYPES.GENERAL }).budget
  );
  assert.deepEqual(
    validateContactStep(1, { destination: 'Goa', budget: '' }, { type: INQUIRY_TYPES.PACKAGE }),
    {}
  );

  // Attraction itinerary requires at least one attraction
  const attrErrors = validateInquiryContract({
    inquiryType: INQUIRY_TYPES.CUSTOM,
    mode: 'attraction-itinerary',
    selectedAttractionIds: [],
    trip: { days: '3 Days', travelers: '2', vehicle: 'SUV', travelDate: '', pickupLocation: 'Airport' },
    customer: { name: 'Asha Rao', phone: '9876543210', whatsapp: '', email: 'asha@example.com', city: 'Delhi' },
  });
  assert.ok(attrErrors.selectedAttractions);

  // Unsupported inquiry type rejected
  assert.ok(validateInquiryContract({ inquiryType: 'invalid' }).inquiryType);
});

test('selected attraction builder preserves distinct canonical IDs for same-named places', () => {
  const jaipur = buildSelectedAttraction({ name: 'City Palace', city: 'Jaipur', state: 'Rajasthan' });
  const udaipur = buildSelectedAttraction({ name: 'City Palace', city: 'Udaipur', state: 'Rajasthan' });
  assert.notEqual(jaipur.id, udaipur.id);

  const payload = buildAttractionSubmissionFields({
    inquiryTypeLabel: 'Attraction itinerary',
    selectedPlaces: [jaipur, udaipur],
    tripForm: { days: '4 Days', travelers: '2', vehicle: 'SUV', travelDate: '', hotelRequired: 'Yes', guideRequired: 'No', pickupLocation: 'Jaipur Airport', specialRequirements: '' },
    customerForm: { name: 'Asha Rao', phone: '9876543210', whatsapp: '', email: 'asha@example.com', city: 'Delhi' },
  });
  assert.equal(payload['Selected Attractions'], 'City Palace (Jaipur), City Palace (Udaipur)');
  assert.ok(payload['Selected Attraction IDs'].includes(jaipur.id));
  assert.ok(payload['Selected Attraction IDs'].includes(udaipur.id));
});

test('httpClient normalizes HTTP errors, timeouts, unconfigured relative URLs, and network failures', async (t) => {
  await assert.rejects(
    httpRequest('/inquiries', { baseUrl: '' }),
    (err) => err instanceof AppError && err.code === ERROR_CODES.CONFIG_ERROR
  );

  const fetchMock = t.mock.method(globalThis, 'fetch', async () =>
    new Response('{"message":"Server down"}', { status: 503 })
  );
  await assert.rejects(
    httpRequest('https://example.test/api'),
    (err) => err instanceof AppError && err.code === ERROR_CODES.SERVER_ERROR && err.status === 503
  );

  fetchMock.mock.mockImplementation(async () => new Response('{"message":"Bad input"}', { status: 400 }));
  await assert.rejects(
    httpRequest('https://example.test/api'),
    (err) => err instanceof AppError && err.code === ERROR_CODES.API_ERROR && err.status === 400
  );

  fetchMock.mock.mockImplementation(async () => { throw new TypeError('Failed to fetch'); });
  await assert.rejects(
    httpRequest('https://example.test/api'),
    (err) => err instanceof AppError && err.code === ERROR_CODES.NETWORK_ERROR
  );

  fetchMock.mock.mockImplementation((_, { signal }) =>
    new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
    })
  );
  await assert.rejects(
    httpRequest('https://example.test/api', { timeoutMs: 15 }),
    (err) => err instanceof AppError && err.code === ERROR_CODES.TIMEOUT_ERROR
  );

  const msg = getInquiryErrorMessage(new AppError({ code: ERROR_CODES.TIMEOUT_ERROR }));
  assert.ok(msg.includes(BUSINESS.phoneDisplay));
  assert.equal(normalizeError(new AppError({ code: ERROR_CODES.NOT_FOUND })).code, ERROR_CODES.NOT_FOUND);
});

test('storageService enforces non-sensitive key allowlist and validates stored JSON safely', () => {
  assert.throws(() => writeStorage('customer_email', 'a@b.com'), /allowlist/);
  assert.deepEqual(readStorage('customer_email', []), []);

  const mockStore = new Map([[STORAGE_KEYS.TRIP_SELECTION, '{broken-json']]);
  const prevWindow = globalThis.window;
  globalThis.window = {
    localStorage: {
      getItem: (k) => mockStore.get(k) ?? null,
      setItem: (k, v) => mockStore.set(k, v),
      removeItem: (k) => mockStore.delete(k),
    },
    sessionStorage: {
      getItem: (k) => mockStore.get(k) ?? null,
      setItem: (k, v) => mockStore.set(k, v),
      removeItem: (k) => mockStore.delete(k),
    },
  };
  try {
    assert.deepEqual(
      readStorage(STORAGE_KEYS.TRIP_SELECTION, [], { kind: 'session', validate: isArrayOfStrings }),
      []
    );
    writeStorage(STORAGE_KEYS.TRIP_SELECTION, ['attr:rajasthan:jaipur:city-palace'], { kind: 'session' });
    assert.deepEqual(
      readStorage(STORAGE_KEYS.TRIP_SELECTION, [], { kind: 'session', validate: isArrayOfStrings }),
      ['attr:rajasthan:jaipur:city-palace']
    );
    mockStore.set(STORAGE_KEYS.TRIP_SELECTION, JSON.stringify([123, null]));
    assert.deepEqual(
      readStorage(STORAGE_KEYS.TRIP_SELECTION, [], { kind: 'session', validate: isArrayOfStrings }),
      []
    );
  } finally {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
  }
});
