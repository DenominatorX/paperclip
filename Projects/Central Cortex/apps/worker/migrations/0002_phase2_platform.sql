-- Central Cortex — Phase 2 Platform Migration
-- Tables: cc_agents, cc_issues, cc_projects, cc_approvals

-- ---------------------------------------------------------------------------
-- cc_projects
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cc_projects (
  id           TEXT PRIMARY KEY NOT NULL,
  company_id   TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  description  TEXT,
  status       TEXT NOT NULL DEFAULT 'active'
                 CHECK (status IN ('active','archived','completed')),
  created_by   TEXT NOT NULL REFERENCES users(id),
  created_at   INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at   INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS cc_projects_company_idx ON cc_projects (company_id);

-- ---------------------------------------------------------------------------
-- cc_agents
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cc_agents (
  id               TEXT PRIMARY KEY NOT NULL,
  company_id       TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  project_id       TEXT REFERENCES cc_projects(id) ON DELETE SET NULL,
  name             TEXT NOT NULL,
  role             TEXT NOT NULL DEFAULT 'engineer'
                     CHECK (role IN ('ceo','manager','architect','engineer','qa','designer')),
  model_id         TEXT,                          -- assigned model
  provider_id      TEXT,                          -- assigned provider
  status           TEXT NOT NULL DEFAULT 'idle'
                     CHECK (status IN ('idle','running','paused','retired')),
  budget_cents     INTEGER NOT NULL DEFAULT 0,    -- monthly budget cap
  spent_cents      INTEGER NOT NULL DEFAULT 0,    -- current month spend
  last_heartbeat   INTEGER,                       -- unix timestamp
  metadata         TEXT,                          -- JSON blob
  created_at       INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at       INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS cc_agents_company_idx ON cc_agents (company_id);
CREATE INDEX IF NOT EXISTS cc_agents_project_idx ON cc_agents (project_id);

-- ---------------------------------------------------------------------------
-- cc_issues
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cc_issues (
  id              TEXT PRIMARY KEY NOT NULL,
  company_id      TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  project_id      TEXT REFERENCES cc_projects(id) ON DELETE SET NULL,
  parent_id       TEXT REFERENCES cc_issues(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  description     TEXT,
  status          TEXT NOT NULL DEFAULT 'backlog'
                    CHECK (status IN ('backlog','todo','in_progress','in_review','done','blocked','cancelled')),
  priority        TEXT NOT NULL DEFAULT 'medium'
                    CHECK (priority IN ('critical','high','medium','low')),
  assignee_agent_id TEXT REFERENCES cc_agents(id) ON DELETE SET NULL,
  created_by      TEXT NOT NULL REFERENCES users(id),
  issue_number    INTEGER NOT NULL,
  started_at      INTEGER,
  completed_at    INTEGER,
  created_at      INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at      INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS cc_issues_company_idx ON cc_issues (company_id);
CREATE INDEX IF NOT EXISTS cc_issues_project_idx ON cc_issues (project_id);
CREATE INDEX IF NOT EXISTS cc_issues_assignee_idx ON cc_issues (assignee_agent_id);
CREATE UNIQUE INDEX IF NOT EXISTS cc_issues_number_company_uniq ON cc_issues (issue_number, company_id);

-- Issue number sequence per company (stored as KV-like counter in this table)
CREATE TABLE IF NOT EXISTS cc_issue_counters (
  company_id TEXT PRIMARY KEY NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  last_number INTEGER NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------------------
-- cc_approvals
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cc_approvals (
  id           TEXT PRIMARY KEY NOT NULL,
  company_id   TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  issue_id     TEXT REFERENCES cc_issues(id) ON DELETE SET NULL,
  title        TEXT NOT NULL,
  description  TEXT,
  status       TEXT NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending','approved','rejected','cancelled')),
  requested_by TEXT NOT NULL REFERENCES users(id),
  resolved_by  TEXT REFERENCES users(id),
  resolved_at  INTEGER,
  created_at   INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at   INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS cc_approvals_company_idx ON cc_approvals (company_id);
CREATE INDEX IF NOT EXISTS cc_approvals_issue_idx ON cc_approvals (issue_id);

-- ---------------------------------------------------------------------------
-- cc_issue_comments
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cc_issue_comments (
  id         TEXT PRIMARY KEY NOT NULL,
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  issue_id   TEXT NOT NULL REFERENCES cc_issues(id) ON DELETE CASCADE,
  author_id  TEXT NOT NULL REFERENCES users(id),
  body       TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS cc_issue_comments_issue_idx ON cc_issue_comments (issue_id);
