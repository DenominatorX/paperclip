/**
 * Phase 5 — Provider Key Vault Routes
 * GET    /api/companies/:companyId/providers
 * PUT    /api/companies/:companyId/providers/:providerId
 * DELETE /api/companies/:companyId/providers/:providerId
 * POST   /api/companies/:companyId/providers/:providerId/test
 */

import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { ccProviderKeys } from "../db/schema";
import { newId } from "../utils/ids";
import { aesEncrypt, aesDecrypt } from "../utils/crypto";
import type { Env } from "../types";

const providers = new Hono<{ Bindings: Env }>();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Tenant isolation guard — returns 403 if caller's companyId != route companyId */
function assertTenant(authCompanyId: string, routeCompanyId: string): boolean {
  return authCompanyId === routeCompanyId;
}

/** Build a key preview: last 4 chars prefixed with "..." */
function keyPreview(apiKey: string): string {
  if (apiKey.length <= 4) return "...****";
  return `...${apiKey.slice(-4)}`;
}

/** Strip encryptedKey before returning to client */
function sanitize(row: typeof ccProviderKeys.$inferSelect) {
  const { encryptedKey: _enc, ...safe } = row;
  return safe;
}

// ---------------------------------------------------------------------------
// GET /
// ---------------------------------------------------------------------------

