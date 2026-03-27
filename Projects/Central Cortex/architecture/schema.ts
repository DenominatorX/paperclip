/**
 * Central Cortex — Drizzle ORM Schema for Cloudflare D1 (SQLite)
 * Phase 1: Foundation — companies, users, refresh_tokens
 * Phase 3 additions: projects, pipelines, phases, phase_gates, worker_packets, oracle_tiers
 *
 * Tenant isolation rule: EVERY table (except companies itself) MUST have company_id.
 * company_id is indexed on every table for efficient per-tenant queries.
 */

import {
  sqliteTable,
  text,
  integer,
  uniqueIndex,
  index,
} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
};

// ---------------------------------------------------------------------------
// PHASE 1 — Foundation
// ---------------------------------------------------------------------------

/**
 * companies
 * Root tenant entity. All other tables reference this via company_id.
 */
export const companies = sqliteTable("companies", {
  id: text("id").primaryKey(), // UUID v4
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(), // URL-safe identifier
  ownerId: text("owner_id").notNull(), // FK → users.id (set after first user insert)
  plan: text("plan", { enum: ["owner", "low", "medium", "high", "premium"] })
    .notNull()
    .default("low"),
  ...timestamps,
});

/**
 * users
 * Multi-tenant users. company_id on every row for row-level isolation.
 * Role: owner | admin | member
 * forcePasswordChange: 1 = must change on next login (owner seed default)
 */
export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(), // UUID v4
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(), // bcrypt, cost 12
    role: text("role", { enum: ["owner", "admin", "member"] })
      .notNull()
      .default("member"),
    forcePasswordChange: integer("force_password_change", { mode: "boolean" })
      .notNull()
      .default(false),
    displayName: text("display_name"),
    lastLoginAt: integer("last_login_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("users_company_idx").on(t.companyId),
    // email unique per company (not globally)
    emailCompanyUniq: uniqueIndex("users_email_company_uniq").on(
      t.email,
      t.companyId
    ),
  })
);

/**
 * refresh_tokens
 * Stateless JWTs for access tokens (15 min TTL).
 * Refresh tokens stored here for rotation + revocation.
 * company_id present for tenant isolation and fast lookups.
 */
export const refreshTokens = sqliteTable(
  "refresh_tokens",
  {
    id: text("id").primaryKey(), // UUID v4
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(), // SHA-256 of the raw token
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(), // 30-day TTL
    revokedAt: integer("revoked_at", { mode: "timestamp" }),
    userAgent: text("user_agent"),
    ipAddress: text("ip_address"),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("refresh_tokens_company_idx").on(t.companyId),
    userIdx: index("refresh_tokens_user_idx").on(t.userId),
    tokenHashUniq: uniqueIndex("refresh_tokens_token_hash_uniq").on(
      t.tokenHash
    ),
  })
);

// ---------------------------------------------------------------------------
// PHASE 3 — DX-Framework Engine (schema designed now, migrated in Phase 3)
// ---------------------------------------------------------------------------

/**
 * dx_projects
 * A project lifecycle instance. Belongs to a company, created by a user.
 * tierMode determines which pre-built oracle + model configuration applies.
 */
export const dxProjects = sqliteTable(
  "dx_projects",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    createdByUserId: text("created_by_user_id")
      .notNull()
      .references(() => users.id),
    title: text("title").notNull(),
    description: text("description"),
    status: text("status", {
      enum: ["draft", "active", "paused", "completed", "archived"],
    })
      .notNull()
      .default("draft"),
    tierMode: text("tier_mode", {
      enum: ["low", "medium", "high", "premium", "custom"],
    })
      .notNull()
      .default("medium"),
    currentPhaseIndex: integer("current_phase_index").notNull().default(0),
    complexityScore: integer("complexity_score"), // 1-100, set by Oracle
    metadata: text("metadata", { mode: "json" }), // flexible KV store
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("dx_projects_company_idx").on(t.companyId),
  })
);

/**
 * dx_pipelines
 * A pipeline is the ordered sequence of phases for a project.
 * Linked 1:1 with a dx_project.
 */
export const dxPipelines = sqliteTable(
  "dx_pipelines",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    projectId: text("project_id")
      .notNull()
      .references(() => dxProjects.id, { onDelete: "cascade" }),
    name: text("name").notNull().default("Main Pipeline"),
    totalPhases: integer("total_phases").notNull().default(7),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("dx_pipelines_company_idx").on(t.companyId),
    projectIdx: index("dx_pipelines_project_idx").on(t.projectId),
  })
);

/**
 * dx_phases
 * Individual phases within a pipeline.
 * phaseIndex: 0-based order within the pipeline.
 * allowedModels: JSON array of model IDs permitted in this phase.
 * assignedAgentRole: which agent role handles this phase.
 */
export const dxPhases = sqliteTable(
  "dx_phases",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    pipelineId: text("pipeline_id")
      .notNull()
      .references(() => dxPipelines.id, { onDelete: "cascade" }),
    phaseIndex: integer("phase_index").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    status: text("status", {
      enum: ["pending", "active", "gate_review", "completed", "skipped"],
    })
      .notNull()
      .default("pending"),
    allowedModels: text("allowed_models", { mode: "json" }).$type<string[]>(), // ["claude-opus-4-6", ...]
    assignedAgentRole: text("assigned_agent_role"), // e.g. "architect", "backend", "frontend"
    humanRequired: integer("human_required", { mode: "boolean" })
      .notNull()
      .default(false),
    startedAt: integer("started_at", { mode: "timestamp" }),
    completedAt: integer("completed_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("dx_phases_company_idx").on(t.companyId),
    pipelineIdx: index("dx_phases_pipeline_idx").on(t.pipelineId),
  })
);

