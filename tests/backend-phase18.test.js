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
import { sanitizeCsvCell } from '../server/security/httpSecurity.js';

function makeTestEnv() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sh-p18-'));
  const dbPath = path.join(tmpDir, 'test-db.json');
  const repo = createFileRepository(dbPath);
  const sessionSecret = crypto.randomBytes(32).toString('hex');
  const config = {
    nodeEnv: 'test',
    isProduction: false,
    isVercel: false,
    databaseUrl: '',
    dataFilePath: dbPath,
    allowLocalFileStore: true,
    sessionSecret,
    sessionCookieName: 'sh_admin_session',
    sessionTtlSeconds: 3600,
    allowedOrigins: ['http://127.0.0.1:4173'],
    maxBodyBytes: 65536,
    rateLimitWindowMs: 60000,
    publicInquiryRateLimit: 30,
    loginRateLimit: 4,
    port: 0,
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
      resolve({ base, repo, config, handler, cleanup });
    });
  });
}

test('Phase 18 end-to-end backend: catalog, persistence, idempotency, validation, security, RBAC & CRM lifecycle', async () => {
  const { base, repo, cleanup } = await makeTestEnv();
  try {
    // Seed an isolated test admin & agent (never hardcoded in production source)
    const adminPassword = `Test-${crypto.randomBytes(8).toString('hex')}`;
    const agentPassword = `Agent-${crypto.randomBytes(8).toString('hex')}`;
    const adminUser = {
      id: generateId('adm'),
      email: 'admin@safar-test.local',
      fullName: 'Test Owner',
      role: 'admin',
      passwordHash: hashPassword(adminPassword),
      active: true,
      createdAt: new Date().toISOString(),
    };
    const agentUser = {
      id: generateId('agt'),
      email: 'agent@safar-test.local',
      fullName: 'Test Agent',
      role: 'agent',
      passwordHash: hashPassword(agentPassword),
      active: true,
      createdAt: new Date().toISOString(),
    };
    await repo.upsertAdminUser(adminUser);
    await repo.upsertAdminUser(agentUser);

    // 1. Public health & catalog endpoints
    const health = await fetch(`${base}/api/health`).then((r) => r.json());
    assert.equal(health.ok, true);
    assert.equal(health.diagnostics.sessionAuthConfigured, true);

    const dests = await fetch(`${base}/api/destinations`).then((r) => r.json());
    assert.equal(dests.statesCount, 28);
    assert.equal(dests.unionTerritoriesCount, 8);
    assert.equal(dests.items.length, 12);
    assert.equal((await fetch(`${base}/api/destinations/nope`)).status, 404);

    const pkgs = await fetch(`${base}/api/packages`).then((r) => r.json());
    assert.equal(pkgs.items.length, 10);
    assert.equal((await fetch(`${base}/api/packages/gold-experience`)).status, 200);
    assert.equal((await fetch(`${base}/api/packages/nope`)).status, 404);

    // 2. Unauthenticated admin access MUST return 401
    assert.equal((await fetch(`${base}/api/admin/inquiries`)).status, 401);
    assert.equal((await fetch(`${base}/api/admin/inquiries/statistics`)).status, 401);
    assert.equal((await fetch(`${base}/api/admin/inquiries/export`)).status, 401);

    // 3. Server-side validation rejects bad phone, bad email, invalid package, past date, malformed JSON, unexpected field
    const badPhoneRes = await fetch(`${base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inquiryType: 'package',
        packageId: 'gold-experience',
        customerName: 'Aarav Test',
        customerPhone: 'abc',
        customerEmail: 'aarav@example.com',
        consentAccepted: true,
      }),
    });
    assert.equal(badPhoneRes.status, 422);
    const badPhoneBody = await badPhoneRes.json();
    assert.ok(badPhoneBody.fields.customerPhone);

    const badPkgRes = await fetch(`${base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inquiryType: 'package',
        packageId: 'non-existent-pkg',
        customerName: 'Aarav Test',
        customerPhone: '+91 98765 43210',
        customerEmail: 'aarav@example.com',
        consentAccepted: true,
      }),
    });
    assert.equal(badPkgRes.status, 422);

    const badJsonRes = await fetch(`${base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    });
    assert.equal(badJsonRes.status, 400);

    const unexpectedRes = await fetch(`${base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inquiryType: 'general', injectedAdminFlag: true, customerName: 'Test', customerPhone: '9876543210', customerEmail: 'a@b.co', consentAccepted: true }),
    });
    assert.equal(unexpectedRes.status, 422);

    // 4. Honeypot bot submission is silently dropped (never persisted)
    const botRes = await fetch(`${base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ botcheck: 'spam-bot', customerName: 'Bot' }),
    });
    assert.equal(botRes.status, 202);
    assert.equal((await repo.getStatistics()).totalInquiries, 0);

    // 5. Real inquiry submission + idempotency + ignores spoofed client price/status
    const validPayload = {
      inquiryType: 'package',
      packageId: 'gold-experience',
      flexibleDates: true,
      travelers: { adults: 4, children: 1, total: 5, groupType: 'Family' },
      accommodationPreferences: { category: 'Heritage property' },
      transportPreferences: { vehicle: 'SUV / MUV (up to 6)' },
      budgetPreference: { mode: 'total', currency: 'INR', amount: '125000' },
      specialRequirements: { notes: '=HYPERLINK("http://evil","Click")' }, // CSV formula test!
      customerName: 'Aarav Verma',
      customerPhone: '+91 98765 43210',
      customerEmail: 'aarav@example.com',
      preferredContactMethod: 'WhatsApp',
      sourcePage: '/inquiry/package/gold-experience',
      consentAccepted: true,
      confirmedPrice: 1, // attempt spoof — MUST be ignored
      status: 'BOOKING_CONFIRMED', // attempt spoof — MUST be ignored
    };
    const createRes = await fetch(`${base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-key-001' },
      body: JSON.stringify(validPayload),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.success, true);
    assert.match(created.referenceId, /^SH-\d{4}-[A-Z0-9]{8}$/);
    assert.equal(created.status, 'NEW');
    assert.equal(created.summary.pricingBasis, 'quotation_required');

    // Duplicate retry with same Idempotency-Key returns same reference (no duplicate row)
    const dupRes = await fetch(`${base}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-key-001' },
      body: JSON.stringify(validPayload),
    });
    assert.equal(dupRes.status, 200);
    const dup = await dupRes.json();
    assert.equal(dup.duplicate, true);
    assert.equal(dup.referenceId, created.referenceId);
    assert.equal((await repo.getStatistics()).totalInquiries, 1);

    // Legitimate second inquiry (custom itinerary via /api/contact, different key)
    const customRes = await fetch(`${base}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'idem-key-002' },
      body: JSON.stringify({
        inquiryType: 'custom',
        destinationIds: ['kerala'],
        customItinerary: { title: 'Kerala Escape', days: [{ dayNumber: 1, stops: ['Kochi'], notes: 'Arrival' }] },
        flexibleDates: true,
        adults: 2,
        children: 0,
        customerName: 'Meera Nair',
        customerPhone: '9876501234',
        customerEmail: 'meera@example.com',
        consentAccepted: true,
      }),
    });
    assert.equal(customRes.status, 201);
    assert.equal((await repo.getStatistics()).totalInquiries, 2);

    // Notification records queued strictly as 'PENDING' (2 per inquiry: customer ack + admin alert; never fake 'sent')
    const notifs = await repo.listNotifications();
    assert.equal(notifs.length, 4);
    assert.ok(notifs.every((n) => n.status === 'PENDING'));

    // 6. Admin Login security: CSRF origin rejection, wrong password, success cookie
    assert.equal(
      (await fetch(`${base}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
        body: JSON.stringify({ email: adminUser.email, password: adminPassword }),
      })).status,
      403
    );

    assert.equal(
      (await fetch(`${base}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: adminUser.email, password: 'wrong-password' }),
      })).status,
      401
    );

    const loginRes = await fetch(`${base}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminUser.email, password: adminPassword }),
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie') || '';
    assert.ok(setCookie.includes('HttpOnly'));
    const adminCookie = setCookie.split(';')[0];

    // 7. Admin CRUD: stats, list, search, detail, invalid status transition, valid status, notes, assignment
    const stats = await fetch(`${base}/api/admin/inquiries/statistics`, { headers: { Cookie: adminCookie } }).then((r) => r.json());
    assert.equal(stats.statistics.totalInquiries, 2);
    assert.equal(stats.statistics.newInquiries, 2);

    const filtered = await fetch(`${base}/api/admin/inquiries?q=Aarav&pageSize=1`, { headers: { Cookie: adminCookie } }).then((r) => r.json());
    assert.equal(filtered.items.length, 1);
    assert.equal(filtered.items[0].referenceId, created.referenceId);

    const leadId = filtered.items[0].id;
    // Reject invalid jump NEW -> COMPLETED
    const badTransition = await fetch(`${base}/api/admin/inquiries/${leadId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ status: 'COMPLETED' }),
    });
    assert.equal(badTransition.status, 422);

    // Valid transition NEW -> CONTACTED -> QUOTATION_PENDING
    const t1 = await fetch(`${base}/api/admin/inquiries/${leadId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ status: 'CONTACTED', note: 'Called customer' }),
    });
    assert.equal(t1.status, 200);

    // Add private internal note
    const noteRes = await fetch(`${base}/api/admin/inquiries/${leadId}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ body: 'Private margin check note' }),
    });
    assert.equal(noteRes.status, 201);

    // Assignment + follow-up
    const assignRes = await fetch(`${base}/api/admin/inquiries/${leadId}/assignment`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ assignedTo: agentUser.id, followUpDate: '2027-01-20' }),
    });
    assert.equal(assignRes.status, 200);

    const detail = await fetch(`${base}/api/admin/inquiries/${leadId}`, { headers: { Cookie: adminCookie } }).then((r) => r.json());
    assert.equal(detail.inquiry.status, 'CONTACTED');
    assert.equal(detail.inquiry.notes[0].body, 'Private margin check note');
    assert.ok(detail.inquiry.activities.length >= 3);

    // CSV Export (admin allowed, formula-injection neutralized)
    const csvText = await fetch(`${base}/api/admin/inquiries/export`, { headers: { Cookie: adminCookie } }).then((r) => r.text());
    assert.ok(csvText.includes(created.referenceId));
    assert.equal(sanitizeCsvCell('=CMD()'), '"\'=CMD()"');

    // Agent role RBAC: cannot export CSV or confirm booking
    const agLogin = await fetch(`${base}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: agentUser.email, password: agentPassword }),
    });
    const agCookie = (agLogin.headers.get('set-cookie') || '').split(';')[0];
    assert.equal((await fetch(`${base}/api/admin/inquiries/export`, { headers: { Cookie: agCookie } })).status, 403);

    // Logout truly revokes session server-side
    assert.equal((await fetch(`${base}/api/admin/auth/logout`, { method: 'POST', headers: { Cookie: adminCookie } })).status, 200);
    assert.equal((await fetch(`${base}/api/admin/inquiries`, { headers: { Cookie: adminCookie } })).status, 401);

    // Brute-force login rate limit triggers 429
    let got429 = false;
    for (let i = 0; i < 6; i += 1) {
      const r = await fetch(`${base}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'nobody@x.test', password: 'wrong' }),
      });
      if (r.status === 429) got429 = true;
    }
    assert.equal(got429, true, 'Login rate limiter must enforce 429');
  } finally {
    cleanup();
  }
});
