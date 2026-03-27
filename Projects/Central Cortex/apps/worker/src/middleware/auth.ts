import { createMiddleware } from "hono/factory";
import { jwtVerify, SignJWT } from "jose";
import type { Env, AuthContext, JWTClaims } from "../types";

declare module "hono" {
  interface ContextVariableMap {
    auth: AuthContext;
  }
}

/** Verify JWT and inject auth context. Blocks all routes except /api/health and /api/auth/* */
export const authMiddleware = createMiddleware<{ Bindings: Env }>(
  async (c, next) => {
    const path = new URL(c.req.url).pathname;
    // Public routes — skip auth
    if (path === "/api/health" || path.startsWith("/api/auth/")) {
      return next();
    }

    const authHeader = c.req.header("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return c.json({ error: "UNAUTHORIZED", message: "Missing access token" }, 401);
    }

    const token = authHeader.slice(7);
    try {
      const secret = new TextEncoder().encode(c.env.CC_JWT_SECRET);
      const { payload } = await jwtVerify(token, secret);
      const claims = payload as unknown as JWTClaims;

      // Enforce forcePasswordChange — only allow change-password and setup endpoints
      if (
        claims.fpc &&
        path !== "/api/auth/change-password" &&
        !path.startsWith("/api/setup/")
      ) {
        return c.json({ error: "PASSWORD_CHANGE_REQUIRED" }, 403);
      }

      // Validate companyId in URL path matches token
      const urlCompanyId = c.req.param("companyId");
      if (urlCompanyId && urlCompanyId !== claims.cid) {
        return c.json({ error: "FORBIDDEN", message: "Company ID mismatch" }, 403);
      }

      c.set("auth", {
        userId: claims.sub,
        companyId: claims.cid,
        role: claims.role,
        forcePasswordChange: claims.fpc,
      });

      return next();
    } catch {
      return c.json({ error: "UNAUTHORIZED", message: "Invalid or expired token" }, 401);
    }
  }
);

/** Issue a signed JWT access token (15 min TTL) */
export async function issueAccessToken(
  jwtSecret: string,
  claims: Omit<JWTClaims, "iat" | "exp">
): Promise<string> {
  const secret = new TextEncoder().encode(jwtSecret);
  return new SignJWT({
    cid: claims.cid,
    role: claims.role,
    fpc: claims.fpc,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(secret);
}

/** Require minimum role: owner > admin > member */
export function requireRole(minRole: "owner" | "admin" | "member") {
  const hierarchy = { owner: 3, admin: 2, member: 1 };
  return createMiddleware<{ Bindings: Env }>(async (c, next) => {
    const auth = c.get("auth");
    if (!auth) return c.json({ error: "UNAUTHORIZED" }, 401);
    if (hierarchy[auth.role] < hierarchy[minRole]) {
      return c.json({ error: "FORBIDDEN" }, 403);
    }
    return next();
  });
}
