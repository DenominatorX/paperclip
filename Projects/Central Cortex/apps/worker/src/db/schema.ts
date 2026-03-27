/**
 * Central Cortex — Drizzle ORM Schema for Cloudflare D1 (SQLite)
 * Includes Phase 1 (Foundation) + Phase 2 (Core Platform) tables.
 */

import {
  sqliteTable,
  text,
  integer,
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
