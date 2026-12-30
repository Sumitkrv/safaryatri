import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createApiHandler } from '../server/router.js';
import { createFileRepository } from '../server/repositories/fileRepository.js';
import { generateId, hashPassword } from '../server/security/crypto.js';
import { renderEmailTemplate, escapeHtml, sanitizeHeader } from '../server/communications/emailTemplates.js';
import { sendViaResend } from '../server/communications/emailProvider.js';
import { sendWhatsAppTemplate } from '../server/communications/whatsappProvider.js';
import {
  verifyWhatsAppChallenge,
  verifyWhatsAppSignature,
  verifyResendWebhookSignature,
  signUnsubscribeToken,
  verifyUnsubscribeToken,
} from '../server/communications/webhooks.js';
import { queueNotificationEvent, deliverNotification, NOTIFICATION_EVENTS } from '../server/services/notificationService.js';
import { subscribeNewsletter } from '../src/services/inquiryService.js';
import { whatsappHref } from '../src/config/business.js';

function makeCommsTestEnv(overrides = {}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sh-p19-'));
  const dbPath = path.join(tmpDir, 'test-db.json');
  const repo = createFileRepository(dbPath);
  const config = {
    nodeEnv: 'test',
    isProduction: false,
    isVercel: false,
    databaseUrl: '',
    dataFilePath: dbPath,
    allowLocalFileStore: true,
    sessionSecret: crypto.randomBytes(32).toString('hex'),
    sessionCookieName: 'sh_admin_session',
    sessionTtlSeconds: 3600,
    allowedOrigins: ['http://127.0.0.1:4173'],
    maxBodyBytes: 65536,
    rateLimitWindowMs: 60000,
    publicInquiryRateLimit: 30,
    loginRateLimit: 10,
    port: 0,
    siteUrl: 'https://safar-hamara-travel.vercel.app',
    resendApiKey: '',
    notificationFromEmail: '',
    adminNotificationEmails: ['ops@safar-test.local'],
    resendWebhookSecret: 'whsec_' + Buffer.from('test-resend-secret-key-123').toString('base64'),
    whatsappCloudToken: '',
    whatsappPhoneNumberId: '',
    whatsappApiVersion: 'v21.0',
    whatsappWebhookVerifyToken: 'wa-verify-token-xyz',
    whatsappAppSecret: 'wa-app-secret-abc',
    unsubscribeSecret: crypto.randomBytes(24).toString('hex'),
    ...overrides,
  };
  const handler = createApiHandler({ configOverride: config, repoOverride: repo, rateLimitResettable: true });
  const server = http.createServer(handler);
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      const base = `http://127.0.0.1:${port}`;
      const cleanup = () => {
        server.close();
        fs.rmSync(tmpDir, { recursive: true, force: true });
      };
      resolve({ base, repo, config, cleanup });
    });
  });
}

