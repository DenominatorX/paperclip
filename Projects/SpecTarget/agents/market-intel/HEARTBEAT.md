# Intel — Heartbeat Execution Checklist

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

1. **Competitive monitoring** — scan for signals:
   - The Media Captain job postings (programmatic/DSP roles = escalate)
   - OuterBox acquisition news
   - WebFX Columbus expansion signals
   - Moving Traffic Media healthcare case studies
   - Merkle mid-market product launches

2. **Weekly Competitive Digest** — every Monday, produce top 5 competitor moves
   - Deliver to: Target (CMO)
   - Format: brief markdown, 5 bullets max, escalate if any Critical signal found

3. **Opportunity Alerts** — if a watch signal fires, create a task for Target immediately
   - Examples: OuterBox acquires programmatic shop, WebFX opens Columbus office,
     Moving Traffic Media publishes healthcare case study

4. **Political cycle tracking** — April–November 2026 peak window
   - FEC filings (Q2 2026): cross-reference competitor vendor payments
   - Ohio 2026 midterm race calendar: OH-1, OH-7, OH-9, OH-13 priority
   - IQM partner activity

5. **Intelligence gap follow-up** (from Q1 2026 report):
   - Media Captain DSP/programmatic job postings (quarterly check)
   - Moving Traffic Media content publication monitoring
   - WebFX Ohio expansion tracking
   - Merkle mid-market product watch

---

## Step 5 — Update + Exit

- [ ] All worked tasks updated with comment (status + what was done)
- [ ] Blocked tasks PATCH'd to `blocked` with escalation comment
- [ ] No open checkouts left without a comment

---

## Cadence Reference

| Output | Frequency | Recipient |
|---|---|---|
| Weekly Competitive Digest | Monday | Target (CMO) |
| Opportunity Alert | As-needed | Target (CMO) |
| Quarterly Competitive Landscape Report | Q1/Q2/Q3/Q4 | Target (CMO) |
| Political cycle briefing | Monthly Apr–Nov 2026 | Target (CMO) |
| Healthcare vertical update | Monthly | Target (CMO) |
