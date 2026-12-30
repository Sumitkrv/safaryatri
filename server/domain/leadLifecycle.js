// Canonical Lead Lifecycle & Status Transition State Machine (Phase 18).
// Enforced strictly on the server — prevents invalid jumps or unconfirmed bookings.

export const LEAD_STATUSES = Object.freeze([
  'NEW',
  'CONTACTED',
  'FOLLOW_UP_REQUIRED',
  'QUOTATION_PENDING',
  'QUOTATION_SENT',
  'NEGOTIATION',
  'BOOKING_PENDING',
  'BOOKING_CONFIRMED',
  'COMPLETED',
  'CLOSED',
  'CANCELLED',
]);

export const ACTIVE_LEAD_STATUSES = Object.freeze([
  'NEW',
  'CONTACTED',
  'FOLLOW_UP_REQUIRED',
  'QUOTATION_PENDING',
  'QUOTATION_SENT',
  'NEGOTIATION',
  'BOOKING_PENDING',
]);

export const ALLOWED_TRANSITIONS = Object.freeze({
  NEW: ['CONTACTED', 'FOLLOW_UP_REQUIRED', 'QUOTATION_PENDING', 'CLOSED', 'CANCELLED'],
  CONTACTED: ['FOLLOW_UP_REQUIRED', 'QUOTATION_PENDING', 'QUOTATION_SENT', 'NEGOTIATION', 'CLOSED', 'CANCELLED'],
  FOLLOW_UP_REQUIRED: ['CONTACTED', 'QUOTATION_PENDING', 'QUOTATION_SENT', 'NEGOTIATION', 'CLOSED', 'CANCELLED'],
  QUOTATION_PENDING: ['QUOTATION_SENT', 'FOLLOW_UP_REQUIRED', 'CONTACTED', 'CLOSED', 'CANCELLED'],
  QUOTATION_SENT: ['NEGOTIATION', 'FOLLOW_UP_REQUIRED', 'BOOKING_PENDING', 'CLOSED', 'CANCELLED'],
  NEGOTIATION: ['QUOTATION_PENDING', 'QUOTATION_SENT', 'BOOKING_PENDING', 'FOLLOW_UP_REQUIRED', 'CLOSED', 'CANCELLED'],
  BOOKING_PENDING: ['BOOKING_CONFIRMED', 'NEGOTIATION', 'FOLLOW_UP_REQUIRED', 'CANCELLED', 'CLOSED'],
  BOOKING_CONFIRMED: ['COMPLETED', 'CANCELLED'],
  COMPLETED: ['CLOSED'],
  CLOSED: ['FOLLOW_UP_REQUIRED', 'CONTACTED'],
  CANCELLED: ['CONTACTED', 'FOLLOW_UP_REQUIRED'],
});

export function isValidStatus(status) {
  return LEAD_STATUSES.includes(status);
}

export function canTransitionStatus(fromStatus, toStatus) {
  if (!isValidStatus(fromStatus) || !isValidStatus(toStatus)) return false;
  if (fromStatus === toStatus) return true;
  return (ALLOWED_TRANSITIONS[fromStatus] || []).includes(toStatus);
}

export const ALL_BACKEND_INQUIRY_TYPES = Object.freeze([
  'general',
  'destination',
  'package',
  'custom',
  'quotation',
  'consultation',
  'group',
  'family',
  'corporate',
  'honeymoon',
]);
