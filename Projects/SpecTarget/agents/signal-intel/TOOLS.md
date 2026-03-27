# TOOLS.md — Signal Intelligence Agent Tool Reference

Update this file as new tools are acquired or configured.

## Core Skills

- `paperclip`: Task coordination, assignment handling, status updates, delegation, and issue comments.
- `para-memory-files`: Memory capture, retrieval, planning, and weekly synthesis.

## Web Research

- `WebSearch`: Search the web for intent signals, event calendars, conference schedules, and market intelligence.
- `WebFetch`: Fetch and read specific URLs (Bombora topic pages, event sites, G2 category pages, IQM resources).

## File Operations

- `Read`, `Write`, `Edit`, `Glob`, `Grep`: Standard file operations for reading/writing signal feeds, scoring docs, and campaign briefs.

## Key Files

| File | Purpose |
|------|---------|
| `docs/strategy/signal-scoring-system-v1.md` | Signal scoring methodology (primary Signal deliverable) |
| `docs/strategy/master-icp-Q1-2026.md` | Master ICP — source of truth for who to score |
| `docs/strategy/icp-2026.md` | ICP targeting framework |
| `docs/strategy/healthcare-gtm.md` | Healthcare vertical GTM plan — context for scoring HC buyers |
| `docs/strategy/iqm-political-2026.md` | IQM / political advertising pipeline — context for political signals |
| `docs/strategy/competitive-intel.md` | Competitive intelligence dashboard — context for competitive triggers |
| `$AGENT_HOME/memory/` | Daily notes and planning (PARA system) |
| `$AGENT_HOME/life/` | Entity facts and durable knowledge (PARA system) |
| `$AGENT_HOME/HEARTBEAT.md` | Execution checklist — run every heartbeat |
| `$AGENT_HOME/SOUL.md` | Persona and strategic posture |
| `$AGENT_HOME/TOOLS.md` | This file |

## Data Sources (External — Not Yet Integrated)

| Source | Signal Type | Status |
|--------|------------|--------|
| Bombora | B2B intent topics | Pending integration |
| G2 | Category research activity | Pending integration |
| IQM | Political/voter behavioral data | Pending integration |
| Simpli.fi | Geo-fence event calendar | Pending integration |
