import type { Database, Sqlite3Static } from '@sqlite.org/sqlite-wasm';
import { get, set } from 'idb-keyval';

const DB_STORE_KEY = 'dx-chat-db';

let db: Database | null = null;
let sqlite3: Sqlite3Static | null = null;
let pendingSave: ReturnType<typeof setTimeout> | null = null;

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS agent_memories (
    id         TEXT    PRIMARY KEY,
    agent_id   TEXT    NOT NULL,
    content    TEXT    NOT NULL,
    embedding  TEXT    NOT NULL,
    importance REAL    NOT NULL DEFAULT 1.0,
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_memories_agent ON agent_memories(agent_id, created_at);

  CREATE TABLE IF NOT EXISTS threads (
    id         TEXT    PRIMARY KEY,
    agent_id   TEXT    NOT NULL,
    title      TEXT    NOT NULL,
    created_at INTEGER NOT NULL,
    archived   INTEGER NOT NULL DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_threads_agent ON threads(agent_id, created_at);

  CREATE TABLE IF NOT EXISTS messages (
    id            TEXT    PRIMARY KEY,
    thread_id     TEXT    NOT NULL REFERENCES threads(id),
    role          TEXT    NOT NULL CHECK(role IN ('user','assistant','system','tool')),
    content_enc   TEXT    NOT NULL,
    content_plain TEXT    NOT NULL,
    tool_calls    TEXT,
    tool_call_id  TEXT,
    created_at    INTEGER NOT NULL,
    archived      INTEGER NOT NULL DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_messages_thread ON messages(thread_id, created_at);

  CREATE TABLE IF NOT EXISTS usage_logs (
    id            TEXT    PRIMARY KEY,
    agent_id      TEXT    NOT NULL,
    model         TEXT    NOT NULL,
    input_tokens  INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0,
    cost_usd      REAL    NOT NULL DEFAULT 0,
    created_at    INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_usage_agent ON usage_logs(agent_id, created_at);
  CREATE INDEX IF NOT EXISTS idx_usage_created ON usage_logs(created_at);

  CREATE TABLE IF NOT EXISTS sync_meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE VIRTUAL TABLE IF NOT EXISTS messages_fts USING fts5(
    content_plain,
    content='messages',
    content_rowid='rowid'
  );

  CREATE TRIGGER IF NOT EXISTS messages_fts_ai AFTER INSERT ON messages BEGIN
    INSERT INTO messages_fts(rowid, content_plain) VALUES (new.rowid, new.content_plain);
  END;

  CREATE TRIGGER IF NOT EXISTS messages_fts_ad AFTER DELETE ON messages BEGIN
    INSERT INTO messages_fts(messages_fts, rowid, content_plain) VALUES ('delete', old.rowid, old.content_plain);
  END;

  CREATE TRIGGER IF NOT EXISTS messages_fts_au AFTER UPDATE ON messages BEGIN
    INSERT INTO messages_fts(messages_fts, rowid, content_plain) VALUES ('delete', old.rowid, old.content_plain);
    INSERT INTO messages_fts(rowid, content_plain) VALUES (new.rowid, new.content_plain);
  END;
`;

export async function getDb(): Promise<Database> {
  if (db) return db;

  const initSqlite3 = (await import('@sqlite.org/sqlite-wasm')).default;
  // Suppress Emscripten startup logs; locateFile falls back to public/sqlite3.wasm via import.meta.url.
  sqlite3 = await initSqlite3();

  const stored = await get<ArrayBuffer>(DB_STORE_KEY);
  db = new sqlite3.oo1.DB(':memory:', 'c');

  if (stored) {
    try {
      const bytes = new Uint8Array(stored);
      const p = sqlite3.wasm.allocFromTypedArray(bytes);
      const rc = sqlite3.capi.sqlite3_deserialize(
        db,
        'main',
        p,
        bytes.byteLength,
        bytes.byteLength,
        sqlite3.capi.SQLITE_DESERIALIZE_FREEONCLOSE | sqlite3.capi.SQLITE_DESERIALIZE_RESIZEABLE,
      );
      if (rc !== 0) {
        console.warn('[db] sqlite3_deserialize failed (rc=%d), starting fresh', rc);
        db.close();
        db = new sqlite3.oo1.DB(':memory:', 'c');
      }
    } catch (err) {
      console.warn('[db] Failed to restore stored database, starting fresh:', err);
      db.close();
      db = new sqlite3.oo1.DB(':memory:', 'c');
    }
  }

  try {
    db.exec(SCHEMA);
    // Migrations for new columns (safe to run on existing DBs — throws if column exists, which is fine)
    try { db.exec('ALTER TABLE threads ADD COLUMN agent_ids TEXT'); } catch { /* already migrated */ }
    try { db.exec('ALTER TABLE messages ADD COLUMN agent_id TEXT'); } catch { /* already migrated */ }
    // Rebuild FTS5 index to cover messages that existed before triggers were active.
    db.exec("INSERT INTO messages_fts(messages_fts) VALUES('rebuild')");
  } catch (err) {
    console.error('[db] Schema init failed:', err);
    db = null;
    sqlite3 = null;
    throw new Error(`Database schema initialization failed: ${err instanceof Error ? err.message : String(err)}`);
  }
  return db;
}

/** Debounced persist — batches rapid writes into one IndexedDB save. */
export function scheduleDbSave(): void {
  if (pendingSave) clearTimeout(pendingSave);
  pendingSave = setTimeout(async () => {
    if (!db || !sqlite3) return;
    const data = sqlite3.capi.sqlite3_js_db_export(db.pointer!);
    await set(DB_STORE_KEY, data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
  }, 200);
}

/** Force an immediate DB save (call after critical writes). */
export async function persistDb(): Promise<void> {
  if (pendingSave) {
    clearTimeout(pendingSave);
    pendingSave = null;
  }
  if (!db || !sqlite3) return;
  const data = sqlite3.capi.sqlite3_js_db_export(db.pointer!);
  await set(DB_STORE_KEY, data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
}
