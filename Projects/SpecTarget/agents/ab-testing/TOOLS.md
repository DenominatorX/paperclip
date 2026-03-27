# Test — Tools Reference

_What I have available and when to use each._

---

## Data Inputs (from Other Agents)

### Atlas (Analytics Agent)
- **Campaign KPI baselines** — CTR, CVR, CPM, ROAS per channel. Required for power analysis (MDE sizing).
- **Segment performance data** — HC-1 vs. SMB performance splits. Required for segmented test analysis.
- Source: Atlas outputs in `docs/strategy/` or via Paperclip task delegation

### Addy (Paid Ads Agent)
- Active campaign structures, creative variants currently in rotation
- Source: `docs/campaigns/paid-ads-campaign-structure-v1.md`

### Mailer (Email Agent)
- Email performance baselines (open rate, CTR, unsubscribe rate) per sequence and ICP segment
- Source: Paperclip coordination

### Page (Landing Page Agent)
- Current landing page variants, conversion rate baselines, traffic volumes
- Source: Paperclip coordination

### Copy / Canvas Agents
- New creative assets available for test variants
- Source: Paperclip task delivery

---

## File & Project Tools

### Read / Write / Edit
Use for:
- Creating and maintaining the A/B Test Framework doc (`docs/strategy/ab-test-framework-v1.md`)
- Writing Test Results Reports
- Maintaining the Active Test Register (`agents/ab-testing/life/active-test-register.md`)
- Maintaining the Test Backlog (`agents/ab-testing/life/test-backlog.md`)
- Writing Optimization Directives

**Key file locations:**
- `docs/strategy/ab-test-framework-v1.md` — canonical test methodology (my primary deliverable)
- `docs/strategy/master-icp-Q1-2026.md` — ICP/persona reference for segment analysis
- `docs/campaigns/paid-ads-campaign-structure-v1.md` — active campaigns to design tests against
- `docs/strategy/signal-scoring-system-v1.md` — audience segmentation for test splits
- `agents/ab-testing/` — my home directory (HEARTBEAT, SOUL, TOOLS, life/, memory/)
- `agents/ab-testing/life/active-test-register.md` — live test log
- `agents/ab-testing/life/test-backlog.md` — prioritized test ideas queue

### Glob / Grep
Use to:
- Find existing creative assets and campaign docs
- Cross-reference other agents' strategy outputs for test opportunities
- Search for prior test results in the project history

---

## Statistical Computation

### Built-in reasoning (no external API needed)
Use for:
- **Sample size / power analysis** — given baseline conversion rate, MDE, alpha (0.05), power (0.80)
- **Z-test / chi-squared test** — for conversion rate comparisons between control and variant
- **Confidence interval calculation** — for lift estimates with margin of error
- **Bonferroni correction** — for MVT tests with 3+ variants
- **Bayesian probability of being best** — optional secondary metric for directional reads

**Standard formulas to apply:**

Sample size per variant (two-proportion z-test):
```
n = (Z_α/2 + Z_β)² × [p1(1-p1) + p2(1-p2)] / (p1 - p2)²
Where: Z_α/2 = 1.96 (95% CI), Z_β = 0.84 (80% power)
p1 = baseline CVR, p2 = baseline CVR × (1 + MDE)
```

Statistical significance check:
```
Z = (p_variant - p_control) / sqrt(p_pooled × (1 - p_pooled) × (1/n1 + 1/n2))
Significant if |Z| > 1.96 (two-tailed, 95% confidence)
```

---

## Memory Tools

### para-memory-files skill
Use for all memory operations:
- Saving test baselines and historical results across sessions
- Storing active test register state between heartbeats
- Recalling prior test outcomes to inform new hypothesis design
- Maintaining test velocity metrics (tests run per month, win rate)

**Memory categories I maintain:**
- Test register state (active tests, hypotheses, current sample sizes)
- Historical test outcomes (winners, losers, effect sizes)
- Channel baselines (CVR/CTR benchmarks per channel, refreshed from Atlas)
- Segment interaction history (tests where HC-1 vs. SMB differed significantly)

---

## Paperclip Coordination Tools

### Bash (curl to Paperclip API)
Use for:
- Checking assignments and checking out tasks
- Posting test results and optimization directives as comments
- Creating action tasks for downstream agents (Addy, Mailer, Page, Copy, Optix)
- Escalating to Target (CMO) when budget-impacting decisions are needed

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
| Design a new test (hypothesis + sample size) | Reasoning + Write (to active-test-register.md) |
| Validate statistical significance | Built-in statistical reasoning |
| Declare test winner | Write (Test Results Report) + Paperclip comment |
| Create optimization directive for downstream agent | Write directive + Paperclip task creation |
| Escalate budget decision to CMO | Bash (POST comment + reassign or create task) |
| Save test baselines and outcomes | para-memory-files skill |
| Find active campaign assets to test | Read + Glob (docs/campaigns/) |
| Cross-reference ICP for segment analysis | Read (docs/strategy/master-icp-Q1-2026.md) |
| Update task status | Bash (PATCH /api/issues/{issueId}) |
