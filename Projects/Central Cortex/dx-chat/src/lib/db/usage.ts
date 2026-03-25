import { getDb, scheduleDbSave } from './index';

export interface UsageLogEntry {
  id: string;
  agentId: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  createdAt: number;
}

export async function logUsage(entry: UsageLogEntry): Promise<void> {
  const db = await getDb();
  db.run(
    `INSERT INTO usage_logs (id, agent_id, model, input_tokens, output_tokens, cost_usd, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [entry.id, entry.agentId, entry.model, entry.inputTokens, entry.outputTokens, entry.costUsd, entry.createdAt],
  );
  scheduleDbSave();
}

export async function getUsageSince(agentId: string, sinceTs: number): Promise<UsageLogEntry[]> {
  const db = await getDb();
  const result = db.exec(
    `SELECT id, agent_id, model, input_tokens, output_tokens, cost_usd, created_at
     FROM usage_logs WHERE agent_id = ? AND created_at >= ? ORDER BY created_at DESC`,
    [agentId, sinceTs],
  );
  if (!result[0]) return [];
  return result[0].values.map((row) => ({
    id: row[0] as string,
    agentId: row[1] as string,
    model: row[2] as string,
    inputTokens: row[3] as number,
    outputTokens: row[4] as number,
    costUsd: row[5] as number,
    createdAt: row[6] as number,
  }));
}

export async function getAllUsageSince(sinceTs: number): Promise<UsageLogEntry[]> {
  const db = await getDb();
  const result = db.exec(
    `SELECT id, agent_id, model, input_tokens, output_tokens, cost_usd, created_at
     FROM usage_logs WHERE created_at >= ? ORDER BY created_at DESC`,
    [sinceTs],
  );
  if (!result[0]) return [];
  return result[0].values.map((row) => ({
    id: row[0] as string,
    agentId: row[1] as string,
    model: row[2] as string,
    inputTokens: row[3] as number,
    outputTokens: row[4] as number,
    costUsd: row[5] as number,
    createdAt: row[6] as number,
  }));
}
