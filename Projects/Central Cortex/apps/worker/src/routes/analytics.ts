/**
 * Central Cortex — Phase 4 Analytics Routes
 * Owner-only: overview, agents, models, modes, costs, system-health, events
 *
 * All endpoints require role === "owner" except system-health (owner/admin).
 */

import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and, count, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import {
  companies,
  users,
  ccAgents,
  ccProjects,
  ccIssues,
  ccAnalyticsEvents,
  ccModeStats,
  ccProjectComplexity,
} from "../db/schema";
import { newId } from "../utils/ids";
import type { Env } from "../types";

const analytics = new Hono<{ Bindings: Env }>();

// ---------------------------------------------------------------------------
// Role guard helpers
// ---------------------------------------------------------------------------

function ownerOnly(c: { get: (key: string) => { role: string } }) {
  const auth = c.get("auth") as { role: string };
  if (auth.role !== "owner") return true; // means "is blocked"
  return false;
}

function adminOrOwner(c: { get: (key: string) => { role: string } }) {
  const auth = c.get("auth") as { role: string };
  return auth.role !== "owner" && auth.role !== "admin";
}

// ---------------------------------------------------------------------------
// GET /api/companies/:companyId/analytics/overview
// Owner-only aggregate summary
// ---------------------------------------------------------------------------

analytics.get("/overview", async (c) => {
  if (ownerOnly(c)) return c.json({ error: "FORBIDDEN" }, 403);

  const companyId = c.req.param("companyId")!;
  const db = drizzle(c.env.CC_DB);

  const [issueCount, agentCount, userCount, projectCount, eventCount] = await Promise.all([
    db.select({ n: count() }).from(ccIssues).where(eq(ccIssues.companyId, companyId)).get(),
    db.select({ n: count() }).from(ccAgents).where(eq(ccAgents.companyId, companyId)).get(),
    db.select({ n: count() }).from(users).where(eq(users.companyId, companyId)).get(),
    db.select({ n: count() }).from(ccProjects)
      .where(and(eq(ccProjects.companyId, companyId), eq(ccProjects.status, "active"))).get(),
    db.select({ n: count() }).from(ccAnalyticsEvents).where(eq(ccAnalyticsEvents.companyId, companyId)).get(),
  ]);

  // Aggregate spend + tokens across all agents
  const spendRow = await db
    .select({
      totalSpentCents: sql<number>`COALESCE(SUM(spent_cents), 0)`,
      totalBudgetCents: sql<number>`COALESCE(SUM(budget_cents), 0)`,
    })
    .from(ccAgents)
    .where(eq(ccAgents.companyId, companyId))
    .get();

  // Issue velocity — done in last 30 days
  const thirtyDaysAgo = Math.floor(Date.now() / 1000) - 30 * 24 * 3600;
  const velocityRow = await db
    .select({ n: count() })
    .from(ccIssues)
    .where(
      and(
        eq(ccIssues.companyId, companyId),
        eq(ccIssues.status, "done"),
        sql`completed_at > ${thirtyDaysAgo}`
      )
    )
    .get();

  return c.json({
    totalIssues: issueCount?.n ?? 0,
    totalAgents: agentCount?.n ?? 0,
    totalUsers: userCount?.n ?? 0,
    activeProjects: projectCount?.n ?? 0,
    totalAnalyticsEvents: eventCount?.n ?? 0,
    totalSpentCents: spendRow?.totalSpentCents ?? 0,
    totalBudgetCents: spendRow?.totalBudgetCents ?? 0,
    issuesCompletedLast30Days: velocityRow?.n ?? 0,
    systemHealth: "ok",
    generatedAt: Math.floor(Date.now() / 1000),
  });
});

// ---------------------------------------------------------------------------
// GET /api/companies/:companyId/analytics/agents
// Agent velocity metrics — issues/day, budget %, heartbeat recency
// ---------------------------------------------------------------------------