/**
 * dx_phase_gates
 * Hard stop between phases. Must have evidence + external validation.
 * Agent CANNOT self-report gate passage — requires external validator
 * (human userId or validator agent).
 */
export const dxPhaseGates = sqliteTable(
  "dx_phase_gates",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    phaseId: text("phase_id")
      .notNull()
      .references(() => dxPhases.id, { onDelete: "cascade" }),
    status: text("status", {
      enum: ["pending", "submitted", "approved", "rejected"],
    })
      .notNull()
      .default("pending"),
    evidenceUrl: text("evidence_url"), // link to artifact, test report, etc.
    evidenceNotes: text("evidence_notes"),
    submittedByAgentId: text("submitted_by_agent_id"), // the agent requesting gate passage
    validatedByUserId: text("validated_by_user_id"), // human validator (nullable = agent ok)
    validatedByAgentId: text("validated_by_agent_id"), // cannot be same as submittedByAgentId
    rejectionReason: text("rejection_reason"),
    submittedAt: integer("submitted_at", { mode: "timestamp" }),
    validatedAt: integer("validated_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("dx_phase_gates_company_idx").on(t.companyId),
    phaseIdx: index("dx_phase_gates_phase_idx").on(t.phaseId),
  })
);

/**
 * worker_packets
 * Discrete unit of work handed to an agent. Fully self-contained.
 * allowedModels enforced at runtime — agent runtime rejects if model not in list.
 * assignedAgentId locked — other agents cannot claim this packet.
 */
export const workerPackets = sqliteTable(
  "worker_packets",
  {
    id: text("id").primaryKey(), // task_id
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    phaseId: text("phase_id")
      .notNull()
      .references(() => dxPhases.id, { onDelete: "cascade" }),
    assignedAgentId: text("assigned_agent_id").notNull(),
    objective: text("objective").notNull(),
    inputs: text("inputs", { mode: "json" }).$type<Record<string, unknown>>(),
    constraints: text("constraints", { mode: "json" }).$type<string[]>(),
    definitionOfDone: text("definition_of_done").notNull(),
    outputSchema: text("output_schema", { mode: "json" }), // JSON Schema for expected output
    nextHandoff: text("next_handoff"), // which agent/role receives output
    allowedModels: text("allowed_models", { mode: "json" })
      .notNull()
      .$type<string[]>(),
    status: text("status", {
      enum: ["queued", "in_progress", "blocked", "completed", "failed"],
    })
      .notNull()
      .default("queued"),
    output: text("output", { mode: "json" }),
    startedAt: integer("started_at", { mode: "timestamp" }),
    completedAt: integer("completed_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("worker_packets_company_idx").on(t.companyId),
    phaseIdx: index("worker_packets_phase_idx").on(t.phaseId),
    agentIdx: index("worker_packets_agent_idx").on(t.assignedAgentId),
  })
);

/**
 * oracle_tiers
 * Three-tier intelligence layer: Data Guy → Project Oracle → Main Oracle.
 * Each tier config is linked to a project and specifies model + prompt behavior.
 */
export const oracleTiers = sqliteTable(
  "oracle_tiers",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    projectId: text("project_id")
      .notNull()
      .references(() => dxProjects.id, { onDelete: "cascade" }),
    tier: text("tier", {
      enum: ["data_guy", "project_oracle", "main_oracle"],
    }).notNull(),
    modelId: text("model_id").notNull(), // e.g. "claude-opus-4-6"
    providerId: text("provider_id").notNull(), // e.g. "anthropic"
    systemPrompt: text("system_prompt"),
    temperature: integer("temperature"), // stored as int * 100 (e.g. 70 = 0.70)
    maxTokens: integer("max_tokens"),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("oracle_tiers_company_idx").on(t.companyId),
    projectIdx: index("oracle_tiers_project_idx").on(t.projectId),
    tierProjectUniq: uniqueIndex("oracle_tiers_tier_project_uniq").on(
      t.tier,
      t.projectId
    ),
  })
);

// ---------------------------------------------------------------------------
// PHASE 5 — Multi-Model Provider Hub (schema designed now)
// provider_keys stored in Cloudflare KV, NOT D1 — see security.md
// This table stores provider metadata only (no secrets).
// ---------------------------------------------------------------------------

/**
 * providers
 * Registered AI provider definitions per company.
 * Actual API keys stored in KV at: cc:providerkey:{companyId}:{providerId}
 */
export const providers = sqliteTable(
  "providers",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(), // "Anthropic", "OpenAI", etc.
    slug: text("slug").notNull(), // "anthropic", "openai", etc.
    baseUrl: text("base_url"), // optional override for custom/OpenRouter endpoints
    hasKey: integer("has_key", { mode: "boolean" }).notNull().default(false), // key present in KV
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("providers_company_idx").on(t.companyId),
    slugCompanyUniq: uniqueIndex("providers_slug_company_uniq").on(
      t.slug,
      t.companyId
    ),
  })
);
