import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { ccIssues, ccIssueCounters, ccIssueComments } from "../db/schema";
import { newId } from "../utils/ids";
import type { Env } from "../types";

const issues = new Hono<{ Bindings: Env }>();

const VALID_STATUSES = [
  "backlog", "todo", "in_progress", "in_review", "done", "blocked", "cancelled",
] as const;

const VALID_PRIORITIES = ["critical", "high", "medium", "low"] as const;

// Valid status transitions
const STATUS_TRANSITIONS: Record<string, string[]> = {
  backlog:     ["todo", "cancelled"],
  todo:        ["in_progress", "cancelled", "backlog"],
  in_progress: ["in_review", "blocked", "done", "todo"],
  in_review:   ["done", "in_progress", "blocked"],
  blocked:     ["todo", "in_progress", "cancelled"],
  done:        ["in_progress"], // allow re-open
  cancelled:   ["backlog"],
};

const createIssueSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  status: z.enum(VALID_STATUSES).default("backlog"),
  priority: z.enum(VALID_PRIORITIES).default("medium"),
  projectId: z.string().uuid().optional(),
  parentId: z.string().uuid().optional(),
  assigneeAgentId: z.string().uuid().optional(),
});

const updateIssueSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  status: z.enum(VALID_STATUSES).optional(),
  priority: z.enum(VALID_PRIORITIES).optional(),
  projectId: z.string().uuid().nullable().optional(),
  assigneeAgentId: z.string().uuid().nullable().optional(),
  comment: z.string().optional(), // optional comment body to post alongside update
});

const commentSchema = z.object({
  body: z.string().min(1),
});

// GET /api/companies/:companyId/issues
issues.get("/", async (c) => {
  const companyId = c.req.param("companyId")!;
  const { status, priority, projectId, assigneeAgentId } = c.req.query();
  const db = drizzle(c.env.CC_DB);

  let query = db
    .select()
    .from(ccIssues)
    .where(eq(ccIssues.companyId, companyId));

  const rows = await query.all();

  // Apply filters in memory (D1 doesn't support complex dynamic queries well)
  let filtered = rows;
  if (status) {
    const statuses = status.split(",");
    filtered = filtered.filter((r) => statuses.includes(r.status));
  }
  if (priority) {
    filtered = filtered.filter((r) => r.priority === priority);
  }
  if (projectId) {
    filtered = filtered.filter((r) => r.projectId === projectId);
  }
  if (assigneeAgentId) {
    filtered = filtered.filter((r) => r.assigneeAgentId === assigneeAgentId);
  }

  return c.json(filtered.map(formatIssue));
});

// GET /api/companies/:companyId/issues/:issueId
issues.get("/:issueId", async (c) => {
  const companyId = c.req.param("companyId")!; const issueId = c.req.param("issueId")!;
  const db = drizzle(c.env.CC_DB);

  const issue = await db
    .select()
    .from(ccIssues)
    .where(and(eq(ccIssues.id, issueId), eq(ccIssues.companyId, companyId)))
    .get();

  if (!issue) return c.json({ error: "NOT_FOUND" }, 404);
  return c.json(formatIssue(issue));
});

// POST /api/companies/:companyId/issues
issues.post("/", zValidator("json", createIssueSchema), async (c) => {
  const companyId = c.req.param("companyId")!;
  const auth = c.get("auth");
  const body = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  // Atomically increment issue counter via raw SQL (D1 upsert)
  await c.env.CC_DB.prepare(
    "INSERT INTO cc_issue_counters (company_id, last_number) VALUES (?, 1) ON CONFLICT(company_id) DO UPDATE SET last_number = last_number + 1"
  ).bind(companyId).run();

  const counter = await db
    .select()
    .from(ccIssueCounters)
    .where(eq(ccIssueCounters.companyId, companyId))
    .get();

  const issueNumber = counter!.lastNumber;
  const id = newId();
  const now = new Date();

  await db.insert(ccIssues).values({
    id,
    companyId,
    title: body.title,
    description: body.description ?? null,
    status: body.status,
    priority: body.priority,
    projectId: body.projectId ?? null,
    parentId: body.parentId ?? null,
    assigneeAgentId: body.assigneeAgentId ?? null,
    createdBy: auth.userId,
    issueNumber,
    startedAt: body.status === "in_progress" ? now : null,
  });

  const issue = await db.select().from(ccIssues).where(eq(ccIssues.id, id)).get();
  return c.json(formatIssue(issue!), 201);
});

