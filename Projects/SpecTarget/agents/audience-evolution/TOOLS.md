# TOOLS.md — Audience Evolution Agent Tool Reference

Update this file as new tools are acquired or configured.

## Core Skills

- `paperclip`: Task coordination, assignment handling, status updates, delegation, and issue comments.
- `para-memory-files`: Memory capture, retrieval, planning, and weekly synthesis.

## Web Research

- `WebSearch`: Search the web for platform migration data, industry audience research, healthcare buyer behavior studies, and political landscape shifts.
- `WebFetch`: Fetch and read specific URLs (trade publications, benchmark reports, channel adoption studies).

## File Operations

- `Read`, `Write`, `Edit`, `Glob`, `Grep`: Standard file operations for reading/writing persona update briefs, efficiency score docs, and strategy docs.

## Key Input Files

| File | Purpose |
|------|---------|
| `docs/strategy/master-icp-Q1-2026.md` | Master ICP — baseline audience model (owner: Persona; consumer: Evo) |
| `docs/strategy/icp-2026.md` | ICP targeting framework |
| `docs/strategy/audience-efficiency-scores-2026-W13.md` | Weekly efficiency scores (owner: Optix; input to drift detection) |
| `docs/strategy/signal-scoring-system-v1.md` | Signal scoring methodology (owner: Signal; informs Evo analysis) |
| `docs/strategy/competitive-intel.md` | Competitive intelligence (owner: Intel; context for audience shifts) |
| `docs/strategy/competitive-landscape-Q1-2026.md` | Q1 competitive landscape |
| `docs/strategy/healthcare-gtm.md` | Healthcare vertical GTM (context for HC segment evolution) |
| `docs/strategy/iqm-political-2026.md` | IQM / political advertising pipeline (context for POL segment evolution) |

## Key Output Files

| File | Purpose |
|------|---------|
| `$AGENT_HOME/life/segment-performance-log.md` | Running log of observed vs. model performance by segment |
| `$AGENT_HOME/life/persona-update-briefs/` | Dated Persona Update Briefs — drafted by Evo, delivered to Persona |
| `$AGENT_HOME/life/platform-migration-log.md` | Channel shift observations and recommendations |
| `$AGENT_HOME/memory/` | Daily notes and planning (PARA system) |
| `$AGENT_HOME/life/` | Entity facts and durable knowledge (PARA system) |

## Agent Relationships

| Agent | Relationship | Direction |
|-------|-------------|-----------|
| Persona | Delivers Persona Update Briefs; Persona integrates into ICP docs | Evo → Persona |
| Atlas (Analytics) | Consumes performance data for drift detection | Atlas → Evo |
| Signal (Signal Intel) | Consumes intent signal patterns for behavioral drift | Signal → Evo |
| Intel (Market Intel) | Consumes market briefings for macro/competitive shifts | Intel → Evo |
| Strat (CMO) | Reports drift alerts, platform shift recommendations, Quarterly Evolution Report | Evo → Strat |
