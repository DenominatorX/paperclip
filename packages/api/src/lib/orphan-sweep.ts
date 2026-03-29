import { lt, eq, and } from "drizzle-orm";
import { agentRuns } from "../db/schema.js";
import { IssueService } from "../services/issue.service.js";
import type { Db } from "../db/client.js";

const ORPHAN_THRESHOLD_MS = 35 * 60 * 1000; // 35 minutes (safely above 5-min adapter timeout)
const SWEEP_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

export async function runOrphanSweep(db: Db): Promise<void> {
  const cutoff = new Date(Date.now() - ORPHAN_THRESHOLD_MS);

  // Find runs stuck in 'running' state longer than the threshold
  const orphanRuns = await db
    .select({ id: agentRuns.id })
    .from(agentRuns)
    .where(and(eq(agentRuns.status, "running"), lt(agentRuns.startedAt, cutoff)));

  if (orphanRuns.length === 0) return;

  const svc = new IssueService(db);
  const now = new Date();

  for (const run of orphanRuns) {
    // Release any issues locked by this run
    await svc.releaseStaleCheckouts(run.id);

    // Mark the orphan run as failed
    await db
      .update(agentRuns)
      .set({ status: "failed", errorCode: "process_lost", updatedAt: now, finishedAt: now })
      .where(eq(agentRuns.id, run.id));
  }

  console.log(`[orphan-sweep] Resolved ${orphanRuns.length} orphan run(s)`);
}

export function startOrphanSweep(db: Db): void {
  // Run immediately on startup to clear any pre-existing orphans
  runOrphanSweep(db).catch((err) =>
    console.error("[orphan-sweep] startup sweep error:", err),
  );

  // Then every 5 minutes
  setInterval(() => {
    runOrphanSweep(db).catch((err) =>
      console.error("[orphan-sweep] periodic sweep error:", err),
    );
  }, SWEEP_INTERVAL_MS).unref(); // unref so the interval doesn't prevent clean shutdown
}
