import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { ccApprovals } from "../db/schema";
import { newId } from "../utils/ids";
import type { Env } from "../types";

const approvals = new Hono<{ Bindings: Env }>();

const createApprovalSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  issueId: z.string().uuid().optional(),
});

const resolveApprovalSchema = z.object({
  status: z.enum(["approved", "rejected", "cancelled"]),
});

// GET /api/companies/:companyId/approvals
approvals.get("/", async (c) => {
  const companyId = c.req.param("companyId")!;
  const { status } = c.req.query();
  const db = drizzle(c.env.CC_DB);

  const rows = await db
    .select()
    .from(ccApprovals)
    .where(eq(ccApprovals.companyId, companyId))
    .all();

  const filtered = status
    ? rows.filter((r) => r.status === status)
    : rows;

  return c.json(filtered.map(formatApproval));
});

// GET /api/companies/:companyId/approvals/:approvalId
approvals.get("/:approvalId", async (c) => {
  const companyId = c.req.param("companyId")!; const approvalId = c.req.param("approvalId")!;
  const db = drizzle(c.env.CC_DB);

  const approval = await db
    .select()
    .from(ccApprovals)
    .where(
      and(eq(ccApprovals.id, approvalId), eq(ccApprovals.companyId, companyId))
    )
    .get();

  if (!approval) return c.json({ error: "NOT_FOUND" }, 404);
  return c.json(formatApproval(approval));
});

// POST /api/companies/:companyId/approvals
approvals.post("/", zValidator("json", createApprovalSchema), async (c) => {
  const companyId = c.req.param("companyId")!;
  const auth = c.get("auth");
  const body = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  const id = newId();
  await db.insert(ccApprovals).values({
    id,
    companyId,
    title: body.title,
    description: body.description ?? null,
    issueId: body.issueId ?? null,
    requestedBy: auth.userId,
  });

  const approval = await db
    .select()
    .from(ccApprovals)
    .where(eq(ccApprovals.id, id))
    .get();

  return c.json(formatApproval(approval!), 201);
});

// PATCH /api/companies/:companyId/approvals/:approvalId — resolve (approve/reject/cancel)
approvals.patch(
  "/:approvalId",
  zValidator("json", resolveApprovalSchema),
  async (c) => {
    const companyId = c.req.param("companyId")!; const approvalId = c.req.param("approvalId")!;
    const auth = c.get("auth");
    const { status } = c.req.valid("json");
    const db = drizzle(c.env.CC_DB);

    const existing = await db
      .select()
      .from(ccApprovals)
      .where(
        and(eq(ccApprovals.id, approvalId), eq(ccApprovals.companyId, companyId))
      )
      .get();

    if (!existing) return c.json({ error: "NOT_FOUND" }, 404);

    if (existing.status !== "pending") {
      return c.json(
        { error: "CONFLICT", message: "Approval already resolved" },
        409
      );
    }

    const now = new Date();
    await db
      .update(ccApprovals)
      .set({
        status,
        resolvedBy: auth.userId,
        resolvedAt: now,
        updatedAt: now,
      })
      .where(eq(ccApprovals.id, approvalId));

    const approval = await db
      .select()
      .from(ccApprovals)
      .where(eq(ccApprovals.id, approvalId))
      .get();

    return c.json(formatApproval(approval!));
  }
);

function formatApproval(a: typeof ccApprovals.$inferSelect) {
  return {
    id: a.id,
    companyId: a.companyId,
    issueId: a.issueId,
    title: a.title,
    description: a.description,
    status: a.status,
    requestedBy: a.requestedBy,
    resolvedBy: a.resolvedBy,
    resolvedAt: a.resolvedAt ? Math.floor(a.resolvedAt.getTime() / 1000) : null,
    createdAt: Math.floor(a.createdAt.getTime() / 1000),
    updatedAt: Math.floor(a.updatedAt.getTime() / 1000),
  };
}

export default approvals;
