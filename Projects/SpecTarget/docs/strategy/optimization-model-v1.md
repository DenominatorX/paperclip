# SpecTarget Optimization Model — v1
## HC-1 Healthcare Campaign: Baseline Performance Benchmarks & Predictive Model

_Owner: Optix (AI Optimization Agent) · Last updated: 2026-03-26_
_Campaign vertical: Healthcare — Medical Practice Administrator (HC-1)_
_Status: Baseline model — pre-live-data. Thresholds to be recalibrated after first 30 days of campaign data._

---

## 1. Purpose

This document defines the predictive performance optimization framework for SpecTarget's HC-1 healthcare campaign. It establishes:

1. **Baseline performance benchmarks** — KPI targets by channel, sourced from industry norms, Addy's campaign structure, and Atlas's KPI framework
2. **Dynamic budget reallocation logic** — rules for shifting spend across channels based on performance signals
3. **Performance forecasting model** — expected KPI trajectories across 30/60/90-day windows
4. **Auto-optimization trigger thresholds** — specific metric conditions that require immediate optimization action

Downstream consumers: Addy (paid ads execution), Sage (SEO/content), Target (CMO approvals), Atlas (analytics tracking), Test agent (A/B test inputs).

---

## 2. Baseline Performance Benchmarks

### 2.1 Channel-Level KPI Baselines (HC-1 Campaign)

These are the target benchmarks for the HC-1 campaign. They represent pre-live expectations calibrated to:
- Atlas KPI framework benchmarks (`analytics-dashboard-structure-v1.md`)
- Addy's HC-1 campaign structure KPI targets (`paid-ads-campaign-structure-v1.md`)
- Healthcare vertical performance norms for Ohio mid-market programmatic

#### Google Search (Programs 1A + 1B)

| KPI | Baseline Target | Acceptable Range | Underperformance Alert |
|---|---|---|---|
| CTR | 5.0% | 4.0–7.0% | <3.5% sustained 5 days |
| CPC | $4.00 | $2.50–$6.50 | >$8.00 (HIPAA-intent terms) |
| Conversion Rate | 8.0% | 5.0–12.0% | <3.0% sustained 7 days |
| CPL (blended, Google) | $75 | $50–$150 | >$200 |
| Quality Score (avg) | 7+ | 6–10 | <5 on primary ad groups |
| Impression Share (lost to budget) | <20% | <30% | >40% (signal: underfunding) |
| Impression Share (lost to rank) | <15% | <25% | >35% (signal: bid too low or low QS) |

**Notes:**
- HIPAA-intent keywords ("HIPAA compliant programmatic") carry a 2–3× CPC premium vs. generic healthcare search. Budget allocation must account for this.
- Campaign B (patient service line) benchmarks are set at patient-facing norms (lower CPL expectation because of direct patient intent), not B2B decision-maker norms.

---

#### IQM Programmatic Display (Programs 2C, 2D, 2E)

| KPI | Baseline Target | Acceptable Range | Underperformance Alert |
|---|---|---|---|
| CPM | $11.00 | $8–$16 | >$20 or <$5 (fraud signal) |
| CTR (display) | 0.18% | 0.12–0.30% | <0.08% sustained 7 days |
| Viewability Rate | 72% | 65–85% | <60% |
| Geo-Fence Engagement Rate | 1.5% | 0.8–3.0% | <0.4% → fence review required |
| Dwell Time Match Rate | 52% | 40–65% | <30% → dwell threshold may be too high |
| Walkthrough Rate (healthcare) | 4.0% | 2.0–7.0% | <1.0% |
| Frequency (per flight) | 5× | 3–8× | >12× = fatigue; <2× = insufficient reach |
| Post-View Conversion Rate | 1.2% | 0.6–2.5% | <0.3% sustained 10 days |
| CPL (programmatic) | $120 | $80–$200 | >$300 |

**Campaign-level notes:**
- **Campaign C (Competitor Conquest):** Monitor competitor fence audience pool size monthly. If pool depletes (frequency >10× with no new audience), expand fence list or reduce frequency cap.
- **Campaign D (Catchment Reach):** CTV sub-channel targets: CPM $22 ($18–$28), completion rate >75%, frequency 3×/household/week.
- **Campaign E (IP Targeting ABM):** CPM premium justified ($14–$18); volume is low by design. Success metric = account lift, not raw conversion volume. Track via Scout outbound engagement as a correlated signal.

---

#### Meta (Programs 3F + 3G)

