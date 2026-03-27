-- Central Cortex — Phase 1 Foundation Migration
-- D1 (SQLite) via Wrangler
-- Applied by: CC Backend via `wrangler d1 migrations apply CC_DB`
-- Tables: companies, users, refresh_tokens
-- Seed: owner account (kevinelane@gmail.com, force_password_change = 1)

PRAGMA journal_mode = WAL;

-- ---------------------------------------------------------------------------
-- companies
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS companies (
  id          TEXT PRIMARY KEY NOT NULL,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  owner_id    TEXT NOT NULL,
  plan        TEXT NOT NULL DEFAULT 'low'
                CHECK (plan IN ('owner','low','medium','high','premium')),
  created_at  INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at  INTEGER NOT NULL DEFAULT (unixepoch())
);

-- ---------------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id                     TEXT PRIMARY KEY NOT NULL,
  company_id             TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  email                  TEXT NOT NULL,
  password_hash          TEXT NOT NULL,
  role                   TEXT NOT NULL DEFAULT 'member'
                           CHECK (role IN ('owner','admin','member')),
  force_password_change  INTEGER NOT NULL DEFAULT 0 CHECK (force_password_change IN (0,1)),
  display_name           TEXT,
  last_login_at          INTEGER,
  created_at             INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at             INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS users_company_idx
  ON users (company_id);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_company_uniq
  ON users (email, company_id);

-- ---------------------------------------------------------------------------
-- refresh_tokens
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id           TEXT PRIMARY KEY NOT NULL,
  company_id   TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash   TEXT NOT NULL UNIQUE,
  expires_at   INTEGER NOT NULL,
  revoked_at   INTEGER,
  user_agent   TEXT,
  ip_address   TEXT,
  created_at   INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at   INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS refresh_tokens_company_idx
  ON refresh_tokens (company_id);

CREATE INDEX IF NOT EXISTS refresh_tokens_user_idx
  ON refresh_tokens (user_id);

-- ---------------------------------------------------------------------------
-- Seed: Owner company + owner user
-- Password hash below = bcrypt(cost=12) of "Password123!"
-- CC Backend MUST regenerate this hash at deploy time and replace this value.
-- NEVER commit a real bcrypt hash of a production password to source control.
-- The seed is idempotent — uses INSERT OR IGNORE.
-- ---------------------------------------------------------------------------
INSERT OR IGNORE INTO companies (id, name, slug, owner_id, plan)
VALUES (
  'cc-owner-company-0000-000000000001',
  'DenominatorX',
  'denominatorx',
  'cc-owner-user-00000-000000000001',
  'owner'
);

INSERT OR IGNORE INTO users (id, company_id, email, password_hash, role, force_password_change, display_name)
VALUES (
  'cc-owner-user-00000-000000000001',
  'cc-owner-company-0000-000000000001',
  'kevinelane@gmail.com',
  -- PLACEHOLDER: CC Backend replaces with bcrypt(cost=12, "Password123!") at migration time
  '$2b$12$PLACEHOLDER_REPLACE_AT_DEPLOY_TIME_DO_NOT_SHIP_AS_IS',
  'owner',
  1,  -- force_password_change on first login
  'Kevin'
);