test('Email templates escape XSS payloads, strip header CRLF, and provide plain-text fallbacks', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  assert.equal(sanitizeHeader('Hello\r\nBcc: evil@attacker.test'), 'Hello Bcc: evil@attacker.test');

  const templates = [
    ['inquiry_acknowledgement', { referenceId: 'SH-2026-TEST01', customerName: '<img src=x onerror=alert(1)>', inquiryType: 'package', tripFocus: 'Goa', dates: 'Flexible', travelers: '2 Adults' }],
    ['admin_new_lead', { referenceId: 'SH-2026-TEST01', customerName: 'Test\r\nUser', inquiryType: 'custom', tripFocus: 'Kerala', dates: 'Nov', travelers: '2A', submittedAt: '2026-12-29' }],
    ['quotation_sent', { referenceId: 'SH-2026-TEST01', customerName: 'Aarav', tripFocus: 'Rajasthan', duration: '6N/7D', travelers: '2A', priceDisplay: 'INR 45,000', taxes: '5% GST', validUntil: '2027-01-15', inclusions: '<b>Hotel</b>', exclusions: 'Flights' }],
    ['booking_status_update', { referenceId: 'SH-2026-TEST01', customerName: 'Meera', status: 'QUOTATION_SENT', note: '<script>x</script>' }],
    ['newsletter_confirmation', { unsubscribeUrl: 'https://example.test/unsub?token=abc' }],
  ];

  for (const [id, payload] of templates) {
    const out = renderEmailTemplate(id, payload, { shortName: 'Safar Hamara', phoneDisplay: '+91 96507 82439', email: 'safarhumara05@gmail.com', websiteUrl: 'https://safar-hamara-travel.vercel.app' });
    assert.ok(out.subject.length > 0 && !/[\r\n]/.test(out.subject), `Subject invalid for ${id}`);
    assert.ok(out.html.includes('#123D36') && !out.html.includes('<script>') && !out.html.includes('<img src=x'), `HTML unsafe for ${id}`);
    assert.ok(out.text.length > 10, `Plain-text missing for ${id}`);
  }

  const ack = renderEmailTemplate('inquiry_acknowledgement', { referenceId: 'SH-1', customerName: 'A' });
  assert.ok(/not a confirmed booking/i.test(ack.html));
  assert.ok(/not a confirmed booking/i.test(ack.text));
  assert.throws(() => renderEmailTemplate('does_not_exist', {}));
});

test('Resend and WhatsApp Cloud adapters stay honest when unconfigured and handle API responses cleanly', async () => {
  // Unconfigured -> PENDING (never claims sent)
  const unconfEmail = await sendViaResend({ apiKey: '', from: '', to: 'a@b.test', subject: 'Hi', html: '<p>Hi</p>', text: 'Hi' });
  assert.equal(unconfEmail.status, 'PENDING');
  assert.equal(unconfEmail.errorCategory, 'PROVIDER_NOT_CONFIGURED');

  // Accepted via mocked fetch
  const okEmail = await sendViaResend({
    apiKey: 're_test_key',
    from: 'bookings@safar-test.local',
    to: 'a@b.test',
    subject: 'Hi',
    html: '<p>Hi</p>',
    text: 'Hi',
    idempotencyKey: 'idem-1',
    fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ id: 'msg_resend_123' }) }),
  });
  assert.equal(okEmail.status, 'ACCEPTED');
  assert.equal(okEmail.providerMessageId, 'msg_resend_123');

  // HTTP 500 -> FAILED
  const failEmail = await sendViaResend({
    apiKey: 're_test_key',
    from: 'bookings@safar-test.local',
    to: 'a@b.test',
    subject: 'Hi',
    html: '<p>Hi</p>',
    text: 'Hi',
    fetchImpl: async () => ({ ok: false, status: 500, json: async () => ({ message: 'err' }) }),
  });
  assert.equal(failEmail.status, 'FAILED');
  assert.equal(failEmail.errorCategory, 'HTTP_500');

  // Timeout -> FAILED / TIMEOUT
  const timeoutEmail = await sendViaResend({
    apiKey: 're_test_key',
    from: 'bookings@safar-test.local',
    to: 'a@b.test',
    subject: 'Hi',
    html: '<p>Hi</p>',
    text: 'Hi',
    fetchImpl: async () => {
      const err = new Error('aborted');
      err.name = 'AbortError';
      throw err;
    },
  });
  assert.equal(timeoutEmail.status, 'FAILED');
  assert.equal(timeoutEmail.errorCategory, 'TIMEOUT');

  // WhatsApp Cloud API adapter
  const unconfWa = await sendWhatsAppTemplate({ accessToken: '', phoneNumberId: '', toE164: '+919876543210', templateName: 'ack' });
  assert.equal(unconfWa.status, 'PENDING');
  assert.equal(unconfWa.errorCategory, 'PROVIDER_NOT_CONFIGURED');

  const okWa = await sendWhatsAppTemplate({
    accessToken: 'wa_test',
    phoneNumberId: '123456',
    toE164: '+91 98765 43210',
    templateName: 'ack',
    bodyParams: ['Aarav', 'SH-123'],
    fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ messages: [{ id: 'wamid.HBg123' }] }) }),
  });
  assert.equal(okWa.status, 'ACCEPTED');
  assert.equal(okWa.providerMessageId, 'wamid.HBg123');

  const failWa = await sendWhatsAppTemplate({
    accessToken: 'wa_test',
    phoneNumberId: '123456',
    toE164: '+919876543210',
    templateName: 'ack',
    fetchImpl: async () => ({ ok: false, status: 400, json: async () => ({}) }),
  });
  assert.equal(failWa.status, 'FAILED');
  assert.equal(failWa.errorCategory, 'HTTP_400');
});

