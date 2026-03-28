/**
 * Central Cortex API — Cloudflare Worker Entry Point
 * Hono v4 + D1 + KV + JWT Auth + Cron Heartbeat
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { securityHeaders } from "./middleware/security";
import { authMiddleware } from "./middleware/auth";
import health from "./routes/health";
import auth from "./routes/auth";
import users from "./routes/users";
import agents from "./routes/agents";
import projects from "./routes/projects";
import issues from "./routes/issues";
import approvals from "./routes/approvals";
import analytics from "./routes/analytics";
import companyUsers from "./routes/company-users";
import providers from "./routes/providers";
import oauth from "./routes/oauth";
import dx from "./routes/dx";
import setup from "./routes/setup";
import help from "./routes/help";
import type { Env } from "./types";
import { drizzle } from "drizzle-orm/d1";
import { ccAgents } from "./db/schema";
import { eq, and, lt } from "drizzle-orm";

const app = new Hono<{ Bindings: Env }>();

// ---------------------------------------------------------------------------
// Global middleware
// ---------------------------------------------------------------------------

app.use("*", securityHeaders);

app.use(
  "/api/*",
  cors({
    origin: ["http://localhost:3100", "https://app.centralcortex.ai", "https://cortex.denominatorx.com"],
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

app.use("/api/*", authMiddleware);

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

app.route("/api/health", health);
app.route("/api/auth", auth);
app.route("/api/users", users);

// Company-scoped routes — companyId extracted from path
app.route("/api/companies/:companyId/agents", agents);
app.route("/api/companies/:companyId/projects", projects);
app.route("/api/companies/:companyId/issues", issues);
app.route("/api/companies/:companyId/approvals", approvals);
app.route("/api/companies/:companyId/analytics", analytics);
app.route("/api/companies/:companyId/users", companyUsers);
app.route("/api/companies/:companyId/providers", providers);
app.route("/api/companies/:companyId/providers", oauth);
app.route("/api/companies/:companyId/dx", dx);

// Phase 6 — Setup Wizard & Help System
app.route("/api/setup", setup);
app.route("/api/help", help);

// ---------------------------------------------------------------------------
// 404 fallthrough
// ---------------------------------------------------------------------------

app.notFound((c) => c.json({ error: "NOT_FOUND", message: "Route not found" }, 404));

app.onError((err, c) => {
  console.error("[CC API Error]", err);
  return c.json({ error: "INTERNAL_ERROR", message: "An unexpected error occurred" }, 500);
});

// ---------------------------------------------------------------------------
// Scheduled handler — Heartbeat cron trigger (*/5 * * * *)
// Wakes agents that are due for a heartbeat check and auto-pauses over-budget ones.
// ---------------------------------------------------------------------------

async function handleHeartbeatCron(env: Env): Promise<void> {
  const db = drizzle(env.CC_DB);
  const now = new Date();
  const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

  // Find running agents that haven't heartbeat'd recently
  const staleAgents = await db
    .select()
    .from(ccAgents)
    .where(eq(ccAgents.status, "running"))
    .all();

  for (const agent of staleAgents) {
    // Auto-pause if budget exceeded
    if (agent.budgetCents > 0 && agent.spentCents >= agent.budgetCents) {
      await db
        .update(ccAgents)
        .set({ status: "paused", updatedAt: now })
        .where(eq(ccAgents.id, agent.id));
      console.log(`[Heartbeat] Paused agent ${agent.id} — budget cap reached`);
      continue;
    }

    // Mark idle if no heartbeat in 5 minutes
    if (!agent.lastHeartbeat || agent.lastHeartbeat < fiveMinutesAgo) {
      await db
        .update(ccAgents)
        .set({ status: "idle", updatedAt: now })
        .where(eq(ccAgents.id, agent.id));
      console.log(`[Heartbeat] Set agent ${agent.id} to idle — stale heartbeat`);
    }
  }
}

// ---------------------------------------------------------------------------
// Worker export
// ---------------------------------------------------------------------------

export default {
  fetch: app.fetch,

  async scheduled(
    _event: ScheduledEvent,
    env: Env,
    ctx: ExecutionContext
  ): Promise<void> {
    ctx.waitUntil(handleHeartbeatCron(env));
  },
};
