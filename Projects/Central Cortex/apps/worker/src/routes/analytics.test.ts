/**
 * Phase 4 — Analytics & User Management Tests
 * Tests run against in-memory stubs; no real D1/KV required.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { Hono } from "hono";

// ---------------------------------------------------------------------------
// Helpers — minimal D1 stub (array-backed)
// ---------------------------------------------------------------------------

function makeD1Stub(rows: Record<string, unknown>[] = []) {
  const store: Record<string, unknown>[] = [...rows];
  // raw() returns rows as arrays of column values — drizzle uses this for
  // field-mapped queries (select({ alias: col }))
  const rawRows = () => store.map((r) => Object.values(r));
  const boundStmt = {
    all: async () => ({ results: store, success: true, meta: {} }),
    first: async () => store[0] ?? null,
    run: async () => ({ results: [], success: true, meta: {} }),
    raw: async () => rawRows(),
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
// Analytics route unit tests
// ---------------------------------------------------------------------------

describe("Analytics routes — owner-only gate", () => {
  it("should reject non-owner users with 403", async () => {
    const { default: analyticsRouter } = await import("./analytics");
    const app = new Hono<{ Variables: { auth: { userId: string; companyId: string; role: string } } }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "member" });
      return next();
    });
    app.route("/api/companies/:companyId/analytics", analyticsRouter);

    const res = await app.request("/api/companies/c1/analytics/overview");
    expect(res.status).toBe(403);
    const body = await res.json() as { error: string };
    expect(body.error).toBe("FORBIDDEN");
  });

  it("should allow owner users through", async () => {
    const { default: analyticsRouter } = await import("./analytics");
    const app = new Hono<{
      Bindings: { CC_DB: ReturnType<typeof makeD1Stub> };
      Variables: { auth: { userId: string; companyId: string; role: string } };
    }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "owner" });
      return next();
    });
    app.route("/api/companies/:companyId/analytics", analyticsRouter);

    const res = await app.request("/api/companies/c1/analytics/overview", {}, {
      CC_DB: makeD1Stub(),
    });
    expect(res.status).toBe(200);
  });
});

describe("Analytics — overview endpoint shape", () => {
  it("returns expected top-level keys", async () => {
    const { default: analyticsRouter } = await import("./analytics");
    const app = new Hono<{
      Bindings: { CC_DB: ReturnType<typeof makeD1Stub> };
      Variables: { auth: { userId: string; companyId: string; role: string } };
    }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "owner" });
      return next();
    });
    app.route("/api/companies/:companyId/analytics", analyticsRouter);

    const res = await app.request("/api/companies/c1/analytics/overview", {}, {
      CC_DB: makeD1Stub(),
    });
    const body = await res.json() as Record<string, unknown>;
    expect(body).toHaveProperty("totalIssues");
    expect(body).toHaveProperty("totalAgents");
    expect(body).toHaveProperty("totalUsers");
    expect(body).toHaveProperty("activeProjects");
    expect(body).toHaveProperty("systemHealth");
  });
});

describe("Analytics — system-health endpoint", () => {
  it("returns status + dbOk + kvOk", async () => {
    const { default: analyticsRouter } = await import("./analytics");
    const app = new Hono<{
      Bindings: { CC_DB: ReturnType<typeof makeD1Stub>; CC_KV: { get: () => Promise<null> } };
      Variables: { auth: { userId: string; companyId: string; role: string } };
    }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "owner" });
      return next();
    });
    app.route("/api/companies/:companyId/analytics", analyticsRouter);

    const res = await app.request(
      "/api/companies/c1/analytics/system-health",
      {},
      {
        CC_DB: makeD1Stub(),
        CC_KV: { get: async () => null },
      }
    );
    expect(res.status).toBe(200);
    const body = await res.json() as Record<string, unknown>;
    expect(body).toHaveProperty("status");
    expect(body).toHaveProperty("dbOk");
    expect(body).toHaveProperty("kvOk");
    expect(body).toHaveProperty("checkedAt");
  });
});

describe("Analytics — POST event recording", () => {
  it("rejects invalid event type", async () => {
    const { default: analyticsRouter } = await import("./analytics");
    const app = new Hono<{
      Bindings: { CC_DB: ReturnType<typeof makeD1Stub> };
      Variables: { auth: { userId: string; companyId: string; role: string } };
    }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "owner" });
      return next();
    });
    app.route("/api/companies/:companyId/analytics", analyticsRouter);

    const res = await app.request(
      "/api/companies/c1/analytics/events",
      { method: "POST", body: JSON.stringify({ eventType: "invalid_type" }), headers: { "Content-Type": "application/json" } },
      { CC_DB: makeD1Stub() }
    );
    expect(res.status).toBe(400);
  });

  it("accepts valid mode_run event", async () => {
    const { default: analyticsRouter } = await import("./analytics");
    const app = new Hono<{
      Bindings: { CC_DB: ReturnType<typeof makeD1Stub> };
      Variables: { auth: { userId: string; companyId: string; role: string } };
    }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "owner" });
      return next();
    });
    app.route("/api/companies/:companyId/analytics", analyticsRouter);

    const res = await app.request(
      "/api/companies/c1/analytics/events",
      {
        method: "POST",
        body: JSON.stringify({
          eventType: "mode_run",
          payload: { modeId: "high", projectId: "p1", tokenCount: 1000, costCents: 50 },
        }),
        headers: { "Content-Type": "application/json" },
      },
      { CC_DB: makeD1Stub() }
    );
    expect(res.status).toBe(201);
    const body = await res.json() as { id: string };
    expect(body).toHaveProperty("id");
  });
});

// ---------------------------------------------------------------------------
// Company-scoped user management tests
// ---------------------------------------------------------------------------

describe("Company users — list (admin/owner only)", () => {
  it("blocks member role", async () => {
    const { default: companyUsersRouter } = await import("./company-users");
    const app = new Hono<{
      Variables: { auth: { userId: string; companyId: string; role: string } };
    }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "member" });
      return next();
    });
    app.route("/api/companies/:companyId/users", companyUsersRouter);

    const res = await app.request("/api/companies/c1/users");
    expect(res.status).toBe(403);
  });

  it("allows admin to list users", async () => {
    const { default: companyUsersRouter } = await import("./company-users");
    const app = new Hono<{
      Bindings: { CC_DB: ReturnType<typeof makeD1Stub> };
      Variables: { auth: { userId: string; companyId: string; role: string } };
    }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "admin" });
      return next();
    });
    app.route("/api/companies/:companyId/users", companyUsersRouter);

    const res = await app.request("/api/companies/c1/users", {}, { CC_DB: makeD1Stub() });
    expect(res.status).toBe(200);
    const body = await res.json() as unknown[];
    expect(Array.isArray(body)).toBe(true);
  });
});

describe("Company users — create (owner only)", () => {
  it("blocks admin from creating users", async () => {
    const { default: companyUsersRouter } = await import("./company-users");
    const app = new Hono<{
      Bindings: { CC_DB: ReturnType<typeof makeD1Stub> };
      Variables: { auth: { userId: string; companyId: string; role: string } };
    }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "admin" });
      return next();
    });
    app.route("/api/companies/:companyId/users", companyUsersRouter);

    const res = await app.request(
      "/api/companies/c1/users",
      {
        method: "POST",
        body: JSON.stringify({ email: "new@test.com", password: "Password123!", role: "member" }),
        headers: { "Content-Type": "application/json" },
      },
      { CC_DB: makeD1Stub() }
    );
    expect(res.status).toBe(403);
  });

  it("validates email format", async () => {
    const { default: companyUsersRouter } = await import("./company-users");
    const app = new Hono<{
      Bindings: { CC_DB: ReturnType<typeof makeD1Stub> };
      Variables: { auth: { userId: string; companyId: string; role: string } };
    }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "owner" });
      return next();
    });
    app.route("/api/companies/:companyId/users", companyUsersRouter);

    const res = await app.request(
      "/api/companies/c1/users",
      {
        method: "POST",
        body: JSON.stringify({ email: "not-an-email", password: "Password123!", role: "member" }),
        headers: { "Content-Type": "application/json" },
      },
      { CC_DB: makeD1Stub() }
    );
    expect(res.status).toBe(400);
  });
});

describe("Company users — deactivate (owner only)", () => {
  it("prevents owner from deactivating themselves", async () => {
    const { default: companyUsersRouter } = await import("./company-users");
    const app = new Hono<{
      Bindings: { CC_DB: ReturnType<typeof makeD1Stub> };
      Variables: { auth: { userId: string; companyId: string; role: string } };
    }>();
    app.use("*", async (c, next) => {
      c.set("auth", { userId: "u1", companyId: "c1", role: "owner" });
      return next();
    });
    app.route("/api/companies/:companyId/users", companyUsersRouter);

    const res = await app.request(
      "/api/companies/c1/users/u1",
      { method: "DELETE" },
      { CC_DB: makeD1Stub([{ id: "u1", company_id: "c1", role: "owner", email: "owner@test.com" }]) }
    );
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toBe("CANNOT_DEACTIVATE_SELF");
  });
});