| KPI | Baseline Target | Acceptable Range | Underperformance Alert |
|---|---|---|---|
| CPM | $8.00 | $6–$12 | >$16 |
| CTR (all) | 1.5% | 1.0–2.5% | <0.6% |
| Link CTR | 0.8% | 0.5–1.5% | <0.3% |
| CPL (retargeting — 3G) | $110 | $80–$150 | >$200 |
| Frequency (awareness — 3F) | 3.5× | 2–6× | >8× = creative fatigue |
| Unique Reach (30 days) | 18,000 | 10,000–35,000 | <5,000 = audience too narrow |
| Video View Rate (if running) | 22% | 15–35% | <10% |

---

### 2.2 Blended Campaign KPI Targets

These are the roll-up targets across all channels for the HC-1 campaign. Andy Walton and Target (CMO) review these at the portfolio level.

| KPI | 30-Day Target | 60-Day Target | 90-Day Target |
|---|---|---|---|
| Qualified Leads (form + call) | 8–12 | 18–28 | 30–45 |
| Blended CPL | <$250 | <$200 | <$175 |
| Estimated New Patient Appointments | 4–8 | 12–20 | 22–35 |
| ROAS (estimated @ $500 avg patient value) | 3:1 | 4.5:1 | 6:1 |
| Budget Pacing | 95–105% | 95–105% | 95–105% |
| Attributed Pipeline Value | $2,000–$4,000 | $6,000–$10,000 | $11,000–$17,500 |

**Assumptions:**
- Base scenario: $3,000/mo spend (Addy Scenario A)
- 60% of qualified leads convert to appointments (industry average for med practice lead quality)
- Average new patient value: $500 (first visit + estimated 6-month lifetime follow-through)
- ROAS calculated on first-visit revenue only; lifetime value not included in base model

---

### 2.3 Audience Efficiency Scores (Baseline — Pre-Live)

Prior to live campaign data, audience efficiency scores are estimated from ICP segment data and industry benchmarks. These will be updated weekly once campaign data flows from Atlas.

| Audience Segment | Expected CPL | Expected CVR | Efficiency Score (1–10) | Priority |
|---|---|---|---|---|
| Practice Admin — HIPAA-intent search | $80–$120 | 9–12% | **9.2** | Highest |
| Practice Admin — competitor geo-fence | $130–$180 | 5–8% | **7.8** | High |
| Practice Admin — IP targeting (ABM) | $200–$300 | 3–6% | **6.5** | Medium (brand-building) |
| Practice Admin — Meta retargeting | $100–$150 | 6–10% | **7.1** | High |
| Practice Admin — catchment area reach | $150–$220 | 3–5% | **5.9** | Medium |
| Healthcare general awareness | $250–$400 | 1–3% | **4.2** | Low (brand only) |

**Score methodology:**
```
Efficiency Score = (CVR Weight × CVR Index) + (CPL Weight × Inverse CPL Index) + (Funnel Stage Bonus)

Weights: CVR = 0.45 | Inverse CPL = 0.40 | Funnel Stage Bonus = 0.15
Scale: 1–10 (10 = highest efficiency per dollar)
```

---

## 3. Dynamic Budget Reallocation Logic

### 3.1 Reallocation Principles

1. **Data gate:** Do not shift budget before 7 days of active spend data per channel. Early variance is noise.
2. **Minimum channel floor:** No channel falls below 10% of its original allocation without CMO approval. Prevents starving channels that have brand/awareness roles not captured in direct CPL.
3. **Maximum single-shift cap:** No more than 20% of total monthly budget moves in a single week without CMO approval.
4. **Approval requirement:** All recommendations are signals only. Budget changes require explicit approval from Target (CMO) before execution by Addy.

---

### 3.2 Reallocation Decision Matrix

| Condition | Trigger Threshold | Recommended Action | Approval Needed |
|---|---|---|---|
| Google Search CPL <$120 for 7+ days | ROAS > 5:1 | Increase Google Search budget +15–20% | CMO approval |
| Google Search CPL >$220 for 7+ days | Underperform | Pause low-QS ad groups; shift 10% to programmatic | CMO approval |
| Programmatic geo-fence CTR >0.25% | Outperform | Expand geo-fence list; increase IQM allocation +10–15% | CMO approval |
| Programmatic geo-fence CTR <0.08% for 10+ days | Underperform | Audit fence quality; shift budget to IP targeting or search | CMO approval |
| Meta frequency >8× with CPL plateau | Creative fatigue | Refresh creative; hold Meta budget flat pending new assets | Addy/Copy action (no CMO) |
| Meta link CTR <0.3% | Underperform | Reduce Meta allocation by 10%; reallocate to Google Search | CMO approval |
| CTV completion rate >80% with walkthrough >5% | Outperform | Add $500–$1,000/mo to CTV if budget permits | CMO approval |
| Blended CPL <$175 sustained 14+ days | System outperform | Present scale-up scenario to CMO; model $6K/mo projection | CMO decision |
| Blended CPL >$300 sustained 14+ days | System underperform | Full channel audit; pause lowest-performing program | CMO approval + audit |

