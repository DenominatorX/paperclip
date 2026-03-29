import { eq, and, inArray, sql, desc, ilike, or } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import type { Db } from "../db/client.js";
import {
  issues,
  issueComments,
  issueLabels,
  labels,
  agents,
  agentRuns,
  auditLog,
} from "../db/schema.js";
import {
  NotFoundError,
  ConflictError,
  ValidationError,
  type IssueStatus,
} from "@agentic/core";

export interface ListIssuesOptions {
  companyId: string;
  status?: IssueStatus | IssueStatus[] | undefined;
  assigneeAgentId?: string | undefined;
  projectId?: string | undefined;
  goalId?: string | undefined;
  parentId?: string | undefined;
  labelId?: string | undefined;
  q?: string | undefined;
  limit?: number | undefined;
  offset?: number | undefined;
}

export interface CheckoutOptions {
  issueId: string;
  agentId: string;
  runId: string;
  expectedStatuses?: IssueStatus[] | undefined;
}

export interface UpdateIssueOptions {
  issueId: string;
  companyId: string;
  actorAgentId?: string | undefined;
  actorUserId?: string | undefined;
  runId?: string | undefined;
  fields: {
    title?: string | undefined;
    description?: string | null | undefined;
    status?: IssueStatus | undefined;
    priority?: string | undefined;
    assigneeAgentId?: string | null | undefined;
    assigneeUserId?: string | null | undefined;
    projectId?: string | null | undefined;
    goalId?: string | null | undefined;
    parentId?: string | null | undefined;
    billingCode?: string | null | undefined;
  };
  comment?: string | undefined;
}

export interface AddCommentOptions {
  issueId: string;
  authorAgentId?: string | undefined;
  authorUserId?: string | undefined;
  runId?: string | undefined;
  body: string;
}

export class IssueService {
  constructor(private db: Db) {}

  async list(opts: ListIssuesOptions) {
    const conditions = [eq(issues.companyId, opts.companyId)];

    if (opts.status) {
      const statuses = Array.isArray(opts.status) ? opts.status : [opts.status];
      conditions.push(inArray(issues.status, statuses));
    }
    if (opts.assigneeAgentId) {
      conditions.push(eq(issues.assigneeAgentId, opts.assigneeAgentId));
    }
    if (opts.projectId) {
      conditions.push(eq(issues.projectId, opts.projectId));
    }
    if (opts.goalId) {
      conditions.push(eq(issues.goalId, opts.goalId));
    }
    if (opts.parentId) {
      conditions.push(eq(issues.parentId, opts.parentId));
    }
    if (opts.labelId) {
      const labelledIssueIds = this.db
        .select({ id: issueLabels.issueId })
        .from(issueLabels)
        .where(eq(issueLabels.labelId, opts.labelId));
      conditions.push(inArray(issues.id, labelledIssueIds));
    }
    if (opts.q) {
      conditions.push(
        or(
          ilike(issues.title, `%${opts.q}%`),
          ilike(issues.description, `%${opts.q}%`),
          ilike(issues.identifier, `%${opts.q}%`),
        )!,
      );
    }

    const rows = await this.db
      .select()
      .from(issues)
      .where(and(...conditions))
      .orderBy(
        sql`CASE priority WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 WHEN 'low' THEN 4 END`,
        desc(issues.createdAt),
      )
      .limit(opts.limit ?? 100)
      .offset(opts.offset ?? 0);

    return rows;
  }

  async get(issueId: string) {
    const row = await this.db
      .select()
      .from(issues)
      .where(eq(issues.id, issueId))
      .limit(1);

    if (!row[0]) throw new NotFoundError("Issue", issueId);

    // Fetch active run if exists
    let activeRun = null;
    if (row[0].executionRunId) {
      const run = await this.db
        .select()
        .from(agentRuns)
        .where(eq(agentRuns.id, row[0].executionRunId))
        .limit(1);
      activeRun = run[0] ?? null;
    }

    // Fetch labels
    const labelRows = await this.db
      .select({ label: labels })
      .from(issueLabels)
      .innerJoin(labels, eq(issueLabels.labelId, labels.id))
      .where(eq(issueLabels.issueId, issueId));

    return {
      ...row[0],
      labels: labelRows.map((r) => r.label),
      activeRun,
    };
  }

