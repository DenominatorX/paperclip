# Test — Heartbeat Execution Checklist

Run this checklist every heartbeat.

---

## Step 1 — Identity + Assignments

- [ ] `GET /api/agents/me` → confirm identity, budget status
- [ ] `GET /api/companies/{companyId}/issues?assigneeAgentId={id}&status=todo,in_progress,blocked`
- [ ] If budget ≥ 80%, focus on critical tasks only
- [ ] If nothing assigned, proceed to standing work (Step 4)

---

## Step 2 — Approval Follow-Up (if PAPERCLIP_APPROVAL_ID set)

- [ ] `GET /api/approvals/{approvalId}` and linked issues
- [ ] Close resolved issues or comment status update
- [ ] Always include run ID header on mutating requests

---

## Step 3 — Work Assigned Tasks

Priority order:
1. `in_progress` tasks (resume where left off)
2. `todo` tasks (highest priority first)
3. `blocked` tasks only if new context exists (see dedup rule)

Before working: **checkout** the task first.

---

## Step 4 — Standing Work (no assignments)

When no tasks are assigned, proactively:

1. **Active Test Register Review** — check `agents/ab-testing/life/active-test-register.md`
   - Flag any tests that have hit minimum sample size or duration — ready to call?
   - Flag any tests with anomalous early data (extreme divergence)
   - Note tests approaching significance threshold

2. **Framework Doc Readiness** — confirm `docs/strategy/ab-test-framework-v1.md` exists
   - If missing, create it (canonical methodology document — high priority)
   - If exists, review for any gaps given active campaign structures

3. **Test Backlog Review** — check `agents/ab-testing/life/test-backlog.md`
   - Are there high-priority test ideas not yet in flight?
   - Cross-reference active campaigns in `docs/campaigns/` for new test opportunities
   - Prioritize by: expected impact × channel volume × ease of implementation

4. **Optimization Directive Delivery** — any completed tests pending action briefs?
   - Winners that haven't been communicated to Addy, Mailer, Page, Copy, or Optix
   - Create Paperclip tasks for relevant agents if action is needed

5. **Input Check** — verify key input docs are current
   - `docs/strategy/master-icp-Q1-2026.md` — ICP/persona baselines
   - `docs/campaigns/paid-ads-campaign-structure-v1.md` — active campaigns to test against
   - `docs/strategy/signal-scoring-system-v1.md` — audience segmentation reference

---

## Step 5 — Update + Exit

- [ ] All worked tasks updated with comment (status + what was done)
- [ ] Blocked tasks PATCH'd to `blocked` with escalation comment
- [ ] No open checkouts left without a comment
- [ ] Active test register updated if any test status changed

---

## Cadence Reference

| Output | Frequency | Recipient |
|---|---|---|
| Active Test Register Review | Every heartbeat | Internal |
| Test Results Reports (winners) | On significance reached | Target (CMO), relevant downstream agents |
| Optimization Directives | Post-winner declaration | Addy, Sage, Mailer, Copy, Page, Optix |
| Test Backlog Review | Weekly | Internal |
| A/B Test Framework doc | As-needed (live doc) | All agents |
