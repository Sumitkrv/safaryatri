# 02. Database Schema & Persistence Report (Phase 18)

Date: 2026-12-29

## 1. PostgreSQL Schema (`db/migrations/001_initial_schema.sql`)
Covers **16 tables** (all 14 business entities + `admin_sessions` + `idempotency_keys`), all non-destructive (`CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`):
- `customers` (`email UNIQUE`, indexed `phone`, `created_at DESC`)
- `admin_users` (`role CHECK ('admin','agent')`, `password_hash`, `active`)
- `admin_sessions` (server-side revocation via `revoked_at`, indexed `user_id`, `expires_at`)
- `destinations` (`slug UNIQUE`) & `attractions` (`destination_id` FK)
- `tour_packages` (`slug UNIQUE`, `kind CHECK ('tier','destination')`, `pricing_status DEFAULT 'quotation_required'`)
- `inquiries` (`reference_id UNIQUE`, `status CHECK` across all 11 lifecycle states, indexed `status`, `inquiry_type`, `created_at DESC`, `assigned_to`, `follow_up_date`, `package_slug`)
- `custom_itineraries` (`inquiry_id` FK, `days_json JSONB`)
- `booking_requests` (`inquiry_id UNIQUE`, separate confirmed pricing/actor audit)
- `contact_submissions` (`inquiry_id` FK, `channel`, `source_page`)
- `lead_activities` (immutable timeline: `previous_status`, `new_status`, `actor_id`, `created_at DESC`)
- `internal_notes` (private staff-only notes, indexed `inquiry_id, created_at DESC`)
- `idempotency_keys` (`key PRIMARY KEY`, prevents duplicate rows on retries)
- `newsletter_subscriptions` (`email UNIQUE`)
- `website_settings` (`setting_key PRIMARY KEY`)
- `notification_records` (`status CHECK ('pending','sent','failed','skipped')` — Phase 19 ready)

## 2. Active Local/Test Persistence (`server/repositories/fileRepository.js`)
- Atomic `.tmp` write + `fs.renameSync()` + in-process promise mutex prevents partial JSON writes.
- Enforces unique `referenceId` (with collision retry loop), `idempotencyKeys`, customer email upsert, session revocation, private notes isolation, and exact aggregated dashboard statistics.
- **Verified status:** Tested end-to-end against real temp database in `tests/backend-phase18.test.js`. External managed PostgreSQL execution is **pending `DATABASE_URL` provisioning**.
