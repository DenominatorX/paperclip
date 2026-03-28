/**
 * Central Cortex — Drizzle ORM Schema for Cloudflare D1 (SQLite)
 * Includes Phase 1 (Foundation) + Phase 2 (Core Platform) tables.
 */

import {
  sqliteTable,
  text,
  integer,
  real,
  uniqueIndex,
  index,
} from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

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

export const companies = sqliteTable("companies", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  ownerId: text("owner_id").notNull(),
  plan: text("plan", { enum: ["owner", "low", "medium", "high", "premium"] })
    .notNull()
    .default("low"),
  ...timestamps,
});

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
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
    emailCompanyUniq: uniqueIndex("users_email_company_uniq").on(
      t.email,
      t.companyId
    ),
  })
);

export const refreshTokens = sqliteTable(
  "refresh_tokens",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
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
// PHASE 2 — Core Platform
// ---------------------------------------------------------------------------

export const ccProjects = sqliteTable(
  "cc_projects",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    status: text("status", { enum: ["active", "archived", "completed"] })
      .notNull()
      .default("active"),
    createdBy: text("created_by")
      .notNull()
      .references(() => users.id),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("cc_projects_company_idx").on(t.companyId),
  })
);

export const ccAgents = sqliteTable(
  "cc_agents",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    projectId: text("project_id").references(() => ccProjects.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    role: text("role", {
      enum: ["ceo", "manager", "architect", "engineer", "qa", "designer"],
    })
      .notNull()
      .default("engineer"),
    modelId: text("model_id"),
    providerId: text("provider_id"),
    status: text("status", { enum: ["idle", "running", "paused", "retired"] })
      .notNull()
      .default("idle"),
    budgetCents: integer("budget_cents").notNull().default(0),
    spentCents: integer("spent_cents").notNull().default(0),
    lastHeartbeat: integer("last_heartbeat", { mode: "timestamp" }),
    metadata: text("metadata"),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("cc_agents_company_idx").on(t.companyId),
    projectIdx: index("cc_agents_project_idx").on(t.projectId),
  })
);

export const ccIssueCounters = sqliteTable("cc_issue_counters", {
  companyId: text("company_id")
    .primaryKey()
    .references(() => companies.id, { onDelete: "cascade" }),
  lastNumber: integer("last_number").notNull().default(0),
});

export const ccIssues = sqliteTable(
  "cc_issues",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    projectId: text("project_id").references(() => ccProjects.id, {
      onDelete: "set null",
    }),
    parentId: text("parent_id"),
    title: text("title").notNull(),
    description: text("description"),
    status: text("status", {
      enum: [
        "backlog",
        "todo",
        "in_progress",
        "in_review",
        "done",
        "blocked",
        "cancelled",
      ],
    })
      .notNull()
      .default("backlog"),
    priority: text("priority", {
      enum: ["critical", "high", "medium", "low"],
    })
      .notNull()
      .default("medium"),
    assigneeAgentId: text("assignee_agent_id").references(() => ccAgents.id, {
      onDelete: "set null",
    }),
    createdBy: text("created_by")
      .notNull()
      .references(() => users.id),
    issueNumber: integer("issue_number").notNull(),
    startedAt: integer("started_at", { mode: "timestamp" }),
    completedAt: integer("completed_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("cc_issues_company_idx").on(t.companyId),
    projectIdx: index("cc_issues_project_idx").on(t.projectId),
    assigneeIdx: index("cc_issues_assignee_idx").on(t.assigneeAgentId),
    numberCompanyUniq: uniqueIndex("cc_issues_number_company_uniq").on(
      t.issueNumber,
      t.companyId
    ),
  })
);

export const ccIssueComments = sqliteTable(
  "cc_issue_comments",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    issueId: text("issue_id")
      .notNull()
      .references(() => ccIssues.id, { onDelete: "cascade" }),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id),
    body: text("body").notNull(),
    ...timestamps,
  },
  (t) => ({
    issueIdx: index("cc_issue_comments_issue_idx").on(t.issueId),
  })
);

export const ccApprovals = sqliteTable(
  "cc_approvals",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    issueId: text("issue_id").references(() => ccIssues.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    description: text("description"),
    status: text("status", {
      enum: ["pending", "approved", "rejected", "cancelled"],
    })
      .notNull()
      .default("pending"),
    requestedBy: text("requested_by")
      .notNull()
      .references(() => users.id),
    resolvedBy: text("resolved_by").references(() => users.id),
    resolvedAt: integer("resolved_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("cc_approvals_company_idx").on(t.companyId),
    issueIdx: index("cc_approvals_issue_idx").on(t.issueId),
  })
);

