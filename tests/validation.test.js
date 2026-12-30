import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateName, validateEmail, validatePhone, validateDate, validateTripInquiry, todayISO } from '../src/utils/validation.js';

test('phone: accepts Indian mobiles and international numbers with a country code', () => {
  for (const ok of ['9876543210', '98765 43210', '+91 98765 43210', '09876543210', '919876543210', '+44 20 7946 0958', '+1 (415) 555-2671']) {
    assert.equal(validatePhone(ok), '', ok);
  }
});

test('phone: rejects clearly invalid input', () => {
  for (const bad of ['', 'abc', '12345', '0000000000', '9999999999', '1234567890', '98765abc10', '+91 12345 67890', '4155552671', '+0 123456789']) {
    assert.notEqual(validatePhone(bad), '', bad);
  }
});

test('phone: optional field may be empty but not wrong', () => {
  assert.equal(validatePhone('  ', { required: false }), '');
  assert.notEqual(validatePhone('abc', { required: false }), '');
});

test('email', () => {
  assert.equal(validateEmail('  name@example.co.in '), '');
  for (const bad of ['', 'abc', 'a@b', 'a b@example.com', 'a@@example.com', 'a@example..com']) {
    assert.notEqual(validateEmail(bad), '', bad);
  }
});

test('name', () => {
  for (const ok of ['Asha', "D'Souza", 'प्रिया', 'Mary-Jane K.']) assert.equal(validateName(ok), '', ok);
  for (const bad of ['', '   ', '123', '<script>', 'x'.repeat(61)]) assert.notEqual(validateName(bad), '', bad);
});

test('date: today or later, real calendar dates only', () => {
  assert.equal(validateDate(todayISO()), '');
  assert.notEqual(validateDate('2000-01-01'), '');
  assert.notEqual(validateDate('2999-01-01'), '');
  assert.notEqual(validateDate(`${new Date().getFullYear() + 1}-02-30`), '');
  assert.notEqual(validateDate('abc'), '');
  assert.equal(validateDate('', { required: false }), '');
});

test('trip inquiry: a complete form passes and an empty one reports every required field', () => {
  const trip = { days: '3 Days', travelers: '2', vehicle: 'SUV', travelDate: '', pickupLocation: 'Delhi Airport', specialRequirements: '' };
  const customer = { name: 'Asha Rao', phone: '9876543210', whatsapp: '', email: 'asha@example.com', city: 'Delhi' };
  assert.deepEqual(validateTripInquiry(trip, customer), {});
  const empty = validateTripInquiry(
    { days: '', travelers: '', vehicle: '', travelDate: '', pickupLocation: ' ', specialRequirements: '' },
    { name: '', phone: '', whatsapp: '', email: '', city: '' }
  );
  assert.deepEqual(Object.keys(empty).sort(), ['city', 'days', 'email', 'name', 'phone', 'pickupLocation', 'travelers', 'vehicle']);
});
