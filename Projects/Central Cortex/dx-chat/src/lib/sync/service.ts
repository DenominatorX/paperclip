/**
 * Cloudflare D1 Cloud Sync Service
 *
 * - push: send new local threads + messages to the Worker
 * - pull: fetch remote changes since last_sync_at, merge into local DB
 */

import { getDb, persistDb } from '../db/index';
import { encrypt, decrypt } from '../db/encryption';

export interface SyncThread {
  id: string;
  agentId: string;
  agentIds?: string | null;
  title: string;
  createdAt: number;
  archived: number;
}

export interface SyncMessage {
  id: string;
  threadId: string;
  role: string;
  contentEnc: string;
  toolCalls?: string | null;
  toolCallId?: string | null;
  agentId?: string | null;
  createdAt: number;
  archived: number;
}

// ── Sync meta ────────────────────────────────────────────────────────────────

async function getSyncMeta(key: string): Promise<string | null> {
  const db = await getDb();
  const stmt = db.prepare('SELECT value FROM sync_meta WHERE key = ?');
  stmt.bind([key]);
  if (!stmt.step()) {
    stmt.finalize();
    return null;
  }
  const r = stmt.get({}) as { value: string };
  stmt.finalize();
  return r.value;
}

async function setSyncMeta(key: string, value: string): Promise<void> {
  const db = await getDb();
  db.exec('INSERT OR REPLACE INTO sync_meta (key, value) VALUES (?, ?)', { bind: [key, value] });
  await persistDb();
}

export async function getLastSyncAt(): Promise<number> {
  const v = await getSyncMeta('last_sync_at');
  return v ? parseInt(v, 10) : 0;
}

async function setLastSyncAt(ts: number): Promise<void> {
  await setSyncMeta('last_sync_at', String(ts));
}

// ── Local data readers ───────────────────────────────────────────────────────

async function getThreadsSince(since: number): Promise<SyncThread[]> {
  const db = await getDb();
  const stmt = db.prepare(
    'SELECT id, agent_id, agent_ids, title, created_at, archived FROM threads WHERE created_at > ? ORDER BY created_at ASC',
  );
  stmt.bind([since]);
  const rows: SyncThread[] = [];
  while (stmt.step()) {
    const r = stmt.get({}) as Record<string, unknown>;
    rows.push({
      id: r.id as string,
      agentId: r.agent_id as string,
      agentIds: r.agent_ids as string | null,
      title: r.title as string,
      createdAt: r.created_at as number,
      archived: r.archived as number,
    });
  }
  stmt.finalize();
  return rows;
}

async function getMessagesSince(since: number): Promise<SyncMessage[]> {
  const db = await getDb();
  const stmt = db.prepare(
    `SELECT id, thread_id, role, content_enc, tool_calls, tool_call_id, agent_id, created_at, archived
     FROM messages WHERE created_at > ? ORDER BY created_at ASC`,
  );
  stmt.bind([since]);
  const rows: SyncMessage[] = [];
  while (stmt.step()) {
    const r = stmt.get({}) as Record<string, unknown>;
    rows.push({
      id: r.id as string,
      threadId: r.thread_id as string,
      role: r.role as string,
      contentEnc: r.content_enc as string,
      toolCalls: r.tool_calls as string | null,
      toolCallId: r.tool_call_id as string | null,
      agentId: r.agent_id as string | null,
      createdAt: r.created_at as number,
      archived: r.archived as number,
    });
  }
  stmt.finalize();
  return rows;
}

// ── Merge pulled data into local DB ─────────────────────────────────────────

async function mergeThreads(threads: SyncThread[]): Promise<void> {
  if (threads.length === 0) return;
  const db = await getDb();
  for (const t of threads) {
    db.exec(
      `INSERT OR IGNORE INTO threads (id, agent_id, agent_ids, title, created_at, archived)
       VALUES (?, ?, ?, ?, ?, ?)`,
      { bind: [t.id, t.agentId, t.agentIds ?? null, t.title, t.createdAt, t.archived] },
    );
  }
}

async function mergeMessages(messages: SyncMessage[]): Promise<void> {
  if (messages.length === 0) return;
  const db = await getDb();
  for (const m of messages) {
    // Re-encrypt locally using the local key so the local DB is consistent
    let localContentEnc = m.contentEnc;
    try {
      const plain = await decrypt(m.contentEnc);
      localContentEnc = await encrypt(plain);
    } catch {
      // If decryption fails (different key), store as-is
    }
    db.exec(
      `INSERT OR IGNORE INTO messages
         (id, thread_id, role, content_enc, content_plain, tool_calls, tool_call_id, agent_id, created_at, archived)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      {
        bind: [
          m.id, m.threadId, m.role,
          localContentEnc,
          '', // content_plain populated lazily on read via decrypt
          m.toolCalls ?? null, m.toolCallId ?? null, m.agentId ?? null,
          m.createdAt, m.archived,
        ],
      },
    );
  }
  await persistDb();
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Push local changes (threads + messages since last_sync_at) to the Worker.
 * Fire-and-forget — call without await from hot paths.
 */
export async function pushToCloud(workerUrl: string, token: string): Promise<void> {
  const since = await getLastSyncAt();
  const [threads, messages] = await Promise.all([
    getThreadsSince(since),
    getMessagesSince(since),
  ]);

  if (threads.length === 0 && messages.length === 0) return;

  const res = await fetch(`${workerUrl}/push`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ threads, messages }),
  });

  if (!res.ok) {
    console.warn('[sync] push failed:', res.status, await res.text());
    return;
  }

  await setLastSyncAt(Date.now());
}

/**
 * Pull remote changes since last_sync_at and merge into local DB.
 * Call on app startup.
 */
export async function pullFromCloud(workerUrl: string, token: string): Promise<{ threads: number; messages: number }> {
  const since = await getLastSyncAt();

  const res = await fetch(`${workerUrl}/pull?since=${since}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    console.warn('[sync] pull failed:', res.status, await res.text());
    return { threads: 0, messages: 0 };
  }

  const data = (await res.json()) as { threads: SyncThread[]; messages: SyncMessage[] };

  await mergeThreads(data.threads ?? []);
  await mergeMessages(data.messages ?? []);
  await setLastSyncAt(Date.now());

  return { threads: data.threads?.length ?? 0, messages: data.messages?.length ?? 0 };
}
