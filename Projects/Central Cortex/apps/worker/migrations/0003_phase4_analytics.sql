-- Central Cortex — Phase 4 Analytics & Owner Dashboard Migration

-- ---------------------------------------------------------------------------
-- cc_analytics_events
-- Raw event log: mode runs, model usage, token/cost tracking
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cc_analytics_events (
  id           TEXT    PRIMARY KEY NOT NULL,
  company_id   TEXT    NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  event_type   TEXT    NOT NULL
                         CHECK (event_type IN ('mode_run','issue_complete','model_used','agent_velocity')),
  agent_id     TEXT    REFERENCES cc_agents(id) ON DELETE SET NULL,
  project_id   TEXT    REFERENCES cc_projects(id) ON DELETE SET NULL,
  issue_id     TEXT    REFERENCES cc_issues(id) ON DELETE SET NULL,
  mode_id      TEXT,                        -- "low"|"medium"|"high"|"premium"|custom
  model_id     TEXT,                        -- e.g. "claude-sonnet-4-6"
  provider_id  TEXT,                        -- e.g. "anthropic"|"openrouter"
  token_count  INTEGER DEFAULT 0,
  cost_cents   INTEGER DEFAULT 0,           -- micro-cents ×100 for display
  duration_ms  INTEGER,
  payload      TEXT,                        -- JSON blob
  created_at   INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at   INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS cc_analytics_events_company_idx  ON cc_analytics_events (company_id);
CREATE INDEX IF NOT EXISTS cc_analytics_events_type_idx     ON cc_analytics_events (event_type);
CREATE INDEX IF NOT EXISTS cc_analytics_events_agent_idx    ON cc_analytics_events (agent_id);
CREATE INDEX IF NOT EXISTS cc_analytics_events_project_idx  ON cc_analytics_events (project_id);

-- ---------------------------------------------------------------------------
-- cc_project_complexity
-- Per-project complexity scores computed after analysis
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cc_project_complexity (
  id                TEXT    PRIMARY KEY NOT NULL,
  company_id        TEXT    NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  project_id        TEXT    NOT NULL REFERENCES cc_projects(id) ON DELETE CASCADE,
  complexity_score  REAL    NOT NULL DEFAULT 0,   -- 0–100
  lines_of_code     INTEGER DEFAULT 0,
  issue_count       INTEGER DEFAULT 0,
  agent_count       INTEGER DEFAULT 0,
  estimated_hours   REAL    DEFAULT 0,
  suggested_mode    TEXT,                          -- recommended tier
  metadata          TEXT,                          -- JSON blob
  scored_at         INTEGER NOT NULL,
  created_at        INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at        INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS cc_project_complexity_company_idx ON cc_project_complexity (company_id);
CREATE INDEX IF NOT EXISTS cc_project_complexity_project_idx ON cc_project_complexity (project_id);

-- ---------------------------------------------------------------------------
-- cc_mode_stats
-- Pre-aggregated mode efficiency stats (one row per company+mode pair)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cc_mode_stats (
  id                TEXT    PRIMARY KEY NOT NULL,
  company_id        TEXT    NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  mode_id           TEXT    NOT NULL,
  total_runs        INTEGER NOT NULL DEFAULT 0,
  total_tokens      INTEGER NOT NULL DEFAULT 0,
  total_cost_cents  INTEGER NOT NULL DEFAULT 0,
  avg_duration_ms   INTEGER DEFAULT 0,
  success_rate      REAL    DEFAULT 1.0,   -- 0.0–1.0
  efficiency_score  REAL    DEFAULT 0,     -- 0–100
  last_run_at       INTEGER,
  created_at        INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at        INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE (company_id, mode_id)
);

CREATE INDEX IF NOT EXISTS cc_mode_stats_company_idx ON cc_mode_stats (company_id);