analytics.get("/agents", async (c) => {
  if (ownerOnly(c)) return c.json({ error: "FORBIDDEN" }, 403);

  const companyId = c.req.param("companyId")!;
  const db = drizzle(c.env.CC_DB);

  const agents = await db
    .select()
    .from(ccAgents)
    .where(eq(ccAgents.companyId, companyId))
    .all();

  // For each agent: count issues done
  const results = await Promise.all(
    agents.map(async (agent) => {
      const doneCount = await db
        .select({ n: count() })
        .from(ccIssues)
        .where(
          and(
            eq(ccIssues.companyId, companyId),
            eq(ccIssues.assigneeAgentId, agent.id),
            eq(ccIssues.status, "done")
          )
        )
        .get();

      const inProgressCount = await db
        .select({ n: count() })
        .from(ccIssues)
        .where(
          and(
            eq(ccIssues.companyId, companyId),
            eq(ccIssues.assigneeAgentId, agent.id),
            eq(ccIssues.status, "in_progress")
          )
        )
        .get();

      const budgetPercent =
        agent.budgetCents > 0
          ? Math.round((agent.spentCents / agent.budgetCents) * 100)
          : 0;

      const lastHeartbeatAgo = agent.lastHeartbeat
        ? Math.floor((Date.now() - agent.lastHeartbeat.getTime()) / 1000)
        : null;

      return {
        agentId: agent.id,
        name: agent.name,
        role: agent.role,
        status: agent.status,
        issuesDone: doneCount?.n ?? 0,
        issuesInProgress: inProgressCount?.n ?? 0,
        budgetCents: agent.budgetCents,
        spentCents: agent.spentCents,
        budgetPercent,
        lastHeartbeatSecondsAgo: lastHeartbeatAgo,
      };
    })
  );

  return c.json(results);
});

// ---------------------------------------------------------------------------
// GET /api/companies/:companyId/analytics/models
// Per-model performance stats from analytics events
// ---------------------------------------------------------------------------

analytics.get("/models", async (c) => {
  if (ownerOnly(c)) return c.json({ error: "FORBIDDEN" }, 403);

  const companyId = c.req.param("companyId")!;
  const db = drizzle(c.env.CC_DB);

  const rows = await db
    .select({
      modelId: ccAnalyticsEvents.modelId,
      providerId: ccAnalyticsEvents.providerId,
      runCount: count(),
      totalTokens: sql<number>`COALESCE(SUM(token_count), 0)`,
      totalCostCents: sql<number>`COALESCE(SUM(cost_cents), 0)`,
      avgDurationMs: sql<number>`COALESCE(AVG(duration_ms), 0)`,
    })
    .from(ccAnalyticsEvents)
    .where(
      and(
        eq(ccAnalyticsEvents.companyId, companyId),
        eq(ccAnalyticsEvents.eventType, "model_used")
      )
    )
    .groupBy(ccAnalyticsEvents.modelId, ccAnalyticsEvents.providerId)
    .all();

  return c.json(
    rows.map((r) => ({
      modelId: r.modelId,
      providerId: r.providerId,
      runCount: r.runCount,
      totalTokens: r.totalTokens,
      totalCostCents: r.totalCostCents,
      avgDurationMs: Math.round(r.avgDurationMs),
      avgCostPerRunCents:
        r.runCount > 0 ? Math.round(r.totalCostCents / r.runCount) : 0,
    }))
  );
});

// ---------------------------------------------------------------------------
// GET /api/companies/:companyId/analytics/modes
// Mode efficiency stats from cc_mode_stats aggregate table
// ---------------------------------------------------------------------------

analytics.get("/modes", async (c) => {
  if (ownerOnly(c)) return c.json({ error: "FORBIDDEN" }, 403);

  const companyId = c.req.param("companyId")!;
  const db = drizzle(c.env.CC_DB);

  const rows = await db
    .select()
    .from(ccModeStats)
    .where(eq(ccModeStats.companyId, companyId))
    .all();

  return c.json(
    rows.map((r) => ({
      modeId: r.modeId,
      totalRuns: r.totalRuns,
      totalTokens: r.totalTokens,
      totalCostCents: r.totalCostCents,
      avgDurationMs: r.avgDurationMs,
      successRate: r.successRate,
      efficiencyScore: r.efficiencyScore,
      lastRunAt: r.lastRunAt ? Math.floor(r.lastRunAt.getTime() / 1000) : null,
    }))
  );
});

// ---------------------------------------------------------------------------
// GET /api/companies/:companyId/analytics/costs
// Cost + token breakdown across agents, modes, and projects
// ---------------------------------------------------------------------------