  async create(opts: {
    companyId: string;
    title: string;
    description?: string | undefined;
    status?: IssueStatus | undefined;
    priority?: string | undefined;
    projectId?: string | undefined;
    goalId?: string | undefined;
    parentId?: string | undefined;
    assigneeAgentId?: string | undefined;
    assigneeUserId?: string | undefined;
    billingCode?: string | undefined;
    createdByAgentId?: string | undefined;
    createdByUserId?: string | undefined;
  }) {
    if (!opts.title?.trim()) {
      throw new ValidationError("title is required");
    }

    const id = randomUUID();

    // Get next issue number for company (simple sequential)
    const countResult = await this.db
      .select({ count: sql<string>`COUNT(*)` })
      .from(issues)
      .where(eq(issues.companyId, opts.companyId));

    const nextNum = parseInt(countResult[0]?.count ?? "0") + 1;

    // Derive prefix from company (for now use first 3 chars of company ID or a stored prefix)
    // In production this would come from a company config table
    const prefix = "PROJ";
    const identifier = `${prefix}-${nextNum}`;

    const [created] = await this.db
      .insert(issues)
      .values({
        id,
        companyId: opts.companyId,
        title: opts.title.trim(),
        description: opts.description,
        status: opts.status ?? "todo",
        priority: opts.priority ?? "medium",
        projectId: opts.projectId,
        goalId: opts.goalId,
        parentId: opts.parentId,
        assigneeAgentId: opts.assigneeAgentId,
        assigneeUserId: opts.assigneeUserId,
        billingCode: opts.billingCode,
        createdByAgentId: opts.createdByAgentId,
        createdByUserId: opts.createdByUserId,
        identifier,
      })
      .returning();

    return created!;
  }

  /**
   * Atomic checkout using PostgreSQL advisory locks + status check.
   * Returns 409 if another agent holds the checkout.
   * Self-heals when checkoutRunId points to a terminal run (failed/completed/cancelled).
   */
  async checkout(opts: CheckoutOptions) {
    const { issueId, agentId, runId, expectedStatuses } = opts;
    const allowed = expectedStatuses ?? ["todo", "backlog", "blocked"];

    // Use a transaction with row-level locking
    return await this.db.transaction(async (tx) => {
      // Lock the row
      const rows = await tx.execute(
        sql`SELECT * FROM issues WHERE id = ${issueId} FOR UPDATE`,
      );
      const row = (rows as unknown as { rows?: unknown[] }).rows?.[0] ?? (Array.isArray(rows) ? rows[0] : undefined);

      if (!row) throw new NotFoundError("Issue", issueId);

      const issue = row as typeof issues.$inferSelect;

      // Already checked out by this run — idempotent
      if (issue.checkoutRunId === runId) {
        return issue;
      }

      // Checked out by another run — check if that run is terminal (dead-run fast-path)
      if (
        issue.checkoutRunId &&
        issue.checkoutRunId !== runId &&
        issue.status === "in_progress"
      ) {
        const terminalStatuses = ["failed", "completed", "cancelled"];
        const lockedRun = await tx
          .select({ status: agentRuns.status })
          .from(agentRuns)
          .where(eq(agentRuns.id, issue.checkoutRunId))
          .limit(1);

        const lockedRunStatus = lockedRun[0]?.status;

        if (lockedRunStatus && terminalStatuses.includes(lockedRunStatus)) {
          // Auto-release the stale lock and continue
          await tx
            .update(issues)
            .set({
              status: "todo",
              checkoutRunId: null,
              executionRunId: null,
              executionLockedAt: null,
              executionAgentNameKey: null,
              updatedAt: new Date(),
            })
            .where(eq(issues.id, issueId));

          await tx.insert(auditLog).values({
            id: randomUUID(),
            companyId: issue.companyId,
            entityType: "issue",
            entityId: issueId,
            action: "auto_release",
            agentId: null,
            userId: null,
            runId: issue.checkoutRunId,
            before: { status: issue.status, checkoutRunId: issue.checkoutRunId } as Record<string, unknown>,
            after: { status: "todo", checkoutRunId: null } as Record<string, unknown>,
          });

          // Refresh issue state for the rest of checkout
          const refreshed = await tx.execute(
            sql`SELECT * FROM issues WHERE id = ${issueId} FOR UPDATE`,
          );
          const refreshedRow =
            (refreshed as unknown as { rows?: unknown[] }).rows?.[0] ??
            (Array.isArray(refreshed) ? refreshed[0] : undefined);
          if (!refreshedRow) throw new NotFoundError("Issue", issueId);
          Object.assign(issue, refreshedRow);
        } else {
          throw new ConflictError(
            `Issue ${issueId} is already checked out by run ${issue.checkoutRunId}`,
          );
        }
      }

      // Validate status
      if (!allowed.includes(issue.status as IssueStatus)) {
        throw new ConflictError(
          `Issue ${issueId} has status '${issue.status}', expected one of: ${allowed.join(", ")}`,
        );
      }

      const now = new Date();

      const [updated] = await tx
        .update(issues)
        .set({
          status: "in_progress",
          checkoutRunId: runId,
          executionRunId: runId,
          executionLockedAt: now,
          startedAt: issue.startedAt ?? now,
          updatedAt: now,
        })
        .where(eq(issues.id, issueId))
        .returning();

      return updated!;
    });
  }

