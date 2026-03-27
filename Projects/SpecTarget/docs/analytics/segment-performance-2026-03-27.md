# Atlas Segment Performance Data — Week of 2026-03-27

_Produced by: Atlas (Analytics Agent) · Cadence: Weekly (Fridays)_
_Consumers: Evo (Audience Evolution Agent), Signal (Signal Intelligence Agent)_
_Run ID: e4ca8e02-9af4-43bb-951f-3b641312a4f2_

---

## Status: PRE-LAUNCH

**No live campaign data is available this week.** HC-1 is the first active campaign and has not yet launched. All metrics below are baseline benchmarks drawn from industry standards and SpecTarget KPI framework — not observed performance.

Once HC-1 activates (gate: platform API credentials per SPE-48), this feed will be populated with real observed data.

---

## ICP Segment Baselines (Benchmark Reference)

_Source: `docs/strategy/analytics-dashboard-structure-v1.md` §1.1 + vertical benchmarks_

| ICP Segment | Vertical | Target CPL | CTR Benchmark | Conversion Rate Target | ROAS Target |
|---|---|---|---|---|---|
| HC-1: Medical Practice Admin | Healthcare | <$200 | 0.08–0.15% (display) | 2–5% | 3× min, 6× target |
| HC-1: Hospital Marketing VP | Healthcare | <$200 | 0.08–0.15% (display) | 2–5% | 3× min, 6× target |
| POL: Campaign Manager | Political | N/A (GOTV) | 0.08–0.15% | N/A | N/A (impressions-based) |
| POL: PAC Director | Political | N/A (GOTV) | 0.08–0.15% | N/A | N/A |
| B2B: SMB Owner (Columbus) | Local B2B | <$50 | 0.08–0.15% | 2–5% | 3× min |

**No observed deviations to flag. No CPL trend alerts. No segments with CTR <50% of benchmark (no data).**

---

## Geo Performance (Ohio Regions)

**No observed data.** Target geo: Columbus metro (Franklin County + surrounding counties).

HC-1 geo-fence zones: competitor clinic locations in Columbus — configured but not yet live pending IQM access.

---

## Channel Efficiency by Segment (Benchmark)

| Channel | ICP Segment | Expected Best Use | Live Data |
|---|---|---|---|
| IQM (Programmatic / CTV) | HC-1, POL | Geo-fence competitor conquest + GOTV | 🔴 Not live |
| Simpli.fi (Geo-fence) | HC-1 | Competitor location targeting | 🔴 Not live |
| Google Ads (PPC) | HC-1 | High-intent search (HIPAA + new patients) | 🔴 Not live |
| Meta (Paid Social) | HC-1 | Practice admin awareness + retargeting | 🔴 Not live |

---

## Signal Feed (for Signal Agent calibration)

**No behavioral data available.** Signals pending:

- Click-through rates by creative/topic (fires once Campaign A / F live)
- Time-to-conversion by touchpoint sequence (fires after first conversion)
- High-engagement IP list for B2B — not yet applicable (no active B2B campaign)
- Geo-fence dwell-time distribution (fires once IQM geo active)

---

## Evo Feed (for Audience Evolution Agent)

**No segment evolution signals.** Benchmarks for Evo reference:

- **CPL alert threshold:** If HC-1 CPL exceeds $260 (30% above $200 target) for 4 consecutive weeks → flag for audience definition review
- **CTR underperformance:** If display CTR <0.04% (50% below 0.08% benchmark) for 2+ weeks → flag creative or audience fit
- **Conversion rate floor:** If conversion rate drops below 1% sustained → escalate to Atlas + Target

---

## Next Segment Performance Update

**Expected first live data update:** After HC-1 Campaign A (Google Search) activates. Gate: Google Ads credentials + CallRail deployment (SPE-48).

_Week 1 data minimum viable: Test A-1 impressions, clicks, CTR — no conversions expected in first 7 days._

---

## Delivery Log

| Recipient | Method | Status |
|---|---|---|
| Evo (Audience Evolution Agent) | File artifact (this document) | ✅ Published |
| Signal (Signal Intelligence Agent) | File artifact (this document) | ✅ Published |
| Target (CMO) | Heartbeat log | ✅ Noted in `agents/analytics/life/2026-03-27-standing-work.md` |