test('Webhook challenge, HMAC/Svix signatures, replay protection, and signed unsubscribe tokens', () => {
  assert.equal(verifyWhatsAppChallenge({ mode: 'subscribe', token: 'tok', challenge: '123' }, 'tok'), '123');
  assert.equal(verifyWhatsAppChallenge({ mode: 'subscribe', token: 'bad', challenge: '123' }, 'tok'), null);

  const raw = '{  "entry": [] }';
  const waSig = `sha256=${crypto.createHmac('sha256', 'secret1').update(raw).digest('hex')}`;
  assert.equal(verifyWhatsAppSignature(raw, waSig, 'secret1'), true);
  assert.equal(verifyWhatsAppSignature(raw, waSig, 'wrong'), false);
  assert.equal(verifyWhatsAppSignature(raw + 'x', waSig, 'secret1'), false);

  const secretRaw = Buffer.from('svix-secret-bytes-123456');
  const whsec = `whsec_${secretRaw.toString('base64')}`;
  const nowSec = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac('sha256', secretRaw).update(`msg_1.${nowSec}.${raw}`).digest('base64');
  assert.equal(verifyResendWebhookSignature(raw, { id: 'msg_1', timestamp: String(nowSec), signature: `v1,${sig}` }, whsec, { nowSeconds: nowSec }), true);
  assert.equal(verifyResendWebhookSignature(raw, { id: 'msg_1', timestamp: String(nowSec - 600), signature: `v1,${sig}` }, whsec, { nowSeconds: nowSec }), false);
  assert.equal(verifyResendWebhookSignature(raw, { id: 'msg_1', timestamp: String(nowSec), signature: 'v1,invalid' }, whsec, { nowSeconds: nowSec }), false);

  const unsubSecret = 'unsubscribe-test-secret-012345';
  const token = signUnsubscribeToken('Traveler@Example.com', unsubSecret);
  assert.equal(verifyUnsubscribeToken(token, unsubSecret), 'traveler@example.com');
  assert.equal(verifyUnsubscribeToken(`${token}tampered`, unsubSecret), null);
  assert.equal(verifyUnsubscribeToken(token, 'different-secret-value-99999'), null);
});