// PATCH /api/companies/:companyId/issues/:issueId
issues.patch("/:issueId", zValidator("json", updateIssueSchema), async (c) => {
  const companyId = c.req.param("companyId")!; const issueId = c.req.param("issueId")!;
  const auth = c.get("auth");
  const body = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  const existing = await db
    .select()
    .from(ccIssues)
    .where(and(eq(ccIssues.id, issueId), eq(ccIssues.companyId, companyId)))
    .get();

  if (!existing) return c.json({ error: "NOT_FOUND" }, 404);

  // Validate status transition
  if (body.status && body.status !== existing.status) {
    const allowed = STATUS_TRANSITIONS[existing.status] ?? [];
    if (!allowed.includes(body.status)) {
      return c.json(
        {
          error: "VALIDATION_ERROR",
          message: `Cannot transition from ${existing.status} to ${body.status}`,
          details: { allowedTransitions: allowed },
        },
        422
      );
    }
  }

  const now = new Date();
  const updates: Partial<typeof ccIssues.$inferInsert> = { updatedAt: now };

  if (body.title !== undefined) updates.title = body.title;
  if (body.description !== undefined) updates.description = body.description;
  if (body.priority !== undefined) updates.priority = body.priority;
  if (body.projectId !== undefined) updates.projectId = body.projectId;
  if (body.assigneeAgentId !== undefined) updates.assigneeAgentId = body.assigneeAgentId;

  if (body.status !== undefined) {
    updates.status = body.status;
    if (body.status === "in_progress" && !existing.startedAt) {
      updates.startedAt = now;
    }
    if (body.status === "done" || body.status === "cancelled") {
      updates.completedAt = now;
    }
  }

  await db.update(ccIssues).set(updates).where(eq(ccIssues.id, issueId));

  // Post inline comment if provided
  if (body.comment) {
    await db.insert(ccIssueComments).values({
      id: newId(),
      companyId,
      issueId,
      authorId: auth.userId,
      body: body.comment,
    });
  }

  const issue = await db.select().from(ccIssues).where(eq(ccIssues.id, issueId)).get();
  return c.json(formatIssue(issue!));
});

// DELETE /api/companies/:companyId/issues/:issueId
issues.delete("/:issueId", async (c) => {
  const companyId = c.req.param("companyId")!; const issueId = c.req.param("issueId")!;
  const db = drizzle(c.env.CC_DB);

  const existing = await db
    .select()
    .from(ccIssues)
    .where(and(eq(ccIssues.id, issueId), eq(ccIssues.companyId, companyId)))
    .get();

  if (!existing) return c.json({ error: "NOT_FOUND" }, 404);

  await db.delete(ccIssues).where(eq(ccIssues.id, issueId));
  return c.json({ success: true });
});

// GET /api/companies/:companyId/issues/:issueId/comments
issues.get("/:issueId/comments", async (c) => {
  const companyId = c.req.param("companyId")!; const issueId = c.req.param("issueId")!;
  const db = drizzle(c.env.CC_DB);

  const issue = await db
    .select()
    .from(ccIssues)
    .where(and(eq(ccIssues.id, issueId), eq(ccIssues.companyId, companyId)))
    .get();

  if (!issue) return c.json({ error: "NOT_FOUND" }, 404);

  const comments = await db
    .select()
    .from(ccIssueComments)
    .where(eq(ccIssueComments.issueId, issueId))
    .all();

  return c.json(comments.map(formatComment));
});

// POST /api/companies/:companyId/issues/:issueId/comments
issues.post("/:issueId/comments", zValidator("json", commentSchema), async (c) => {
  const companyId = c.req.param("companyId")!; const issueId = c.req.param("issueId")!;
  const auth = c.get("auth");
  const { body } = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  const issue = await db
    .select()
    .from(ccIssues)
    .where(and(eq(ccIssues.id, issueId), eq(ccIssues.companyId, companyId)))
    .get();

  if (!issue) return c.json({ error: "NOT_FOUND" }, 404);

  const id = newId();
  await db.insert(ccIssueComments).values({
    id,
    companyId,
    issueId,
    authorId: auth.userId,
    body,
  });

  const comment = await db
    .select()
    .from(ccIssueComments)
    .where(eq(ccIssueComments.id, id))
    .get();

  return c.json(formatComment(comment!), 201);
});

function formatIssue(i: typeof ccIssues.$inferSelect) {
  return {
    id: i.id,
    companyId: i.companyId,
    projectId: i.projectId,
    parentId: i.parentId,
    issueNumber: i.issueNumber,
    title: i.title,
    description: i.description,
    status: i.status,
    priority: i.priority,
    assigneeAgentId: i.assigneeAgentId,
    createdBy: i.createdBy,
    startedAt: i.startedAt ? Math.floor(i.startedAt.getTime() / 1000) : null,
    completedAt: i.completedAt ? Math.floor(i.completedAt.getTime() / 1000) : null,
    createdAt: Math.floor(i.createdAt.getTime() / 1000),
    updatedAt: Math.floor(i.updatedAt.getTime() / 1000),
  };
}

function formatComment(c: typeof ccIssueComments.$inferSelect) {
  return {
    id: c.id,
    issueId: c.issueId,
    authorId: c.authorId,
    body: c.body,
    createdAt: Math.floor(c.createdAt.getTime() / 1000),
    updatedAt: Math.floor(c.updatedAt.getTime() / 1000),
  };
}

export default issues;
