-- Rollback script for Safar Hamara Phase 18 PostgreSQL Migration (001).
-- CAUTION: Drops all Phase 18 tables. Never run against production containing customer data without backup.

DROP TABLE IF EXISTS notification_records;
DROP TABLE IF EXISTS website_settings;
DROP TABLE IF EXISTS newsletter_subscriptions;
DROP TABLE IF EXISTS idempotency_keys;
DROP TABLE IF EXISTS internal_notes;
DROP TABLE IF EXISTS lead_activities;
DROP TABLE IF EXISTS contact_submissions;
DROP TABLE IF EXISTS booking_requests;
DROP TABLE IF EXISTS custom_itineraries;
DROP TABLE IF EXISTS inquiries;
DROP TABLE IF EXISTS tour_packages;
DROP TABLE IF EXISTS attractions;
DROP TABLE IF EXISTS destinations;
DROP TABLE IF EXISTS admin_sessions;
DROP TABLE IF EXISTS admin_users;
DROP TABLE IF EXISTS customers;
