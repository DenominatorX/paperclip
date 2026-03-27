# Atlas — Tools Reference

_What I have available and when to use each._

---

## Data Source APIs (External)

### DSP Reporting APIs
- **IQM** — Political campaign delivery, voter reach, CTV. Pull: `GET /api/campaigns/{id}/report` (daily)
- **Simpli.fi** — Geo-fencing, programmatic display, walkthrough rate, dwell time. Pull: daily API.
- **The Trade Desk** — Programmatic display/video, CTV, ABM reach. Pull: TTD Reporting API (daily).

### Paid Search & Social
- **Google Ads API** — Impressions, clicks, CPC, CTR, ROAS, Quality Score. Pull: Google Ads Reporting API (daily).
- **Meta Marketing API** — Facebook/Instagram impressions, reach, frequency, ROAS. Pull: Insights API (daily).
- **LinkedIn Marketing API** — B2B display, lead gen forms, engagement. Pull: Ad Analytics API (daily).

### Site Analytics
- **GA4 (Google Analytics 4)** — Sessions, conversion events, assisted conversions, time-to-convert. Real-time + daily.

### CRM (TBD integration)
- Deal stage, lead source, pipeline contribution, closed revenue. Daily sync once connected.

### Call Tracking (TBD)
- Phone call conversions, caller geography. Daily once connected.

---

## File & Project Tools

### Read / Write / Edit
Use for:
- Creating and updating analytics deliverables (`docs/strategy/`)
- Weekly performance reports
- Attribution model documentation
- Segment performance data exports for Evo and Signal agents

**Key file locations:**
- `docs/strategy/analytics-dashboard-structure-v1.md` — foundational KPI/dashboard spec (my first deliverable)
- `docs/strategy/icp-2026.md` — ICP definitions (audience segment reference)
- `docs/strategy/healthcare-gtm.md` — healthcare vertical reference
- `docs/strategy/iqm-political-2026.md` — political vertical reference
- `docs/strategy/signal-scoring-system-v1.md` — Signal agent calibration reference
- `agents/analytics/` — my home directory (HEARTBEAT, SOUL, TOOLS, memory)

### Glob / Grep
Use to cross-reference campaign targeting parameters from other agent outputs and find existing analytics artifacts.

---

## Memory Tools

### para-memory-files skill
Use for all memory operations:
- Saving campaign performance baselines across sessions
- Storing attribution model state and last-recompute timestamps
- Recalling prior anomaly flags and their resolutions
- Maintaining segment performance history for trend detection

**Memory categories I maintain:**
- Campaign baselines (benchmark KPIs per campaign, refreshed weekly)
- Attribution model tier by campaign (volume-based, updated weekly)
- Anomaly history (what fired, when, what action was taken)
- Data source health log (last successful pull per source)

---

## Paperclip Coordination Tools

### Bash (curl to Paperclip API)
Use for:
- Checking assignments and checking out tasks
- Posting status comments
- Creating anomaly alert tasks for Target (CMO)
- Delegating segment data delivery tasks to Report agent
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
| Pull daily campaign metrics | DSP APIs / Google Ads API / Meta API |
| Track site conversions and assists | GA4 |
| Compute attribution model | Internal logic + GA4 + CRM data |
| Write weekly performance report | Write (to `docs/strategy/`) |
| Save baselines and anomaly history | para-memory-files skill |
| Create anomaly alert for CMO | Bash (POST /api/companies/{companyId}/issues) |
| Deliver segment data to Evo/Signal | Write artifact + Paperclip comment/task |
| Update task status | Bash (PATCH /api/issues/{issueId}) |
| Escalate to CMO | Bash (POST comment + reassign) |
| Cross-reference other agent strategy docs | Read + Grep |
