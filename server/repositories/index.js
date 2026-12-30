// Repository Resolver (Phase 18).
// - Local dev / tests / staging: uses atomic fileRepository when SAFAR_DB_PATH is set or non-production.
// - Production (Vercel): refuses silent ephemeral fallback — requires DATABASE_URL (PostgreSQL adapter setup)
//   or explicit ALLOW_LOCAL_FILE_STORE=true for controlled demos.

import path from 'node:path';
import { createFileRepository } from './fileRepository.js';

let cachedRepo = null;

export function getRepository(config) {
  if (cachedRepo) return cachedRepo;

  if (config.databaseUrl) {
    // Postgres driver (`pg`) is intentionally not bundled without owner-provisioned DATABASE_URL.
    const err = new Error('PostgreSQL DATABASE_URL detected, but `pg` driver adapter requires provisioning & `npm install pg` (see docs/audit/phase-18/08_DATABASE_MIGRATION_AND_ROLLBACK.md).');
    err.statusCode = 503;
    err.code = 'DB_ADAPTER_PENDING';
    throw err;
  }

  if (config.isProduction && !config.allowLocalFileStore && !config.dataFilePath) {
    const err = new Error('Database persistence is not configured. Set DATABASE_URL in Vercel environment variables.');
    err.statusCode = 503;
    err.code = 'DB_NOT_CONFIGURED';
    throw err;
  }

  const dbPath = config.dataFilePath || path.join(process.cwd(), 'data', 'safar-hamara-local.json');
  cachedRepo = createFileRepository(dbPath);
  return cachedRepo;
}

export function resetRepositoryForTest(customRepo = null) {
  cachedRepo = customRepo;
}
