/**
 * Phase 3 — DX-Framework Route Tests
 * TDD: tests written before implementation.
 * Covers: worker-packet CRUD, phase model allowlist enforcement, fallback chain.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { Hono } from "hono";

// ---------------------------------------------------------------------------
// Stubs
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

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("DX Framework routes", () => {
  describe("GET /dx/worker-packets/:packetId", () => {
    it("returns 403 for tenant mismatch", async () => {
      const { default: dxRouter } = await import("./dx");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub> } }>();
      withAuth(app, "owner", "c1");
      app.route("/api/companies/:companyId/dx", dxRouter);

      const res = await app.request("/api/companies/c2/dx/worker-packets/pkt1", {}, {
        CC_DB: makeD1Stub([]),
      });

      expect(res.status).toBe(403);
    });

    it("returns 404 when packet not found", async () => {
      const { default: dxRouter } = await import("./dx");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub> } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/dx", dxRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/dx/worker-packets/pkt-nonexistent`, {}, {
        CC_DB: makeD1Stub([]),
      });

      expect(res.status).toBe(404);
    });
  });

  describe("POST /dx/worker-packets", () => {
    it("returns 400 for missing required fields", async () => {
      const { default: dxRouter } = await import("./dx");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub> } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/dx", dxRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/dx/worker-packets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phaseId: "ph1" }),
      }, {
        CC_DB: makeD1Stub([]),
      });

      expect(res.status).toBe(400);
    });

    it("creates a worker packet and returns 201", async () => {
      const { default: dxRouter } = await import("./dx");
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub> } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/dx", dxRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/dx/worker-packets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phaseId: "ph1",
          assignedAgentId: "agent1",
          objective: "Build the thing",
          allowedModels: ["claude-opus-4-6"],
          definitionOfDone: "Tests green",
        }),
      }, {
        CC_DB: makeD1Stub([]),
      });

      expect(res.status).toBe(201);
      const body = await res.json() as Row;
      expect(body).toHaveProperty("id");
      expect(body.status).toBe("queued");
    });
  });

  describe("POST /dx/worker-packets/:packetId/start — model allowlist enforcement", () => {
    it("returns 403 when model not in allowlist", async () => {
      const { default: dxRouter } = await import("./dx");
      const packet: Row = {
        id: "pkt1",
        company_id: COMPANY_ID,
        status: "queued",
        assigned_agent_id: "agent1",
        allowed_models: JSON.stringify(["claude-opus-4-6"]),
      };
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub> } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/dx", dxRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/dx/worker-packets/pkt1/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId: "agent1", modelId: "gpt-4o" }),
      }, {
        CC_DB: makeD1Stub([packet]),
      });

      expect(res.status).toBe(403);
      const body = await res.json() as Row;
      expect(body.code).toBe("ALLOWLIST_VIOLATION");
    });

    it("returns 403 when agent ID mismatch", async () => {
      const { default: dxRouter } = await import("./dx");
      const packet: Row = {
        id: "pkt1",
        company_id: COMPANY_ID,
        status: "queued",
        assigned_agent_id: "agent1",
        allowed_models: JSON.stringify(["claude-opus-4-6"]),
      };
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub> } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/dx", dxRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/dx/worker-packets/pkt1/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId: "wrong-agent", modelId: "claude-opus-4-6" }),
      }, {
        CC_DB: makeD1Stub([packet]),
      });

      expect(res.status).toBe(403);
      const body = await res.json() as Row;
      expect(body.code).toBe("AGENT_ID_MISMATCH");
    });

    it("succeeds when model is in allowlist and agent matches", async () => {
      const { default: dxRouter } = await import("./dx");
      const packet: Row = {
        id: "pkt1",
        company_id: COMPANY_ID,
        status: "queued",
        assigned_agent_id: "agent1",
        allowed_models: JSON.stringify(["claude-opus-4-6", "claude-sonnet-4-6"]),
      };
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub> } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/dx", dxRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/dx/worker-packets/pkt1/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId: "agent1", modelId: "claude-sonnet-4-6" }),
      }, {
        CC_DB: makeD1Stub([packet]),
      });

      expect(res.status).toBe(200);
      const body = await res.json() as Row;
      expect(body.status).toBe("in_progress");
    });

    it("returns 409 when packet already started", async () => {
      const { default: dxRouter } = await import("./dx");
      const packet: Row = {
        id: "pkt1",
        company_id: COMPANY_ID,
        status: "in_progress",
        assigned_agent_id: "agent1",
        allowed_models: JSON.stringify(["claude-opus-4-6"]),
      };
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub> } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/dx", dxRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/dx/worker-packets/pkt1/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentId: "agent1", modelId: "claude-opus-4-6" }),
      }, {
        CC_DB: makeD1Stub([packet]),
      });

      expect(res.status).toBe(409);
    });
  });

  describe("POST /dx/phases/:phaseId/validate-model", () => {
    it("returns 403 for disallowed model", async () => {
      const { default: dxRouter } = await import("./dx");
      const phase: Row = {
        id: "phase1",
        company_id: COMPANY_ID,
        allowed_models: JSON.stringify(["claude-opus-4-6"]),
      };
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub> } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/dx", dxRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/dx/phases/phase1/validate-model`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelId: "gpt-4o" }),
      }, {
        CC_DB: makeD1Stub([phase]),
      });

      expect(res.status).toBe(403);
      const body = await res.json() as Row;
      expect(body.allowed).toBe(false);
      expect(body.code).toBe("ALLOWLIST_VIOLATION");
    });

    it("returns 200 for allowed model", async () => {
      const { default: dxRouter } = await import("./dx");
      const phase: Row = {
        id: "phase1",
        company_id: COMPANY_ID,
        allowed_models: JSON.stringify(["claude-opus-4-6", "claude-sonnet-4-6"]),
      };
      const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: AuthRole } }; Bindings: { CC_DB: ReturnType<typeof makeD1Stub> } }>();
      withAuth(app);
      app.route("/api/companies/:companyId/dx", dxRouter);

      const res = await app.request(`/api/companies/${COMPANY_ID}/dx/phases/phase1/validate-model`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelId: "claude-sonnet-4-6" }),
      }, {
        CC_DB: makeD1Stub([phase]),
      });

      expect(res.status).toBe(200);
      const body = await res.json() as Row;
      expect(body.allowed).toBe(true);
    });
  });
});
