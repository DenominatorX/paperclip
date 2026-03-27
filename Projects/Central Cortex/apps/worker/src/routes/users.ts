import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { users } from "../db/schema";
import type { Env } from "../types";

const usersRouter = new Hono<{ Bindings: Env }>();

usersRouter.get("/me", async (c) => {
  const auth = c.get("auth");
  const db = drizzle(c.env.CC_DB);

  const user = await db
    .select()
    .from(users)
    .where(eq(users.id, auth.userId))
    .get();

  if (!user) return c.json({ error: "NOT_FOUND" }, 404);

  return c.json({
    id: user.id,
    companyId: user.companyId,
    email: user.email,
    role: user.role,
    displayName: user.displayName,
    forcePasswordChange: user.forcePasswordChange,
    lastLoginAt: user.lastLoginAt ? Math.floor(user.lastLoginAt.getTime() / 1000) : null,
    createdAt: Math.floor(user.createdAt.getTime() / 1000),
  });
});

export default usersRouter;
