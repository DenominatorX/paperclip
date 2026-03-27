import type { D1Database, KVNamespace } from "@cloudflare/workers-types";

// ---------------------------------------------------------------------------
// Cloudflare Workers Bindings
// ---------------------------------------------------------------------------

export interface Env {
  CC_DB: D1Database;
  CC_KV: KVNamespace;
  CC_JWT_SECRET: string;
  CC_KV_ENCRYPTION_KEY: string;
  ENVIRONMENT: string;
}

// ---------------------------------------------------------------------------
// Auth Context (injected by auth middleware into Hono context)
// ---------------------------------------------------------------------------

export interface AuthContext {
  userId: string;
  companyId: string;
  role: "owner" | "admin" | "member";
  forcePasswordChange: boolean;
}

// ---------------------------------------------------------------------------
// JWT Claims
// ---------------------------------------------------------------------------

export interface JWTClaims {
  sub: string;        // userId
  cid: string;        // companyId
  role: "owner" | "admin" | "member";
  fpc: boolean;       // forcePasswordChange
  iat: number;
  exp: number;
}

// ---------------------------------------------------------------------------
// Standard error response shape
// ---------------------------------------------------------------------------

export interface ErrorResponse {
  error: string;
  message?: string;
  details?: Record<string, unknown>;
}
