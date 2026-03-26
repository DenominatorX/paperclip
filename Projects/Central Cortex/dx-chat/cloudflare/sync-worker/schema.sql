-- DX-Chat Cloud Sync — D1 Schema
-- Mirrors the local SQLite schema. Only encrypted content is stored here.

CREATE TABLE IF NOT EXISTS threads (
  id         TEXT    PRIMARY KEY,
  agent_id   TEXT    NOT NULL,
  agent_ids  TEXT,
  title      TEXT    NOT NULL,
  created_at INTEGER NOT NULL,
  archived   INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_threads_created ON threads(created_at);

CREATE TABLE IF NOT EXISTS messages (
  id            TEXT    PRIMARY KEY,
  thread_id     TEXT    NOT NULL REFERENCES threads(id),
  role          TEXT    NOT NULL,
  content_enc   TEXT    NOT NULL,
  tool_calls    TEXT,
  tool_call_id  TEXT,
  agent_id      TEXT,
  created_at    INTEGER NOT NULL,
  archived      INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_messages_thread    ON messages(thread_id, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_created   ON messages(created_at);
