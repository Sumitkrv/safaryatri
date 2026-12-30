// Unified HTTP API Router (Phase 18).
// Powers BOTH Vercel Serverless (`api/index.js`) and standalone local dev/test (`server/dev-server.mjs`).

import { getServerConfig, getPublicBackendDiagnostics } from './config.js';
import { getRepository } from './repositories/index.js';
import {
  applyCors,
  buildSafeCsv,
  getClientIp,
  parseCookies,
  readJsonBody,
  readRawJsonBody,
  sendJson,
  serializeSessionCookie,
  setSecurityHeaders,
  verifyCsrfOrigin,
} from './security/httpSecurity.js';
import { createRateLimiter } from './security/rateLimit.js';
import { generateId, signSessionToken, verifyPassword, verifySessionToken } from './security/crypto.js';
import { createInquiry, changeLeadStatus } from './services/inquiryBackendService.js';
import { NOTIFICATION_EVENTS, queueNotificationEvent, deliverNotification } from './services/notificationService.js';
import {
  signUnsubscribeToken,
  verifyResendWebhookSignature,
  verifyUnsubscribeToken,
  verifyWhatsAppChallenge,
  verifyWhatsAppSignature,
} from './communications/webhooks.js';
import { validateEmail } from '../src/utils/validation.js';
import { travelCatalog, getCatalogStats } from '../src/data/travelCatalog.js';
import { allPackageRecords } from '../src/data/packages.js';
import featuredDestinations from '../src/data/featuredDestinations.js';

