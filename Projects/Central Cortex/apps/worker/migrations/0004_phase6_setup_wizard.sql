-- Central Cortex — Phase 6 Setup Wizard Migration
-- D1 (SQLite) via Wrangler
-- Applied by: CC Backend via `wrangler d1 migrations apply CC_DB`
-- Tables: system_config
-- Prerequisite: 0003_phase4_analytics.sql must be applied first

-- ---------------------------------------------------------------------------
-- system_config
-- Key-value store for platform-wide settings.
-- Used by the first-run setup wizard to track state.
-- Key examples:
--   setup_completed        → '1' when wizard is done
--   setup_completed_at     → ISO timestamp when completed
--   setup_step_password_changed   → '1' when done
--   setup_step_profile_configured → '1' when done
--   setup_step_provider_added     → '1' when done
--   setup_step_tour_dismissed     → '1' when done
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS system_config (
  key        TEXT PRIMARY KEY NOT NULL,
  value      TEXT,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
