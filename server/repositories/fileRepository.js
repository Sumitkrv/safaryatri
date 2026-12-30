// Atomic File-Backed Persistent Repository (zero external deps, Phase 18).
// Intended for isolated local development, testing, and staging verification when DATABASE_URL is absent.
// Uses temp-file write + atomic rename + in-process serialization mutex to avoid partial writes.
// Refuses to act as silent ephemeral production storage on Vercel.

import fs from 'node:fs';
import path from 'node:path';
import { ACTIVE_LEAD_STATUSES } from '../domain/leadLifecycle.js';

function emptyStore() {
  return {
    schemaVersion: 1,
    customers: [],
    adminUsers: [],
    adminSessions: [],
    inquiries: [],
    customItineraries: [],
    bookingRequests: [],
    contactSubmissions: [],
    leadActivities: [],
    internalNotes: [],
    idempotencyKeys: {},
    newsletterSubscriptions: [],
    websiteSettings: {},
    notificationRecords: [],
    processedWebhookIds: {},
  };
}

export function createFileRepository(filePath) {
  const resolved = path.resolve(filePath);
  let mutex = Promise.resolve();

  const load = () => {
    if (!fs.existsSync(resolved)) return emptyStore();
    try {
      const parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
      return { ...emptyStore(), ...parsed };
    } catch {
      return emptyStore();
    }
  };

  const save = (store) => {
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    const tmp = `${resolved}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tmp, resolved);
  };

  const runExclusive = (fn) => {
    const task = mutex.then(() => fn());
    mutex = task.catch(() => {});
    return task;
  };

  const decorateInquiry = (store, inq, { includePrivate = false } = {}) => {
    const customer = store.customers.find((c) => c.id === inq.customerId) || null;
    const assignedUser = inq.assignedTo ? store.adminUsers.find((u) => u.id === inq.assignedTo) : null;
    const itinerary = store.customItineraries.find((it) => it.inquiryId === inq.id) || null;
    const out = {
      ...inq,
      customer: customer
        ? {
            id: customer.id,
            fullName: customer.fullName,
            email: customer.email,
            phone: customer.phone,
            whatsapp: customer.whatsapp,
            departureCity: customer.departureCity,
          }
        : null,
      assignedStaff: assignedUser
        ? { id: assignedUser.id, fullName: assignedUser.fullName, email: assignedUser.email, role: assignedUser.role }
        : null,
      customItinerary: itinerary ? { title: itinerary.title, days: itinerary.days } : null,
    };
    if (includePrivate) {
      out.notes = store.internalNotes
        .filter((n) => n.inquiryId === inq.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      out.activities = store.leadActivities
        .filter((a) => a.inquiryId === inq.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      out.communications = store.notificationRecords
        .filter((n) => n.inquiryId === inq.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(({ meta, ...rest }) => rest);
    }
    return out;
  };

  return {
    kind: 'file',
    filePath: resolved,

    async getIdempotentInquiry(key) {
      const store = load();
      const id = store.idempotencyKeys[key];
      if (!id) return null;
      return store.inquiries.find((i) => i.id === id) || null;
    },

    async hasReference(referenceId) {
      const store = load();
      return store.inquiries.some((i) => i.referenceId === referenceId);
    },

    async createInquiryBundle({ customer, inquiry, customItinerary, contactSubmission, activity, idempotencyKey }) {
      return runExclusive(() => {
        const store = load();
        if (idempotencyKey && store.idempotencyKeys[idempotencyKey]) {
          const existing = store.inquiries.find((i) => i.id === store.idempotencyKeys[idempotencyKey]);
          if (existing) return { inquiry: existing, duplicate: true };
        }
        if (store.inquiries.some((i) => i.referenceId === inquiry.referenceId)) {
          const err = new Error('Reference collision');
          err.code = 'REF_COLLISION';
          throw err;
        }

        let storedCustomer = store.customers.find((c) => c.email.toLowerCase() === customer.email.toLowerCase());
        if (!storedCustomer) {
          storedCustomer = customer;
          store.customers.push(storedCustomer);
        } else {
          storedCustomer.fullName = customer.fullName;
          storedCustomer.phone = customer.phone;
          storedCustomer.whatsapp = customer.whatsapp || storedCustomer.whatsapp;
          storedCustomer.departureCity = customer.departureCity || storedCustomer.departureCity;
          storedCustomer.updatedAt = new Date().toISOString();
        }

        const finalInquiry = { ...inquiry, customerId: storedCustomer.id };
        store.inquiries.push(finalInquiry);
        if (customItinerary) store.customItineraries.push(customItinerary);
        if (contactSubmission) store.contactSubmissions.push(contactSubmission);
        if (activity) store.leadActivities.push(activity);
        if (idempotencyKey) store.idempotencyKeys[idempotencyKey] = finalInquiry.id;

        save(store);
        return { inquiry: finalInquiry, duplicate: false };
      });
    },

    async insertNotification(record) {
      return runExclusive(() => {
        const store = load();
        if (record.idempotencyKey) {
          const dup = store.notificationRecords.find((n) => n.idempotencyKey === record.idempotencyKey);
          if (dup) return dup;
        }
        store.notificationRecords.push(record);
        save(store);
        return record;
      });
    },

    async findNotificationByIdempotencyKey(key) {
      return load().notificationRecords.find((n) => n.idempotencyKey === key) || null;
    },

    async findNotificationByProviderId(providerMessageId) {
      return load().notificationRecords.find((n) => n.providerMessageId === providerMessageId) || null;
    },

    async updateNotification(id, patch) {
      return runExclusive(() => {
        const store = load();
        const idx = store.notificationRecords.findIndex((n) => n.id === id);
        if (idx < 0) return null;
        store.notificationRecords[idx] = { ...store.notificationRecords[idx], ...patch };
        save(store);
        return store.notificationRecords[idx];
      });
    },

    async listNotifications() {
      return load().notificationRecords;
    },

    async recordWebhookEvent(eventId) {
      return runExclusive(() => {
        const store = load();
        if (store.processedWebhookIds[eventId]) return false;
        store.processedWebhookIds[eventId] = new Date().toISOString();
        save(store);
        return true;
      });
    },

    // Newsletter Subscriptions (separate explicit marketing consent)
    async subscribeNewsletter({ email, source = 'footer' }) {
      return runExclusive(() => {
        const store = load();
        const norm = String(email || '').trim().toLowerCase();
        const now = new Date().toISOString();
        const existing = store.newsletterSubscriptions.find((s) => s.email === norm);
        if (existing) {
          if (existing.status === 'active') return { record: existing, duplicate: true };
          existing.status = 'active';
          existing.consented = true;
          existing.source = source;
          existing.updatedAt = now;
          existing.unsubscribedAt = null;
          save(store);
          return { record: existing, duplicate: false };
        }
        const record = {
          id: `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          email: norm,
          status: 'active',
          consented: true,
          source,
          subscribedAt: now,
          updatedAt: now,
          unsubscribedAt: null,
        };
        store.newsletterSubscriptions.push(record);
        save(store);
        return { record, duplicate: false };
      });
    },

    async unsubscribeNewsletter(email) {
      return runExclusive(() => {
        const store = load();
        const norm = String(email || '').trim().toLowerCase();
        const existing = store.newsletterSubscriptions.find((s) => s.email === norm);
        const now = new Date().toISOString();
        if (!existing) {
          const suppressed = {
            id: `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
            email: norm,
            status: 'unsubscribed',
            consented: false,
            source: 'suppression',
            subscribedAt: null,
            updatedAt: now,
            unsubscribedAt: now,
          };
          store.newsletterSubscriptions.push(suppressed);
          save(store);
          return suppressed;
        }
        existing.status = 'unsubscribed';
        existing.consented = false;
        existing.unsubscribedAt = now;
        existing.updatedAt = now;
        save(store);
        return existing;
      });
    },

    async listNewsletterSubscribers({ q = '', status = '' } = {}) {
      const store = load();
      const query = String(q || '').trim().toLowerCase();
      let items = store.newsletterSubscriptions.slice().sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
      if (status) items = items.filter((s) => s.status === status);
      if (query) items = items.filter((s) => s.email.includes(query));
      return {
        items,
        stats: {
          total: store.newsletterSubscriptions.length,
          active: store.newsletterSubscriptions.filter((s) => s.status === 'active').length,
          unsubscribed: store.newsletterSubscriptions.filter((s) => s.status === 'unsubscribed').length,
        },
      };
    },

    // Admin Users & Sessions
    async findAdminByEmail(email) {
      const store = load();
      return store.adminUsers.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase() && u.active) || null;
    },

    async findAdminById(id) {
      const store = load();
      return store.adminUsers.find((u) => u.id === id && u.active) || null;
    },

    async listAdminStaff() {
      const store = load();
      return store.adminUsers
        .filter((u) => u.active)
        .map(({ id, fullName, email, role }) => ({ id, fullName, email, role }));
    },

    async upsertAdminUser(user) {
      return runExclusive(() => {
        const store = load();
        const idx = store.adminUsers.findIndex((u) => u.email.toLowerCase() === user.email.toLowerCase());
        if (idx >= 0) store.adminUsers[idx] = { ...store.adminUsers[idx], ...user };
        else store.adminUsers.push(user);
        save(store);
        return user;
      });
    },

    async createSession(session) {
      return runExclusive(() => {
        const store = load();
        store.adminSessions.push(session);
        const u = store.adminUsers.find((x) => x.id === session.userId);
        if (u) u.lastLoginAt = new Date().toISOString();
        save(store);
        return session;
      });
    },

    async getValidSession(sessionId, nowIso = new Date().toISOString()) {
      const store = load();
      const s = store.adminSessions.find((x) => x.sessionId === sessionId);
      if (!s || s.revokedAt || s.expiresAt <= nowIso) return null;
      const user = store.adminUsers.find((u) => u.id === s.userId && u.active);
      if (!user) return null;
      return { session: s, user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role } };
    },

    async revokeSession(sessionId) {
      return runExclusive(() => {
        const store = load();
        const s = store.adminSessions.find((x) => x.sessionId === sessionId);
        if (s) s.revokedAt = new Date().toISOString();
        save(store);
      });
    },

    // Protected Admin CRM Queries
    async listInquiries({ page = 1, pageSize = 15, q = '', status = '', inquiryType = '', destination = '', dateFrom = '', dateTo = '', sort = 'newest' } = {}) {
      const store = load();
      const query = String(q || '').trim().toLowerCase();
      const destQ = String(destination || '').trim().toLowerCase();

      let rows = store.inquiries.map((inq) => decorateInquiry(store, inq, { includePrivate: false }));

      if (status) rows = rows.filter((r) => r.status === status);
      if (inquiryType) rows = rows.filter((r) => r.inquiryType === inquiryType);
      if (destQ) {
        rows = rows.filter((r) =>
          [r.packageName || '', r.packageId || '', ...(r.destinationIds || [])].join(' ').toLowerCase().includes(destQ)
        );
      }
      if (dateFrom) rows = rows.filter((r) => r.createdAt.slice(0, 10) >= dateFrom);
      if (dateTo) rows = rows.filter((r) => r.createdAt.slice(0, 10) <= dateTo);
      if (query) {
        rows = rows.filter((r) =>
          [
            r.referenceId,
            r.customer?.fullName || '',
            r.customer?.email || '',
            r.customer?.phone || '',
            r.packageName || '',
            ...(r.destinationIds || []),
          ]
            .join(' ')
            .toLowerCase()
            .includes(query)
        );
      }

      if (sort === 'oldest') rows.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      else if (sort === 'travelDate') rows.sort((a, b) => (a.travelDates?.startDate || '9999').localeCompare(b.travelDates?.startDate || '9999'));
      else rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

      const total = rows.length;
      const safePageSize = Math.max(1, Math.min(100, Number(pageSize) || 15));
      const safePage = Math.max(1, Math.min(Math.max(1, Math.ceil(total / safePageSize)), Number(page) || 1));
      const start = (safePage - 1) * safePageSize;

      return {
        items: rows.slice(start, start + safePageSize),
        pagination: { page: safePage, pageSize: safePageSize, total, totalPages: Math.max(1, Math.ceil(total / safePageSize)) },
      };
    },

    async getInquiryDetailById(id) {
      const store = load();
      const inq = store.inquiries.find((i) => i.id === id || i.referenceId === id);
      if (!inq) return null;
      return decorateInquiry(store, inq, { includePrivate: true });
    },

    async updateInquiryStatus({ id, newStatus, note, actor }) {
      return runExclusive(() => {
        const store = load();
        const inq = store.inquiries.find((i) => i.id === id || i.referenceId === id);
        if (!inq) return null;
        const previousStatus = inq.status;
        inq.status = newStatus;
        inq.updatedAt = new Date().toISOString();
        const activity = {
          id: `act_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          inquiryId: inq.id,
          activityType: 'status_change',
          previousStatus,
          newStatus,
          note: note || null,
          actorId: actor.id,
          actorName: actor.fullName,
          createdAt: inq.updatedAt,
        };
        store.leadActivities.push(activity);
        save(store);
        return decorateInquiry(store, inq, { includePrivate: true });
      });
    },

    async addInquiryNote({ id, body, actor }) {
      return runExclusive(() => {
        const store = load();
        const inq = store.inquiries.find((i) => i.id === id || i.referenceId === id);
        if (!inq) return null;
        const now = new Date().toISOString();
        const note = {
          id: `note_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          inquiryId: inq.id,
          body,
          authorId: actor.id,
          authorName: actor.fullName,
          createdAt: now,
        };
        store.internalNotes.push(note);
        store.leadActivities.push({
          id: `act_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          inquiryId: inq.id,
          activityType: 'note_added',
          previousStatus: null,
          newStatus: null,
          note: 'Internal note added',
          actorId: actor.id,
          actorName: actor.fullName,
          createdAt: now,
        });
        inq.updatedAt = now;
        save(store);
        return note;
      });
    },

    async updateInquiryAssignment({ id, assignedTo, followUpDate, actor }) {
      return runExclusive(() => {
        const store = load();
        const inq = store.inquiries.find((i) => i.id === id || i.referenceId === id);
        if (!inq) return null;
        const now = new Date().toISOString();
        if (assignedTo !== undefined) inq.assignedTo = assignedTo || null;
        if (followUpDate !== undefined) inq.followUpDate = followUpDate || null;
        inq.updatedAt = now;
        store.leadActivities.push({
          id: `act_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          inquiryId: inq.id,
          activityType: 'assignment_updated',
          previousStatus: null,
          newStatus: null,
          note: `Assigned: ${inq.assignedTo || 'Unassigned'}${inq.followUpDate ? ` · Follow-up: ${inq.followUpDate}` : ''}`,
          actorId: actor.id,
          actorName: actor.fullName,
          createdAt: now,
        });
        save(store);
        return decorateInquiry(store, inq, { includePrivate: true });
      });
    },

    async getStatistics() {
      const store = load();
      const byStatus = {};
      const bySource = {};
      const byType = {};
      for (const inq of store.inquiries) {
        byStatus[inq.status] = (byStatus[inq.status] || 0) + 1;
        bySource[inq.sourcePage || 'unknown'] = (bySource[inq.sourcePage || 'unknown'] || 0) + 1;
        byType[inq.inquiryType || 'general'] = (byType[inq.inquiryType || 'general'] || 0) + 1;
      }
      const recent = store.inquiries
        .slice()
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5)
        .map((i) => decorateInquiry(store, i, { includePrivate: false }));

      return {
        totalInquiries: store.inquiries.length,
        newInquiries: byStatus.NEW || 0,
        pendingFollowUps: byStatus.FOLLOW_UP_REQUIRED || 0,
        quotationsRequested: (byStatus.QUOTATION_PENDING || 0) + (byStatus.QUOTATION_SENT || 0),
        activeLeads: store.inquiries.filter((i) => ACTIVE_LEAD_STATUSES.includes(i.status)).length,
        confirmedBookings: byStatus.BOOKING_CONFIRMED || 0,
        closedLeads: (byStatus.CLOSED || 0) + (byStatus.COMPLETED || 0) + (byStatus.CANCELLED || 0),
        byStatus,
        bySource,
        byType,
        recentInquiries: recent,
      };
    },
  };
}
