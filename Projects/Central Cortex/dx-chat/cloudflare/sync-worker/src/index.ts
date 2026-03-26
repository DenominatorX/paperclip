/**
 * DX-Chat Sync Worker
 *
 * Endpoints:
 *   POST /push   — upsert threads + messages from a device
 *   GET  /pull   — return threads + messages modified since ?since=<timestamp>
 *   GET  /health — liveness check
 *
 * Auth: Authorization: Bearer <SYNC_TOKEN>
 */

export interface Env {
  DB: D1Database;
  SYNC_TOKEN: string;
}

interface SyncThread {
  id: string;
  agentId: string;
  agentIds?: string | null;
  title: string;
  createdAt: number;
  archived: number;
}

interface SyncMessage {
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

function unauthorized(): Response {
  return new Response(JSON.stringify({ error: 'Unauthorized' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  });
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

function isAuthorized(request: Request, env: Env): boolean {
  const auth = request.headers.get('Authorization') ?? '';
  return auth === `Bearer ${env.SYNC_TOKEN}`;
}

async function handlePush(request: Request, env: Env): Promise<Response> {
  const body = await request.json<{ threads?: SyncThread[]; messages?: SyncMessage[] }>();
  const threads = body.threads ?? [];
  const messages = body.messages ?? [];

  const stmts: D1PreparedStatement[] = [];

  for (const t of threads) {
    stmts.push(
      env.DB.prepare(
        `INSERT INTO threads (id, agent_id, agent_ids, title, created_at, archived)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           agent_ids = excluded.agent_ids,
           title     = excluded.title,
           archived  = excluded.archived`,
      ).bind(t.id, t.agentId, t.agentIds ?? null, t.title, t.createdAt, t.archived),
    );
  }

  for (const m of messages) {
    stmts.push(
      env.DB.prepare(
        `INSERT INTO messages (id, thread_id, role, content_enc, tool_calls, tool_call_id, agent_id, created_at, archived)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           archived = excluded.archived`,
      ).bind(
        m.id, m.threadId, m.role, m.contentEnc,
        m.toolCalls ?? null, m.toolCallId ?? null, m.agentId ?? null,
        m.createdAt, m.archived,
      ),
    );
  }

  if (stmts.length > 0) {
    await env.DB.batch(stmts);
  }

  return json({ ok: true, stored: stmts.length });
}

async function handlePull(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const since = parseInt(url.searchParams.get('since') ?? '0', 10);

  const [threadRows, messageRows] = await Promise.all([
    env.DB.prepare('SELECT * FROM threads WHERE created_at > ? ORDER BY created_at ASC').bind(since).all(),
    env.DB.prepare('SELECT * FROM messages WHERE created_at > ? ORDER BY created_at ASC').bind(since).all(),
  ]);

  const threads: SyncThread[] = (threadRows.results ?? []).map((r: Record<string, unknown>) => ({
    id: r.id as string,
    agentId: r.agent_id as string,
    agentIds: r.agent_ids as string | null,
    title: r.title as string,
    createdAt: r.created_at as number,
    archived: r.archived as number,
  }));

  const messages: SyncMessage[] = (messageRows.results ?? []).map((r: Record<string, unknown>) => ({
    id: r.id as string,
    threadId: r.thread_id as string,
    role: r.role as string,
    contentEnc: r.content_enc as string,
    toolCalls: r.tool_calls as string | null,
    toolCallId: r.tool_call_id as string | null,
    agentId: r.agent_id as string | null,
    createdAt: r.created_at as number,
    archived: r.archived as number,
  }));

  return json({ threads, messages });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        },
      });
    }

    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return json({ ok: true });
    }

    if (!isAuthorized(request, env)) return unauthorized();

    if (request.method === 'POST' && url.pathname === '/push') {
      return handlePush(request, env);
    }

    if (request.method === 'GET' && url.pathname === '/pull') {
      return handlePull(request, env);
    }

    return json({ error: 'Not found' }, 404);
  },
};
