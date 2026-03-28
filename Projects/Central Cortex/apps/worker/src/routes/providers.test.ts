/**
 * Phase 5 — Provider Key Routes Tests
 * TDD: tests written before implementation.
 * Tests run against in-memory stubs; no real D1/KV/Crypto required.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { Hono } from "hono";

// ---------------------------------------------------------------------------
// Helpers — minimal D1 stub
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;

function makeD1Stub(rows: Row[] = []) {
  const store: Row[] = [...rows];
  const boundStmt = {
    all: async () => ({ results: store, success: true, meta: {} }),
    first: async () => store[0] ?? null,
    run: async () => ({ results: [], success: true, meta: { changes: 1 } }),
    raw: async () => store.map((r) => Object.values(r)),
  };
  return {
    _store: store,
    prepare: (_sql: string) => ({
      bind: (..._args: unknown[]) => boundStmt,
      ...boundStmt,
    }),
    exec: async () => ({ count: 0 }),
    batch: async (stmts: unknown[]) =>
      stmts.map(() => ({ results: [], success: true, meta: {} })),
    dump: async () => new ArrayBuffer(0),
  };
}

// ---------------------------------------------------------------------------
// Minimal KV stub
// ---------------------------------------------------------------------------

function makeKVStub() {
  const store = new Map<string, string>();
  return {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => { store.set(key, value); },
    delete: async (key: string) => { store.delete(key); },
    list: async () => ({ keys: [], list_complete: true, cursor: "" }),
    getWithMetadata: async (key: string) => ({ value: store.get(key) ?? null, metadata: null }),
  };
}

// ---------------------------------------------------------------------------
// Inject auth middleware helper
// ---------------------------------------------------------------------------

type AuthRole = "owner" | "admin" | "member";

function withAuth(app: Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } } }>, role: AuthRole = "owner", companyId = "c1") {
  app.use("*", async (c, next) => {
    c.set("auth", { userId: "u1", companyId, role });
    return next();
  });
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("Provider routes", () => {
  const COMPANY_ID = "c1";
  const ENCRYPTION_KEY = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="; // 32 bytes base64

  // Mock crypto.subtle for AES ops in Workers env
  beforeEach(() => {
    vi.stubGlobal("crypto", {
      randomUUID: () => "test-uuid-1234",
      getRandomValues: (arr: Uint8Array) => {
        arr.fill(0);
        return arr;
      },
      subtle: {
        importKey: vi.fn().mockResolvedValue({ type: "secret" }),
        encrypt: vi.fn().mockResolvedValue(new ArrayBuffer(28)),
        decrypt: vi.fn().mockResolvedValue(new TextEncoder().encode("sk-test-key").buffer),
        digest: vi.fn().mockResolvedValue(new ArrayBuffer(32)),
      },
    });
  });

  // ---------------------------------------------------------------------------
  // GET /
  // ---------------------------------------------------------------------------

  describe("GET /api/companies/:companyId/providers", () => {
    it("returns empty array when no providers configured", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers`, {}, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(200);
      const body = await res.json() as unknown[];
      expect(Array.isArray(body)).toBe(true);
    });

    it("returns provider list without encrypted_key field", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const existingRow = {
        id: "p1",
        company_id: COMPANY_ID,
        provider_id: "anthropic",
        encrypted_key: "should-not-appear",
        key_preview: "sk-...abc",
        status: "active",
        last_tested_at: null,
        created_at: 0,
        updated_at: 0,
      };

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers`, {}, {
        CC_DB: makeD1Stub([existingRow]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(200);
      const body = await res.json() as Row[];
      expect(body[0]).not.toHaveProperty("encryptedKey");
      expect(body[0]).not.toHaveProperty("encrypted_key");
      expect(body[0]).toHaveProperty("keyPreview");
    });

    it("rejects cross-tenant access (companyId mismatch)", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      // Auth says c1 but route uses c2
      withAuth(app, "owner", "c1");
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request("/api/companies/c2/providers", {}, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(403);
      const body = await res.json() as { error: string };
      expect(body.error).toBe("FORBIDDEN");
    });
  });

  // ---------------------------------------------------------------------------
  // PUT /:providerId
  // ---------------------------------------------------------------------------

  describe("PUT /api/companies/:companyId/providers/:providerId", () => {
    it("rejects missing apiKey body", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(400);
    });

    it("rejects cross-tenant access on PUT", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app, "owner", "c1");
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request("/api/companies/c2/providers/anthropic", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: "sk-test" }),
      }, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(403);
    });

    it("creates a new provider row and returns sanitized response", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: "sk-ant-api03-testkey" }),
      }, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(200);
      const body = await res.json() as Row;
      expect(body).toHaveProperty("providerId", "anthropic");
      expect(body).not.toHaveProperty("encryptedKey");
      expect(body).not.toHaveProperty("encrypted_key");
    });
  });

  // ---------------------------------------------------------------------------
  // DELETE /:providerId
  // ---------------------------------------------------------------------------

  describe("DELETE /api/companies/:companyId/providers/:providerId", () => {
    it("returns 404 when provider not found", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/openai`, {
        method: "DELETE",
      }, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(404);
    });

    it("rejects cross-tenant access on DELETE", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app, "owner", "c1");
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request("/api/companies/c2/providers/openai", {
        method: "DELETE",
      }, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(403);
    });
  });

  // ---------------------------------------------------------------------------
  // POST /:providerId/test
  // ---------------------------------------------------------------------------

  describe("POST /api/companies/:companyId/providers/:providerId/test", () => {
    it("returns 404 when no key configured", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic/test`, {
        method: "POST",
      }, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(404);
    });

    it("rejects cross-tenant access on test", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app, "owner", "c1");
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request("/api/companies/c2/providers/anthropic/test", {
        method: "POST",
      }, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(403);
    });
  });

  // ---------------------------------------------------------------------------
  // POST /:providerId/keys — KV-backed key storage
  // ---------------------------------------------------------------------------

  describe("POST /api/companies/:companyId/providers/:providerId/keys", () => {
    it("rejects missing apiKey body", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic/keys`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(400);
    });

    it("rejects cross-tenant access", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app, "owner", "c1");
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request("/api/companies/c2/providers/anthropic/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: "sk-test" }),
      }, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(403);
    });

    it("stores encrypted key in KV and returns sanitized response", async () => {
      const { default: providersRouter } = await import("./providers");
      const kv = makeKVStub();
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic/keys`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: "sk-ant-api03-testkey" }),
      }, {
        CC_DB: makeD1Stub([]),
        CC_KV: kv,
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(200);
      const body = await res.json() as Row;
      expect(body).toHaveProperty("providerId", "anthropic");
      expect(body).toHaveProperty("keyPreview");
      expect(body).not.toHaveProperty("encryptedKey");
      expect(body).not.toHaveProperty("encrypted_key");
      // Verify KV was written
      const stored = await kv.get(`cc:providerkey:${COMPANY_ID}:anthropic`);
      expect(stored).not.toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  // GET /:providerId/health — connectivity check
  // ---------------------------------------------------------------------------

  describe("GET /api/companies/:companyId/providers/:providerId/health", () => {
    it("returns 404 when no key in KV", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic/health`, {}, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(404);
    });

    it("returns 403 for tenant mismatch", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app, "owner", "c1");
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request("/api/companies/c2/providers/anthropic/health", {}, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(403);
    });

    it("returns { healthy, responseTimeMs, error } shape when key present", async () => {
      const { default: providersRouter } = await import("./providers");
      // Pre-seed KV with an encrypted key
      const kv = makeKVStub();
      await kv.put(`cc:providerkey:${COMPANY_ID}:anthropic`, "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");

      // Mock fetch to simulate provider response
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({}) }));

      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic/health`, {}, {
        CC_DB: makeD1Stub([]),
        CC_KV: kv,
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(200);
      const body = await res.json() as Row;
      expect(body).toHaveProperty("healthy");
      expect(body).toHaveProperty("responseTimeMs");
      expect(body).toHaveProperty("error");

      vi.restoreAllMocks();
    });
  });

  // ---------------------------------------------------------------------------
  // GET /:providerId/models — model list
  // ---------------------------------------------------------------------------

  describe("GET /api/companies/:companyId/providers/:providerId/models", () => {
    it("returns 404 when no key in KV", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic/models`, {}, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(404);
    });

    it("returns 403 for tenant mismatch", async () => {
      const { default: providersRouter } = await import("./providers");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app, "owner", "c1");
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request("/api/companies/c2/providers/anthropic/models", {}, {
        CC_DB: makeD1Stub([]),
        CC_KV: makeKVStub(),
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(403);
    });

    it("returns { models: [] } array shape when key present", async () => {
      const { default: providersRouter } = await import("./providers");
      const kv = makeKVStub();
      await kv.put(`cc:providerkey:${COMPANY_ID}:anthropic`, "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");

      // Mock fetch to return a model list
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ data: [{ id: "claude-opus-4-6" }, { id: "claude-sonnet-4-6" }] }),
      }));

      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: ReturnType<typeof makeKVStub>; CC_KV_ENCRYPTION_KEY: string } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/providers", providersRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/providers/anthropic/models`, {}, {
        CC_DB: makeD1Stub([]),
        CC_KV: kv,
        CC_KV_ENCRYPTION_KEY: ENCRYPTION_KEY,
      });

      expect(res.status).toBe(200);
      const body = await res.json() as { models: unknown[] };
      expect(Array.isArray(body.models)).toBe(true);

      vi.restoreAllMocks();
    });
  });
});