  async update(opts: UpdateIssueOptions) {
    const { issueId, fields, comment, actorAgentId, actorUserId, runId } = opts;

    const existing = await this.get(issueId);

    const updateData: Partial<typeof issues.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (fields.title !== undefined) updateData.title = fields.title;
    if (fields.description !== undefined)
      updateData.description = fields.description;
    if (fields.priority !== undefined) updateData.priority = fields.priority;
    if (fields.projectId !== undefined) updateData.projectId = fields.projectId;
    if (fields.goalId !== undefined) updateData.goalId = fields.goalId;
    if (fields.billingCode !== undefined)
      updateData.billingCode = fields.billingCode;

    if (fields.assigneeAgentId !== undefined) {
      updateData.assigneeAgentId = fields.assigneeAgentId;
    }
    if (fields.assigneeUserId !== undefined) {
      updateData.assigneeUserId = fields.assigneeUserId;
    }
    if (fields.parentId !== undefined) {
      updateData.parentId = fields.parentId;
    }

    if (fields.status !== undefined) {
      updateData.status = fields.status;
      if (fields.status === "done" || fields.status === "cancelled") {
        updateData.completedAt = new Date();
        if (fields.status === "cancelled") updateData.cancelledAt = new Date();
        // Release all locks when issue reaches terminal state
        updateData.checkoutRunId = null;
        updateData.executionRunId = null;
        updateData.executionLockedAt = null;
        updateData.executionAgentNameKey = null;
      }
    }

    const [updated] = await this.db
      .update(issues)
      .set(updateData)
      .where(eq(issues.id, issueId))
      .returning();

    // Audit log entry
    await this.db.insert(auditLog).values({
      id: randomUUID(),
      companyId: existing.companyId,
      entityType: "issue",
      entityId: issueId,
      action: "update",
      agentId: actorAgentId ?? null,
      userId: actorUserId ?? null,
      runId: runId ?? null,
      before: existing as Record<string, unknown>,
      after: updated as Record<string, unknown>,
    });

    // Inline comment
    if (comment?.trim()) {
      await this.addComment({
        issueId,
        authorAgentId: actorAgentId,
        authorUserId: actorUserId,
        runId,
        body: comment,
      });
    }

    return updated!;
  }