function safeDecodeParam(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

export function createApiHandler({ configOverride, repoOverride, rateLimitResettable = false } = {}) {
  const config = configOverride || getServerConfig();
  const inquiryLimiter = createRateLimiter({ windowMs: config.rateLimitWindowMs, max: config.publicInquiryRateLimit, keyPrefix: 'inq' });
  const loginLimiter = createRateLimiter({ windowMs: config.rateLimitWindowMs, max: config.loginRateLimit, keyPrefix: 'login' });
  const newsletterLimiter = createRateLimiter({ windowMs: config.rateLimitWindowMs, max: 10, keyPrefix: 'news' });

  async function requireAuth(req, repo) {
    if (!config.sessionSecret || config.sessionSecret.length < 32) {
      return { ok: false, status: 503, error: 'Admin authentication is not configured' };
    }
    const cookies = parseCookies(req.headers.cookie || '');
    const token = cookies[config.sessionCookieName];
    const verified = verifySessionToken(token, config.sessionSecret);
    if (!verified) return { ok: false, status: 401, error: 'Authentication required' };
    const record = await repo.getValidSession(verified.sid);
    if (!record) return { ok: false, status: 401, error: 'Session expired or revoked' };
    return { ok: true, user: record.user, sessionId: verified.sid };
  }

  const handler = async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname.replace(/\/+$/, '') || '/';
    const method = (req.method || 'GET').toUpperCase();
    const isAdminRoute = pathname.startsWith('/api/admin');

    setSecurityHeaders(res, { noStore: isAdminRoute });
    applyCors(req, res, config);

    if (method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    try {
      // Public Health (never exposes secrets or customer data)
      if (method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, { ok: true, service: 'safar-hamara-api', diagnostics: getPublicBackendDiagnostics(config) });
        return;
      }

      // Public Catalog Endpoints
      if (method === 'GET' && pathname === '/api/destinations') {
        const stats = getCatalogStats();
        sendJson(res, 200, {
          success: true,
          statesCount: stats.totalStates,
          unionTerritoriesCount: stats.totalUnionTerritories,
          items: featuredDestinations.map((d) => ({
            id: d.id,
            slug: d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            name: d.name,
            region: d.region,
            country: d.country,
            durationDays: d.durationDays,
            bestSeason: d.bestSeason,
            tag: d.tag,
            image: d.image,
          })),
        });
        return;
      }

      const destMatch = pathname.match(/^\/api\/destinations\/([^/]+)$/);
      if (method === 'GET' && destMatch) {
        const decoded = safeDecodeParam(destMatch[1]);
        if (decoded === null) {
          sendJson(res, 400, { success: false, error: 'Invalid destination identifier' });
          return;
        }
        const slug = decoded.toLowerCase();
        const found = featuredDestinations.find((d) => d.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug);
        if (!found) {
          sendJson(res, 404, { success: false, error: 'Destination not found' });
          return;
        }
        sendJson(res, 200, { success: true, destination: found });
        return;
      }

      if (method === 'GET' && pathname === '/api/packages') {
        sendJson(res, 200, {
          success: true,
          items: allPackageRecords.map(({ raw, kind }) => ({
            slug: raw.slug,
            name: raw.name,
            kind,
            destination: raw.destination,
            duration: raw.durationText || raw.duration || 'Flexible duration',
            style: raw.style,
            pricingStatus: 'quotation_required',
          })),
        });
        return;
      }

      const pkgMatch = pathname.match(/^\/api\/packages\/([^/]+)$/);
      if (method === 'GET' && pkgMatch) {
        const decoded = safeDecodeParam(pkgMatch[1]);
        if (decoded === null) {
          sendJson(res, 400, { success: false, error: 'Invalid package identifier' });
          return;
        }
        const slug = decoded.toLowerCase();
        const found = allPackageRecords.find(({ raw }) => raw.slug === slug);
        if (!found) {
          sendJson(res, 404, { success: false, error: 'Package not found' });
          return;
        }
        sendJson(res, 200, {
          success: true,
          package: { ...found.raw, kind: found.kind, pricingStatus: 'quotation_required' },
        });
        return;
      }

      // Resolve persistent repository lazily for DB-backed routes
      const repo = repoOverride || getRepository(config);

      // ── Phase 19: Official Webhook Endpoints (Signature Verified) ──
      if (method === 'GET' && pathname === '/api/webhooks/whatsapp') {
        const challenge = verifyWhatsAppChallenge(
          {
            mode: url.searchParams.get('hub.mode'),
            token: url.searchParams.get('hub.verify_token'),
            challenge: url.searchParams.get('hub.challenge'),
          },
          config.whatsappWebhookVerifyToken
        );
        if (!challenge) {
          sendJson(res, 403, { success: false, error: 'Webhook verification failed' });
          return;
        }
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.end(challenge);
        return;
      }

      if (method === 'POST' && (pathname === '/api/webhooks/whatsapp' || pathname === '/api/webhooks/email')) {
        const { raw: rawText, data: rawBodyObj } = await readRawJsonBody(req, config.maxBodyBytes);
        if (pathname === '/api/webhooks/whatsapp') {
          if (!verifyWhatsAppSignature(rawText, req.headers['x-hub-signature-256'], config.whatsappAppSecret)) {
            sendJson(res, 401, { success: false, error: 'Invalid webhook signature' });
            return;
          }
          const statuses = rawBodyObj?.entry?.[0]?.changes?.[0]?.value?.statuses || [];
          for (const st of statuses) {
            const eventKey = `wa:${st.id}:${st.status}:${st.timestamp}`;
            if (!(await repo.recordWebhookEvent(eventKey))) continue;
            const n = await repo.findNotificationByProviderId(st.id);
            if (n) {
              const mapped = st.status === 'delivered' || st.status === 'read' ? 'DELIVERED' : st.status === 'failed' ? 'FAILED' : 'ACCEPTED';
              await repo.updateNotification(n.id, { status: mapped, updatedAt: new Date().toISOString() });
            }
          }
          sendJson(res, 200, { success: true });
          return;
        }

        // Email (Resend / Svix) webhook
        const validEmailSig = verifyResendWebhookSignature(
          rawText,
          {
            id: req.headers['svix-id'],
            timestamp: req.headers['svix-timestamp'],
            signature: req.headers['svix-signature'],
          },
          config.resendWebhookSecret
        );
        if (!validEmailSig) {
          sendJson(res, 401, { success: false, error: 'Invalid email webhook signature' });
          return;
        }
        const evId = String(req.headers['svix-id'] || rawBodyObj?.id || '');
        if (!evId || !(await repo.recordWebhookEvent(`em:${evId}`))) {
          sendJson(res, 200, { success: true, duplicate: true });
          return;
        }
        const evType = rawBodyObj?.type;
        const msgId = rawBodyObj?.data?.email_id;
        if (msgId) {
          const n = await repo.findNotificationByProviderId(msgId);
          if (n) {
            const mapped =
              evType === 'email.delivered'
                ? 'DELIVERED'
                : evType === 'email.bounced' || evType === 'email.failed'
                  ? 'FAILED'
                  : 'ACCEPTED';
            await repo.updateNotification(n.id, { status: mapped, updatedAt: new Date().toISOString() });
          }
        }
        if ((evType === 'email.bounced' || evType === 'email.complained') && rawBodyObj?.data?.to?.[0]) {
          await repo.unsubscribeNewsletter(rawBodyObj.data.to[0]);
        }
        sendJson(res, 200, { success: true });
        return;
      }

      // ── Phase 19: Public Newsletter Endpoints (Explicit Consent + Signed Unsubscribe) ──
      if (method === 'POST' && pathname === '/api/newsletter/subscribe') {
        const rl = newsletterLimiter.check(getClientIp(req));
        if (!rl.allowed) {
          res.setHeader('Retry-After', String(rl.retryAfterSeconds));
          sendJson(res, 429, { success: false, error: 'Too many subscription attempts. Please try again later.' });
          return;
        }
        const body = await readJsonBody(req, 4096);
        if (body?.botcheck) {
          sendJson(res, 202, { success: true, accepted: true });
          return;
        }
        const emailErr = validateEmail(body?.email);
        if (emailErr) {
          sendJson(res, 422, { success: false, error: emailErr });
          return;
        }
        if (body?.consent !== true) {
          sendJson(res, 422, { success: false, error: 'Explicit marketing consent is required to subscribe.' });
          return;
        }
        const source = String(body?.source || 'footer').slice(0, 40);
        const { record, duplicate } = await repo.subscribeNewsletter({ email: body.email, source });
        if (!duplicate) {
          const unsubToken = config.unsubscribeSecret.length >= 16
            ? signUnsubscribeToken(record.email, config.unsubscribeSecret)
            : '';
          const unsubUrl = unsubToken
            ? `${config.siteUrl}/api/newsletter/unsubscribe?token=${encodeURIComponent(unsubToken)}`
            : '';
          const notif = await queueNotificationEvent(repo, {
            eventType: NOTIFICATION_EVENTS.NEWSLETTER_CONFIRMED,
            channel: 'email',
            templateId: 'newsletter_confirmation',
            recipientType: 'subscriber',
            recipientRef: record.email,
            idempotencyKey: `news:${record.email}:${record.updatedAt.slice(0, 10)}`,
            meta: { unsubscribeUrl: unsubUrl },
          });
          if (config.resendApiKey && config.notificationFromEmail) {
            await deliverNotification(repo, notif, config);
          }
        }
        sendJson(res, duplicate ? 200 : 201, {
          success: true,
          duplicate,
          status: record.status,
          emailDeliveryConfigured: Boolean(config.resendApiKey && config.notificationFromEmail),
        });
        return;
      }

      if (method === 'GET' && pathname === '/api/newsletter/unsubscribe') {
        const token = url.searchParams.get('token') || '';
        const email = verifyUnsubscribeToken(token, config.unsubscribeSecret);
        if (!email) {
          sendJson(res, 400, { success: false, error: 'Invalid or expired unsubscribe link.' });
          return;
        }
        await repo.unsubscribeNewsletter(email);
        sendJson(res, 200, { success: true, status: 'unsubscribed', message: 'You have been unsubscribed from Safar Hamara marketing updates.' });
        return;
      }

      // Public Submission Endpoints
      if (method === 'POST' && (pathname === '/api/inquiries' || pathname === '/api/contact')) {
        const rl = inquiryLimiter.check(getClientIp(req));
        if (!rl.allowed) {
          res.setHeader('Retry-After', String(rl.retryAfterSeconds));
          sendJson(res, 429, { success: false, error: 'Too many requests. Please try again later.' });
          return;
        }
        const body = await readJsonBody(req, config.maxBodyBytes);
        const idemKey = String(req.headers['idempotency-key'] || '');
        const result = await createInquiry(repo, body, {
          idempotencyKey: idemKey,
          isContactEndpoint: pathname === '/api/contact',
        });
        sendJson(res, result.status, result.body);
        return;
      }

      // Admin Auth Endpoints
      if (method === 'POST' && pathname === '/api/admin/auth/login') {
        if (!verifyCsrfOrigin(req, config)) {
          sendJson(res, 403, { success: false, error: 'Invalid request origin' });
          return;
        }
        if (!config.sessionSecret || config.sessionSecret.length < 32) {
          sendJson(res, 503, { success: false, error: 'Admin authentication is not configured' });
          return;
        }
        const rl = loginLimiter.check(getClientIp(req));
        if (!rl.allowed) {
          res.setHeader('Retry-After', String(rl.retryAfterSeconds));
          sendJson(res, 429, { success: false, error: 'Too many login attempts. Please wait 15 minutes.' });
          return;
        }
        const body = await readJsonBody(req, 4096);
        const email = String(body?.email || '').trim().toLowerCase();
        const password = String(body?.password || '');
        const admin = await repo.findAdminByEmail(email);
        if (!admin || !verifyPassword(password, admin.passwordHash)) {
          sendJson(res, 401, { success: false, error: 'Invalid credentials' });
          return;
        }

        const sessionId = generateId('ses');
        const expMs = Date.now() + config.sessionTtlSeconds * 1000;
        await repo.createSession({
          sessionId,
          userId: admin.id,
          expiresAt: new Date(expMs).toISOString(),
          revokedAt: null,
          createdAt: new Date().toISOString(),
        });

        const token = signSessionToken({ sessionId, userId: admin.id, role: admin.role, expMs }, config.sessionSecret);
        res.setHeader(
          'Set-Cookie',
          serializeSessionCookie(config.sessionCookieName, token, {
            maxAgeSeconds: config.sessionTtlSeconds,
            secure: config.isProduction,
          })
        );
        sendJson(res, 200, {
          success: true,
          user: { id: admin.id, email: admin.email, fullName: admin.fullName, role: admin.role },
        });
        return;
      }

      if (method === 'POST' && pathname === '/api/admin/auth/logout') {
        if (!verifyCsrfOrigin(req, config)) {
          sendJson(res, 403, { success: false, error: 'Invalid request origin' });
          return;
        }
        const cookies = parseCookies(req.headers.cookie || '');
        const verified = verifySessionToken(cookies[config.sessionCookieName], config.sessionSecret);
        if (verified?.sid) await repo.revokeSession(verified.sid);
        res.setHeader('Set-Cookie', serializeSessionCookie(config.sessionCookieName, '', { maxAgeSeconds: 0, secure: config.isProduction }));
        sendJson(res, 200, { success: true });
        return;
      }

      if (method === 'GET' && pathname === '/api/admin/auth/me') {
        const auth = await requireAuth(req, repo);
        if (!auth.ok) {
          sendJson(res, auth.status, { success: false, error: auth.error });
          return;
        }
        sendJson(res, 200, { success: true, user: auth.user });
        return;
      }

      // All remaining /api/admin/* endpoints strictly require authenticated session + CSRF check on writes
      if (isAdminRoute) {
        if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method) && !verifyCsrfOrigin(req, config)) {
          sendJson(res, 403, { success: false, error: 'Invalid request origin' });
          return;
        }
        const auth = await requireAuth(req, repo);
        if (!auth.ok) {
          sendJson(res, auth.status, { success: false, error: auth.error });
          return;
        }

        if (method === 'GET' && pathname === '/api/admin/staff') {
          sendJson(res, 200, { success: true, items: await repo.listAdminStaff() });
          return;
        }

        // Phase 19: Admin Communications Diagnostics (ZERO secrets returned!)
        if (method === 'GET' && pathname === '/api/admin/communications/settings') {
          const notifs = await repo.listNotifications();
          const counts = {
            PENDING: 0,
            PROCESSING: 0,
            ACCEPTED: 0,
            DELIVERED: 0,
            FAILED: 0,
            CANCELLED: 0,
            UNKNOWN: 0,
          };
          for (const n of notifs) {
            const st = String(n.status || 'PENDING').toUpperCase();
            if (st in counts) counts[st] += 1;
          }
          sendJson(res, 200, {
            success: true,
            settings: {
              emailProvider: 'Resend',
              emailConfigured: Boolean(config.resendApiKey && config.notificationFromEmail),
              whatsappApiProvider: 'Meta WhatsApp Cloud API',
              whatsappApiConfigured: Boolean(config.whatsappCloudToken && config.whatsappPhoneNumberId),
              clickToChatActive: true,
              emailWebhookConfigured: Boolean(config.resendWebhookSecret),
              whatsappWebhookConfigured: Boolean(config.whatsappWebhookVerifyToken && config.whatsappAppSecret),
              adminRecipientsCount: config.adminNotificationEmails.length,
              notificationCounts: counts,
            },
          });
          return;
        }

        // Phase 19: Admin Newsletter Management & CSV Export
        if (method === 'GET' && pathname === '/api/admin/newsletter') {
          const resData = await repo.listNewsletterSubscribers({
            q: url.searchParams.get('q'),
            status: url.searchParams.get('status'),
          });
          sendJson(res, 200, { success: true, ...resData });
          return;
        }

        if (method === 'GET' && pathname === '/api/admin/newsletter/export') {
          if (auth.user.role !== 'admin') {
            sendJson(res, 403, { success: false, error: 'Administrator role required to export subscribers' });
            return;
          }
          const resData = await repo.listNewsletterSubscribers({});
          const csv = buildSafeCsv(
            ['Email', 'Status', 'Source', 'Subscribed At', 'Unsubscribed At'],
            resData.items.map((s) => [s.email, s.status, s.source, s.subscribedAt || '', s.unsubscribedAt || ''])
          );
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          res.setHeader('Content-Disposition', 'attachment; filename="safar-hamara-newsletter.csv"');
          res.end(csv);
          return;
        }

        // Phase 19: Personalized Quotation Dispatch (records real staff-entered quote, never fake prices!)
        const quoteMatch = pathname.match(/^\/api\/admin\/inquiries\/([^/]+)\/quotation$/);
        if (method === 'POST' && quoteMatch) {
          const id = safeDecodeParam(quoteMatch[1]);
          if (id === null) {
            sendJson(res, 400, { success: false, error: 'Invalid inquiry identifier' });
            return;
          }
          const inq = await repo.getInquiryDetailById(id);
          if (!inq) {
            sendJson(res, 404, { success: false, error: 'Inquiry not found' });
            return;
          }
          const body = await readJsonBody(req, 8192);
          const priceDisplay = String(body?.priceDisplay || '').trim().slice(0, 120);
          if (!priceDisplay) {
            sendJson(res, 422, { success: false, error: 'Enter the verified quotation price before sending.' });
            return;
          }
          const notif = await queueNotificationEvent(repo, {
            eventType: NOTIFICATION_EVENTS.QUOTATION_SENT,
            inquiryId: inq.id,
            customerId: inq.customerId,
            referenceId: inq.referenceId,
            channel: 'email',
            templateId: 'quotation_sent',
            recipientType: 'customer',
            recipientRef: inq.customer?.email || '',
            idempotencyKey: `quote:${inq.id}:${priceDisplay}:${Date.now().toString(36)}`,
            meta: {
              referenceId: inq.referenceId,
              customerName: inq.customer?.fullName || '',
              tripFocus: inq.packageName || (inq.destinationIds || []).join(', ') || 'India Trip',
              duration: String(body?.duration || inq.duration || '').slice(0, 80),
              travelers: `${inq.travelers?.adults || 1}A, ${inq.travelers?.children || 0}C`,
              accommodation: String(body?.accommodation || inq.accommodationPreferences?.category || '').slice(0, 160),
              transportation: String(body?.transportation || inq.transportPreferences?.vehicle || '').slice(0, 160),
              priceDisplay,
              taxes: String(body?.taxes || '').slice(0, 160),
              validUntil: String(body?.validUntil || '').slice(0, 40),
              inclusions: String(body?.inclusions || '').slice(0, 600),
              exclusions: String(body?.exclusions || '').slice(0, 600),
              paymentTerms: String(body?.paymentTerms || '').slice(0, 400),
              cancellationTerms: String(body?.cancellationTerms || '').slice(0, 400),
            },
          });
          const delivered = await deliverNotification(repo, notif, config);
          await repo.addInquiryNote({
            id: inq.id,
            body: `Quotation prepared (${priceDisplay}). Email delivery status: ${delivered.status}${delivered.errorCategory ? ` (${delivered.errorCategory})` : ''}.`,
            actor: auth.user,
          });
          sendJson(res, 200, { success: true, notification: delivered });
          return;
        }

        if (method === 'GET' && pathname === '/api/admin/inquiries/statistics') {
          sendJson(res, 200, { success: true, statistics: await repo.getStatistics() });
          return;
        }

        if (method === 'GET' && pathname === '/api/admin/inquiries/export') {
          if (auth.user.role !== 'admin') {
            sendJson(res, 403, { success: false, error: 'Administrator role required to export leads' });
            return;
          }
          const maxExportRows = 2000;
          const allRows = [];
          let exportPage = 1;
          let totalPages = 1;
          let totalCount = 0;
          do {
            const chunk = await repo.listInquiries({ page: exportPage, pageSize: 100 });
            totalPages = chunk.pagination.totalPages;
            totalCount = chunk.pagination.total;
            allRows.push(...chunk.items);
            exportPage += 1;
          } while (exportPage <= totalPages && allRows.length < maxExportRows);
          const headers = ['Reference ID', 'Customer Name', 'Email', 'Phone', 'Type', 'Package/Destination', 'Travelers', 'Status', 'Submitted At'];
          const rows = allRows.slice(0, maxExportRows).map((i) => [
            i.referenceId,
            i.customer?.fullName || '',
            i.customer?.email || '',
            i.customer?.phone || '',
            i.inquiryType,
            i.packageName || (i.destinationIds || []).join('; '),
            i.travelers?.total || 1,
            i.status,
            i.createdAt,
          ]);
          const csv = buildSafeCsv(headers, rows);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/csv; charset=utf-8');
          res.setHeader('Content-Disposition', 'attachment; filename="safar-hamara-leads.csv"');
          res.setHeader('X-Export-Truncated', totalCount > maxExportRows ? 'true' : 'false');
          res.end(csv);
          return;
        }

        if (method === 'GET' && pathname === '/api/admin/inquiries') {
          const result = await repo.listInquiries({
            page: url.searchParams.get('page'),
            pageSize: url.searchParams.get('pageSize'),
            q: url.searchParams.get('q'),
            status: url.searchParams.get('status'),
            inquiryType: url.searchParams.get('inquiryType'),
            destination: url.searchParams.get('destination'),
            dateFrom: url.searchParams.get('dateFrom'),
            dateTo: url.searchParams.get('dateTo'),
            sort: url.searchParams.get('sort'),
          });
          sendJson(res, 200, { success: true, ...result });
          return;
        }

        const statusMatch = pathname.match(/^\/api\/admin\/inquiries\/([^/]+)\/status$/);
        if (method === 'PATCH' && statusMatch) {
          const id = safeDecodeParam(statusMatch[1]);
          if (id === null) {
            sendJson(res, 400, { success: false, error: 'Invalid inquiry identifier' });
            return;
          }
          const body = await readJsonBody(req, 4096);
          const result = await changeLeadStatus(repo, {
            id,
            newStatus: String(body?.status || '').trim().toUpperCase(),
            note: body?.note || '',
            actor: auth.user,
          });
          sendJson(res, result.status, result.body);
          return;
        }

        const noteMatch = pathname.match(/^\/api\/admin\/inquiries\/([^/]+)\/notes$/);
        if (method === 'POST' && noteMatch) {
          const id = safeDecodeParam(noteMatch[1]);
          if (id === null) {
            sendJson(res, 400, { success: false, error: 'Invalid inquiry identifier' });
            return;
          }
          const body = await readJsonBody(req, 8192);
          const noteText = String(body?.body || '').trim();
          if (!noteText || noteText.length > 2000) {
            sendJson(res, 422, { success: false, error: 'Note must be between 1 and 2000 characters' });
            return;
          }
          const note = await repo.addInquiryNote({
            id,
            body: noteText,
            actor: auth.user,
          });
          if (!note) {
            sendJson(res, 404, { success: false, error: 'Inquiry not found' });
            return;
          }
          sendJson(res, 201, { success: true, note });
          return;
        }

        const assignMatch = pathname.match(/^\/api\/admin\/inquiries\/([^/]+)\/assignment$/);
        if (method === 'PATCH' && assignMatch) {
          const id = safeDecodeParam(assignMatch[1]);
          if (id === null) {
            sendJson(res, 400, { success: false, error: 'Invalid inquiry identifier' });
            return;
          }
          const body = await readJsonBody(req, 4096);
          const followUpDate = body?.followUpDate ? String(body.followUpDate).trim() : null;
          if (followUpDate && !/^\d{4}-\d{2}-\d{2}$/.test(followUpDate)) {
            sendJson(res, 422, { success: false, error: 'Follow-up date must be YYYY-MM-DD' });
            return;
          }
          const updated = await repo.updateInquiryAssignment({
            id,
            assignedTo: body?.assignedTo,
            followUpDate: body?.followUpDate === undefined ? undefined : followUpDate,
            actor: auth.user,
          });
          if (!updated) {
            sendJson(res, 404, { success: false, error: 'Inquiry not found' });
            return;
          }
          if (body?.assignedTo) {
            await queueNotificationEvent(repo, {
              eventType: followUpDate ? NOTIFICATION_EVENTS.FOLLOW_UP_SCHEDULED : NOTIFICATION_EVENTS.LEAD_ASSIGNED,
              inquiryId: updated.id,
              referenceId: updated.referenceId,
              channel: 'email',
              recipientType: 'staff',
            });
          }
          sendJson(res, 200, { success: true, inquiry: updated });
          return;
        }

        const detailMatch = pathname.match(/^\/api\/admin\/inquiries\/([^/]+)$/);
        if (method === 'GET' && detailMatch) {
          const id = safeDecodeParam(detailMatch[1]);
          if (id === null) {
            sendJson(res, 400, { success: false, error: 'Invalid inquiry identifier' });
            return;
          }
          const inquiry = await repo.getInquiryDetailById(id);
          if (!inquiry) {
            sendJson(res, 404, { success: false, error: 'Inquiry not found' });
            return;
          }
          sendJson(res, 200, { success: true, inquiry });
          return;
        }
      }

      sendJson(res, 404, { success: false, error: 'API endpoint not found' });
    } catch (err) {
      const status = err?.statusCode || 500;
      const msg = status >= 500 && config.isProduction
        ? 'An internal server error occurred. Please try again later.'
        : err?.message || 'Request failed';
      sendJson(res, status, { success: false, error: msg, ...(err?.code ? { code: err.code } : {}) });
    }
  };

  if (rateLimitResettable) {
    handler._limiters = { inquiryLimiter, loginLimiter };
  }
  return handler;
}
