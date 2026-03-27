import { Hono } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import bcrypt from "bcryptjs";
import { jwtVerify } from "jose";
import { users, refreshTokens } from "../db/schema";
import { issueAccessToken } from "../middleware/auth";
import { sha256, randomToken } from "../utils/crypto";
import { newId } from "../utils/ids";
import type { Env, JWTClaims } from "../types";

const auth = new Hono<{ Bindings: Env }>();

const REFRESH_TTL_SECS = 30 * 24 * 60 * 60; // 30 days

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(8)
    .regex(/[A-Z]/, "1 uppercase required")
    .regex(/[0-9]/, "1 number required"),
});

auth.post("/login", zValidator("json", loginSchema), async (c) => {
  const { email, password } = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  const user = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .get();

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return c.json({ error: "INVALID_CREDENTIALS" }, 401);
  }

  // Issue tokens
  const accessToken = await issueAccessToken(c.env.CC_JWT_SECRET, {
    sub: user.id,
    cid: user.companyId,
    role: user.role,
    fpc: user.forcePasswordChange,
  });

  // Refresh token — random opaque token, stored as SHA-256 hash
  const rawRefreshToken = randomToken(32);
  const tokenHash = await sha256(rawRefreshToken);
  const expiresAt = new Date(Date.now() + REFRESH_TTL_SECS * 1000);

  await db.insert(refreshTokens).values({
    id: newId(),
    companyId: user.companyId,
    userId: user.id,
    tokenHash,
    expiresAt,
    userAgent: c.req.header("user-agent") ?? null,
    ipAddress: c.req.header("cf-connecting-ip") ?? null,
  });

  // Update lastLoginAt
  await db
    .update(users)
    .set({ lastLoginAt: new Date() })
    .where(eq(users.id, user.id));

  setCookie(c, "cc_refresh", rawRefreshToken, {
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
    path: "/api/auth",
    maxAge: REFRESH_TTL_SECS,
  });

  return c.json({
    accessToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      displayName: user.displayName,
      forcePasswordChange: user.forcePasswordChange,
    },
  });
});

auth.post("/refresh", async (c) => {
  const rawToken = getCookie(c, "cc_refresh");
  if (!rawToken) {
    return c.json({ error: "INVALID_REFRESH_TOKEN" }, 401);
  }

  const db = drizzle(c.env.CC_DB);
  const tokenHash = await sha256(rawToken);
  const now = new Date();

  const stored = await db
    .select()
    .from(refreshTokens)
    .where(eq(refreshTokens.tokenHash, tokenHash))
    .get();

  if (!stored) {
    return c.json({ error: "INVALID_REFRESH_TOKEN" }, 401);
  }

  // Reuse detection — already revoked
  if (stored.revokedAt !== null) {
    // Revoke all tokens for this user (compromise assumed)
    await db
      .update(refreshTokens)
      .set({ revokedAt: now })
      .where(eq(refreshTokens.userId, stored.userId));
    return c.json({ error: "TOKEN_REUSE_DETECTED" }, 401);
  }

  if (stored.expiresAt < now) {
    return c.json({ error: "INVALID_REFRESH_TOKEN" }, 401);
  }

  // Revoke old token
  await db
    .update(refreshTokens)
    .set({ revokedAt: now })
    .where(eq(refreshTokens.id, stored.id));

  // Load user
  const user = await db.select().from(users).where(eq(users.id, stored.userId)).get();
  if (!user) return c.json({ error: "INVALID_REFRESH_TOKEN" }, 401);

  // Issue new pair
  const accessToken = await issueAccessToken(c.env.CC_JWT_SECRET, {
    sub: user.id,
    cid: user.companyId,
    role: user.role,
    fpc: user.forcePasswordChange,
  });

  const newRawToken = randomToken(32);
  const newHash = await sha256(newRawToken);
  const expiresAt = new Date(Date.now() + REFRESH_TTL_SECS * 1000);

  await db.insert(refreshTokens).values({
    id: newId(),
    companyId: user.companyId,
    userId: user.id,
    tokenHash: newHash,
    expiresAt,
    userAgent: stored.userAgent,
    ipAddress: stored.ipAddress,
  });

  setCookie(c, "cc_refresh", newRawToken, {
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
    path: "/api/auth",
    maxAge: REFRESH_TTL_SECS,
  });

  return c.json({ accessToken });
});

auth.post(
  "/change-password",
  zValidator("json", changePasswordSchema),
  async (c) => {
    // change-password is under /api/auth/ so authMiddleware skips it.
    // We verify the JWT manually here (accepting fpc=true tokens).
    const authHeader = c.req.header("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return c.json({ error: "UNAUTHORIZED" }, 401);
    }
    const token = authHeader.slice(7);
    let userId: string;
    try {
      const secret = new TextEncoder().encode(c.env.CC_JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);
      userId = (payload as unknown as JWTClaims).sub;
    } catch {
      return c.json({ error: "UNAUTHORIZED" }, 401);
    }

    const { currentPassword, newPassword } = c.req.valid("json");
    const db = drizzle(c.env.CC_DB);

    const user = await db.select().from(users).where(eq(users.id, userId)).get();
    if (!user) return c.json({ error: "UNAUTHORIZED" }, 401);

    if (!bcrypt.compareSync(currentPassword, user.passwordHash)) {
      return c.json({ error: "CURRENT_PASSWORD_INCORRECT" }, 401);
    }

    const newHash = bcrypt.hashSync(newPassword, 12);
    await db
      .update(users)
      .set({ passwordHash: newHash, forcePasswordChange: false })
      .where(eq(users.id, user.id));

    return c.json({ success: true });
  }
);

auth.post("/logout", async (c) => {
  const rawToken = getCookie(c, "cc_refresh");
  if (rawToken) {
    const db = drizzle(c.env.CC_DB);
    const tokenHash = await sha256(rawToken);
    await db
      .update(refreshTokens)
      .set({ revokedAt: new Date() })
      .where(and(eq(refreshTokens.tokenHash, tokenHash)));
  }
  deleteCookie(c, "cc_refresh", { path: "/api/auth" });
  return c.json({ success: true });
});

export default auth;
