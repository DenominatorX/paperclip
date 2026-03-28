/**
 * Phase 5 — OAuth Route Tests (OpenAI + Google)
 * TDD: tests written before implementation.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { Hono } from "hono";

// ---------------------------------------------------------------------------
// Stubs
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;

function makeKVStub() {
  const store = new Map<string, string>();
  return {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string, _opts?: unknown) => { store.set(key, value); },
    delete: async (key: string) => { store.delete(key); },
    list: async () => ({ keys: [], list_complete: true, cursor: "" }),
    getWithMetadata: async (key: string) => ({ value: store.get(key) ?? null, metadata: null }),
    _store: store,
  };
}

type AuthRole = "owner" | "admin" | "member";

function withAuth(
  app: Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } } }>,
  role: AuthRole = "owner",
  companyId = "c1"
) {
  app.use("*", async (c, next) => {
    c.set("auth", { userId: "u1", companyId, role });
    return next();
  });
}

const COMPANY_ID = "c1";
const ENCRYPTION_KEY = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";

beforeEach(() => {
  vi.stubGlobal("crypto", {
    randomUUID: () => "test-uuid-1234",
    getRandomValues: (arr: Uint8Array) => { arr.fill(0); return arr; },
    subtle: {
      importKey: vi.fn().mockResolvedValue({ type: "secret" }),
      encrypt: vi.fn().mockResolvedValue(new ArrayBuffer(28)),
      decrypt: vi.fn().mockResolvedValue(new TextEncoder().encode("tok-test").buffer),
      digest: vi.fn().mockResolvedValue(new ArrayBuffer(32)),
    },
  });
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("OAuth routes", () => {
  describe("GET /:providerId/oauth/status", () => {
    it("returns 403 for tenant mismatch", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app, "owner", "c1");
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request("/api/companies/c2/providers/openai/oauth/status", {}, {
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(403);
    });

    it("returns supported=true for openai", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/openai/oauth/status`, {}, {
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(200);
      const body = await res.json() as Row;
      expect(body.supported).toBe(true);
      expect(body).toHaveProperty("hasRefreshToken");
      expect(body).toHaveProperty("hasAccessKey");
    });

    it("returns supported=false for non-oauth provider", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic/oauth/status`, {}, {
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(200);
      const body = await res.json() as Row;
      expect(body.supported).toBe(false);
    });
  });

  describe("GET /:providerId/oauth/authorize", () => {
    it("returns 400 for non-oauth provider", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic/oauth/authorize`, {}, {
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(400);
      const body = await res.json() as Row;
      expect(body.code).toBe("PROVIDER_NO_OAUTH");
    });

    it("returns 503 when client ID not configured", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/openai/oauth/authorize`, {}, {
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
        // CC_OPENAI_CLIENT_ID not set
      });

      expect(res.status).toBe(503);
    });

    it("redirects to provider OAuth page when configured", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string; CC_OPENAI_CLIENT_ID: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/openai/oauth/authorize`, {}, {
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
        CC_OPENAI_CLIENT_ID: "test-client-id",
      } as unknown as Record<string, unknown>);

      expect(res.status).toBe(302);
      expect(res.headers.get("location")).toContain("auth.openai.com");
    });

    it("returns 403 for tenant mismatch", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app, "owner", "c1");
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request("/api/companies/c2/providers/openai/oauth/authorize", {}, {
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(403);
    });
  });

  describe("GET /:providerId/oauth/callback", () => {
    it("returns 400 when OAuth error returned", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request(
        `/api/companies/${COMPANY_ID}/providers/openai/oauth/callback?error=access_denied`,
        {},
        { CC_KV: makeKVStub(), CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY }
      );

      expect(res.status).toBe(400);
      const body = await res.json() as Row;
      expect(body.code).toBe("OAUTH_ERROR");
    });

    it("returns 400 when state is invalid or expired", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request(
        `/api/companies/${COMPANY_ID}/providers/openai/oauth/callback?code=abc123&state=badstate`,
        {},
        { CC_KV: makeKVStub(), CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY }
      );

      expect(res.status).toBe(400);
      const body = await res.json() as Row;
      expect(body.code).toBe("OAUTH_STATE_EXPIRED");
    });
  });

  describe("POST /:providerId/oauth/refresh", () => {
    it("returns 400 for non-oauth provider", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic/oauth/refresh`, {
        method: "POST",
      }, {
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(400);
    });

    it("returns 404 when no refresh token stored", async () => {
      const { default: oauthRouter } = await import("./oauth");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", oauthRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/openai/oauth/refresh`, {
        method: "POST",
      }, {
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(404);
      const body = await res.json() as Row;
      expect(body.code).toBe("NO_REFRESH_TOKEN");
    });
  });
});