analytics.get("/costs", async (c) => {
  if (ownerOnly(c)) return c.json({ error: "FORBIDDEN" }, 403);

  const companyId = c.req.param("companyId")!;
  const db = drizzle(c.env.CC_DB);

  // Totals
  const totals = await db
    .select({
      totalTokens: sql<number>`COALESCE(SUM(token_count), 0)`,
      totalCostCents: sql<number>`COALESCE(SUM(cost_cents), 0)`,
    })
    .from(ccAnalyticsEvents)
    .where(eq(ccAnalyticsEvents.companyId, companyId))
    .get();

  // By mode
  const byMode = await db
    .select({
      modeId: ccAnalyticsEvents.modeId,
      tokenCount: sql<number>`COALESCE(SUM(token_count), 0)`,
      costCents: sql<number>`COALESCE(SUM(cost_cents), 0)`,
    })
    .from(ccAnalyticsEvents)
    .where(eq(ccAnalyticsEvents.companyId, companyId))
    .groupBy(ccAnalyticsEvents.modeId)
    .all();

  // By agent
  const byAgent = await db
    .select({
      agentId: ccAnalyticsEvents.agentId,
      tokenCount: sql<number>`COALESCE(SUM(token_count), 0)`,
      costCents: sql<number>`COALESCE(SUM(cost_cents), 0)`,
    })
    .from(ccAnalyticsEvents)
    .where(eq(ccAnalyticsEvents.companyId, companyId))
    .groupBy(ccAnalyticsEvents.agentId)
    .all();

  // Agent spend from cc_agents table (budget tracking)
  const agentBudgets = await db
    .select({
      id: ccAgents.id,
      name: ccAgents.name,
      budgetCents: ccAgents.budgetCents,
      spentCents: ccAgents.spentCents,
    })
    .from(ccAgents)
    .where(eq(ccAgents.companyId, companyId))
    .all();

  return c.json({
    totalTokens: totals?.totalTokens ?? 0,
    totalCostCents: totals?.totalCostCents ?? 0,
    byMode: byMode.map((r) => ({ modeId: r.modeId, tokenCount: r.tokenCount, costCents: r.costCents })),
    byAgent: byAgent.map((r) => ({ agentId: r.agentId, tokenCount: r.tokenCount, costCents: r.costCents })),
    agentBudgets: agentBudgets.map((a) => ({
      agentId: a.id,
      name: a.name,
      budgetCents: a.budgetCents,
      spentCents: a.spentCents,
      budgetPercent: a.budgetCents > 0 ? Math.round((a.spentCents / a.budgetCents) * 100) : 0,
    })),
    generatedAt: Math.floor(Date.now() / 1000),
  });
});

// ---------------------------------------------------------------------------
// GET /api/companies/:companyId/analytics/system-health
// System health panel — admin or owner
// ---------------------------------------------------------------------------

analytics.get("/system-health", async (c) => {
  if (adminOrOwner(c)) return c.json({ error: "FORBIDDEN" }, 403);

  const companyId = c.req.param("companyId")!;
  let dbOk = false;
  let kvOk = false;

  // D1 probe
  try {
    const db = drizzle(c.env.CC_DB);
    await db.select({ n: count() }).from(companies).where(eq(companies.id, companyId)).get();
    dbOk = true;
  } catch {
    dbOk = false;
  }

  // KV probe
  try {
    await c.env.CC_KV.get("__health_probe__");
    kvOk = true;
  } catch {
    kvOk = false;
  }

  const status = dbOk && kvOk ? "healthy" : dbOk ? "degraded" : "down";

  return c.json({
    status,
    dbOk,
    kvOk,
    companyId,
    checkedAt: Math.floor(Date.now() / 1000),
  });
});

// ---------------------------------------------------------------------------
// GET /api/companies/:companyId/analytics/complexity
// Project complexity scores
// ---------------------------------------------------------------------------

analytics.get("/complexity", async (c) => {
  if (ownerOnly(c)) return c.json({ error: "FORBIDDEN" }, 403);

  const companyId = c.req.param("companyId")!;
  const db = drizzle(c.env.CC_DB);

  const rows = await db
    .select()
    .from(ccProjectComplexity)
    .where(eq(ccProjectComplexity.companyId, companyId))
    .all();

  return c.json(
    rows.map((r) => ({
      id: r.id,
      projectId: r.projectId,
      complexityScore: r.complexityScore,
      linesOfCode: r.linesOfCode,
      issueCount: r.issueCount,
      agentCount: r.agentCount,
      estimatedHours: r.estimatedHours,
      suggestedMode: r.suggestedMode,
      scoredAt: Math.floor(r.scoredAt.getTime() / 1000),
    }))
  );
});

