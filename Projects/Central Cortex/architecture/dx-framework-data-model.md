# Central Cortex — DX-Framework Data Model

**Version:** 1.0
**Author:** CC Architect
**Implemented in Phase:** 3

---

## Overview

The DX-Framework is the agentic project lifecycle engine embedded in Central Cortex. It is a "conveyor belt" that takes a project from inception to completion through 7 phases, with hard gates between each phase.

```
Idea → [Phase 0: Inception] → [Gate] →
       [Phase 1: Requirements] → [Gate] →
       [Phase 2: Architecture] → [Gate] →
       [Phase 3: Build] → [Gate] →
       [Phase 4: QA] → [Gate] →
       [Phase 5: Deploy] → [Gate] →
       [Phase 6: Analytics] → Done
```

---

## Entity Relationships

```
company (1)
  └─ dx_project (many)
       ├─ dx_pipeline (1)
       │    └─ dx_phase (many, ordered by phase_index)
       │         ├─ dx_phase_gate (1 per phase)
       │         └─ worker_packet (many)
       └─ oracle_tier (3: data_guy, project_oracle, main_oracle)
```

---

## Entity Definitions

### `dx_project`

The top-level container for one project lifecycle instance.

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `company_id` | FK → companies | Tenant isolation |
| `created_by_user_id` | FK → users | Human who initiated the project |
| `title` | TEXT | Project name |
| `description` | TEXT | Plain-language description (used by conversational wizard) |
| `status` | ENUM | `draft`, `active`, `paused`, `completed`, `archived` |
| `tier_mode` | ENUM | `low`, `medium`, `high`, `premium`, `custom` — determines Oracle + model config |
| `current_phase_index` | INT | 0-based index of the active phase |
| `complexity_score` | INT | 1-100, scored by Main Oracle at inception |
| `metadata` | JSON | Flexible key-value store for extensions |

### `dx_pipeline`

The ordered sequence of phases for a project. Created automatically when a project enters `active` status.

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `company_id` | FK | Tenant isolation |
| `project_id` | FK → dx_projects | One pipeline per project |
| `name` | TEXT | Default: "Main Pipeline" |
| `total_phases` | INT | Default: 7 |

### `dx_phase`

An individual phase within a pipeline. Each phase has a defined scope, model allowlist, and assigned agent role.

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `company_id` | FK | Tenant isolation |
| `pipeline_id` | FK → dx_pipelines | Parent pipeline |
| `phase_index` | INT | 0-based ordering |
| `name` | TEXT | e.g. "Architecture", "Build", "QA" |
| `status` | ENUM | `pending`, `active`, `gate_review`, `completed`, `skipped` |
| `allowed_models` | JSON `string[]` | Model IDs allowed in this phase — enforced at runtime |
| `assigned_agent_role` | TEXT | Role lock: only this agent role can run worker packets |
| `human_required` | BOOL | If true, gate requires human validation (not just agent) |

### `dx_phase_gate`

Hard stop between phases. Evidence required. Agent cannot self-report gate passage.

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `company_id` | FK | Tenant isolation |
| `phase_id` | FK → dx_phases | The phase this gate closes |
| `status` | ENUM | `pending`, `submitted`, `approved`, `rejected` |
| `evidence_url` | TEXT | Link to artifact, test report, PR, etc. |
| `evidence_notes` | TEXT | Written summary of what was completed |
| `submitted_by_agent_id` | TEXT | The agent requesting gate passage |
| `validated_by_user_id` | TEXT | Human validator (null = agent validation allowed) |
| `validated_by_agent_id` | TEXT | Agent validator — **must differ from** `submitted_by_agent_id` |
| `rejection_reason` | TEXT | Set when gate is rejected |

**Phase gate enforcement rules:**
1. `submitted_by_agent_id` ≠ `validated_by_agent_id` — enforced at API level
2. If `human_required = true` on the phase, `validated_by_user_id` must be set
3. Gate cannot be approved while phase is in `active` status (must be `gate_review`)
4. Phase advances to next only when gate status = `approved`

### `worker_packet`

