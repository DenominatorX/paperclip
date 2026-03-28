/**
 * Phase 3 — DX-Framework Routes
 *
 * Worker packets: atomic units of work with model allowlist enforcement.
 *
 * GET    /api/companies/:companyId/dx/worker-packets/:packetId
 * POST   /api/companies/:companyId/dx/worker-packets
 * POST   /api/companies/:companyId/dx/worker-packets/:packetId/start
 * PATCH  /api/companies/:companyId/dx/worker-packets/:packetId
 *
 * Phase router: validate model against phase allowlist before execution.
 * POST   /api/companies/:companyId/dx/phases/:phaseId/validate-model
 * POST   /api/companies/:companyId/dx/phases/:phaseId/execute-with-fallback
 *
 * NOTE: worker_packets and dx_phases are not in the Drizzle schema — they are
 * queried directly via the D1 binding using raw prepare/bind/first calls.
 */

import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import type { Env } from "../types";
import { newId } from "../utils/ids";
import { assertModelAllowed, tryWithFallback, AllModelsFailedError } from "../utils/fallback";

const dx = new Hono<{ Bindings: Env }>();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function assertTenant(authCompanyId: string, routeCompanyId: string): boolean {
  return authCompanyId === routeCompanyId;
}

type WorkerPacketRow = {
  id: string;
  company_id: string;
  phase_id: string;
  assigned_agent_id: string;
  objective: string;
  allowed_models: string; // JSON string[]
  definition_of_done: string;
  inputs: string | null;
  constraints: string | null;
  output_schema: string | null;
  next_handoff: string | null;
  status: string;
  output: string | null;
  started_at: number | null;
  completed_at: number | null;
  created_at: number;
  updated_at: number;
};

type DxPhaseRow = {
  id: string;
  company_id: string;
  pipeline_id: string;
  phase_index: number;
  name: string;
  allowed_models: string | null; // JSON string[]
  assigned_agent_role: string | null;
  status: string;
};

// ---------------------------------------------------------------------------
// GET /worker-packets/:packetId — fetch worker packet
// ---------------------------------------------------------------------------

