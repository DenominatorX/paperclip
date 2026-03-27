import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { ccAgents } from "../db/schema";
import { newId } from "../utils/ids";
import type { Env } from "../types";

const agents = new Hono<{ Bindings: Env }>();

const createAgentSchema = z.object({
  name: z.string().min(1).max(100),
  role: z.enum(["ceo", "manager", "architect", "engineer", "qa", "designer"]).default("engineer"),
  projectId: z.string().uuid().optional(),
  modelId: z.string().optional(),
  providerId: z.string().optional(),
  budgetCents: z.number().int().min(0).default(0),
  metadata: z.string().optional(),
});

const updateAgentSchema = createAgentSchema.partial().extend({
  status: z.enum(["idle", "running", "paused", "retired"]).optional(),
  spentCents: z.number().int().min(0).optional(),
});

// GET /api/companies/:companyId/agents
agents.get("/", async (c) => {
  const companyId = c.req.param("companyId")!;
  const db = drizzle(c.env.CC_DB);

  const rows = await db
    .select()
    .from(ccAgents)
    .where(eq(ccAgents.companyId, companyId))
    .all();

  return c.json(rows.map(formatAgent));
});

// GET /api/companies/:companyId/agents/:agentId
agents.get("/:agentId", async (c) => {
  const companyId = c.req.param("companyId")!; const agentId = c.req.param("agentId")!;
  const db = drizzle(c.env.CC_DB);

  const agent = await db
    .select()
    .from(ccAgents)
    .where(and(eq(ccAgents.id, agentId), eq(ccAgents.companyId, companyId)))
    .get();

  if (!agent) return c.json({ error: "NOT_FOUND" }, 404);
  return c.json(formatAgent(agent));
});

// POST /api/companies/:companyId/agents
agents.post("/", zValidator("json", createAgentSchema), async (c) => {
  const companyId = c.req.param("companyId")!;
  const auth = c.get("auth");
  const body = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  const id = newId();
  await db.insert(ccAgents).values({
    id,
    companyId,
    name: body.name,
    role: body.role,
    projectId: body.projectId ?? null,
    modelId: body.modelId ?? null,
    providerId: body.providerId ?? null,
    budgetCents: body.budgetCents,
    metadata: body.metadata ?? null,
  });

  const agent = await db
    .select()
    .from(ccAgents)
    .where(eq(ccAgents.id, id))
    .get();

  return c.json(formatAgent(agent!), 201);
});

// PATCH /api/companies/:companyId/agents/:agentId
agents.patch("/:agentId", zValidator("json", updateAgentSchema), async (c) => {
  const companyId = c.req.param("companyId")!; const agentId = c.req.param("agentId")!;
  const body = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  const existing = await db
    .select()
    .from(ccAgents)
    .where(and(eq(ccAgents.id, agentId), eq(ccAgents.companyId, companyId)))
    .get();

  if (!existing) return c.json({ error: "NOT_FOUND" }, 404);

  const updates: Partial<typeof ccAgents.$inferInsert> = { updatedAt: new Date() };
  if (body.name !== undefined) updates.name = body.name;
  if (body.role !== undefined) updates.role = body.role;
  if (body.projectId !== undefined) updates.projectId = body.projectId;
  if (body.modelId !== undefined) updates.modelId = body.modelId;
  if (body.providerId !== undefined) updates.providerId = body.providerId;
  if (body.status !== undefined) updates.status = body.status;
  if (body.budgetCents !== undefined) updates.budgetCents = body.budgetCents;
  if (body.spentCents !== undefined) updates.spentCents = body.spentCents;
  if (body.metadata !== undefined) updates.metadata = body.metadata;

  await db
    .update(ccAgents)
    .set(updates)
    .where(eq(ccAgents.id, agentId));

  const agent = await db.select().from(ccAgents).where(eq(ccAgents.id, agentId)).get();
  return c.json(formatAgent(agent!));
});

// DELETE /api/companies/:companyId/agents/:agentId
agents.delete("/:agentId", async (c) => {
  const companyId = c.req.param("companyId")!; const agentId = c.req.param("agentId")!;
  const db = drizzle(c.env.CC_DB);

  const existing = await db
    .select()
    .from(ccAgents)
    .where(and(eq(ccAgents.id, agentId), eq(ccAgents.companyId, companyId)))
    .get();

  if (!existing) return c.json({ error: "NOT_FOUND" }, 404);

  await db.delete(ccAgents).where(eq(ccAgents.id, agentId));
  return c.json({ success: true });
});

// POST /api/companies/:companyId/agents/:agentId/heartbeat
agents.post("/:agentId/heartbeat", async (c) => {
  const companyId = c.req.param("companyId")!; const agentId = c.req.param("agentId")!;
  const db = drizzle(c.env.CC_DB);

  const existing = await db
    .select()
    .from(ccAgents)
    .where(and(eq(ccAgents.id, agentId), eq(ccAgents.companyId, companyId)))
    .get();

  if (!existing) return c.json({ error: "NOT_FOUND" }, 404);

  // Budget cap enforcement
  if (existing.budgetCents > 0 && existing.spentCents >= existing.budgetCents) {
    await db
      .update(ccAgents)
      .set({ status: "paused", updatedAt: new Date() })
      .where(eq(ccAgents.id, agentId));
    return c.json(
      { error: "BUDGET_EXCEEDED", message: "Agent auto-paused: monthly budget cap reached" },
      402
    );
  }

  await db
    .update(ccAgents)
    .set({ lastHeartbeat: new Date(), status: "running", updatedAt: new Date() })
    .where(eq(ccAgents.id, agentId));

  const agent = await db.select().from(ccAgents).where(eq(ccAgents.id, agentId)).get();
  return c.json(formatAgent(agent!));
});

function formatAgent(a: typeof ccAgents.$inferSelect) {
  return {
    id: a.id,
    companyId: a.companyId,
    projectId: a.projectId,
    name: a.name,
    role: a.role,
    modelId: a.modelId,
    providerId: a.providerId,
    status: a.status,
    budgetCents: a.budgetCents,
    spentCents: a.spentCents,
    budgetPercent: a.budgetCents > 0
      ? Math.round((a.spentCents / a.budgetCents) * 100)
      : 0,
    lastHeartbeat: a.lastHeartbeat ? Math.floor(a.lastHeartbeat.getTime() / 1000) : null,
    metadata: a.metadata,
    createdAt: Math.floor(a.createdAt.getTime() / 1000),
    updatedAt: Math.floor(a.updatedAt.getTime() / 1000),
  };
}

export default agents;
