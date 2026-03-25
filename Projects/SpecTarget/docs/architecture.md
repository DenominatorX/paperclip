# SpecTarget Agent Pipeline — Architecture

## Overview

SpecTarget runs a 23-agent agentic marketing platform built on Paperclip. Agents operate in discrete heartbeats, consuming upstream data and producing downstream artifacts. The pipeline spans four functional layers, orchestrated by the CEO (Spec) and CMO (Strat).

## Agent Roster by Layer

```
┌─────────────────────────────────────────────────────────┐
│                    LEADERSHIP LAYER                      │
│   CEO (Spec)  ←→  CMO (Strat)  ←→  Founding Eng (Speccy)│
└───────────────────────┬─────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
┌───────────────┐ ┌───────────┐ ┌──────────────┐
│ INTELLIGENCE  │ │ EXECUTION │ │ OPTIMIZATION │
│   (Phase 2)   │ │ (Phase 3) │ │  (Phase 4)   │
│               │ │           │ │              │
│ market-intel  │ │ ads       │ │ ab-testing   │
│ icp-persona   │ │ seo       │ │ ai-optimizer │
│ signal-intel  │ │ outbound  │ │ automation   │
│ audience-evol │ │ content   │ │              │
│ analytics     │ │ copywriter│ │              │
└───────────────┘ └───────────┘ └──────────────┘
                        │
                        ▼
        ┌───────────────────────────┐
        │  CREATIVE & CLIENT LAYER  │
        │        (Phase 5)          │
        │                           │
        │  sales-enablement         │
        │  designer                 │
        │  client-reporting         │
        └───────────────────────────┘
```

## Data Flow

```
External Signals
    │
    ▼
Intelligence Layer  ──────────────────────────────────────┐
(market-intel, icp-persona, signal-intel,                 │
 audience-evolution, analytics)                           │
    │                                                     │
    │  Briefs, personas, signals, KPIs                    │
    ▼                                                     │
Execution Layer                                           │
(ads, seo, outbound, content, copywriter)                 │
    │                                                     │
    │  Campaign output, content, leads                    │
    ▼                                                     │
Optimization Layer  ◄─────────────────────────────────────┘
(ab-testing, ai-optimizer, automation)      Performance data
    │
    │  Optimized params, automated actions
    ▼
Creative & Client Layer
(sales-enablement, designer, client-reporting)
    │
    │  Client deliverables, reports, sales assets
    ▼
Andy Walton (Client)
```

## Key Integration Points

| Platform      | Layer         | Purpose                                    |
|---------------|---------------|--------------------------------------------|
| IQM           | Execution     | Political advertising DSP                  |
| Simpli.fi     | Execution     | Geo-fencing campaigns                      |
| The Trade Desk| Execution     | Programmatic display/video                 |
| CRM           | Cross-layer   | Lead data, attribution, outbound sequences |
| Analytics stack| Intelligence | KPI tracking, attribution modeling         |

## Infrastructure Ownership

Speccy (Founding Engineer) owns:
- Pipeline orchestration and reliability
- API integrations to DSPs and analytics stack
- Shared agent tooling and utilities
- Phase 2–5 technical delivery

## Phase Rollout

| Phase | Layer          | Status    |
|-------|----------------|-----------|
| 1     | Leadership     | Active    |
| 2     | Intelligence   | Planned   |
| 3     | Execution      | Planned   |
| 4     | Optimization   | Planned   |
| 5     | Creative/Client| Planned   |
