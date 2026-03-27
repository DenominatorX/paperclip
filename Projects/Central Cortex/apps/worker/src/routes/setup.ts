/**
 * Central Cortex — Setup Wizard Routes (Phase 6)
 * GET  /api/setup/status   — wizard state
 * POST /api/setup/step     — mark a step done
 * POST /api/setup/complete — force-dismiss wizard
 */

import { Hono } from "hono";
import { requireRole } from "../middleware/auth";
import type { Env } from "../types";
import { z } from "zod";

const setup = new Hono<{ Bindings: Env }>();

const STEPS = [
  { id: "password_changed", label: "Change default password" },
  { id: "profile_configured", label: "Set display name" },
  { id: "provider_added", label: "Add at least one API key" },
  { id: "tour_dismissed", label: "Complete quick tour" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

const STEP_CONFIG_KEYS: Record<StepId, string> = {
  password_changed: "setup_step_password_changed",
  profile_configured: "setup_step_profile_configured",
  provider_added: "setup_step_provider_added",
  tour_dismissed: "setup_step_tour_dismissed",
};

async function getConfigValue(env: Env, key: string): Promise<string | null> {
  const result = await env.CC_DB.prepare(
    "SELECT value FROM system_config WHERE key = ?"
  )
    .bind(key)
    .first<{ value: string | null }>();
  return result?.value ?? null;
}

async function setConfigValue(env: Env, key: string, value: string): Promise<void> {
  await env.CC_DB.prepare(
    `INSERT INTO system_config (key, value, updated_at)
     VALUES (?, ?, unixepoch())
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = unixepoch()`
  )
    .bind(key, value)
    .run();
}

// ---------------------------------------------------------------------------
// GET /api/setup/status
// ---------------------------------------------------------------------------

setup.get("/status", requireRole("owner"), async (c) => {
  const env = c.env;

  const completedVal = await getConfigValue(env, "setup_completed");
  const isCompleted = completedVal === "1";
  const completedAtVal = isCompleted
    ? await getConfigValue(env, "setup_completed_at")
    : null;

  const steps = await Promise.all(
    STEPS.map(async (s) => {
      const val = await getConfigValue(env, STEP_CONFIG_KEYS[s.id]);
      return { id: s.id, label: s.label, done: val === "1" };
    })
  );

  return c.json({
    completed: isCompleted,
    steps,
    completedAt: completedAtVal ?? null,
  });
});

// ---------------------------------------------------------------------------
// POST /api/setup/step
// ---------------------------------------------------------------------------

const StepSchema = z.object({
  stepId: z.enum([
    "password_changed",
    "profile_configured",
    "provider_added",
    "tour_dismissed",
  ]),
});

setup.post("/step", requireRole("owner"), async (c) => {
  const env = c.env;

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "INVALID_STEP_ID" }, 400);
  }

  const parsed = StepSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "INVALID_STEP_ID" }, 400);
  }

  const { stepId } = parsed.data;
  await setConfigValue(env, STEP_CONFIG_KEYS[stepId], "1");

  // Check if all steps are now done
  const allDone = (
    await Promise.all(
      STEPS.map(async (s) => {
        const val = await getConfigValue(env, STEP_CONFIG_KEYS[s.id]);
        return val === "1";
      })
    )
  ).every(Boolean);

  if (allDone) {
    await setConfigValue(env, "setup_completed", "1");
    await setConfigValue(env, "setup_completed_at", new Date().toISOString());
  }

  return c.json({
    stepId,
    done: true,
    setupCompleted: allDone,
  });
});

// ---------------------------------------------------------------------------
// POST /api/setup/complete
// ---------------------------------------------------------------------------

setup.post("/complete", requireRole("owner"), async (c) => {
  const env = c.env;
  const now = new Date().toISOString();

  // Mark all steps done and wizard complete
  for (const key of Object.values(STEP_CONFIG_KEYS)) {
    await setConfigValue(env, key, "1");
  }
  await setConfigValue(env, "setup_completed", "1");
  await setConfigValue(env, "setup_completed_at", now);

  return c.json({ completed: true, completedAt: now });
});

export default setup;
