import { getDb, scheduleDbSave } from '../db';
import { cosineSimilarity, type EmbeddingVector } from './embedding';

export interface AgentMemory {
  id: string;
  agentId: string;
  content: string;
  embedding: EmbeddingVector;
  importance: number;
  createdAt: number;
}

/** Persist a new memory for an agent. */
export async function saveMemory(
  agentId: string,
  content: string,
  embedding: EmbeddingVector,
  importance = 1.0,
): Promise<void> {
  const db = await getDb();
  const id = crypto.randomUUID();
  const now = Date.now();
  db.run(
    `INSERT INTO agent_memories (id, agent_id, content, embedding, importance, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, agentId, content, JSON.stringify(embedding), importance, now],
  );
  scheduleDbSave();
}

/** Return the top-k memories for an agent ranked by cosine similarity to queryEmbedding. */
export async function searchMemories(
  agentId: string,
  queryEmbedding: EmbeddingVector,
  topK = 5,
): Promise<AgentMemory[]> {
  const db = await getDb();
  const result = db.exec(
    `SELECT id, agent_id, content, embedding, importance, created_at
     FROM agent_memories
     WHERE agent_id = ?
     ORDER BY created_at DESC
     LIMIT 200`,
    [agentId],
  );

  if (!result.length || !result[0].values.length) return [];

  const rows = result[0].values as Array<[string, string, string, string, number, number]>;

  const scored = rows.map(([id, agentId, content, embeddingJson, importance, createdAt]) => {
    const embedding: EmbeddingVector = JSON.parse(embeddingJson as string);
    const score = cosineSimilarity(queryEmbedding, embedding);
    return { id, agentId, content, embedding, importance, createdAt, score } as AgentMemory & { score: number };
  });

  scored.sort((a, b) => (b as { score: number }).score - (a as { score: number }).score);
  return scored.slice(0, topK).map(({ id, agentId, content, embedding, importance, createdAt }) => ({
    id, agentId, content, embedding, importance, createdAt,
  }));
}

/** Get all memories for an agent (for UI display), newest first. */
export async function listMemories(agentId: string, limit = 50): Promise<AgentMemory[]> {
  const db = await getDb();
  const result = db.exec(
    `SELECT id, agent_id, content, embedding, importance, created_at
     FROM agent_memories
     WHERE agent_id = ?
     ORDER BY created_at DESC
     LIMIT ?`,
    [agentId, limit],
  );

  if (!result.length || !result[0].values.length) return [];

  return (result[0].values as Array<[string, string, string, string, number, number]>).map(
    ([id, agentId, content, embeddingJson, importance, createdAt]) => ({
      id,
      agentId,
      content,
      embedding: JSON.parse(embeddingJson as string),
      importance,
      createdAt,
    }),
  );
}

/** Count memories for an agent. */
export async function getMemoryCount(agentId: string): Promise<number> {
  const db = await getDb();
  const result = db.exec(
    `SELECT COUNT(*) FROM agent_memories WHERE agent_id = ?`,
    [agentId],
  );
  if (!result.length || !result[0].values.length) return 0;
  return result[0].values[0][0] as number;
}

/** Delete a single memory by id. */
export async function deleteMemory(id: string): Promise<void> {
  const db = await getDb();
  db.run(`DELETE FROM agent_memories WHERE id = ?`, [id]);
  scheduleDbSave();
}

/** Delete all memories for an agent. */
export async function clearAgentMemories(agentId: string): Promise<void> {
  const db = await getDb();
  db.run(`DELETE FROM agent_memories WHERE agent_id = ?`, [agentId]);
  scheduleDbSave();
}
