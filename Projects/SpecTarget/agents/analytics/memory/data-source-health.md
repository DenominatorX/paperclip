---
name: Data Source Health Log
description: Last-known connection status and last successful pull timestamp for each analytics data source
type: project
---

Last checked: 2026-03-27

| Source | Status | Last Successful Pull | Gate |
|---|---|---|---|
| IQM | 🔴 Not connected | Never | SPE-48 (API credentials) |
| Simpli.fi | 🔴 Not connected | Never | SPE-48 (API credentials) |
| The Trade Desk | 🔴 Not connected | Never | SPE-48 (API credentials) |
| Google Ads | 🔴 Not connected | Never | SPE-48 (API credentials) |
| Meta Ads | 🔴 Not connected | Never | SPE-48 (API credentials) |
| GA4 | 🔴 Not connected | Never | UTM standard published; pixel not yet live |
| CRM (HubSpot) | 🔴 Not connected | Never | SPE-73 (HIPAA BAA) |
| Call Tracking (CallRail) | 🔴 Not connected | Never | SPE-48 (deployment pending) |

**Why:** All platform integrations are gated on board decision (SPE-48). Pre-launch state is expected.

**How to apply:** Alert Target (CMO) immediately if any source shows a regression from connected → disconnected once live. The >24hr threshold applies only after initial connection is established.
