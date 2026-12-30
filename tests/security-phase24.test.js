import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createApiHandler } from '../server/router.js';
import { createFileRepository } from '../server/repositories/fileRepository.js';
import { getRepository, resetRepositoryForTest } from '../server/repositories/index.js';
import { parseCookies } from '../server/security/httpSecurity.js';
import { createRateLimiter } from '../server/security/rateLimit.js';
import { validateInquiryPayload } from '../server/domain/serverValidation.js';
import { generateId, hashPassword } from '../server/security/crypto.js';
import { allPackageRecords } from '../src/data/packages.js';

function makeEnv(maxBodyBytes = 65536) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sh-p24-'));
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
    maxBodyBytes,
    rateLimitWindowMs: 60000,
    publicInquiryRateLimit: 200,
    loginRateLimit: 20,
    port: 0,
    siteUrl: 'https://safar-hamara-travel.vercel.app',
    resendApiKey: '',
    notificationFromEmail: '',
    adminNotificationEmails: [],
    resendWebhookSecret: '',
    whatsappCloudToken: '',
    whatsappPhoneNumberId: '',
    whatsappApiVersion: 'v21.0',
    whatsappWebhookVerifyToken: '',
    whatsappAppSecret: '',
    unsubscribeSecret: crypto.randomBytes(24).toString('hex'),
  };
  const server = http.createServer(createApiHandler({ configOverride: config, repoOverride: repo }));
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        base: `http://127.0.0.1:${port}`,
        repo,
        config,
        cleanup: () => {
          server.close();
          fs.rmSync(tmpDir, { recursive: true, force: true });
        },
      });
    });
  });
}

test('malformed cookies, bad URL encodings, unsafe sourcePage, and bounded rate limiter are hardened', () => {
  const parsed = parseCookies('bad=%E0%A4%A; good=hello%20world');
  assert.equal(parsed.bad, '');
  assert.equal(parsed.good, 'hello world');

  const basePayload = {
    inquiryType: 'general',
    customerName: 'Test Traveler',
    customerPhone: '+91 98765 43210',
    customerEmail: 't@example.com',
    consentAccepted: true,
  };
  assert.equal(validateInquiryPayload({ ...basePayload, sourcePage: 'javascript:alert(1)' }).data.sourcePage, '/inquiry');
  assert.equal(validateInquiryPayload({ ...basePayload, sourcePage: '//evil.example/x' }).data.sourcePage, '/inquiry');
  assert.equal(validateInquiryPayload({ ...basePayload, sourcePage: '/packages/goa-beach-escape' }).data.sourcePage, '/packages/goa-beach-escape');

  const lim = createRateLimiter({ windowMs: 1000, max: 5, keyPrefix: 'p24', maxBuckets: 5 });
  for (let i = 0; i < 12; i += 1) {
    assert.equal(lim.check(`ip-${i}`).allowed, true);
  }
  lim.reset();

  resetRepositoryForTest(null);
  assert.throws(
    () => getRepository({ databaseUrl: '', isProduction: true, allowLocalFileStore: false, dataFilePath: '' }),
    (err) => err.statusCode === 503 && err.code === 'DB_NOT_CONFIGURED'
  );
  resetRepositoryForTest(null);
});

test('API security edge cases, concurrent idempotency, oversized body, and >100-row CSV export pagination', async () => {
  const { base, repo, cleanup } = await makeEnv(16384);
  try {
    // Malformed percent-encoded cookie & route params return 401/400 (never 500)
    assert.equal((await fetch(`${base}/api/admin/auth/me`, { headers: { Cookie: 'sh_admin_session=%E0%A4%A' } })).status, 401);
    assert.equal((await fetch(`${base}/api/destinations/%E0%A4%A`)).status, 400);
    assert.equal((await fetch(`${base}/api/packages/%E0%A4%A`)).status, 400);

    // Oversized body rejected cleanly with 413
    const huge = JSON.stringify({ message: 'x'.repeat(20000) });
    assert.equal(
      (await fetch(`${base}/api/inquiries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: huge })).status,
      413
    );

    // Unauthorized DELETE on protected route rejected cleanly (401 without session, 403 cross-origin)
    assert.equal((await fetch(`${base}/api/admin/inquiries`, { method: 'DELETE' })).status, 401);
    assert.equal((await fetch(`${base}/api/admin/inquiries`, { method: 'DELETE', headers: { Origin: 'https://evil.example' } })).status, 403);

    // Concurrent identical submissions with same Idempotency-Key persist EXACTLY 1 inquiry + 2 notifications
    const body = JSON.stringify({
      inquiryType: 'package',
      packageId: 'gold-experience',
      flexibleDates: true,
      adults: 2,
      children: 0,
      customerName: 'Race Test',
      customerPhone: '+91 98765 43222',
      customerEmail: 'race@example.com',
      consentAccepted: true,
    });
    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        fetch(`${base}/api/inquiries`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'race-key-001' },
          body,
        }).then((r) => r.json())
      )
    );
    const uniqueRefs = new Set(responses.map((r) => r.referenceId));
    assert.equal(uniqueRefs.size, 1, 'Concurrent retries must converge on 1 reference ID');
    assert.equal((await repo.getStatistics()).totalInquiries, 1);
    assert.equal((await repo.listNotifications()).length, 2);

    // Admin CSV export paginates cleanly past 100 records (105 total)
    const adminPassword = `P24-${crypto.randomBytes(6).toString('hex')}`;
    await repo.upsertAdminUser({
      id: generateId('adm'),
      email: 'p24-admin@test.local',
      fullName: 'P24 Admin',
      role: 'admin',
      passwordHash: hashPassword(adminPassword),
      active: true,
      createdAt: new Date().toISOString(),
    });
    for (let i = 0; i < 104; i += 1) {
      const r = await fetch(`${base}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryType: 'general',
          flexibleDates: true,
          adults: 1,
          children: 0,
          customerName: 'Bulk Traveler',
          customerPhone: '9876543210',
          customerEmail: `bulk${i}@example.com`,
          consentAccepted: true,
        }),
      });
      assert.equal(r.status, 201, `Seed inquiry ${i} failed with ${r.status}`);
    }
    const login = await fetch(`${base}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'p24-admin@test.local', password: adminPassword }),
    });
    const cookie = (login.headers.get('set-cookie') || '').split(';')[0];
    const exportRes = await fetch(`${base}/api/admin/inquiries/export`, { headers: { Cookie: cookie } });
    assert.equal(exportRes.status, 200);
    assert.equal(exportRes.headers.get('x-export-truncated'), 'false');
    const lines = (await exportRes.text()).trim().split('\n');
    assert.equal(lines.length, 106, `Expected 1 header + 105 leads, got ${lines.length}`);
  } finally {
    cleanup();
  }
});

test('Rajasthan packages contain zero unrelated Kerala houseboat contamination', () => {
  for (const { raw } of allPackageRecords) {
    if (String(raw.destination || '').toLowerCase() === 'rajasthan') {
      const text = JSON.stringify(raw);
      assert.equal(/houseboat|alleppey|munnar|kochi/i.test(text), false, `Cross-destination contamination in ${raw.slug}`);
    }
  }
});