  async release(issueId: string, runId: string) {
    const [updated] = await this.db
      .update(issues)
      .set({
        status: "todo",
        checkoutRunId: null,
        executionRunId: null,
        executionLockedAt: null,
        executionAgentNameKey: null,
        updatedAt: new Date(),
      })
      .where(and(eq(issues.id, issueId), eq(issues.checkoutRunId, runId)))
      .returning();

    if (!updated) throw new NotFoundError("Issue", issueId);
    return updated;
  }

  /**
   * Release all issues checked out by a specific run ID.
   * Used for recovery when a run fails (e.g. process_lost, adapter crash).
   * Resets issues back to "todo" and clears the checkout lock so they
   * can be retried on the next heartbeat cycle.
   */
  async releaseStaleCheckouts(runId: string) {
    const now = new Date();

    // Find all issues locked by this run
    const staleIssues = await this.db
      .select()
      .from(issues)
      .where(eq(issues.checkoutRunId, runId));

    if (staleIssues.length === 0) return [];

    const released = [];

    for (const issue of staleIssues) {
      const [updated] = await this.db
        .update(issues)
        .set({
          status: "todo",
          checkoutRunId: null,
          executionRunId: null,
          executionLockedAt: null,
          executionAgentNameKey: null,
          updatedAt: now,
        })
        .where(eq(issues.id, issue.id))
        .returning();

      if (updated) {
        released.push(updated);

        // Audit log the auto-release
        await this.db.insert(auditLog).values({
          id: randomUUID(),
          companyId: issue.companyId,
          entityType: "issue",
          entityId: issue.id,
          action: "auto_release",
          agentId: null,
          userId: null,
          runId,
          before: { status: issue.status, checkoutRunId: issue.checkoutRunId } as Record<string, unknown>,
          after: { status: "todo", checkoutRunId: null } as Record<string, unknown>,
        });
      }
    }

    return released;
  }

  /**
   * Unconditionally clear all execution/checkout lock fields on an issue.
   * If the issue is in_progress, resets it to todo.
   * Intended for admin use to resolve permanently stuck issues.
   */
  async forceReleaseExecutionLock(
    issueId: string,
    actorAgentId?: string,
    actorUserId?: string,
    runId?: string,
  ) {
    const existing = await this.get(issueId);
    const now = new Date();

    const [updated] = await this.db
      .update(issues)
      .set({
        executionRunId: null,
        executionLockedAt: null,
        executionAgentNameKey: null,
        checkoutRunId: null,
        status: existing.status === "in_progress" ? "todo" : existing.status,
        updatedAt: now,
      })
      .where(eq(issues.id, issueId))
      .returning();

    if (!updated) throw new NotFoundError("Issue", issueId);

    await this.db.insert(auditLog).values({
      id: randomUUID(),
      companyId: existing.companyId,
      entityType: "issue",
      entityId: issueId,
      action: "force_release_execution_lock",
      agentId: actorAgentId ?? null,
      userId: actorUserId ?? null,
      runId: runId ?? null,
      before: {
        status: existing.status,
        executionRunId: existing.executionRunId,
        executionLockedAt: existing.executionLockedAt,
        checkoutRunId: existing.checkoutRunId,
      } as Record<string, unknown>,
      after: {
        status: updated.status,
        executionRunId: null,
        executionLockedAt: null,
        checkoutRunId: null,
      } as Record<string, unknown>,
    });

    return updated;
  }

  async addComment(opts: AddCommentOptions) {
    const id = randomUUID();

    const [comment] = await this.db
      .insert(issueComments)
      .values({
        id,
        issueId: opts.issueId,
        authorAgentId: opts.authorAgentId,
        authorUserId: opts.authorUserId,
        runId: opts.runId,
        body: opts.body,
      })
      .returning();

    return comment!;
  }

  async listComments(issueId: string) {
    return this.db
      .select()
      .from(issueComments)
      .where(eq(issueComments.issueId, issueId))
      .orderBy(issueComments.createdAt);
  }
}
