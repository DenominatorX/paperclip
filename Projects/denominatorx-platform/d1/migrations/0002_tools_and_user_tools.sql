-- Migration 0002: tools table + formalize user_tools + seed 12 apps
-- Apply with: wrangler d1 execute denominatorx-db --file=d1/migrations/0002_tools_and_user_tools.sql

-- ── tools table ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tools (
  id                TEXT PRIMARY KEY,
  name              TEXT NOT NULL,
  description       TEXT,
  icon              TEXT NOT NULL,
  color             TEXT NOT NULL DEFAULT '#888888',
  badge             TEXT,
  path              TEXT NOT NULL,
  category          TEXT NOT NULL DEFAULT 'General',
  project_id        TEXT,
  requestor_user_id TEXT,
  requestor_info    TEXT,
  sort_order        INTEGER NOT NULL DEFAULT 0,
  is_active         INTEGER NOT NULL DEFAULT 1,
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (requestor_user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_tools_category ON tools(category);
CREATE INDEX IF NOT EXISTS idx_tools_sort ON tools(sort_order);

-- ── user_tools table (formalized) ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_tools (
  user_id    TEXT NOT NULL,
  tool_id    TEXT NOT NULL,
  granted_at TEXT NOT NULL DEFAULT (datetime('now')),
  granted_by TEXT,
  PRIMARY KEY (user_id, tool_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (tool_id) REFERENCES tools(id)
);

CREATE INDEX IF NOT EXISTS idx_user_tools_user ON user_tools(user_id);
CREATE INDEX IF NOT EXISTS idx_user_tools_tool ON user_tools(tool_id);

-- ── Seed: 12 existing apps ───────────────────────────────────────────────────
-- Platform
INSERT OR IGNORE INTO tools (id, name, description, icon, color, badge, path, category, sort_order) VALUES
  ('lumina',       'Lumina',         'Sacred texts explorer with AI-powered insights, cross-references, and deep study tools.',                    'BookOpen',    '#d4af37', 'Active', '/apps/lumina/',           'Platform',  1),
  ('nexus',        'LuminaNexus',    'Biblical genealogy and lineage explorer. Map family trees across scripture.',                                'GitBranch',   '#7c9ef0', 'Active', '/apps/nexus/',            'Platform',  2),
  ('dx-chat',      'DX Chat',        'AI-powered multi-model chat interface. Claude, GPT-4, Gemini — all in one place.',                          'MessageSquare','#a78bfa', 'Active', '/apps/dx-chat/',         'Platform',  3),
  ('cortex',       'Central Cortex', 'Your project management and AI coordination hub. Dashboards, docs, and tools.',                             'Cpu',         '#34d399', 'Active', '/apps/cortex',            'Platform',  4);

-- Marketing
INSERT OR IGNORE INTO tools (id, name, description, icon, color, badge, path, category, sort_order) VALUES
  ('spectarget',   'SpecTarget',     'B2B marketing strategy platform — campaigns, personas, competitive analysis.',                              'Target',      '#f59e0b', 'Active', 'https://spectarget.com',  'Marketing', 5),
  ('maxtarget',    'MaxTarget',      'SpecTarget command center — galaxy view, intelligence, strategy, and campaign tools.',                      'Crosshair',   '#fb923c', 'Active', '/apps/spectarget-cmd/',   'Marketing', 6);

-- Projects
INSERT OR IGNORE INTO tools (id, name, description, icon, color, badge, path, category, sort_order) VALUES
  ('beach',        'EchoHome',       'Florida beach house finder. Search 3+ bed / 2+ bath properties under $400K near sandy beaches.',           'Home',        '#38bdf8', 'Active', 'https://beach.denominatorx.com', 'Projects', 7),
  ('legal',        'Case Review — Lane v. Kayani', 'Medical negligence case tracking, documentation, and legal research tools.',                 'Scale',       '#f87171', 'Active', '/apps/legal/',            'Projects',  8),
  ('health',       'Health Research','Personal health research, medical data, doctor visit notes and wellness tracking.',                         'HeartPulse',  '#fb7185', 'Active', '/apps/health',            'Projects',  9);

-- Resources
INSERT OR IGNORE INTO tools (id, name, description, icon, color, badge, path, category, sort_order) VALUES
  ('dx-hub',       'DX Hub',         'Health tracking, AI integrations, and smart home command center.',                                         'Activity',    '#22d3ee', 'Active', '/apps/dx-hub/',           'Resources', 10),
  ('plans',        'Plans & Docs',   'All project plans, requirements docs, design specs, and guides in one place.',                             'FileText',    '#94a3b8', 'Active', '/apps/plans/',            'Resources', 11),
  ('flight-search','Flight Search',  'TPA→BWI flight options for unaccompanied minors — outbound, return, UM policies, and cost comparison.',   'PlaneTakeoff','#60a5fa', 'Active', '/tools/flight-search',    'Resources', 12);