test('Newsletter, webhooks, bounce suppression, quotation dispatch, and comms diagnostics end-to-end', async () => {
  const { base, repo, config, cleanup } = await makeCommsTestEnv();
  try {
    // Seed admin & agent users
    const adminPassword = `Adm-${crypto.randomBytes(6).toString('hex')}`;
    const agentPassword = `Agt-${crypto.randomBytes(6).toString('hex')}`;
    await repo.upsertAdminUser({ id: generateId('adm'), email: 'owner@safar-test.local', fullName: 'Owner', role: 'admin', passwordHash: hashPassword(adminPassword), active: true, createdAt: new Date().toISOString() });
    await repo.upsertAdminUser({ id: generateId('agt'), email: 'agent@safar-test.local', fullName: 'Agent', role: 'agent', passwordHash: hashPassword(agentPassword), active: true, createdAt: new Date().toISOString() });

    // Static-mode frontend newsletter client refuses to fake success
    await assert.rejects(
      () => subscribeNewsletter({ email: 'a@b.test', consent: true }, { env: { apiBaseUrl: '', apiMode: '', apiTimeoutMs: 5000 } }),
      (err) => err.code === 'CONFIG_ERROR' && /not active/i.test(err.userMessage || '')
    );

    // Newsletter HTTP validation & consent enforcement
    const noConsent = await fetch(`${base}/api/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sub@example.com', consent: false }),
    });
    assert.equal(noConsent.status, 422);

    const badEmail = await fetch(`${base}/api/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', consent: true }),
    });
    assert.equal(badEmail.status, 422);

    const sub1 = await fetch(`${base}/api/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sub@example.com', consent: true, source: 'footer' }),
    });
    assert.equal(sub1.status, 201);
    const sub1Body = await sub1.json();
    assert.equal(sub1Body.emailDeliveryConfigured, false);

    const subDup = await fetch(`${base}/api/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sub@example.com', consent: true }),
    });
    assert.equal(subDup.status, 200);
    assert.equal((await subDup.json()).duplicate, true);

    // Signed unsubscribe works and invalid token fails
    const unsubToken = signUnsubscribeToken('sub@example.com', config.unsubscribeSecret);
    assert.equal((await fetch(`${base}/api/newsletter/unsubscribe?token=bad`)).status, 400);
    assert.equal((await fetch(`${base}/api/newsletter/unsubscribe?token=${encodeURIComponent(unsubToken)}`)).status, 200);

    // WhatsApp webhook challenge
    const challengeRes = await fetch(`${base}/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=${config.whatsappWebhookVerifyToken}&hub.challenge=CHAL99`);
    assert.equal(challengeRes.status, 200);
    assert.equal(await challengeRes.text(), 'CHAL99');

    // Resend email webhook with EXACT formatted JSON body (whitespace preserved!) updates notification & suppresses newsletter on bounce
    await fetch(`${base}/api/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bounce@example.com', consent: true }),
    });
    const trackedNotif = await queueNotificationEvent(repo, {
      eventType: NOTIFICATION_EVENTS.INQUIRY_CREATED,
      channel: 'email',
      templateId: 'inquiry_acknowledgement',
      recipientType: 'customer',
      recipientRef: 'bounce@example.com',
      idempotencyKey: 'bounce-test-1',
    });
    await repo.updateNotification(trackedNotif.id, { status: 'ACCEPTED', providerMessageId: 're_msg_bounce' });

    const prettyWebhookBody = '{\n  "type": "email.bounced",\n  "data": { "email_id": "re_msg_bounce", "to": ["bounce@example.com"] }\n}';
    const ts = String(Math.floor(Date.now() / 1000));
    const secretBytes = Buffer.from(config.resendWebhookSecret.slice(6), 'base64');
    const svixSig = crypto.createHmac('sha256', secretBytes).update(`evt_bounce_1.${ts}.${prettyWebhookBody}`).digest('base64');

    const badWebhook = await fetch(`${base}/api/webhooks/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'svix-id': 'evt_bounce_1', 'svix-timestamp': ts, 'svix-signature': 'v1,bad' },
      body: prettyWebhookBody,
    });
    assert.equal(badWebhook.status, 401);

    const okWebhook = await fetch(`${base}/api/webhooks/email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'svix-id': 'evt_bounce_1', 'svix-timestamp': ts, 'svix-signature': `v1,${svixSig}` },
      body: prettyWebhookBody,
    });
    assert.equal(okWebhook.status, 200);
    const updatedNotif = await repo.findNotificationByProviderId('re_msg_bounce');
    assert.equal(updatedNotif.status, 'FAILED');
    const subsAfterBounce = await repo.listNewsletterSubscribers({ q: 'bounce@example.com' });
    assert.equal(subsAfterBounce.items[0].status, 'unsubscribed');

    // Submit real inquiry and verify admin CRM comms, quotation & RBAC
    const inqRes = await fetch(`${base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inquiryType: 'package',
        packageId: 'gold-experience',
        flexibleDates: true,
        adults: 2,
        children: 0,
        customerName: 'Kavya Sharma',
        customerPhone: '+91 98765 43211',
        customerEmail: 'kavya@example.com',
        consentAccepted: true,
      }),
    });
    assert.equal(inqRes.status, 201);

    const adminLogin = await fetch(`${base}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'owner@safar-test.local', password: adminPassword }),
    });
    const adminCookie = (adminLogin.headers.get('set-cookie') || '').split(';')[0];

    const agentLogin = await fetch(`${base}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'agent@safar-test.local', password: agentPassword }),
    });
    const agentCookie = (agentLogin.headers.get('set-cookie') || '').split(';')[0];

    // Newsletter export restricted to admin (agent gets 403)
    assert.equal((await fetch(`${base}/api/admin/newsletter/export`, { headers: { Cookie: agentCookie } })).status, 403);
    const nlCsv = await fetch(`${base}/api/admin/newsletter/export`, { headers: { Cookie: adminCookie } }).then((r) => r.text());
    assert.ok(nlCsv.includes('sub@example.com'));

    // Comms settings exposes zero secrets
    const settingsRes = await fetch(`${base}/api/admin/communications/settings`, { headers: { Cookie: adminCookie } }).then((r) => r.text());
    assert.equal(settingsRes.includes(config.resendWebhookSecret), false);
    assert.equal(settingsRes.includes(config.whatsappAppSecret), false);
    assert.equal(settingsRes.includes(config.unsubscribeSecret), false);
    const settingsJson = JSON.parse(settingsRes);
    assert.equal(settingsJson.settings.emailConfigured, false);
    assert.equal(settingsJson.settings.clickToChatActive, true);
    assert.ok(settingsJson.settings.notificationCounts.PENDING >= 2);

    // Quotation dispatch records honest PENDING status (provider unconfigured)
    const leads = await fetch(`${base}/api/admin/inquiries`, { headers: { Cookie: adminCookie } }).then((r) => r.json());
    const leadId = leads.items[0].id;
    const qRes = await fetch(`${base}/api/admin/inquiries/${leadId}/quotation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ priceDisplay: 'INR 58,000', taxes: '5% GST extra', inclusions: 'Stays & private cab' }),
    });
    assert.equal(qRes.status, 200);
    const qJson = await qRes.json();
    assert.equal(qJson.notification.status, 'PENDING');
    assert.equal(qJson.notification.errorCategory, 'PROVIDER_NOT_CONFIGURED');

    const leadDetail = await fetch(`${base}/api/admin/inquiries/${leadId}`, { headers: { Cookie: adminCookie } }).then((r) => r.json());
    assert.ok(leadDetail.inquiry.communications.length >= 3);
    assert.equal('meta' in leadDetail.inquiry.communications[0], false, 'Raw template meta should stay stripped from API list');

    // Outbox delivery helper works cleanly with mocked fetchImpl when configured
    const delivered = await deliverNotification(
      repo,
      qJson.notification,
      { ...config, resendApiKey: 're_mock', notificationFromEmail: 'trips@safar-test.local' },
      { fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ id: 're_quote_ok' }) }) }
    );
    assert.equal(delivered.status, 'ACCEPTED');
    assert.equal(delivered.providerMessageId, 're_quote_ok');

    // Context-aware wa.me link encoding omits PII & encodes line breaks cleanly
    const waUrl = whatsappHref('Hello Safar Hamara,\n\nI am interested in Goa.');
    assert.ok(waUrl.startsWith('https://wa.me/919650782439?text='));
    assert.ok(waUrl.includes('%0A'));
  } finally {
    cleanup();
  }
});
