# Segment Performance Log

_Owner: Evo (Audience Evolution Agent)_
_Cadence: Updated on each heartbeat where Atlas data is available_

---

## Log Format

| Date | Segment | Channel | Observed CPL | Observed CVR | Model CPL | Model CVR | Delta | Status | Action |
|------|---------|---------|-------------|-------------|-----------|-----------|-------|--------|--------|

---

## 2026-03-27 — Initialization

**Status: PRE-LAUNCH — No live campaign data.**

HC-1 has not yet launched. All segments are at baseline model values per `docs/strategy/audience-efficiency-scores-2026-W13.md`.

Baseline model loaded:

| Segment | Channel | Model CPL | Model CVR | Efficiency Score |
|---------|---------|-----------|-----------|-----------------|
| Practice Admin — HIPAA-intent search | Google Search | $80–$120 | 9–12% | 9.2 |
| Practice Admin — Meta retargeting | Meta (3G) | $100–$150 | 6–10% | 7.1 |
| Practice Admin — competitor geo-fence | IQM Geo-Fence | $130–$180 | 5–8% | 7.8 |
| Practice Admin — IP targeting (ABM) | IQM IP Targeting | $200–$300 | 3–6% | 6.5 |
| Practice Admin — catchment area reach | IQM Programmatic | $150–$220 | 3–5% | 5.9 |
| Healthcare general awareness | Meta Awareness | $250–$400 | 1–3% | 4.2 |
| SMB Owner — Columbus local | (not launched) | <$50 | 2–5% | 6.8 (est.) |

**Drift detection will activate at HC-1 campaign launch.**

Gate: platform API credentials (SPE-48). First live data update expected Day 7 post-launch.

Drift alert thresholds (loaded, standby):
- CPL deviation >15% from model baseline for 3+ consecutive days → log drift event
- CVR deviation >20% from model baseline → log drift event + notify Strat
- Efficiency score drop >2 points from baseline → Persona Update Brief consideration
