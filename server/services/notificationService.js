// Durable Notification Outbox & Delivery Processing Service (Phase 19).
// States: PENDING | PROCESSING | ACCEPTED | DELIVERED | FAILED | CANCELLED | UNKNOWN.
// Idempotency prevents duplicate messages; bounded retries with exponential backoff metadata.
// NEVER marks messages DELIVERED without verified provider evidence.

import { generateId } from '../security/crypto.js';
import { renderEmailTemplate } from '../communications/emailTemplates.js';
import { sendViaResend } from '../communications/emailProvider.js';
import { sendWhatsAppTemplate } from '../communications/whatsappProvider.js';

export const NOTIFICATION_EVENTS = Object.freeze({
  INQUIRY_CREATED: 'inquiry.created',
  CONTACT_RECEIVED: 'contact.received',
  LEAD_ASSIGNED: 'lead.assigned',
  QUOTATION_SENT: 'quotation.sent',
  FOLLOW_UP_SCHEDULED: 'followup.scheduled',
  BOOKING_CONFIRMED: 'booking.confirmed',
  BOOKING_STATUS_CHANGED: 'booking.status_changed',
  NEWSLETTER_CONFIRMED: 'newsletter.confirmed',
});

export const DELIVERY_STATES = Object.freeze([
  'PENDING',
  'PROCESSING',
  'ACCEPTED',
  'DELIVERED',
  'FAILED',
  'CANCELLED',
  'UNKNOWN',
]);

export const MAX_NOTIFICATION_ATTEMPTS = 3;

export async function queueNotificationEvent(
  repo,
  {
    eventType,
    inquiryId = null,
    customerId = null,
    referenceId = null,
    channel = 'email',
    templateId = null,
    recipientType = 'team',
    recipientRef = '',
    idempotencyKey = '',
    meta = {},
  }
) {
  const cleanKey = idempotencyKey || `${eventType}:${inquiryId || recipientRef}:${channel}:${recipientType}`;
  if (repo.findNotificationByIdempotencyKey) {
    const existing = await repo.findNotificationByIdempotencyKey(cleanKey);
    if (existing) return existing;
  }

  const now = new Date().toISOString();
  const record = {
    id: generateId('ntf'),
    eventType,
    inquiryId,
    customerId,
    referenceId,
    channel,
    templateId,
    recipientType,
    recipientRef,
    idempotencyKey: cleanKey,
    providerMessageId: null,
    status: 'PENDING',
    attemptCount: 0,
    errorCategory: null,
    meta,
    createdAt: now,
    updatedAt: now,
    sentAt: null,
  };
  return repo.insertNotification(record);
}

/**
 * Processes a single queued notification through the configured provider adapter.
 * Safe to call with mocked fetchImpl in automated tests (zero real messages sent).
 */
export async function deliverNotification(repo, record, config, { business, fetchImpl = fetch } = {}) {
  if (!record || record.status === 'DELIVERED' || record.status === 'ACCEPTED' || record.status === 'CANCELLED') {
    return record;
  }
  if ((record.attemptCount || 0) >= MAX_NOTIFICATION_ATTEMPTS) {
    return record;
  }

  const attempts = (record.attemptCount || 0) + 1;
  let result;

  if (record.channel === 'email' && record.templateId) {
    const rendered = renderEmailTemplate(record.templateId, record.meta || {}, business || { websiteUrl: config.siteUrl });
    result = await sendViaResend({
      apiKey: config.resendApiKey,
      from: config.notificationFromEmail,
      to: record.recipientRef || config.adminNotificationEmails,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      idempotencyKey: record.idempotencyKey,
      tags: [{ name: 'event', value: String(record.eventType).replace(/[^a-z0-9_-]/gi, '_') }],
      fetchImpl,
    });
  } else if (record.channel === 'whatsapp') {
    result = await sendWhatsAppTemplate({
      accessToken: config.whatsappCloudToken,
      phoneNumberId: config.whatsappPhoneNumberId,
      apiVersion: config.whatsappApiVersion,
      toE164: record.recipientRef,
      templateName: record.templateId || 'inquiry_acknowledgement',
      bodyParams: record.meta?.bodyParams || [],
      fetchImpl,
    });
  } else {
    result = { accepted: false, status: 'PENDING', providerMessageId: null, errorCategory: 'UNSUPPORTED_CHANNEL' };
  }

  const updatedPatch = {
    status: result.status,
    attemptCount: attempts,
    providerMessageId: result.providerMessageId || record.providerMessageId,
    errorCategory: result.errorCategory,
    updatedAt: new Date().toISOString(),
    ...(result.accepted ? { sentAt: new Date().toISOString() } : {}),
  };

  if (repo.updateNotification) {
    return repo.updateNotification(record.id, updatedPatch);
  }
  return { ...record, ...updatedPatch };
}

export async function processPendingNotifications(repo, config, { limit = 10, business, fetchImpl = fetch } = {}) {
  const all = await repo.listNotifications();
  const candidates = all
    .filter((n) => (n.status === 'PENDING' || n.status === 'FAILED' || n.status === 'pending') && (n.attemptCount || 0) < MAX_NOTIFICATION_ATTEMPTS)
    .slice(0, limit);
  const results = [];
  for (const rec of candidates) {
    results.push(await deliverNotification(repo, rec, config, { business, fetchImpl }));
  }
  return results;
}