// ---------------------------------------------------------------------------
// POST /api/companies/:companyId/analytics/events
// Record an analytics event — owner or agent systems
// ---------------------------------------------------------------------------

const recordEventSchema = z.object({
  eventType: z.enum(["mode_run", "issue_complete", "model_used", "agent_velocity"]),
  agentId: z.string().uuid().optional(),
  projectId: z.string().uuid().optional(),
  issueId: z.string().uuid().optional(),
  modeId: z.string().optional(),
  modelId: z.string().optional(),
  providerId: z.string().optional(),
  tokenCount: z.number().int().min(0).default(0),
  costCents: z.number().int().min(0).default(0),
  durationMs: z.number().int().min(0).optional(),
  payload: z.record(z.unknown()).optional(),
});

analytics.post(
  "/events",
  zValidator("json", recordEventSchema),
  async (c) => {
    if (ownerOnly(c)) return c.json({ error: "FORBIDDEN" }, 403);

    const companyId = c.req.param("companyId")!;
    const body = c.req.valid("json");
    const db = drizzle(c.env.CC_DB);

    const id = newId();
    const now = new Date();

    await db.insert(ccAnalyticsEvents).values({
      id,
      companyId,
      eventType: body.eventType,
      agentId: body.agentId ?? null,
      projectId: body.projectId ?? null,
      issueId: body.issueId ?? null,
      modeId: body.modeId ?? null,
      modelId: body.modelId ?? null,
      providerId: body.providerId ?? null,
      tokenCount: body.tokenCount,
      costCents: body.costCents,
      durationMs: body.durationMs ?? null,
      payload: body.payload ? JSON.stringify(body.payload) : null,
      createdAt: now,
      updatedAt: now,
    });

    // Update cc_mode_stats if this is a mode_run event
    if (body.eventType === "mode_run" && body.modeId) {
      await upsertModeStats(db, companyId, body.modeId, {
        tokenCount: body.tokenCount,
        costCents: body.costCents,
        durationMs: body.durationMs ?? 0,
      });
    }

    return c.json({ id, eventType: body.eventType, createdAt: Math.floor(now.getTime() / 1000) }, 201);
  }
);

// ---------------------------------------------------------------------------
// Internal: upsert mode stats after a mode_run event
// ---------------------------------------------------------------------------

async function upsertModeStats(
  db: ReturnType<typeof drizzle>,
  companyId: string,
  modeId: string,
  event: { tokenCount: number; costCents: number; durationMs: number }
) {
  const existing = await db
    .select()
    .from(ccModeStats)
    .where(and(eq(ccModeStats.companyId, companyId), eq(ccModeStats.modeId, modeId)))
    .get();

  const now = new Date();

  if (!existing) {
    await db.insert(ccModeStats).values({
      id: newId(),
      companyId,
      modeId,
      totalRuns: 1,
      totalTokens: event.tokenCount,
      totalCostCents: event.costCents,
      avgDurationMs: event.durationMs,
      successRate: 1.0,
      efficiencyScore: 50, // baseline until enough data
      lastRunAt: now,
      createdAt: now,
      updatedAt: now,
    });
  } else {
    const newRuns = existing.totalRuns + 1;
    const newTokens = existing.totalTokens + event.tokenCount;
    const newCost = existing.totalCostCents + event.costCents;
    // Rolling average for duration
    const prevAvg = existing.avgDurationMs ?? 0;
    const newAvgDuration = Math.round(
      (prevAvg * existing.totalRuns + event.durationMs) / newRuns
    );
    // Simple efficiency score: lower cost-per-token = higher score (0–100)
    const costPerToken = newTokens > 0 ? newCost / newTokens : 0;
    const efficiencyScore = Math.min(100, Math.max(0, 100 - costPerToken * 10));

    await db
      .update(ccModeStats)
      .set({
        totalRuns: newRuns,
        totalTokens: newTokens,
        totalCostCents: newCost,
        avgDurationMs: newAvgDuration,
        efficiencyScore,
        lastRunAt: now,
        updatedAt: now,
      })
      .where(eq(ccModeStats.id, existing.id));
  }
}

export default analytics;
