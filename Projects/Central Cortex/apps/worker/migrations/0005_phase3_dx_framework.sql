-- Central Cortex — Phase 3 DX-Framework Engine Migration
-- D1 (SQLite) via Wrangler
-- Applied by: CC Backend via `wrangler d1 migrations apply CC_DB`
-- Tables: dx_projects, dx_pipelines, dx_phases, dx_phase_gates,
--         worker_packets, oracle_tiers, providers
-- Prerequisite: 0001_phase1_foundation.sql must be applied first

-- ---------------------------------------------------------------------------
-- dx_projects
-- Top-level project lifecycle container. One per project run.
-- tier_mode determines which Oracle + model configuration is used.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dx_projects (
  id                    TEXT PRIMARY KEY NOT NULL,
  company_id            TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  created_by_user_id    TEXT NOT NULL REFERENCES users(id),
  title                 TEXT NOT NULL,
  description           TEXT,
  status                TEXT NOT NULL DEFAULT 'draft'
                          CHECK (status IN ('draft','active','paused','completed','archived')),
  tier_mode             TEXT NOT NULL DEFAULT 'medium'
                          CHECK (tier_mode IN ('low','medium','high','premium','custom')),
  current_phase_index   INTEGER NOT NULL DEFAULT 0,
  complexity_score      INTEGER, -- 1-100, assigned by Main Oracle at inception
  metadata              TEXT,    -- JSON key-value store for extensions
  created_at            INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at            INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS dx_projects_company_idx
  ON dx_projects (company_id);

-- ---------------------------------------------------------------------------
-- dx_pipelines
-- Ordered phase sequence for a project. Created when project goes active.
-- One pipeline per project (1:1).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dx_pipelines (
  id            TEXT PRIMARY KEY NOT NULL,
  company_id    TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  project_id    TEXT NOT NULL REFERENCES dx_projects(id) ON DELETE CASCADE,
  name          TEXT NOT NULL DEFAULT 'Main Pipeline',
  total_phases  INTEGER NOT NULL DEFAULT 7,
  created_at    INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at    INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS dx_pipelines_company_idx
  ON dx_pipelines (company_id);

CREATE INDEX IF NOT EXISTS dx_pipelines_project_idx
  ON dx_pipelines (project_id);

-- ---------------------------------------------------------------------------
-- dx_phases
-- Individual phase within a pipeline. phase_index is 0-based ordering.
-- allowed_models: JSON array of model IDs permitted (enforced at runtime).
-- assigned_agent_role: only this role can run worker packets in this phase.
-- human_required: if 1, gate MUST be validated by a human (validated_by_user_id).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dx_phases (
  id                    TEXT PRIMARY KEY NOT NULL,
  company_id            TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  pipeline_id           TEXT NOT NULL REFERENCES dx_pipelines(id) ON DELETE CASCADE,
  phase_index           INTEGER NOT NULL,
  name                  TEXT NOT NULL,
  description           TEXT,
  status                TEXT NOT NULL DEFAULT 'pending'
                          CHECK (status IN ('pending','active','gate_review','completed','skipped')),
  allowed_models        TEXT, -- JSON string[]  e.g. '["claude-opus-4-6","claude-sonnet-4-6"]'
  assigned_agent_role   TEXT, -- e.g. 'architect', 'backend', 'frontend', 'data_guy'
  human_required        INTEGER NOT NULL DEFAULT 0 CHECK (human_required IN (0,1)),
  started_at            INTEGER,
  completed_at          INTEGER,
  created_at            INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at            INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS dx_phases_company_idx
  ON dx_phases (company_id);

CREATE INDEX IF NOT EXISTS dx_phases_pipeline_idx
  ON dx_phases (pipeline_id);

-- phase_index unique within a pipeline
CREATE UNIQUE INDEX IF NOT EXISTS dx_phases_pipeline_index_uniq
  ON dx_phases (pipeline_id, phase_index);

-- ---------------------------------------------------------------------------
-- dx_phase_gates
-- Hard stop between phases. Evidence required. Self-reporting is forbidden:
--   submitted_by_agent_id != validated_by_agent_id (enforced at API level).
--   If human_required = 1 on the phase, validated_by_user_id must be non-null.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS dx_phase_gates (
  id                      TEXT PRIMARY KEY NOT NULL,
  company_id              TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  phase_id                TEXT NOT NULL REFERENCES dx_phases(id) ON DELETE CASCADE,
  status                  TEXT NOT NULL DEFAULT 'pending'
                            CHECK (status IN ('pending','submitted','approved','rejected')),
  evidence_url            TEXT,   -- link to artifact, test report, PR, etc.
  evidence_notes          TEXT,   -- written summary of completed work
  submitted_by_agent_id   TEXT,   -- the agent requesting gate passage
  validated_by_user_id    TEXT,   -- human validator (required when human_required = 1)
  validated_by_agent_id   TEXT,   -- agent validator — MUST differ from submitted_by_agent_id
  rejection_reason        TEXT,   -- set when status = 'rejected'
  submitted_at            INTEGER,
  validated_at            INTEGER,
  created_at              INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at              INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS dx_phase_gates_company_idx
  ON dx_phase_gates (company_id);

CREATE INDEX IF NOT EXISTS dx_phase_gates_phase_idx
  ON dx_phase_gates (phase_id);

-- ---------------------------------------------------------------------------
-- worker_packets
-- Atomic, self-contained unit of work for one agent.
-- assigned_agent_id is locked — checkout by another agent returns 409.
-- allowed_models enforced at runtime before agent execution begins.
-- output validated against output_schema before packet is marked completed.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS worker_packets (
  id                  TEXT PRIMARY KEY NOT NULL,  -- also the task_id
  company_id          TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  phase_id            TEXT NOT NULL REFERENCES dx_phases(id) ON DELETE CASCADE,
  assigned_agent_id   TEXT NOT NULL,
  objective           TEXT NOT NULL,
  inputs              TEXT,   -- JSON object: input artifacts + data from prior phases
  constraints         TEXT,   -- JSON string[]: hard constraints
  definition_of_done  TEXT NOT NULL,
  output_schema       TEXT,   -- JSON Schema object for expected output shape
  next_handoff        TEXT,   -- agent role or ID that receives the output
  allowed_models      TEXT NOT NULL,  -- JSON string[] — ENFORCED at runtime
  status              TEXT NOT NULL DEFAULT 'queued'
                        CHECK (status IN ('queued','in_progress','blocked','completed','failed')),
  output              TEXT,   -- JSON actual output produced by agent
  started_at          INTEGER,
  completed_at        INTEGER,
  created_at          INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at          INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS worker_packets_company_idx
  ON worker_packets (company_id);

CREATE INDEX IF NOT EXISTS worker_packets_phase_idx
  ON worker_packets (phase_id);

CREATE INDEX IF NOT EXISTS worker_packets_agent_idx
  ON worker_packets (assigned_agent_id);

-- ---------------------------------------------------------------------------
-- oracle_tiers
-- Three-tier intelligence per project:
--   data_guy        → Data & Research Oracle (gathers context, scores complexity)
--   project_oracle  → Project Intelligence (manages phases, evaluates gates)
--   main_oracle     → Strategic Intelligence (high-level decisions, analytics)
-- One row per tier per project (unique constraint enforced).
-- temperature stored as integer * 100 (e.g. 70 = 0.70).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS oracle_tiers (
  id           TEXT PRIMARY KEY NOT NULL,
  company_id   TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  project_id   TEXT NOT NULL REFERENCES dx_projects(id) ON DELETE CASCADE,
  tier         TEXT NOT NULL
                 CHECK (tier IN ('data_guy','project_oracle','main_oracle')),
  model_id     TEXT NOT NULL,   -- e.g. 'claude-opus-4-6'
  provider_id  TEXT NOT NULL,   -- e.g. 'anthropic'
  system_prompt TEXT,
  temperature  INTEGER,         -- int * 100 (e.g. 70 = 0.70)
  max_tokens   INTEGER,
  active       INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  created_at   INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at   INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS oracle_tiers_company_idx
  ON oracle_tiers (company_id);

CREATE INDEX IF NOT EXISTS oracle_tiers_project_idx
  ON oracle_tiers (project_id);

-- Each project has exactly one config per tier
CREATE UNIQUE INDEX IF NOT EXISTS oracle_tiers_tier_project_uniq
  ON oracle_tiers (tier, project_id);

-- ---------------------------------------------------------------------------
-- providers
-- Registered AI provider metadata per company.
-- ACTUAL API keys are stored in Cloudflare KV — NOT here.
-- KV key pattern: cc:providerkey:{companyId}:{providerId}
-- has_key = 1 means a key is present in KV for this provider.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS providers (
  id          TEXT PRIMARY KEY NOT NULL,
  company_id  TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,    -- 'Anthropic', 'OpenAI', etc.
  slug        TEXT NOT NULL,    -- 'anthropic', 'openai', etc.
  base_url    TEXT,             -- optional override for custom/OpenRouter endpoints
  has_key     INTEGER NOT NULL DEFAULT 0 CHECK (has_key IN (0,1)),
  is_active   INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  created_at  INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at  INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS providers_company_idx
  ON providers (company_id);

CREATE UNIQUE INDEX IF NOT EXISTS providers_slug_company_uniq
  ON providers (slug, company_id);
