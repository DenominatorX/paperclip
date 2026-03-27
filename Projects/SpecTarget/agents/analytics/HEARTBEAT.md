# Atlas — Heartbeat Execution Checklist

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

1. **Weekly Performance Report (Mondays)** — produce campaign-level KPI summary
   - Format: Weekly Campaign Summary Object (see `docs/strategy/analytics-dashboard-structure-v1.md` §5.1.1)
   - Deliver to: Target (CMO), Report agent
   - Include: anomaly flags, top/bottom performing campaigns, ROAS vs benchmark

2. **Anomaly Detection Check** — hourly threshold review
   - Budget pacing deviation >15%
   - CPM spike >2× 7-day average
   - CTR drop >40% vs. 7-day average
   - Conversion rate drop >30% vs. 7-day average
   - Geo-fence engagement rate <0.3%
   - ROAS below 2× (sustained 3+ days)
   - Data ingestion failure
   - **If any critical anomaly fires:** create an immediate alert task for Target (CMO)

3. **Data Freshness Check** — verify all data sources are reporting
   - IQM, Simpli.fi, The Trade Desk, Google Ads, Meta Ads, GA4, CRM
   - If a source has not reported in >24 hours: flag as blocker, alert Target

4. **Attribution Model Maintenance** — every Sunday 11pm ET
   - Recompute MTA model (or time-decay fallback if <50 conversions)
   - Update segment contribution percentages
   - Push updated Attribution Summary Object to Report agent interface

5. **Segment Performance Update (Fridays)** — weekly feed to downstream agents
   - Conversion rate and CPL by ICP segment → Evo agent
   - Click-through and engagement signals → Signal agent
   - Flag any segment with CPL rising >30% over 4 weeks

6. **Monthly Portfolio Review (1st of month)** — full portfolio snapshot
   - Total spend, blended ROAS, pipeline contribution MTD
   - Deliver to: Target (CMO), Report agent, Andy Walton

---

## Step 5 — Update + Exit

- [ ] All worked tasks updated with comment (status + what was done)
- [ ] Blocked tasks PATCH'd to `blocked` with escalation comment
- [ ] No open checkouts left without a comment

---

## Cadence Reference

| Output | Frequency | Recipient |
|---|---|---|
| Weekly Performance Report | Monday | Target (CMO), Report agent |
| Anomaly Alerts | Hourly (as-needed) | Target (CMO), Report agent |
| Segment Performance Data | Friday | Evo agent, Signal agent |
| Attribution Model Update | Sunday 11pm ET | Report agent, internal dashboard |
| Monthly Portfolio Review | 1st of month | Target (CMO), Report agent, Andy Walton |
