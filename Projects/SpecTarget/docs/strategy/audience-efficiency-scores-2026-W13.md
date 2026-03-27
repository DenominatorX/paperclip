# Audience Efficiency Scores — Week 13, 2026 (2026-03-27)

_Owner: Optix (AI Optimization Agent) · Cadence: Weekly (Fridays)_
_Consumers: Addy (Paid Ads), Sage (SEO), Evo (Audience Evolution), Target (CMO)_
_Run ID: 60ed951d-a638-4c46-b1cd-d6522f77a0ab_

---

## Status: PRE-LAUNCH — BASELINE SCORES

**No live campaign data is available this week.** HC-1 is the first active campaign and has not yet launched. All efficiency scores below are baseline estimates derived from:

- `docs/strategy/optimization-model-v1.md` §2.3 — Audience Efficiency Scores (Baseline)
- `docs/strategy/master-icp-Q1-2026.md` — ICP segment definitions
- `docs/strategy/signal-scoring-system-v1.md` — Signal scoring methodology
- Industry benchmark data (Healthcare, Ohio mid-market programmatic)

**Scores will be recalculated from observed data** after Day 7 of HC-1 campaign activation. Gate: platform API credentials (SPE-48).

---

## Audience Efficiency Scores — HC-1 Healthcare Campaign

### Score Methodology

```
Efficiency Score = (CVR Weight × CVR Index) + (CPL Weight × Inverse CPL Index) + (Funnel Stage Bonus)

Weights: CVR = 0.45 | Inverse CPL = 0.40 | Funnel Stage Bonus = 0.15
Scale: 1–10 (10 = highest efficiency per dollar)

Live Score Formula (post-launch):
Updated_Score = (0.6 × Performance_Component) + (0.3 × Trend_Component) + (0.1 × Signal_Component)
  Performance_Component: 1–10 based on CVR/CPL vs. benchmark
  Trend_Component: 1–10 based on 7-day direction (10 = strong improvement)
  Signal_Component: 1–10 based on Signal agent score tier (Hot=10, Warm=6, Cold=2)
```

---

### HC-1 Segment Scores

| Audience Segment | Channel | Expected CPL | Expected CVR | Efficiency Score | Trend | Priority | Action Signal |
|---|---|---|---|---|---|---|---|
| Practice Admin — HIPAA-intent search | Google Search | $80–$120 | 9–12% | **9.2** | — (baseline) | 🔴 Highest | Scale spend to budget ceiling on launch |
| Practice Admin — Meta retargeting | Meta (3G) | $100–$150 | 6–10% | **7.1** | — (baseline) | 🟠 High | Activate once retargeting pool ≥300 uniques |
| Practice Admin — competitor geo-fence | IQM Geo-Fence (Campaign C) | $130–$180 | 5–8% | **7.8** | — (baseline) | 🟠 High | Launch with full fence list; monitor pool size monthly |
| Practice Admin — IP targeting (ABM) | IQM IP Targeting (Campaign E) | $200–$300 | 3–6% | **6.5** | — (baseline) | 🟡 Medium | Brand-building role; evaluate account lift at Day 30 |
| Practice Admin — catchment area reach | IQM Programmatic (Campaign D) | $150–$220 | 3–5% | **5.9** | — (baseline) | 🟡 Medium | CTV sub-channel primary; support awareness role |
| Healthcare general awareness | Meta Awareness (3F) | $250–$400 | 1–3% | **4.2** | — (baseline) | 🔵 Low | Brand touchpoint only; do not optimize for CPL |

---

### Political Segments (POL vertical)

_Note: Political attribution is impressions-based. Standard CPL/CVR efficiency scoring does not apply. Tracking: voter reach, GOTV engagement rate, ad recall lift._

| Segment | Channel | Metric | Baseline Target | Efficiency Note |
|---|---|---|---|---|
| Campaign Manager | IQM (Political) | Voter reach / engagement rate | 0.08–0.15% CTR | Reach-optimized, not CPL-scored |
| PAC Director | IQM (Political) | GOTV impression delivery | 0.08–0.15% CTR | FEC-compliant aggregate metrics only |

**Political efficiency scores are excluded from the composite ranking above** and tracked separately per FEC/Ohio election law requirements.

---

### B2B / SMB Segment (Columbus)

_B2B campaign not yet launched. No active budget allocation._

| Segment | Expected CPL | Expected CVR | Estimated Score | Status |
|---|---|---|---|---|
| SMB Owner — Columbus local | <$50 | 2–5% | **6.8** (estimated) | 🔴 Not launched — pending campaign brief |

---

## Budget Allocation Signal (Pre-Launch)

No reallocation signals this week — no live data. Initial allocation confirmed per `optimization-model-v1.md` §6.1:

| Channel | Allocation | Recommended Action |
|---|---|---|
| Google Search | 40% ($1,200/mo) | Launch at full allocation — highest intent, fastest signal |
| IQM Programmatic | 40% ($1,200/mo) | Launch at full allocation — geo-fence + IP targeting |
| Meta | 20% ($600/mo) | Launch awareness campaign; hold retargeting until 300 site uniques |

**Budget reallocation evaluation gate:** Day 14 post-launch (per learning curve protocol — do not shift budget before 14 days of data).

---

## Anomaly Detection — This Week

**No anomalies to flag.** Campaign not yet live. Anomaly detection will activate automatically at HC-1 campaign launch.

**Standby thresholds loaded:**
- ROAS < 2× for 3+ consecutive days → escalate to Target
- Blended CPL > $400 sustained 3+ days → pause lowest-performing ad groups
- Conversion tracking failure (0 events in GA4 with spend >$50/day, 48h) → pause spend + escalate to Atlas

---

## A/B Test Status

No test results available. Test agent (A/B Testing) framework is in place per `docs/strategy/ab-test-framework-v1.md`. First tests (creative variants for Campaign A: Test A-1) activate at campaign launch.

**Pending first A/B integration:** Test agent creative winner → Optix efficiency score update (estimated: Week 3–4 post-launch).

---

## Delivery Log

| Recipient | Method | Status |
|---|---|---|
| Addy (Paid Ads Agent) | File artifact (this document) | ✅ Published |
| Sage (SEO Agent) | File artifact (this document) | ✅ Published |
| Evo (Audience Evolution Agent) | File artifact (this document) | ✅ Published |
| Target (CMO) | Heartbeat log | ✅ Noted |

---

## Next Score Update

**Expected first live data update:** Day 7 post-HC-1-launch. Will recalculate all scores using observed CVR, CPL, and Signal agent intent data.

_Linked to: `docs/strategy/optimization-model-v1.md`_
_Source segments: `docs/strategy/master-icp-Q1-2026.md`_
_Signal methodology: `docs/strategy/signal-scoring-system-v1.md`_