providers.get("/", async (c) => {
  const companyId = c.req.param("companyId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const db = drizzle(c.env.CC_DB);
  const rows = await db
    .select()
    .from(ccProviderKeys)
    .where(eq(ccProviderKeys.companyId, companyId))
    .all();

  return c.json(rows.map(sanitize));
});

// ---------------------------------------------------------------------------
// PUT /:providerId — upsert API key
// ---------------------------------------------------------------------------

const upsertSchema = z.object({
  apiKey: z.string().min(1),
});

providers.put("/:providerId", zValidator("json", upsertSchema), async (c) => {
  const companyId = c.req.param("companyId")!;
  const providerId = c.req.param("providerId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const { apiKey } = c.req.valid("json");
  const db = drizzle(c.env.CC_DB);

  const encryptedKey = await aesEncrypt(apiKey, c.env.CC_KV_ENCRYPTION_KEY);
  const preview = keyPreview(apiKey);
  const now = new Date();

  // Check for existing row
  const existing = await db
    .select()
    .from(ccProviderKeys)
    .where(and(eq(ccProviderKeys.companyId, companyId), eq(ccProviderKeys.providerId, providerId)))
    .get();

  if (existing) {
    await db
      .update(ccProviderKeys)
      .set({ encryptedKey, keyPreview: preview, status: "untested", updatedAt: now })
      .where(eq(ccProviderKeys.id, existing.id));

    const updated = await db
      .select()
      .from(ccProviderKeys)
      .where(eq(ccProviderKeys.id, existing.id))
      .get();

    return c.json(sanitize(updated!));
  }

  // Insert new
  const id = newId();
  const createdAt = now;
  await db.insert(ccProviderKeys).values({
    id,
    companyId,
    providerId,
    encryptedKey,
    keyPreview: preview,
    status: "untested",
  });

  return c.json({
    id,
    companyId,
    providerId,
    keyPreview: preview,
    status: "untested" as const,
    lastTestedAt: null,
    createdAt,
    updatedAt: createdAt,
  });
});

// ---------------------------------------------------------------------------
// DELETE /:providerId
// ---------------------------------------------------------------------------

providers.delete("/:providerId", async (c) => {
  const companyId = c.req.param("companyId")!;
  const providerId = c.req.param("providerId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const db = drizzle(c.env.CC_DB);

  const existing = await db
    .select()
    .from(ccProviderKeys)
    .where(and(eq(ccProviderKeys.companyId, companyId), eq(ccProviderKeys.providerId, providerId)))
    .get();

  if (!existing) {
    return c.json({ error: "NOT_FOUND", code: "PROVIDER_KEY_NOT_FOUND" }, 404);
  }

  await db
    .delete(ccProviderKeys)
    .where(eq(ccProviderKeys.id, existing.id));

  return c.json({ success: true });
});

// ---------------------------------------------------------------------------
// POST /:providerId/test — validate key against provider
// ---------------------------------------------------------------------------

/** Minimal provider ping — calls the cheapest / lowest-cost endpoint to verify auth */
async function pingProvider(providerId: string, apiKey: string): Promise<{ ok: boolean; error?: string }> {
  try {
    let url: string;
    let headers: Record<string, string>;

    switch (providerId) {
      case "anthropic":
        url = "https://api.anthropic.com/v1/models";
        headers = { "x-api-key": apiKey, "anthropic-version": "2023-06-01" };
        break;
      case "openai":
        url = "https://api.openai.com/v1/models";
        headers = { Authorization: `Bearer ${apiKey}` };
        break;
      case "openrouter":
        url = "https://openrouter.ai/api/v1/models";
        headers = { Authorization: `Bearer ${apiKey}` };
        break;
      default:
        // Unknown provider — mark as active without pinging
        return { ok: true };
    }

    const res = await fetch(url, { method: "GET", headers });
    if (res.ok) return { ok: true };
    return { ok: false, error: `HTTP ${res.status}` };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

// ---------------------------------------------------------------------------
// POST /:providerId/keys — KV-backed key storage (gate-compliant endpoint)
// ---------------------------------------------------------------------------

const keysSchema = z.object({
  apiKey: z.string().min(1),
});

providers.post("/:providerId/keys", zValidator("json", keysSchema), async (c) => {
  const companyId = c.req.param("companyId")!;
  const providerId = c.req.param("providerId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const { apiKey } = c.req.valid("json");
  const encryptedKey = await aesEncrypt(apiKey, c.env.CC_KV_ENCRYPTION_KEY);
  const preview = keyPreview(apiKey);
  const kvKey = `cc:providerkey:${companyId}:${providerId}`;

  // Store encrypted key in KV
  await c.env.CC_KV.put(kvKey, encryptedKey);

  // Upsert metadata in D1
  const db = drizzle(c.env.CC_DB);
  const now = new Date();
  const existing = await db
    .select()
    .from(ccProviderKeys)
    .where(and(eq(ccProviderKeys.companyId, companyId), eq(ccProviderKeys.providerId, providerId)))
    .get();

  if (existing) {
    await db
      .update(ccProviderKeys)
      .set({ encryptedKey, keyPreview: preview, status: "untested", updatedAt: now })
      .where(eq(ccProviderKeys.id, existing.id));
    const updated = await db.select().from(ccProviderKeys).where(eq(ccProviderKeys.id, existing.id)).get();
    return c.json(sanitize(updated!));
  }

  const id = newId();
  await db.insert(ccProviderKeys).values({
    id, companyId, providerId, encryptedKey, keyPreview: preview, status: "untested",
  });

  return c.json({
    id, companyId, providerId, keyPreview: preview,
    status: "untested" as const, lastTestedAt: null, createdAt: now, updatedAt: now,
  });
});

// ---------------------------------------------------------------------------
// GET /:providerId/health — connectivity check, returns { healthy, responseTimeMs, error }
// ---------------------------------------------------------------------------

providers.get("/:providerId/health", async (c) => {
  const companyId = c.req.param("companyId")!;
  const providerId = c.req.param("providerId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const kvKey = `cc:providerkey:${companyId}:${providerId}`;
  const encryptedKey = await c.env.CC_KV.get(kvKey);

  if (!encryptedKey) {
    return c.json({ error: "NOT_FOUND", code: "PROVIDER_KEY_NOT_FOUND" }, 404);
  }

  const apiKey = await aesDecrypt(encryptedKey, c.env.CC_KV_ENCRYPTION_KEY);
  const start = Date.now();
  const result = await pingProvider(providerId, apiKey);
  const responseTimeMs = result.ok ? Date.now() - start : null;

  return c.json({
    healthy: result.ok,
    responseTimeMs,
    error: result.error ?? null,
  });
});

// ---------------------------------------------------------------------------
// GET /:providerId/models — fetch live model list from provider API
// ---------------------------------------------------------------------------

async function fetchProviderModels(
  providerId: string,
  apiKey: string
): Promise<{ id: string; name?: string }[]> {
  try {
    let url: string;
    let headers: Record<string, string>;

    switch (providerId) {
      case "anthropic":
        url = "https://api.anthropic.com/v1/models";
        headers = { "x-api-key": apiKey, "anthropic-version": "2023-06-01" };
        break;
      case "openai":
        url = "https://api.openai.com/v1/models";
        headers = { Authorization: `Bearer ${apiKey}` };
        break;
      case "openrouter":
        url = "https://openrouter.ai/api/v1/models";
        headers = { Authorization: `Bearer ${apiKey}` };
        break;
      case "google":
        url = `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`;
        headers = {};
        break;
      case "xai":
        url = "https://api.x.ai/v1/models";
        headers = { Authorization: `Bearer ${apiKey}` };
        break;
      case "mistral":
        url = "https://api.mistral.ai/v1/models";
        headers = { Authorization: `Bearer ${apiKey}` };
        break;
      default:
        return [];
    }

    const res = await fetch(url, { method: "GET", headers });
    if (!res.ok) return [];

    const data = await res.json() as Record<string, unknown>;

    // Normalize across providers — most return { data: [...] }, Google returns { models: [...] }
    const raw = (data.data ?? data.models ?? []) as { id?: string; name?: string; displayName?: string }[];
    return raw.map((m) => ({
      id: m.id ?? m.name ?? "unknown",
      name: m.displayName ?? m.name ?? m.id ?? "Unknown Model",
    }));
  } catch {
    return [];
  }
}

providers.get("/:providerId/models", async (c) => {
  const companyId = c.req.param("companyId")!;
  const providerId = c.req.param("providerId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const kvKey = `cc:providerkey:${companyId}:${providerId}`;
  const encryptedKey = await c.env.CC_KV.get(kvKey);

  if (!encryptedKey) {
    return c.json({ error: "NOT_FOUND", code: "PROVIDER_KEY_NOT_FOUND" }, 404);
  }

  const apiKey = await aesDecrypt(encryptedKey, c.env.CC_KV_ENCRYPTION_KEY);
  const models = await fetchProviderModels(providerId, apiKey);

  return c.json({ models });
});

// ---------------------------------------------------------------------------
// POST /:providerId/test — validate key against provider (legacy compatibility)
// ---------------------------------------------------------------------------

providers.post("/:providerId/test", async (c) => {
  const companyId = c.req.param("companyId")!;
  const providerId = c.req.param("providerId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const db = drizzle(c.env.CC_DB);

  const existing = await db
    .select()
    .from(ccProviderKeys)
    .where(and(eq(ccProviderKeys.companyId, companyId), eq(ccProviderKeys.providerId, providerId)))
    .get();

  if (!existing) {
    return c.json({ error: "NOT_FOUND", code: "PROVIDER_KEY_NOT_FOUND" }, 404);
  }

  const apiKey = await aesDecrypt(existing.encryptedKey, c.env.CC_KV_ENCRYPTION_KEY);
  const result = await pingProvider(providerId, apiKey);

  const now = new Date();
  const newStatus = result.ok ? "active" : "invalid";

  await db
    .update(ccProviderKeys)
    .set({ status: newStatus, lastTestedAt: now, updatedAt: now })
    .where(eq(ccProviderKeys.id, existing.id));

  if (!result.ok) {
    return c.json({
      success: false,
      status: "invalid",
      error: result.error ?? "Key validation failed",
    }, 422);
  }

  return c.json({ success: true, status: "active" });
});

export default providers;