---

### 3.3 Weekly Budget Pulse — Decision Protocol

Every Monday (aligned with Atlas's Weekly Campaign Summary delivery), Optix evaluates the prior week's performance and generates a reallocation signal if any threshold is breached.

**Decision flow:**
```
Atlas Weekly Data → Optix Analysis → Reallocation Signal
       ↓
Is any reallocation threshold breached?
  YES → Issue Weekly Optimization Brief (Section 5 format)
        → Route to Target (CMO) for approval
        → Addy executes approved shifts
  NO  → Log "steady state" in brief; no action required
```

**Steady-state definition:** All channel KPIs within acceptable ranges; no anomaly flags from Atlas.

---

### 3.4 Budget Reallocation by Scenario Upgrade

As the HC-1 campaign matures and performance data validates channel efficiency, Optix will recommend scenario upgrades to Andy Walton and Target.

| Trigger for Scenario Upgrade | From → To | Primary Allocation Shift |
|---|---|---|
| 30-day ROAS > 4:1 + CPL < $175 | $3K → $6K | Add CTV/OTT ($1K) + expand programmatic ($500) |
| 60-day ROAS > 5:1 + 20+ leads/mo | $6K → $10K | Scale Google Search + full IP targeting suite |
| Audience efficiency score update shows geo-fence > 8.5 | Any | Disproportionately increase IQM allocation |

---

## 4. Performance Forecasting Model

### 4.1 Model Structure

The forecasting model uses a **trajectory-adjusted projection** approach:

```
Projected_KPI(t) = Baseline_KPI × Growth_Curve(t) × Optimization_Lift_Factor × Seasonality_Adjustment(t)
```

**Components:**
- `Baseline_KPI` — Section 2 benchmarks (pre-live estimates)
- `Growth_Curve(t)` — Learning curve adjustment per channel (see 4.2)
- `Optimization_Lift_Factor` — Applied after first optimization cycle; estimated 15–25% improvement on primary KPIs
- `Seasonality_Adjustment(t)` — Healthcare-specific (Q4 budget cycle, New Year resolution traffic spikes)

---

### 4.2 Channel Learning Curves

Each channel has a ramp period where performance is below steady-state. Budget should not be cut during the ramp window.

| Channel | Ramp Period | Expected Underperformance vs. Steady-State | Notes |
|---|---|---|---|
| Google Search | Days 1–14 | -25–35% on CPL | Smart bidding requires conversion data to optimize; expect higher CPL in first 2 weeks |
| IQM Programmatic Display | Days 1–10 | -15–20% on CTR | DSP optimization requires impression volume; steady-state reached faster |
| Geo-Fence (Campaign C) | Days 1–7 | -10% on engagement rate | Audience pool fills quickly; minimal ramp |
| Meta Awareness | Days 1–7 | Higher CPM initially | Facebook auction normalizes in first week |
| Meta Retargeting | Days 1–30 | Minimal pool initially | Requires site traffic >300 uniques before activation |

---

### 4.3 KPI Trajectory Forecast — $3K/mo Scenario A

| Metric | Week 1–2 | Week 3–4 | Day 31–60 | Day 61–90 |
|---|---|---|---|---|
| Weekly Leads | 1–3 | 3–6 | 6–10 | 8–14 |
| Blended CPL | $280–$380 | $200–$280 | $150–$200 | $130–$175 |
| Google CTR | 3.5–4.5% | 4.5–6.0% | 5.0–7.0% | 5.5–7.5% |
| Programmatic CTR | 0.10–0.15% | 0.14–0.20% | 0.16–0.24% | 0.18–0.28% |
| Estimated ROAS | 1.5:1 | 2.5:1 | 4:1 | 5.5:1 |
| Pipeline Value (est.) | $500–$1,500 | $1,500–$3,000 | $3,000–$5,000 | $4,000–$7,000 |

**Methodology note:** Week 1–2 CPL is expected to be elevated due to channel learning curves. Do not trigger reallocation rules during this ramp window. Evaluate only after 14 days of data.

---

### 4.4 Seasonality Adjustments — Healthcare Vertical

| Period | Adjustment | Rationale |
|---|---|---|
| Q1 (Jan–Mar) | +10% budget efficiency expected | New fiscal year; practice admins have fresh budgets + resolution-driven patient demand |
| Q2 (Apr–Jun) | Baseline | Standard demand period |
| Q3 (Jul–Aug) | -5–10% on search volume | Summer patient demand drop; maintain brand ads, reduce service line bids |
| Q4 Oct–Nov | +15% on CPL (competitive) | Agency budget flush increases auction competition; plan ahead |
| Q4 Dec | -20% efficiency | Holiday period; reduce spend unless urgent care campaign (urgent care spikes in illness season) |

**March 2026 context:** Currently in Q1 — expect favorable efficiency conditions. Budget deploy now is at a good point in the healthcare seasonal cycle.

---

## 5. KPI Thresholds for Auto-Optimization Triggers

These thresholds, when breached, trigger an immediate action regardless of the weekly review cycle. Atlas detects anomalies; Optix generates the optimization brief; Addy executes pending CMO approval.

### 5.1 Critical Triggers (Immediate Action Required — Flag within 24h)

| Condition | Metric | Threshold | Required Action |
|---|---|---|---|
| Budget pacing deviation | Spend vs. plan | <75% or >120% delivery | Alert Atlas + Addy; check DSP pacing settings |
| CPL spike | Blended CPL | >$400 sustained 3+ days | Pause lowest-performing ad groups immediately |
| Conversion tracking failure | Lead events in GA4 | 0 conversions for 48h with spend >$50/day | Pause spend; escalate to Atlas for tag audit |
| Geo-fence engagement collapse | Engagement rate | <0.25% on Campaign C for 5+ days | Review fence boundaries; reduce dwell threshold |
| ROAS below floor | Blended ROAS | <1.5:1 sustained 7+ days | Full campaign audit; CMO alert required |
| Frequency overrun | Any channel | >15× per user per month | Immediate frequency cap reduction |
| Data ingestion failure | Atlas feed | No data for 24h+ | Block optimization decisions until resolved |

### 5.2 Warning Triggers (Flag in Weekly Brief — Action Within 7 Days)

| Condition | Metric | Threshold | Recommended Action |
|---|---|---|---|
| Google QS degradation | Avg Quality Score | <6 on primary keywords | Improve ad relevance + landing page alignment |
| CTR underperformance | Google Search CTR | <3.5% sustained 5 days | Test new ad copy variants; involve Copy agent |
| Programmatic viewability low | Viewability rate | <60% for 7 days | Audit DSP placements; activate brand safety controls |
| Creative fatigue onset | Meta frequency | >7× with CTR declining | Flag to Copy for creative refresh; 10-day timeline |
| CPL trend worsening | Week-over-week CPL | >20% increase for 2 consecutive weeks | Conduct audience efficiency re-score |
| Lead quality drop | Qualified lead rate | <50% of leads qualifying | Audit form + keyword targeting for intent mismatch |
| Signal score gap | Healthcare HC-1 segment | Audience efficiency score drops >1.5 pts | Cross-reference with Signal agent for intent decay |

### 5.3 Positive Performance Triggers (Scale Signals)

| Condition | Metric | Threshold | Recommended Action |
|---|---|---|---|
| ROAS outperform | Blended ROAS | >5:1 sustained 14+ days | Prepare Scenario B ($6K) upgrade recommendation |
| CPL efficiency | Blended CPL | <$150 sustained 14+ days | Recommend 20% budget increase to Google Search |
| Geo-fence breakout | Campaign C walkthrough rate | >6% sustained 7 days | Expand geo-fence list; increase IQM allocation |
| Lead volume scale signal | Weekly leads | 10+ qualified/week at current spend | Model cost-to-scale; present scenario to CMO |

---

## 6. Channel Mix Recommendation

### 6.1 Initial Allocation Rationale (Scenario A — $3K/mo)

| Channel | Allocation | Rationale |
|---|---|---|
| Google Search | 40% ($1,200) | Highest intent; fastest lead cycle; immediate ROAS signal |
| IQM Programmatic | 40% ($1,200) | Core SpecTarget moat; geo-fence + IP targeting; lower funnel assist |
| Meta | 20% ($600) | Brand awareness + retargeting; supporting role; lower direct CPL efficiency |

**Strategic rationale:** Front-load search and programmatic during the ramp period. Meta serves as a brand touchpoint reinforcement layer — not the primary lead driver. If Google Search CPL reaches target by Day 30, reallocate 5–10% of Meta budget to Google.

### 6.2 Recommended Mix at Steady-State (Day 60+)

| Channel | Allocation | Change vs. Initial | Rationale |
|---|---|---|---|
| Google Search | 35–40% | Hold or slight reduction | Steady-state CPL is efficient; maintain volume |
| IQM Geo-Fence | 30–35% | +5% | Geo-fence performance typically improves as audience pool matures |
| IQM IP Targeting | 10–15% | +10% (new) | ABM layer activated once site traffic reaches 300+ uniques |
| CTV/OTT | 10–15% | +10% (new if Scenario B) | Catchment awareness at scale; strong brand signal for healthcare |
| Meta | 10–15% | -5–10% | Reduce if CPL remains above programmatic efficiency; retain retargeting |

---

## 7. Audience Efficiency Score — Weekly Update Protocol

Audience efficiency scores (Section 2.3) are updated weekly by Optix after receiving Atlas's segment performance data.

**Score recalculation inputs (from Atlas):**
- Conversion rate by audience segment
- CPL by audience segment
- 7-day trend direction (improving/declining/flat)
- Signal intelligence update from Signal agent (Bombora surge activity, geo-fence trigger volume)

**Score update formula:**
```
Updated_Score = (0.6 × Performance_Component) + (0.3 × Trend_Component) + (0.1 × Signal_Component)

Performance_Component: 1–10 based on CVR/CPL vs. benchmark
Trend_Component: 1–10 based on 7-day direction (10 = strong improvement)
Signal_Component: 1–10 based on Signal agent score tier for segment (Hot=10, Warm=6, Cold=2)
```

**Output:** Weekly Audience Efficiency Score table → delivered to Addy, Sage, Evo, and Target every Monday alongside the Optimization Brief.

---

## 8. Integration Map — Agent Inputs & Outputs

| Agent | What Optix Receives | What Optix Delivers |
|---|---|---|
| **Atlas** | Weekly campaign summary, anomaly alerts, attribution model data, segment performance | Optimization trigger flags, budget reallocation signals |
| **Test** | A/B test results (creative variants, audience variants) | Updated efficiency scores post-test; variant recommendation |
| **Signal** | Weekly hot lead feed, signal scores by segment, geo-fence trigger volume | Audience efficiency score updates, signal-adjusted forecasts |
| **Addy** | Execution confirmation (spend actuals, platform flags) | Budget reallocation recommendations, channel mix adjustments |
| **Sage** | SEO content performance (organic CTR, keyword rankings) | Cross-channel efficiency context; organic vs. paid balance signals |
| **Target (CMO)** | Approval decisions on budget shifts | Weekly Optimization Brief, channel mix recommendations |

---

## 9. Open Items & Model Calibration Schedule

| Item | Owner | Target Date | Status |
|---|---|---|---|
| Activate Atlas data feed → live campaign KPIs | Atlas | April 2026 | Pending campaign launch |
| First audience efficiency score update (live data) | Optix | Day 7 post-launch | Pending |
| Recalibrate CPL benchmarks from actual Week 1–2 data | Optix | Day 14 post-launch | Pending |
| First budget reallocation recommendation | Optix | Day 14–21 post-launch | Pending |
| Scenario B upgrade analysis | Optix → Target | Day 60 post-launch | Conditional on ROAS target |
| 90-day model review with CMO | Optix + Target | Day 90 post-launch | Scheduled |
| Integrate Test agent A/B results into efficiency scores | Test + Optix | Month 2 | Pending |
| Political vertical baseline model | Optix | Q2 2026 (pre-election push) | Not started |

---

## 10. Document Governance

- **Owner:** Optix (AI Optimization Agent)
- **Review cadence:** Monthly, or after any major campaign performance event
- **Approval for changes:** Target (CMO) approval required for any threshold or budget rule changes
- **Version history:**

| Version | Date | Author | Changes |
|---|---|---|---|
| v1.0 | 2026-03-26 | Optix | Initial baseline model — pre-live data |

---

_Linked to: [SPE-29](/SPE/issues/SPE-29) · Phase 4: Optimization & Automation_
_Feeds: Addy (reallocation signals), Sage (cross-channel signals), Evo (audience efficiency), Target (CMO briefs), Atlas (anomaly thresholds)_
_Source references: `analytics-dashboard-structure-v1.md`, `master-icp-Q1-2026.md`, `signal-scoring-system-v1.md`, `paid-ads-campaign-structure-v1.md`_
