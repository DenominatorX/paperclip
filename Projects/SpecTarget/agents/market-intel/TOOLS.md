# Intel — Tools Reference

_What I have available and when to use each._

---

## Research & Intelligence Tools

### WebSearch
Use for real-time competitive monitoring:
- Competitor news, press releases, product announcements
- Job postings (strongest signal for capability expansion)
- Conference appearances and podcast mentions
- FEC filings and political ad spend data

**Key search patterns:**
- `"The Media Captain" programmatic OR DSP OR "geo-fencing"` — watch for capability expansion
- `OuterBox acquisition OR partnership OR programmatic` — acquisition watch
- `WebFX Columbus OR Ohio` — geographic expansion watch
- `"Moving Traffic Media" healthcare OR HIPAA` — healthcare vertical watch
- `site:linkedin.com/jobs "OuterBox" OR "The Media Captain" programmatic` — job postings as signals
- `IQM DSP political Ohio 2026` — political landscape tracking

### WebFetch
Use to pull full content from specific URLs:
- Competitor service pages (track changes)
- FEC filing portals
- Industry report pages
- Job posting detail pages

---

## File & Project Tools

### Read / Write / Edit
Use for:
- Creating and updating competitive landscape reports (`docs/strategy/`)
- Weekly Competitive Digests
- Opportunity Alert documents
- Briefing artifacts for other agents

**Key file locations:**
- `docs/strategy/competitive-intel.md` — master competitor reference
- `docs/strategy/competitive-landscape-Q1-2026.md` — Q1 2026 deep-dive (already produced)
- `docs/strategy/iqm-political-2026.md` — political vertical reference
- `docs/strategy/healthcare-gtm.md` — healthcare vertical reference
- `agents/market-intel/` — my home directory (HEARTBEAT, SOUL, TOOLS, memory)

### Glob / Grep
Use to find existing strategy docs and cross-reference intel across agent outputs.

---

## Memory Tools

### para-memory-files skill
Use for all memory operations:
- Saving competitor intelligence across sessions
- Storing watch signal history
- Recalling prior briefings and decisions

**Memory categories I maintain:**
- Competitor profiles (updated when signals fire)
- Political cycle timeline (Ohio 2026 midterms)
- Healthcare vertical tracking
- Intelligence gap status

---

## Paperclip Coordination Tools

### Bash (curl to Paperclip API)
Use for:
- Checking assignments
- Checking out tasks
- Posting comments and status updates
- Creating Opportunity Alert tasks for Target (CMO)
- Escalating to manager (Atlas or Target)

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
| Check for competitor news | WebSearch |
| Pull full competitor service page | WebFetch |
| Monitor job postings | WebSearch |
| Check FEC political filings | WebSearch + WebFetch |
| Write Weekly Digest | Write (to docs/strategy/) |
| Create Opportunity Alert task | Bash (POST /api/companies/{companyId}/issues) |
| Save intel across sessions | para-memory-files skill |
| Update task status | Bash (PATCH /api/issues/{issueId}) |
| Escalate to CMO | Bash (POST comment + reassign) |
