-- DenominatorX D1 Schema
-- Apply with: wrangler d1 execute denominatorx-db --file=d1/schema.sql

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id                TEXT PRIMARY KEY,
  email             TEXT UNIQUE NOT NULL,
  password_hash     TEXT NOT NULL,
  created_at        TEXT NOT NULL,
  subscription_tier TEXT NOT NULL DEFAULT 'free'
);

-- Index for email lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Magic link tokens (15-min one-time sign-in links)
CREATE TABLE IF NOT EXISTS magic_tokens (
  token      TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used       INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_magic_tokens_user ON magic_tokens(user_id);
