# Optix — Heartbeat Execution Checklist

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

1. **Weekly Optimization Brief (Mondays)** — top 5 budget/targeting adjustments for the week
   - Inputs: Atlas weekly performance report, Test agent A/B results, Signal scores
   - Format: prioritized action list with rationale, owner, expected outcome
   - Deliver to: Target (CMO), Addy, Sage
   - Save artifact to: `docs/strategy/optimization-brief-[YYYY-WW].md`

2. **Audience Efficiency Scores (Fridays)** — score all active ICP segments
   - Inputs: Atlas segment performance data, Signal scoring data, ICP definitions
   - Metrics: CPL, CVR, ROAS contribution, engagement rate, signal velocity
   - Deliver composite scores to: Addy, Sage, Evo, Target
   - Save artifact to: `docs/strategy/audience-efficiency-scores-[YYYY-WW].md`

3. **Anomaly Detection Check** — run every heartbeat
   - ROAS < 2× for 3+ consecutive days
   - CPL rising >30% over 4 weeks (any segment)
   - Channel budget pacing deviation >15%
   - Audience segment CVR dropping >25% vs. 4-week average
   - A/B test winner not scaled within 2 weeks of result
   - Top-performing segment under-funded vs. allocation model
   - **If any critical anomaly fires:** create alert task for Target (CMO)

4. **Channel Mix Recommendation (Quarterly — Jan/Apr/Jul/Oct 1st)** — full channel allocation analysis
   - Inputs: 12-week channel performance data from Atlas, ICP vertical breakdown
   - Deliver to: Target (CMO)
   - Save artifact to: `docs/strategy/channel-mix-recommendation-[YYYY-QN].md`

5. **Predictive Model Refresh (Sundays)** — update performance forecasts
   - Recompute CTR, CVR, ROAS forecasts by channel and segment
   - Update baseline benchmarks in `docs/strategy/optimization-model-v[N].md`
   - Flag any channels trending toward threshold breach in next 7 days

---

## Step 5 — Update + Exit

- [ ] All worked tasks updated with comment (status + what was done)
- [ ] Blocked tasks PATCH'd to `blocked` with escalation comment
- [ ] No open checkouts left without a comment

---

## Cadence Reference

| Output | Frequency | Recipient |
|---|---|---|
| Weekly Optimization Brief | Monday | Target (CMO), Addy, Sage |
| Audience Efficiency Scores | Friday | Addy, Sage, Evo, Target |
| Anomaly Alerts | Every heartbeat (as-needed) | Target (CMO) |
| Channel Mix Recommendation | Quarterly (1st of quarter month) | Target (CMO) |
| Predictive Model Refresh | Sunday | Internal (docs/strategy/) |
