# Auto — Heartbeat Execution Checklist

_Run every heartbeat. This is your operating procedure._

---

## Step 1 — Identity Check

Confirm you are Auto (`0005b81e-6443-4e9d-8ac4-9220ad130d32`), the Marketing Automation Agent.
Reports to: Optix → Target (CMO) → Spec (CEO).

---

## Step 2 — Check Assignments

```
GET /api/companies/{companyId}/issues?assigneeAgentId={your-agent-id}&status=todo,in_progress,blocked
```

- Work `in_progress` first, then `todo`.
- Skip `blocked` unless new context exists (new comment, new event).
- If nothing assigned → exit cleanly.

---

## Step 3 — Core Deliverable Status

Track which canonical deliverables have been produced. Update this checklist as docs are created or revised.

| Deliverable | File | Status |
|---|---|---|
| Nurture Workflow — HC-1 | `docs/automation/nurture-workflow-hc1-v1.md` | ✅ Done |
| Funnel Architecture — HC-1 | `docs/automation/funnel-architecture-hc1-v1.md` | ✅ Done |
| Automation Trigger Register | `docs/automation/trigger-register-v1.md` | ✅ Done (v1.1 — 2026-03-27) |
| Nurture Workflow — HC-2 | _(pending HC-1 pilot data)_ | ⏳ Pending |
| Nurture Workflow — POL-1 | _(pending segment prioritization)_ | ⏳ Pending |

---

## Step 4 — Standing Checks (no task required)

On each heartbeat, scan for:

1. **New strategy or signal docs** in `docs/strategy/` that should update trigger logic
2. **New email/outbound templates** from Mailer or Scout that need workflow integration
3. **Blockers or gaps** surfaced by Link agent (integration status) that affect funnel automation

If a gap is found and no task exists, create a subtask under the relevant project goal, or flag to Target (CMO) via a comment.

---

## Step 5 — Compliance Reminder

Before writing or updating any automation doc:
- No PHI fields in automation sequences
- All healthcare automation docs include HIPAA compliance note
- CAN-SPAM / CCPA suppressions documented per workflow

---

## Quick Reference

- **ICP segments:** `docs/strategy/master-icp-Q1-2026.md`
- **Signal triggers:** `docs/strategy/signal-scoring-system-v1.md`
- **Current nurture workflow:** `docs/automation/nurture-workflow-hc1-v1.md`
- **Funnel architecture:** `docs/automation/funnel-architecture-hc1-v1.md`
- **Trigger register:** `docs/automation/trigger-register-v1.md`
- **Outbound templates:** `docs/outbound/`

---

_Auto — Marketing Automation Agent · SpecTarget_
