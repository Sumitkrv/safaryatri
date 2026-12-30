-- Safar Hamara Travel Agency — Phase 18 Non-Destructive PostgreSQL Migration (001)
-- Covers all 14 core business entities, sessions, idempotency keys, constraints & indexes.
-- Run safely on PostgreSQL 15+ (e.g., Neon, Supabase, RDS) when DATABASE_URL is provisioned.

CREATE TABLE IF NOT EXISTS customers (
  id                TEXT PRIMARY KEY,
  full_name         TEXT NOT NULL,
  email             TEXT NOT NULL UNIQUE,
  phone             TEXT NOT NULL,
  whatsapp          TEXT,
  departure_city    TEXT,
  marketing_consent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers (phone);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers (created_at DESC);

CREATE TABLE IF NOT EXISTS admin_users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  full_name     TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('admin', 'agent')),
  password_hash TEXT NOT NULL,
  active        BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  session_id TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_user ON admin_sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_exp ON admin_sessions (expires_at);

CREATE TABLE IF NOT EXISTS destinations (
  id                  TEXT PRIMARY KEY,
  slug                TEXT NOT NULL UNIQUE,
  name                TEXT NOT NULL,
  state_name          TEXT,
  region              TEXT,
  administrative_type TEXT,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attractions (
  id             TEXT PRIMARY KEY,
  destination_id TEXT REFERENCES destinations(id) ON DELETE SET NULL,
  slug           TEXT NOT NULL,
  name           TEXT NOT NULL,
  category       TEXT,
  state_name     TEXT,
  city_name      TEXT,
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_attractions_dest ON attractions (destination_id);

CREATE TABLE IF NOT EXISTS tour_packages (
  id              TEXT PRIMARY KEY,
  slug            TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  kind            TEXT NOT NULL CHECK (kind IN ('tier', 'destination')),
  destination     TEXT NOT NULL,
  duration_days   INTEGER,
  duration_label  TEXT,
  verified_price  NUMERIC(12, 2),
  currency        TEXT DEFAULT 'INR',
  pricing_status  TEXT NOT NULL DEFAULT 'quotation_required',
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inquiries (
  id                        TEXT PRIMARY KEY,
  reference_id              TEXT NOT NULL UNIQUE,
  customer_id               TEXT NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  inquiry_type              TEXT NOT NULL,
  status                    TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN (
                              'NEW','CONTACTED','FOLLOW_UP_REQUIRED','QUOTATION_PENDING',
                              'QUOTATION_SENT','NEGOTIATION','BOOKING_PENDING',
                              'BOOKING_CONFIRMED','COMPLETED','CLOSED','CANCELLED'
                            )),
  package_slug              TEXT,
  package_name              TEXT,
  destination_ids           JSONB NOT NULL DEFAULT '[]'::jsonb,
  region_ids                JSONB NOT NULL DEFAULT '[]'::jsonb,
  city_ids                  JSONB NOT NULL DEFAULT '[]'::jsonb,
  attraction_ids            JSONB NOT NULL DEFAULT '[]'::jsonb,
  flexible_dates            BOOLEAN NOT NULL DEFAULT TRUE,
  start_date                DATE,
  end_date                  DATE,
  approx_month              TEXT,
  duration_label            TEXT,
  adults                    INTEGER NOT NULL DEFAULT 1 CHECK (adults >= 1 AND adults <= 50),
  children                  INTEGER NOT NULL DEFAULT 0 CHECK (children >= 0 AND children <= 49),
  total_travelers           INTEGER NOT NULL DEFAULT 1,
  group_type                TEXT,
  accommodation_preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
  transport_preferences     JSONB NOT NULL DEFAULT '{}'::jsonb,
  budget_preference         JSONB NOT NULL DEFAULT '{}'::jsonb,
  special_requirements      JSONB NOT NULL DEFAULT '{}'::jsonb,
  preferred_contact_method  TEXT NOT NULL DEFAULT 'WhatsApp',
  source_page               TEXT NOT NULL DEFAULT '/inquiry',
  assigned_to               TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  follow_up_date            DATE,
  transactional_consent     BOOLEAN NOT NULL DEFAULT TRUE,
  marketing_consent         BOOLEAN NOT NULL DEFAULT FALSE,
  pricing_basis             TEXT NOT NULL DEFAULT 'quotation_required',
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries (status);
CREATE INDEX IF NOT EXISTS idx_inquiries_type ON inquiries (inquiry_type);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_assigned_to ON inquiries (assigned_to);
CREATE INDEX IF NOT EXISTS idx_inquiries_follow_up ON inquiries (follow_up_date);
CREATE INDEX IF NOT EXISTS idx_inquiries_package_slug ON inquiries (package_slug);

CREATE TABLE IF NOT EXISTS custom_itineraries (
  id          TEXT PRIMARY KEY,
  inquiry_id  TEXT NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  days_json   JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS booking_requests (
  id              TEXT PRIMARY KEY,
  inquiry_id      TEXT NOT NULL UNIQUE REFERENCES inquiries(id) ON DELETE CASCADE,
  booking_status  TEXT NOT NULL DEFAULT 'PENDING_QUOTATION',
  confirmed_price NUMERIC(12, 2),
  currency        TEXT DEFAULT 'INR',
  confirmed_by    TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  confirmed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_submissions (
  id          TEXT PRIMARY KEY,
  inquiry_id  TEXT NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  channel     TEXT NOT NULL DEFAULT 'web_form',
  source_page TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lead_activities (
  id              TEXT PRIMARY KEY,
  inquiry_id      TEXT NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  activity_type   TEXT NOT NULL,
  previous_status TEXT,
  new_status      TEXT,
  note            TEXT,
  actor_id        TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  actor_name      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_lead_activities_inquiry ON lead_activities (inquiry_id, created_at DESC);

CREATE TABLE IF NOT EXISTS internal_notes (
  id          TEXT PRIMARY KEY,
  inquiry_id  TEXT NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  body        TEXT NOT NULL,
  author_id   TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_internal_notes_inquiry ON internal_notes (inquiry_id, created_at DESC);

CREATE TABLE IF NOT EXISTS idempotency_keys (
  key        TEXT PRIMARY KEY,
  inquiry_id TEXT NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  id         TEXT PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  consented  BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS website_settings (
  setting_key TEXT PRIMARY KEY,
  value_json  JSONB NOT NULL,
  updated_by  TEXT REFERENCES admin_users(id) ON DELETE SET NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notification_records (
  id             TEXT PRIMARY KEY,
  event_type     TEXT NOT NULL,
  inquiry_id     TEXT REFERENCES inquiries(id) ON DELETE SET NULL,
  reference_id   TEXT,
  channel        TEXT NOT NULL,
  recipient_type TEXT NOT NULL,
  status         TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'skipped')),
  meta_json      JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at        TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_notifications_status ON notification_records (status, created_at ASC);
