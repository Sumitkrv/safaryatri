// Centralized Backend Inquiry Service (Phase 18).
// Handles validation, idempotency, collision-safe reference generation, persistence,
// audit logging, and pending notification event queueing (Phase 19 ready).

import { generateId, generateInquiryReference } from '../security/crypto.js';
import { validateInquiryPayload } from '../domain/serverValidation.js';
import { canTransitionStatus } from '../domain/leadLifecycle.js';
import { NOTIFICATION_EVENTS, queueNotificationEvent } from './notificationService.js';

export async function createInquiry(repo, rawBody, { idempotencyKey = '', isContactEndpoint = false } = {}) {
  const cleanKey = String(idempotencyKey || '').trim().slice(0, 128);

  const validation = validateInquiryPayload(rawBody);
  if (validation.isBot) {
    // Drop honeypot hits silently without persisting fake records
    return { status: 202, body: { success: true, accepted: true, botFiltered: true } };
  }
  if (!validation.valid) {
    return { status: 422, body: { success: false, error: 'Validation failed', fields: validation.errors } };
  }

  // Return existing inquiry cleanly when caller retries with same Idempotency-Key
  if (cleanKey) {
    const existing = await repo.getIdempotentInquiry(cleanKey);
    if (existing) {
      return {
        status: 200,
        body: {
          success: true,
          duplicate: true,
          referenceId: existing.referenceId,
          status: existing.status,
          inquiryType: existing.inquiryType,
          createdAt: existing.createdAt,
        },
      };
    }
  }

  const d = validation.data;
  const now = new Date().toISOString();
  const inquiryId = generateId('inq');
  const customerId = generateId('cus');

  // Collision-safe unique reference loop (up to 5 attempts)
  let saved = null;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const referenceId = generateInquiryReference();
    const customer = {
      id: customerId,
      fullName: d.customerName,
      email: d.customerEmail,
      phone: d.customerPhone,
      whatsapp: d.customerWhatsApp,
      departureCity: d.departureCity,
      marketingConsent: d.marketingConsent,
      createdAt: now,
      updatedAt: now,
    };
    const inquiry = {
      id: inquiryId,
      referenceId,
      customerId,
      inquiryType: d.inquiryType,
      status: 'NEW',
      packageId: d.packageId,
      packageName: d.packageName,
      destinationIds: d.destinationIds,
      regionIds: d.regionIds,
      cityIds: d.cityIds,
      attractionIds: d.attractionIds,
      flexibleDates: d.flexibleDates,
      travelDates: d.travelDates,
      duration: d.duration,
      travelers: d.travelers,
      accommodationPreferences: d.accommodationPreferences,
      transportPreferences: d.transportPreferences,
      budgetPreference: d.budgetPreference,
      specialRequirements: d.specialRequirements,
      preferredContactMethod: d.preferredContactMethod,
      sourcePage: d.sourcePage,
      assignedTo: null,
      followUpDate: null,
      transactionalConsent: true,
      marketingConsent: d.marketingConsent,
      pricingBasis: 'quotation_required',
      createdAt: now,
      updatedAt: now,
    };
    const customItinerary = d.customItinerary
      ? { id: generateId('iti'), inquiryId, title: d.customItinerary.title, days: d.customItinerary.days, createdAt: now }
      : null;
    const contactSubmission = {
      id: generateId('cnt'),
      inquiryId,
      channel: isContactEndpoint ? 'contact_form' : 'inquiry_api',
      sourcePage: d.sourcePage,
      createdAt: now,
    };
    const activity = {
      id: generateId('act'),
      inquiryId,
      activityType: 'inquiry_created',
      previousStatus: null,
      newStatus: 'NEW',
      note: `Submitted via ${d.sourcePage}`,
      actorId: null,
      actorName: 'Customer',
      createdAt: now,
    };

    try {
      saved = await repo.createInquiryBundle({
        customer,
        inquiry,
        customItinerary,
        contactSubmission,
        activity,
        idempotencyKey: cleanKey || null,
      });
      break;
    } catch (err) {
      if (err?.code === 'REF_COLLISION') continue;
      throw err;
    }
  }

  if (!saved) {
    throw new Error('Could not generate a unique inquiry reference after multiple attempts');
  }

  if (!saved.duplicate) {
    const tripFocus = saved.inquiry.packageName || (saved.inquiry.destinationIds || []).join(', ') || 'Custom India Trip';
    const datesText = saved.inquiry.flexibleDates
      ? saved.inquiry.travelDates?.approxMonth ? `Flexible (${saved.inquiry.travelDates.approxMonth})` : 'Flexible dates'
      : [saved.inquiry.travelDates?.startDate, saved.inquiry.travelDates?.endDate].filter(Boolean).join(' to ') || 'TBD';
    const travelersText = `${saved.inquiry.travelers.adults} Adult(s), ${saved.inquiry.travelers.children} Child(ren) (${saved.inquiry.travelers.groupType})`;

    // 1. Customer acknowledgement (pending provider delivery)
    await queueNotificationEvent(repo, {
      eventType: isContactEndpoint ? NOTIFICATION_EVENTS.CONTACT_RECEIVED : NOTIFICATION_EVENTS.INQUIRY_CREATED,
      inquiryId: saved.inquiry.id,
      customerId: saved.inquiry.customerId,
      referenceId: saved.inquiry.referenceId,
      channel: 'email',
      templateId: 'inquiry_acknowledgement',
      recipientType: 'customer',
      recipientRef: d.customerEmail,
      idempotencyKey: `ack:${saved.inquiry.id}:email`,
      meta: {
        referenceId: saved.inquiry.referenceId,
        customerName: d.customerName,
        inquiryType: saved.inquiry.inquiryType,
        tripFocus,
        dates: datesText,
        travelers: travelersText,
      },
    });

    // 2. Admin new-lead notification (minimal PII; link goes behind /admin auth)
    await queueNotificationEvent(repo, {
      eventType: NOTIFICATION_EVENTS.INQUIRY_CREATED,
      inquiryId: saved.inquiry.id,
      referenceId: saved.inquiry.referenceId,
      channel: 'email',
      templateId: 'admin_new_lead',
      recipientType: 'team',
      recipientRef: '',
      idempotencyKey: `admin:${saved.inquiry.id}:email`,
      meta: {
        referenceId: saved.inquiry.referenceId,
        customerName: d.customerName,
        inquiryType: saved.inquiry.inquiryType,
        tripFocus,
        dates: datesText,
        travelers: travelersText,
        submittedAt: saved.inquiry.createdAt,
      },
    });
  }

  return {
    status: saved.duplicate ? 200 : 201,
    body: {
      success: true,
      duplicate: saved.duplicate,
      referenceId: saved.inquiry.referenceId,
      status: saved.inquiry.status,
      inquiryType: saved.inquiry.inquiryType,
      summary: {
        packageName: saved.inquiry.packageName,
        destinationIds: saved.inquiry.destinationIds,
        travelers: saved.inquiry.travelers.total,
        duration: saved.inquiry.duration,
        pricingBasis: 'quotation_required',
      },
      createdAt: saved.inquiry.createdAt,
    },
  };
}

