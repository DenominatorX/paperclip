import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { ccProjects } from "../db/schema";
import { newId } from "../utils/ids";
import type { Env } from "../types";

const projects = new Hono<{ Bindings: Env }>();

const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  status: z.enum(["active", "archived", "completed"]).default("active"),
});

const updateProjectSchema = createProjectSchema.partial();

// GET /api/companies/:companyId/projects
projects.get("/", async (c) => {
  const companyId = c.req.param("companyId")!;
  const db = drizzle(c.env.CC_DB);

  const rows = await db
    .select()
    .from(ccProjects)
    .where(eq(ccProjects.companyId, companyId))
    .all();

  return c.json(rows.map(formatProject));
});

// GET /api/companies/:companyId/projects/:projectId
projects.get("/:projectId", async (c) => {
  const companyId = c.req.param("companyId")!; const projectId = c.req.param("projectId")!;
  const db = drizzle(c.env.CC_DB);

  const project = await db
    .select()
    .from(ccProjects)
    .where(and(eq(ccProjects.id, projectId), eq(ccProjects.companyId, companyId)))
    .get();

  if (!project) return c.json({ error: "NOT_FOUND" }, 404);
  return c.json(formatProject(project));
});

// POST /api/companies/:companyId/projects
projects.post("/", zValidator("json", createProjectSchema), async (c) => {
  const companyId = c.req.param("companyId")!;
  const auth = c.get("auth");
  const body = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  const id = newId();
  await db.insert(ccProjects).values({
    id,
    companyId,
    name: body.name,
    description: body.description ?? null,
    status: body.status,
    createdBy: auth.userId,
  });

  const project = await db.select().from(ccProjects).where(eq(ccProjects.id, id)).get();
  return c.json(formatProject(project!), 201);
});

// PATCH /api/companies/:companyId/projects/:projectId
projects.patch("/:projectId", zValidator("json", updateProjectSchema), async (c) => {
  const companyId = c.req.param("companyId")!; const projectId = c.req.param("projectId")!;
  const body = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  const existing = await db
    .select()
    .from(ccProjects)
    .where(and(eq(ccProjects.id, projectId), eq(ccProjects.companyId, companyId)))
    .get();

  if (!existing) return c.json({ error: "NOT_FOUND" }, 404);

  const updates: Partial<typeof ccProjects.$inferInsert> = { updatedAt: new Date() };
  if (body.name !== undefined) updates.name = body.name;
  if (body.description !== undefined) updates.description = body.description;
  if (body.status !== undefined) updates.status = body.status;

  await db.update(ccProjects).set(updates).where(eq(ccProjects.id, projectId));

  const project = await db.select().from(ccProjects).where(eq(ccProjects.id, projectId)).get();
  return c.json(formatProject(project!));
});

// DELETE /api/companies/:companyId/projects/:projectId
projects.delete("/:projectId", async (c) => {
  const companyId = c.req.param("companyId")!; const projectId = c.req.param("projectId")!;
  const db = drizzle(c.env.CC_DB);

  const existing = await db
    .select()
    .from(ccProjects)
    .where(and(eq(ccProjects.id, projectId), eq(ccProjects.companyId, companyId)))
    .get();

  if (!existing) return c.json({ error: "NOT_FOUND" }, 404);

  await db.delete(ccProjects).where(eq(ccProjects.id, projectId));
  return c.json({ success: true });
});

function formatProject(p: typeof ccProjects.$inferSelect) {
  return {
    id: p.id,
    companyId: p.companyId,
    name: p.name,
    description: p.description,
    status: p.status,
    createdBy: p.createdBy,
    createdAt: Math.floor(p.createdAt.getTime() / 1000),
    updatedAt: Math.floor(p.updatedAt.getTime() / 1000),
  };
}

export default projects;
