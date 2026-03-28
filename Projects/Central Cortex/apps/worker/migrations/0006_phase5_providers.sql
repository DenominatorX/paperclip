-- Central Cortex — Phase 5 Provider Key Vault Migration
-- D1 (SQLite) via Wrangler
-- Applied by: CC Backend via `wrangler d1 migrations apply CC_DB`
-- Table: cc_provider_keys

-- ---------------------------------------------------------------------------
-- cc_provider_keys
-- Stores AES-256-GCM encrypted provider API keys per company.
-- encrypted_key = base64(IV + AES-GCM ciphertext)
-- key_preview   = last 4 chars of plaintext key, prefixed "..."
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS cc_provider_keys (
  id              TEXT PRIMARY KEY NOT NULL,
  company_id      TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  provider_id     TEXT NOT NULL,
  encrypted_key   TEXT NOT NULL,
  key_preview     TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'untested'
                    CHECK (status IN ('active', 'invalid', 'untested')),
  last_tested_at  INTEGER,
  created_at      INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at      INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE (company_id, provider_id)
);

CREATE INDEX IF NOT EXISTS cc_provider_keys_company_idx
  ON cc_provider_keys (company_id);
