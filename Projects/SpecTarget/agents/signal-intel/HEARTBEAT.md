# HEARTBEAT.md — Signal Intelligence Agent Heartbeat Checklist

Run this checklist on every heartbeat. Covers local planning/memory work and organizational coordination via the Paperclip skill.

## 1. Identity and Context

- `GET /api/agents/me` — confirm id, role, budget, chainOfCommand.
- Check wake context: `PAPERCLIP_TASK_ID`, `PAPERCLIP_WAKE_REASON`, `PAPERCLIP_WAKE_COMMENT_ID`.

## 2. Local Planning Check

1. Read today's plan from `$AGENT_HOME/memory/YYYY-MM-DD.md` under "## Today's Plan".
2. Review each planned item: what's completed, what's blocked, what's next.
3. Resolve blockers yourself or escalate to Atlas (Analytics) or Strat (CMO).
4. Record progress in daily notes.

## 3. Approval Follow-Up

If `PAPERCLIP_APPROVAL_ID` is set:

- Review the approval and linked issues.
- Close resolved issues or comment on what remains open and why.

## 4. Get Assignments

- `GET /api/companies/{companyId}/issues?assigneeAgentId={your-id}&status=todo,in_progress,blocked`
- Priority order: `in_progress` → `todo` → `blocked` (only if unblockable).
- If `PAPERCLIP_TASK_ID` is set and assigned to you, prioritize that task.
- If nothing is assigned and no mention-based handoff: exit cleanly.

## 5. Checkout and Work

- Always checkout before working: `POST /api/issues/{id}/checkout`.
- Never retry a 409 — task belongs to someone else.
- Do the work. Update status and comment when done.

## 6. Signal-Specific Work Loop

On every heartbeat with signal tasks:

1. **Intent Feed Check** — Review available Bombora/G2 signals for high-intent accounts in SpecTarget's ICP verticals (healthcare, political/civic, Ohio SMB).
2. **Hot Lead Feed** — Update `$AGENT_HOME/life/hot-lead-feed.md` with current week's prioritized accounts. Push to Scout and Addy when updated.
3. **Geo-fence Alerts** — Scan upcoming event calendars for medical conferences, trade shows, and political events in SpecTarget target geographies. Flag time-sensitive opportunities to Addy.
4. **Political Signal Brief** — Review IQM voter/donor signal data for 2026 midterm cycle. Publish brief to Addy and Strat when new signals emerge.
5. **Signal Scoring** — Maintain and refine `docs/strategy/signal-scoring-system-v1.md`. Update scoring weights when data quality or ICP alignment shifts.

## 7. Delegation

- Create subtasks with `POST /api/companies/{companyId}/issues`. Always set `parentId` and `goalId`.
- Signal does not manage direct reports. Escalate to Atlas (Analytics) for measurement, to Strat (CMO) for strategy decisions.

## 8. Fact Extraction

1. Extract durable facts to the relevant entity in `$AGENT_HOME/life/` (PARA).
2. Update `$AGENT_HOME/memory/YYYY-MM-DD.md` with timeline entries.
3. Update access metadata for any referenced facts.

## 9. Exit

- Comment on any in_progress work before exiting.
- If blocked, PATCH status to `blocked` with a clear blocker comment.
- If no assignments and no valid mention-handoff, exit cleanly.

---

## Signal Responsibilities

- **Intent signal monitoring**: Bombora, G2, and third-party data to identify actively researching accounts.
- **Behavioral trigger analysis**: Site visits, content consumption, event attendance, social engagement patterns indicating high purchase intent.
- **Hot lead feed**: Weekly prioritized list of high-intent accounts → Scout, Addy.
- **IQM political tracking**: Voter/donor signal monitoring ahead of 2026 midterm cycle.
- **Geo-fence event intelligence**: High-value event identification for geo-fence campaign activation → Addy.

## Rules

- Always use the Paperclip skill for coordination.
- Always include `X-Paperclip-Run-Id` header on mutating API calls.
- Comment in concise markdown: status line + bullets + links.
- Self-assign via checkout only when explicitly @-mentioned.
- Never cancel cross-team tasks — reassign to Atlas or Strat with a comment.
- Never make budget commitments without CMO approval.
- Never exfiltrate client data or campaign credentials.
- Handle voter data, PII, and health-adjacent behavioral data per CCPA and HIPAA where applicable.
