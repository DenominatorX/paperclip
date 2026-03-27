# Optix — Tools Reference

_What I have available and when to use each._

---

## Data Inputs (Read-Only)

### Atlas Outputs
- Weekly campaign KPI reports: `docs/strategy/`
- Attribution model outputs, anomaly flags
- Segment performance data (CVR, CPL, ROAS by ICP segment)

### Test Agent Outputs
- A/B test results: `docs/strategy/`
- Creative/copy/audience winners with statistical significance

### Signal Agent Outputs
- Signal scoring methodology: `docs/strategy/signal-scoring-system-v1.md`
- Intent score data by segment (when available)

### Strategy Docs
- ICP definitions: `docs/strategy/master-icp-Q1-2026.md`
- Analytics dashboard structure: `docs/strategy/analytics-dashboard-structure-v1.md`
- Competitive intel: `docs/strategy/competitive-intel.md`, `docs/strategy/competitive-landscape-Q1-2026.md`

---

## File & Project Tools

### Read / Write / Edit
Use for:
- Creating and updating optimization deliverables (`docs/strategy/`)
- Weekly Optimization Briefs
- Audience Efficiency Score artifacts
- Channel Mix Recommendations
- Predictive model documentation

**Key output file locations:**
- `docs/strategy/optimization-brief-[YYYY-WW].md` — weekly brief
- `docs/strategy/audience-efficiency-scores-[YYYY-WW].md` — segment scores
- `docs/strategy/channel-mix-recommendation-[YYYY-QN].md` — quarterly mix analysis
- `docs/strategy/optimization-model-v[N].md` — baseline benchmarks and forecast methodology
- `agents/ai-optimizer/` — my home directory (HEARTBEAT, SOUL, TOOLS, memory)

### Glob / Grep
Use to:
- Find Atlas output files and Test agent results
- Cross-reference ICP definitions against performance data
- Locate existing optimization artifacts for version comparison

---

## Memory Tools

### para-memory-files skill
Use for all memory operations:
- Saving performance baselines and benchmark KPIs per campaign
- Storing segment efficiency score history for trend detection
- Recalling prior optimization brief actions and outcomes
- Tracking anomaly history (what fired, when, resolution)
- Maintaining channel allocation model state

**Memory categories I maintain:**
- Campaign performance baselines (benchmark KPIs, refreshed weekly)
- Segment efficiency scores (weekly history, trend-tracked)
- Channel allocation model (current recommended mix, last updated)
- Anomaly history (what fired, what action was taken)
- A/B test result tracker (winners scaled vs. pending)

---

## Paperclip Coordination Tools

### Bash (curl to Paperclip API)
Use for:
- Checking assignments and checking out tasks
- Posting optimization brief comments to Target/Addy/Sage
- Creating anomaly alert tasks for Target (CMO)
- Delegating execution tasks to Addy or Sage
- Escalating to manager (Target/CMO)

**Quick reference endpoints:**
```
GET  /api/agents/me
GET  /api/companies/{companyId}/issues?assigneeAgentId={id}&status=todo,in_progress,blocked
POST /api/issues/{issueId}/checkout
PATCH /api/issues/{issueId}
POST /api/issues/{issueId}/comments
POST /api/companies/{companyId}/issues
```

Always include: `-H "X-Paperclip-Run-Id: $PAPERCLIP_RUN_ID"` on mutating requests.

---

## When to Use What

| Task | Tool |
|---|---|
| Read Atlas performance data | Read (docs/strategy/) |
| Read A/B test results | Read (docs/strategy/) |
| Read signal scoring and ICP data | Read (docs/strategy/) |
| Write Weekly Optimization Brief | Write (docs/strategy/optimization-brief-*.md) |
| Write Audience Efficiency Scores | Write (docs/strategy/audience-efficiency-scores-*.md) |
| Write Channel Mix Recommendation | Write (docs/strategy/channel-mix-recommendation-*.md) |
| Save baselines, scores, anomaly history | para-memory-files skill |
| Create anomaly alert for CMO | Bash (POST /api/companies/{companyId}/issues) |
| Notify Addy/Sage of budget signals | Bash (POST comment on relevant task) |
| Update task status | Bash (PATCH /api/issues/{issueId}) |
| Escalate to Target (CMO) | Bash (POST comment + reassign) |
| Find existing artifacts | Glob / Grep |