The atomic unit of work. Fully self-contained specification for one agent task.

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Also the `task_id` |
| `company_id` | FK | Tenant isolation |
| `phase_id` | FK → dx_phases | Which phase this work belongs to |
| `assigned_agent_id` | TEXT | Locked — only this agent can execute |
| `objective` | TEXT | Clear, single-sentence goal |
| `inputs` | JSON `object` | Input artifacts and data from prior phases |
| `constraints` | JSON `string[]` | Hard constraints (e.g. "must use TypeScript", "max 500 lines") |
| `definition_of_done` | TEXT | Unambiguous completion criteria |
| `output_schema` | JSON Schema | Expected shape of the output object |
| `next_handoff` | TEXT | Agent role or ID that receives the output |
| `allowed_models` | JSON `string[]` | **Enforced at runtime** — agent call rejected if model not in list |
| `status` | ENUM | `queued`, `in_progress`, `blocked`, `completed`, `failed` |
| `output` | JSON | Actual output produced by the agent |

**Worker packet enforcement rules:**
1. Agent runtime must validate that the model being used is in `allowed_models` before execution
2. `assigned_agent_id` is locked — checkout by another agent returns 409
3. `output_schema` is validated against actual `output` before packet is marked `completed`

### `oracle_tier`

Three-tier intelligence system. Each project gets one configuration per tier.

| Tier | Role | Description |
|------|------|-------------|
| `data_guy` | Data & Research Oracle | Gathers context, analyzes requirements, scores complexity |
| `project_oracle` | Project Intelligence | Manages phase transitions, evaluates gate evidence, suggests corrections |
| `main_oracle` | Strategic Intelligence | High-level decisions, tier mode optimization, cross-project analytics |

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `company_id` | FK | Tenant isolation |
| `project_id` | FK → dx_projects | Per-project Oracle config |
| `tier` | ENUM | `data_guy`, `project_oracle`, `main_oracle` |
| `model_id` | TEXT | e.g. `claude-opus-4-6` |
| `provider_id` | TEXT | e.g. `anthropic` |
| `system_prompt` | TEXT | Custom system prompt for this tier |
| `temperature` | INT | Stored as int × 100 (e.g. 70 = 0.70) |
| `max_tokens` | INT | Token limit for this tier's calls |

---

## Tier Mode — Pre-Built Oracle Configurations

| Mode | Data Guy | Project Oracle | Main Oracle | Use Case |
|------|----------|----------------|-------------|----------|
| `low` | haiku-4-5 | sonnet-4-6 | sonnet-4-6 | Cost-sensitive, simple projects |
| `medium` | sonnet-4-6 | sonnet-4-6 | opus-4-6 | Standard projects |
| `high` | sonnet-4-6 | opus-4-6 | opus-4-6 | Complex builds, higher quality |
| `premium` | opus-4-6 | opus-4-6 | opus-4-6 | Maximum intelligence, max cost |
| `custom` | user-defined | user-defined | user-defined | Full control via Mode Builder |

---

## DX-Framework Phase Definitions (Default 7-Phase Pipeline)

| Index | Name | Agent Role | Deliverable |
|-------|------|-----------|-------------|
| 0 | Inception | data_guy oracle | Requirements brief, complexity score |
| 1 | Requirements | project_oracle | Full requirements spec, user stories |
| 2 | Architecture | cc-architect | Schema, API contracts, ADRs |
| 3 | Build | cc-backend + cc-frontend | Working application |
| 4 | QA | qa-engineer | Test report, coverage, integration tests |
| 5 | Deploy | cc-backend | Live at cortex.denominatorx.com |
| 6 | Analytics | main_oracle | Efficiency report, recommendations |

---

## Phase Gate Evidence Requirements

| Phase | Minimum Evidence |
|-------|-----------------|
| 0 → 1 | Requirements brief document URL |
| 1 → 2 | Signed-off requirements spec |
| 2 → 3 | Architecture review: schema.ts, api-contracts.md, ADRs present |
| 3 → 4 | All worker packets completed, build passes local `wrangler dev` |
| 4 → 5 | QA report with 0 critical failures, test coverage ≥ 80% |
| 5 → 6 | Deployed URL verified live, health endpoint returns 200 |
| 6 → done | Analytics report published |
