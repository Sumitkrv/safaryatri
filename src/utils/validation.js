// Shared client-side validation for every inquiry form.
// There is no backend, so this is the only validation the project controls.

export const clean = (value) => String(value ?? '').trim().replace(/\s+/g, ' ');

export function validateName(value, label = 'Name') {
  const v = clean(value);
  if (!v) return `${label} is required`;
  if (v.length > 60) return `${label} is too long`;
  // Letters in any script, plus spaces, apostrophes, dots and hyphens.
  if (!/^\p{L}[\p{L}\p{M} .'’-]*$/u.test(v)) return `${label} can contain letters only`;
  return '';
}

export function validateEmail(value) {
  const v = clean(value);
  if (!v) return 'Email is required';
  if (v.length > 254 || !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(v)) {
    return 'Enter a valid email address, like name@example.com';
  }
  return '';
}

// Indian mobile numbers (with or without +91 / 91 / 0), or another country's
// number written with a leading + and country code.
export function validatePhone(value, { required = true, label = 'Phone number' } = {}) {
  const raw = clean(value);
  if (!raw) return required ? `${label} is required` : '';
  const help = 'Enter a 10-digit mobile number, or + country code for numbers outside India';
  if (!/^\+?[\d\s().-]+$/.test(raw)) return help;
  const v = raw.replace(/[\s().-]/g, '');
  const indian = v.match(/^(?:\+91|91|0)?([6-9]\d{9})$/);
  const international = /^\+(?!91)[1-9]\d{7,14}$/.test(v);
  if (!indian && !international) return help;
  if (/^(\d)\1+$/.test(indian ? indian[1] : v.slice(1))) return help;
  return '';
}

// yyyy-mm-dd in the visitor's local time, for <input type="date" min>.
export function todayISO(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function isValidISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const d = new Date(`${value}T00:00:00`);
  return !Number.isNaN(d.getTime()) && todayISO(d) === value;
}

export function validateDate(value, { required = true, label = 'Date' } = {}) {
  if (!value) return required ? `${label} is required` : '';
  if (!isValidISODate(value)) return 'Enter a valid date';
  if (value < todayISO()) return `${label} cannot be in the past`;
  if (value > `${new Date().getFullYear() + 2}-12-31`) return `${label} is too far ahead`;
  return '';
}

export const onlyErrors = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

// The attraction-based inquiry used on Explore India and city pages.
export function validateTripInquiry(trip, customer) {
  const pickup = clean(trip.pickupLocation);
  const city = clean(customer.city);
  return onlyErrors({
    days: trip.days ? '' : 'Required',
    travelers: trip.travelers ? '' : 'Required',
    vehicle: trip.vehicle ? '' : 'Required',
    travelDate: validateDate(trip.travelDate, { required: false, label: 'Travel date' }),
    pickupLocation: !pickup ? 'Pickup location is required' : pickup.length > 200 ? 'Pickup location is too long' : '',
    specialRequirements: (trip.specialRequirements || '').length > 2000 ? 'Keep this under 2000 characters' : '',
    name: validateName(customer.name, 'Full name'),
    phone: validatePhone(customer.phone),
    whatsapp: validatePhone(customer.whatsapp, { required: false, label: 'WhatsApp number' }),
    email: validateEmail(customer.email),
    city: !city ? 'Your city is required' : city.length > 80 ? 'City name is too long' : '',
  });
}