dx.get("/worker-packets/:packetId", async (c) => {
  const companyId = c.req.param("companyId")!;
  const packetId = c.req.param("packetId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const row = await c.env.CC_DB
    .prepare("SELECT * FROM worker_packets WHERE id = ? AND company_id = ?")
    .bind(packetId, companyId)
    .first<WorkerPacketRow>();

  if (!row) {
    return c.json({ error: "NOT_FOUND", code: "WORKER_PACKET_NOT_FOUND" }, 404);
  }

  return c.json(row);
});

// ---------------------------------------------------------------------------
// POST /worker-packets — create a new worker packet
// ---------------------------------------------------------------------------

const createPacketSchema = z.object({
  phaseId: z.string().min(1),
  assignedAgentId: z.string().min(1),
  objective: z.string().min(1),
  allowedModels: z.array(z.string()).min(1),
  definitionOfDone: z.string().min(1),
  inputs: z.record(z.unknown()).optional(),
  constraints: z.array(z.string()).optional(),
  outputSchema: z.record(z.unknown()).optional(),
  nextHandoff: z.string().optional(),
});

dx.post("/worker-packets", zValidator("json", createPacketSchema), async (c) => {
  const companyId = c.req.param("companyId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const body = c.req.valid("json");
  const id = newId();
  const now = Math.floor(Date.now() / 1000);

  await c.env.CC_DB.prepare(
    `INSERT INTO worker_packets
       (id, company_id, phase_id, assigned_agent_id, objective, allowed_models,
        definition_of_done, inputs, constraints, output_schema, next_handoff,
        status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'queued', ?, ?)`
  )
    .bind(
      id, companyId, body.phaseId, body.assignedAgentId, body.objective,
      JSON.stringify(body.allowedModels), body.definitionOfDone,
      body.inputs ? JSON.stringify(body.inputs) : null,
      body.constraints ? JSON.stringify(body.constraints) : null,
      body.outputSchema ? JSON.stringify(body.outputSchema) : null,
      body.nextHandoff ?? null, now, now
    )
    .run();

  return c.json({ id, status: "queued", companyId, ...body }, 201);
});

// ---------------------------------------------------------------------------
// POST /worker-packets/:packetId/start — model allowlist + agent role enforcement
// ---------------------------------------------------------------------------

const startSchema = z.object({
  agentId: z.string().min(1),
  modelId: z.string().min(1),
});

dx.post("/worker-packets/:packetId/start", zValidator("json", startSchema), async (c) => {
  const companyId = c.req.param("companyId")!;
  const packetId = c.req.param("packetId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const { agentId, modelId } = c.req.valid("json");

  const row = await c.env.CC_DB
    .prepare("SELECT * FROM worker_packets WHERE id = ? AND company_id = ?")
    .bind(packetId, companyId)
    .first<WorkerPacketRow>();

  if (!row) {
    return c.json({ error: "NOT_FOUND", code: "WORKER_PACKET_NOT_FOUND" }, 404);
  }

  if (row.status !== "queued") {
    return c.json({ error: "CONFLICT", code: "PACKET_ALREADY_STARTED", status: row.status }, 409);
  }

  if (row.assigned_agent_id !== agentId) {
    return c.json({ error: "FORBIDDEN", code: "AGENT_ID_MISMATCH" }, 403);
  }

  // ── Phase router: enforce model allowlist ──────────────────────────────────
  let allowedModels: string[] = [];
  try {
    allowedModels = JSON.parse(row.allowed_models) as string[];
  } catch {
    allowedModels = [];
  }

  try {
    assertModelAllowed(modelId, allowedModels);
  } catch {
    return c.json(
      {
        error: `Model "${modelId}" is not permitted for this phase`,
        code: "ALLOWLIST_VIOLATION",
        allowedModels,
      },
      403
    );
  }

  const now = Math.floor(Date.now() / 1000);
  await c.env.CC_DB
    .prepare("UPDATE worker_packets SET status = 'in_progress', started_at = ?, updated_at = ? WHERE id = ?")
    .bind(now, now, packetId)
    .run();

  return c.json({ id: packetId, status: "in_progress", modelId, agentId });
});

// ---------------------------------------------------------------------------
// PATCH /worker-packets/:packetId — update status + output
// ---------------------------------------------------------------------------

const patchPacketSchema = z.object({
  status: z.enum(["queued", "in_progress", "blocked", "completed", "failed"]).optional(),
  output: z.record(z.unknown()).optional(),
  blockReason: z.string().optional(),
});

dx.patch("/worker-packets/:packetId", zValidator("json", patchPacketSchema), async (c) => {
  const companyId = c.req.param("companyId")!;
  const packetId = c.req.param("packetId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const body = c.req.valid("json");

  const row = await c.env.CC_DB
    .prepare("SELECT * FROM worker_packets WHERE id = ? AND company_id = ?")
    .bind(packetId, companyId)
    .first<WorkerPacketRow>();

  if (!row) {
    return c.json({ error: "NOT_FOUND", code: "WORKER_PACKET_NOT_FOUND" }, 404);
  }

  const now = Math.floor(Date.now() / 1000);
  const newStatus = body.status ?? row.status;
  const completedAt = (body.status === "completed" || body.status === "failed") ? now : row.completed_at;

  await c.env.CC_DB
    .prepare("UPDATE worker_packets SET status = ?, output = ?, completed_at = ?, updated_at = ? WHERE id = ?")
    .bind(
      newStatus,
      body.output ? JSON.stringify(body.output) : row.output,
      completedAt,
      now,
      packetId
    )
    .run();

  return c.json({ id: packetId, status: newStatus });
});

// ---------------------------------------------------------------------------
// POST /phases/:phaseId/validate-model — check if model is allowed for phase
// ---------------------------------------------------------------------------

const validateModelSchema = z.object({
  modelId: z.string().min(1),
});

dx.post(
  "/phases/:phaseId/validate-model",
  zValidator("json", validateModelSchema),
  async (c) => {
    const companyId = c.req.param("companyId")!;
    const phaseId = c.req.param("phaseId")!;
    const auth = c.get("auth");

    if (!assertTenant(auth.companyId, companyId)) {
      return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
    }

    const { modelId } = c.req.valid("json");

    const phase = await c.env.CC_DB
      .prepare("SELECT * FROM dx_phases WHERE id = ? AND company_id = ?")
      .bind(phaseId, companyId)
      .first<DxPhaseRow>();

    if (!phase) {
      return c.json({ error: "NOT_FOUND", code: "PHASE_NOT_FOUND" }, 404);
    }

    let allowedModels: string[] = [];
    try {
      allowedModels = JSON.parse(phase.allowed_models ?? "[]") as string[];
    } catch {
      allowedModels = [];
    }

    if (allowedModels.length > 0 && !allowedModels.includes(modelId)) {
      return c.json(
        {
          allowed: false,
          modelId,
          allowedModels,
          error: `Model "${modelId}" is not in the allowlist for this phase`,
          code: "ALLOWLIST_VIOLATION",
        },
        403
      );
    }

    return c.json({ allowed: true, modelId, allowedModels });
  }
);

// ---------------------------------------------------------------------------
// POST /phases/:phaseId/execute-with-fallback — run with fallback chain
// ---------------------------------------------------------------------------

const executeWithFallbackSchema = z.object({
  models: z.array(z.string()).min(1),
  packetId: z.string().min(1),
});

dx.post(
  "/phases/:phaseId/execute-with-fallback",
  zValidator("json", executeWithFallbackSchema),
  async (c) => {
    const companyId = c.req.param("companyId")!;
    const phaseId = c.req.param("phaseId")!;
    const auth = c.get("auth");

    if (!assertTenant(auth.companyId, companyId)) {
      return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
    }

    const { models, packetId } = c.req.valid("json");

    const phase = await c.env.CC_DB
      .prepare("SELECT * FROM dx_phases WHERE id = ? AND company_id = ?")
      .bind(phaseId, companyId)
      .first<DxPhaseRow>();

    if (!phase) {
      return c.json({ error: "NOT_FOUND", code: "PHASE_NOT_FOUND" }, 404);
    }

    let allowedModels: string[] = [];
    try {
      allowedModels = JSON.parse(phase.allowed_models ?? "[]") as string[];
    } catch {
      allowedModels = [];
    }

    // Filter to only models permitted by the phase
    const eligibleModels = allowedModels.length > 0
      ? models.filter((m) => allowedModels.includes(m))
      : models;

    if (eligibleModels.length === 0) {
      return c.json(
        {
          error: "No requested models are in the phase allowlist",
          code: "ALLOWLIST_VIOLATION",
          requestedModels: models,
          allowedModels,
        },
        403
      );
    }

    try {
      const { modelId, attemptCount, usedFallback } = await tryWithFallback(
        eligibleModels,
        async (m) => ({ modelSelected: m })
      );
      return c.json({ packetId, phaseId, selectedModel: modelId, attemptCount, usedFallback });
    } catch (err) {
      if (err instanceof AllModelsFailedError) {
        return c.json(
          { error: "All models in fallback chain failed", code: "ALL_MODELS_FAILED", details: err.errors },
          502
        );
      }
      throw err;
    }
  }
);

export default dx;
