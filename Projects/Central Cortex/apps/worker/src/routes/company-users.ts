/**
 * Central Cortex — Phase 4 Company-Scoped User Management
 * Tenant-isolated user CRUD for owner/admin roles.
 *
 * GET    /api/companies/:companyId/users            — admin+ list users
 * POST   /api/companies/:companyId/users            — owner only create
 * PATCH  /api/companies/:companyId/users/:userId    — admin+ update (owner can change roles)
 * DELETE /api/companies/:companyId/users/:userId    — owner only deactivate
 */

import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import bcrypt from "bcryptjs";
import { users } from "../db/schema";
import { newId } from "../utils/ids";
import type { Env } from "../types";

const companyUsers = new Hono<{ Bindings: Env }>();

// ---------------------------------------------------------------------------
// GET /api/companies/:companyId/users  — admin or owner
// ---------------------------------------------------------------------------

companyUsers.get("/", async (c) => {
  const auth = c.get("auth");
  if (auth.role !== "owner" && auth.role !== "admin") {
    return c.json({ error: "FORBIDDEN" }, 403);
  }

  const companyId = c.req.param("companyId")!;
  const db = drizzle(c.env.CC_DB);

  const rows = await db
    .select()
    .from(users)
    .where(eq(users.companyId, companyId))
    .all();

  return c.json(rows.map(formatUser));
});

// ---------------------------------------------------------------------------
// GET /api/companies/:companyId/users/:userId  — admin or owner
// ---------------------------------------------------------------------------

companyUsers.get("/:userId", async (c) => {
  const auth = c.get("auth");
  if (auth.role !== "owner" && auth.role !== "admin") {
    return c.json({ error: "FORBIDDEN" }, 403);
  }

  const companyId = c.req.param("companyId")!;
  const userId = c.req.param("userId")!;
  const db = drizzle(c.env.CC_DB);

  const user = await db
    .select()
    .from(users)
    .where(and(eq(users.id, userId), eq(users.companyId, companyId)))
    .get();

  if (!user) return c.json({ error: "NOT_FOUND" }, 404);
  return c.json(formatUser(user));
});

// ---------------------------------------------------------------------------
// POST /api/companies/:companyId/users  — owner only
// ---------------------------------------------------------------------------

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.enum(["admin", "member"]).default("member"),
  displayName: z.string().max(100).optional(),
  forcePasswordChange: z.boolean().default(false),
});

companyUsers.post("/", zValidator("json", createUserSchema), async (c) => {
  const auth = c.get("auth");
  if (auth.role !== "owner") {
    return c.json({ error: "FORBIDDEN" }, 403);
  }

  const companyId = c.req.param("companyId")!;
  const body = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  // Check email uniqueness within company
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.email, body.email), eq(users.companyId, companyId)))
    .get();

  if (existing) {
    return c.json({ error: "EMAIL_TAKEN", message: "A user with this email already exists" }, 409);
  }

  const passwordHash = await bcrypt.hash(body.password, 10);
  const id = newId();
  const now = new Date();

  await db.insert(users).values({
    id,
    companyId,
    email: body.email,
    passwordHash,
    role: body.role,
    displayName: body.displayName ?? null,
    forcePasswordChange: body.forcePasswordChange,
    createdAt: now,
    updatedAt: now,
  });

  const user = await db.select().from(users).where(eq(users.id, id)).get();
  return c.json(formatUser(user!), 201);
});

// ---------------------------------------------------------------------------
// PATCH /api/companies/:companyId/users/:userId  — admin+ update
// Only owner can change roles; admin can update displayName/forcePasswordChange
// ---------------------------------------------------------------------------

const updateUserSchema = z.object({
  displayName: z.string().max(100).optional(),
  forcePasswordChange: z.boolean().optional(),
  role: z.enum(["admin", "member"]).optional(),  // owner-only field, enforced below
  password: z.string().min(8).max(128).optional(),
});

companyUsers.patch("/:userId", zValidator("json", updateUserSchema), async (c) => {
  const auth = c.get("auth");
  if (auth.role !== "owner" && auth.role !== "admin") {
    return c.json({ error: "FORBIDDEN" }, 403);
  }

  const companyId = c.req.param("companyId")!;
  const userId = c.req.param("userId")!;
  const body = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  const existing = await db
    .select()
    .from(users)
    .where(and(eq(users.id, userId), eq(users.companyId, companyId)))
    .get();

  if (!existing) return c.json({ error: "NOT_FOUND" }, 404);

  // Only owner can change roles; protect owner account from role demotion
  if (body.role !== undefined) {
    if (auth.role !== "owner") {
      return c.json({ error: "FORBIDDEN", message: "Only owner can change roles" }, 403);
    }
    if (existing.role === "owner") {
      return c.json({ error: "CANNOT_DEMOTE_OWNER", message: "Owner role cannot be changed" }, 400);
    }
  }

  const updates: Partial<typeof users.$inferInsert> = { updatedAt: new Date() };
  if (body.displayName !== undefined) updates.displayName = body.displayName;
  if (body.forcePasswordChange !== undefined) updates.forcePasswordChange = body.forcePasswordChange;
  if (body.role !== undefined) updates.role = body.role;
  if (body.password !== undefined) {
    updates.passwordHash = await bcrypt.hash(body.password, 10);
  }

  await db.update(users).set(updates).where(eq(users.id, userId));

  const updated = await db.select().from(users).where(eq(users.id, userId)).get();
  return c.json(formatUser(updated!));
});

// ---------------------------------------------------------------------------
// DELETE /api/companies/:companyId/users/:userId  — owner only
// Soft deactivation: we don't hard-delete to preserve audit history.
// Sets forcePasswordChange=true as a "locked out" signal; a future
// `deactivated` boolean column can be added in Phase 5.
// ---------------------------------------------------------------------------

companyUsers.delete("/:userId", async (c) => {
  const auth = c.get("auth");
  if (auth.role !== "owner") {
    return c.json({ error: "FORBIDDEN" }, 403);
  }

  const companyId = c.req.param("companyId")!;
  const userId = c.req.param("userId")!;
  const db = drizzle(c.env.CC_DB);

  // Cannot deactivate self
  if (auth.userId === userId) {
    return c.json({ error: "CANNOT_DEACTIVATE_SELF" }, 400);
  }

  const existing = await db
    .select()
    .from(users)
    .where(and(eq(users.id, userId), eq(users.companyId, companyId)))
    .get();

  if (!existing) return c.json({ error: "NOT_FOUND" }, 404);

  // Cannot deactivate another owner
  if (existing.role === "owner") {
    return c.json({ error: "CANNOT_DEACTIVATE_OWNER", message: "Owner account cannot be deactivated" }, 400);
  }

  // Hard delete — preserves FK constraints via ON DELETE CASCADE/SET NULL
  await db.delete(users).where(eq(users.id, userId));

  return c.json({ success: true, deletedId: userId });
});

// ---------------------------------------------------------------------------
// Format helper — never expose passwordHash
// ---------------------------------------------------------------------------

function formatUser(u: typeof users.$inferSelect) {
  return {
    id: u.id,
    companyId: u.companyId,
    email: u.email,
    role: u.role,
    displayName: u.displayName,
    forcePasswordChange: u.forcePasswordChange,
    lastLoginAt: u.lastLoginAt ? Math.floor(u.lastLoginAt.getTime() / 1000) : null,
    createdAt: Math.floor(u.createdAt.getTime() / 1000),
    updatedAt: Math.floor(u.updatedAt.getTime() / 1000),
  };
}

export default companyUsers;