// ---------------------------------------------------------------------------
// PHASE 4 — Analytics & Owner Dashboard
// ---------------------------------------------------------------------------

/**
 * Raw analytics events — mode runs, model usage, token/cost tracking.
 * eventType: "mode_run" | "issue_complete" | "model_used" | "agent_velocity"
 */
export const ccAnalyticsEvents = sqliteTable(
  "cc_analytics_events",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    eventType: text("event_type", {
      enum: ["mode_run", "issue_complete", "model_used", "agent_velocity"],
    }).notNull(),
    agentId: text("agent_id").references(() => ccAgents.id, { onDelete: "set null" }),
    projectId: text("project_id").references(() => ccProjects.id, { onDelete: "set null" }),
    issueId: text("issue_id").references(() => ccIssues.id, { onDelete: "set null" }),
    modeId: text("mode_id"),          // "low" | "medium" | "high" | "premium" | custom
    modelId: text("model_id"),        // e.g. "claude-sonnet-4-6"
    providerId: text("provider_id"),  // e.g. "anthropic" | "openrouter"
    tokenCount: integer("token_count").default(0),
    costCents: integer("cost_cents").default(0),  // micro-cents (×100 for display)
    durationMs: integer("duration_ms"),
    payload: text("payload"),         // JSON blob for extra metadata
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("cc_analytics_events_company_idx").on(t.companyId),
    typeIdx: index("cc_analytics_events_type_idx").on(t.eventType),
    agentIdx: index("cc_analytics_events_agent_idx").on(t.agentId),
    projectIdx: index("cc_analytics_events_project_idx").on(t.projectId),
  })
);

// ---------------------------------------------------------------------------
// PHASE 5 — Provider Key Vault
// ---------------------------------------------------------------------------

/**
 * Per-company provider API keys — AES-256-GCM encrypted, stored in D1.
 * The plaintext key is never returned in API responses; only key_preview is exposed.
 */
export const ccProviderKeys = sqliteTable(
  "cc_provider_keys",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    providerId: text("provider_id").notNull(),   // e.g. "anthropic" | "openai" | "openrouter"
    encryptedKey: text("encrypted_key").notNull(), // AES-256-GCM base64(iv+ciphertext)
    keyPreview: text("key_preview").notNull(),    // last 4 chars, e.g. "...xyz9"
    status: text("status", { enum: ["active", "invalid", "untested"] })
      .notNull()
      .default("untested"),
    lastTestedAt: integer("last_tested_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("cc_provider_keys_company_idx").on(t.companyId),
    providerCompanyUniq: uniqueIndex("cc_provider_keys_provider_company_uniq").on(
      t.companyId,
      t.providerId
    ),
  })
);

/**
 * Per-project complexity scores — computed and stored after analysis.
 */
export const ccProjectComplexity = sqliteTable(
  "cc_project_complexity",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    projectId: text("project_id")
      .notNull()
      .references(() => ccProjects.id, { onDelete: "cascade" }),
    complexityScore: real("complexity_score").notNull().default(0),  // 0–100
    linesOfCode: integer("lines_of_code").default(0),
    issueCount: integer("issue_count").default(0),
    agentCount: integer("agent_count").default(0),
    estimatedHours: real("estimated_hours").default(0),
    suggestedMode: text("suggested_mode"),  // recommended tier
    metadata: text("metadata"),             // JSON blob
    scoredAt: integer("scored_at", { mode: "timestamp" }).notNull(),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("cc_project_complexity_company_idx").on(t.companyId),
    projectIdx: index("cc_project_complexity_project_idx").on(t.projectId),
  })
);

/**
 * Pre-aggregated mode efficiency stats — updated after each mode_run event.
 * One row per (companyId, modeId) pair.
 */
export const ccModeStats = sqliteTable(
  "cc_mode_stats",
  {
    id: text("id").primaryKey(),
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    modeId: text("mode_id").notNull(),
    totalRuns: integer("total_runs").notNull().default(0),
    totalTokens: integer("total_tokens").notNull().default(0),
    totalCostCents: integer("total_cost_cents").notNull().default(0),
    avgDurationMs: integer("avg_duration_ms").default(0),
    successRate: real("success_rate").default(1.0),  // 0.0–1.0
    efficiencyScore: real("efficiency_score").default(0),  // 0–100
    lastRunAt: integer("last_run_at", { mode: "timestamp" }),
    ...timestamps,
  },
  (t) => ({
    companyIdx: index("cc_mode_stats_company_idx").on(t.companyId),
    modeCompanyUniq: uniqueIndex("cc_mode_stats_mode_company_uniq").on(t.companyId, t.modeId),
  })
);
