#!/usr/bin/env node
// Secure CLI to create or update an admin/staff user in the local/staging repository.
// Reads strictly from environment variables — zero hardcoded passwords in source code.
// Usage:
//   SAFAR_DB_PATH=/tmp/sh-dev.json ADMIN_EMAIL=owner@example.com ADMIN_NAME="Owner" ADMIN_PASSWORD="<10+ chars>" ADMIN_ROLE=admin node scripts/create-admin.mjs

import { getServerConfig } from '../server/config.js';
import { getRepository } from '../server/repositories/index.js';
import { generateId, hashPassword } from '../server/security/crypto.js';

const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const fullName = String(process.env.ADMIN_NAME || '').trim();
const password = String(process.env.ADMIN_PASSWORD || '');
const role = process.env.ADMIN_ROLE === 'agent' ? 'agent' : 'admin';

if (!email || !email.includes('@')) {
  console.error('Error: Set ADMIN_EMAIL to a valid email address.');
  process.exit(1);
}
if (!fullName) {
  console.error('Error: Set ADMIN_NAME.');
  process.exit(1);
}
if (password.length < 10) {
  console.error('Error: Set ADMIN_PASSWORD (minimum 10 characters).');
  process.exit(1);
}

const config = getServerConfig();
const repo = getRepository(config);
const user = {
  id: generateId('adm'),
  email,
  fullName,
  role,
  passwordHash: hashPassword(password),
  active: true,
  lastLoginAt: null,
  createdAt: new Date().toISOString(),
};
await repo.upsertAdminUser(user);
console.log(`Admin user configured: ${email} (role=${role}) in ${repo.filePath || repo.kind}`);