export async function changeLeadStatus(repo, { id, newStatus, note, actor }) {
  const existing = await repo.getInquiryDetailById(id);
  if (!existing) return { status: 404, body: { success: false, error: 'Inquiry not found' } };
  if (!canTransitionStatus(existing.status, newStatus)) {
    return {
      status: 422,
      body: { success: false, error: `Invalid status transition from ${existing.status} to ${newStatus}` },
    };
  }
  if (newStatus === 'BOOKING_CONFIRMED' && actor.role !== 'admin') {
    return {
      status: 403,
      body: { success: false, error: 'Only administrators may mark a lead as BOOKING_CONFIRMED' },
    };
  }
  const updated = await repo.updateInquiryStatus({ id: existing.id, newStatus, note: String(note || '').trim().slice(0, 500), actor });
  if (newStatus === 'QUOTATION_SENT' || newStatus === 'BOOKING_CONFIRMED') {
    await queueNotificationEvent(repo, {
      eventType: newStatus === 'QUOTATION_SENT' ? NOTIFICATION_EVENTS.QUOTATION_SENT : NOTIFICATION_EVENTS.BOOKING_CONFIRMED,
      inquiryId: existing.id,
      customerId: existing.customerId,
      referenceId: existing.referenceId,
      channel: 'email',
      templateId: 'booking_status_update',
      recipientType: 'customer',
      recipientRef: existing.customer?.email || '',
      idempotencyKey: `status:${existing.id}:${newStatus}:${Date.now().toString(36)}`,
      meta: {
        referenceId: existing.referenceId,
        customerName: existing.customer?.fullName || '',
        status: newStatus,
        note: String(note || '').trim().slice(0, 500),
      },
    });
  }
  return { status: 200, body: { success: true, inquiry: updated } };
}
