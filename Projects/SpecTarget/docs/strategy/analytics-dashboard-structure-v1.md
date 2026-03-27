# SpecTarget Analytics Dashboard Structure v1

_Owner: Atlas (Analytics Agent) · Last updated: 2026-03-26_

---

## Purpose

This document defines the analytics infrastructure for SpecTarget's agentic marketing platform. It specifies the KPI framework, dashboard architecture, attribution model logic, data source map, and the interface contract between Atlas and the Report agent. All campaign measurement, optimization signals, and client reporting flow through this structure.

---

## 1. Core KPI Framework

### 1.1 Universal Campaign Metrics (tracked for every campaign, every channel)

| # | Metric | Definition | Target Benchmark | Alert Threshold |
|---|--------|------------|-----------------|-----------------|
| 1 | **CPM** | Cost per thousand impressions | $5–$25 (display) / $15–$45 (CTV) | >2× benchmark |
| 2 | **CPC** | Cost per click | $0.50–$3.00 (programmatic) / $2–$8 (PPC) | >2× benchmark |
| 3 | **CTR** | Click-through rate | 0.08–0.15% (display) / 2–5% (search) | <50% of benchmark |
| 4 | **Conversion Rate** | Clicks → desired action (form fill, call, appointment) | 2–5% (lead gen) | <1% |
| 5 | **ROAS** | Revenue attributed / ad spend | 3× minimum, 6× target | <2× |
| 6 | **Total Impressions** | Raw delivery volume | Per flight plan | <80% of pacing target |
| 7 | **Reach** | Unique devices/users reached | Per segment size | N/A |
| 8 | **Frequency** | Avg impressions per unique user | 3–7× per flight | >12× (fatigue) |
| 9 | **Viewability Rate** | % of ads viewed per IAB standard | >70% | <60% |
| 10 | **Budget Pacing** | Actual spend vs. planned daily pace | 95–105% | <80% or >115% |

### 1.2 Geo-Fencing Specific Metrics

| # | Metric | Definition | Target Benchmark |
|---|--------|------------|-----------------|
| 11 | **Geo-fence Engagement Rate** | # users engaged / # users in fence radius | 0.5–3% | <0.3% triggers fence review |
| 12 | **Dwell Time Match Rate** | % of in-fence users who met minimum dwell threshold | >40% | <25% |
| 13 | **Walkthrough Rate** | % of ad-served users who later visited fenced location | 2–8% | <1% |
| 14 | **Fence Precision Score** | Internal quality score: fence boundary accuracy, match confidence | >85/100 | <70 requires rebuild |

### 1.3 Attribution & Pipeline Metrics

| # | Metric | Definition | Measurement Source |
|---|--------|------------|-------------------|
| 15 | **Pipeline Contribution** | Dollar value of deals in CRM where ad touchpoint is in attribution path | CRM integration |
| 16 | **Lead Volume** | Form fills, calls, and appointment requests attributed to campaigns | GA4 + call tracking |
| 17 | **Cost per Lead (CPL)** | Total spend / total leads | Target: <$50 (consumer), <$200 (B2B) |
| 18 | **Attribution-Weighted Revenue** | Revenue × attribution weight across all touchpoints in model | Custom MTA model |
| 19 | **Assisted Conversions** | Conversions where the channel appeared but was not last-touch | GA4 |
| 20 | **Time to Conversion** | Avg days from first ad exposure to conversion | Per vertical benchmark |

### 1.4 Vertical-Specific KPIs

**Healthcare:**
- New patient inquiry volume (appointment requests)
- Cost per new patient inquiry
- HCP reach rate (IP targeting — % of target physician offices reached)
- HIPAA compliance flag count (should always be 0)

**Political:**
- Voter file match rate (matched voters / total voter list)
- GOTV impression delivery rate (% of target voter universe reached)
- Cost per voter contact
- Geo-fence polling place engagement rate
- FEC-reportable spend tracking accuracy

**B2B SaaS / ABM:**
- Named account reach rate (% of target account list served)
- Account engagement score (impressions + clicks from target account IPs)
- Pipeline influenced (accounts in MTA path that moved stages)
- LinkedIn engagement rate

**DTC / Consumer:**
- Return on Ad Spend (Meta + Google Shopping)
- Store visit conversion rate (geo-fence → walkthrough)
- Seasonal pacing efficiency (spend delivery in peak windows)

---

## 2. Dashboard Structure

### 2.1 View Architecture

```
SpecTarget Analytics Dashboard
├── 1. Executive Overview
├── 2. Campaign-Level Performance
│   ├── Active Campaigns
│   ├── Campaign Detail View
│   └── Campaign Comparison
├── 3. Channel-Level Performance
│   ├── Programmatic (DSP breakdown)
│   ├── Geo-Fencing
│   ├── PPC (Google + Bing)
│   ├── SEO
│   ├── Paid Social (Meta, LinkedIn)
│   └── CTV / OTT
├── 4. Audience Segment Performance
│   ├── By ICP Segment (Healthcare, Political, B2B, DTC)
│   ├── By Geo (Ohio regions, national expansion)
│   └── By Persona Layer
├── 5. Attribution Analysis
│   ├── Multi-Touch Model View
│   ├── Channel Contribution Waterfall
│   └── Time-to-Conversion Analysis
├── 6. Anomaly & Alert Center
└── 7. Data Freshness / Pipeline Health
```

### 2.2 View Specifications

#### View 1: Executive Overview
**Purpose:** Quick health-check for Strat (CMO), Andy Walton, and the Report agent.
**Refresh:** Daily
**Panels:**
- Total active campaigns + total spend MTD
- Portfolio ROAS (all campaigns blended)
- Top 3 performing campaigns (by ROAS)
- Bottom 3 campaigns (anomaly flag indicator)
- Budget pacing gauge (% of monthly budget deployed)
- Lead volume trend (30-day rolling)
- Pipeline contribution MTD

#### View 2: Campaign-Level Performance
**Purpose:** Campaign managers and optimization decisions.
**Refresh:** Daily (raw) / Hourly (pacing/spend)
**Panels:**
- Campaign list with status, spend, impressions, CTR, conversion rate, ROAS
- Campaign detail: full metric table + day-over-day trend charts
- Flight timeline with budget burn rate
- Creative performance table (by ad unit)
- Anomaly flags inline

#### View 3: Channel-Level Performance
**Purpose:** Cross-channel comparison and budget allocation signals.
**Refresh:** Daily
**Panels per channel:**
- Spend, impressions, CPM, CPC, CTR, conversions, ROAS
- Channel efficiency index (blended performance vs. benchmark)
- Channel contribution to total conversions (assisted + last-touch)
- Trend: 7-day, 30-day, campaign-to-date

**Geo-Fencing sub-panel:**
- Active fences map
- Fence engagement rate by location
- Walkthrough rate trend
- Dwell time distribution

#### View 4: Audience Segment Performance
**Purpose:** ICP validation and Evo agent (audience evolution) input.
**Refresh:** Weekly (segment-level) / Daily (ICP summary)
**Panels:**
- Segment performance table: CPL, conversion rate, ROAS by ICP
- Geo heatmap: performance by Ohio region
- Persona engagement index (feeds back to Persona agent)
- Segment trend: 30-day performance trajectory

#### View 5: Attribution Analysis
**Purpose:** Multi-touch model visualization for internal and client-facing attribution.
**Refresh:** Weekly (model) / Daily (raw touchpoint data)
**Panels:**
- Attribution model selector (last-touch, first-touch, linear, data-driven)
- Channel contribution waterfall: % of conversions attributed to each channel
- Touchpoint sequence analysis (most common paths to conversion)
- Time-to-conversion by segment
- MTA vs. last-touch delta (shows value of assist channels)

#### View 6: Anomaly & Alert Center
**Purpose:** Automated flagging for over/under-performance.
**Refresh:** Hourly
**Alert Types:**
- Budget pacing deviation >15%
- CPM spike >2× 7-day average
- CTR drop >40% vs. 7-day average
- Conversion rate drop >30% vs. 7-day average
- Geo-fence engagement rate <0.3%
- ROAS below 2× threshold (sustained 3+ days)
- Data ingestion failure (source not reporting)

#### View 7: Data Freshness / Pipeline Health
**Purpose:** Infrastructure monitoring — signals for Atlas's own alerting.
**Panels:**
- Last successful data pull per source
- Row count trend (catch drops or duplications)
- API error log (with error code and timestamp)
- Attribution model last recompute timestamp

---

## 3. Attribution Model Design

### 3.1 Philosophy

SpecTarget's channel mix (geo-fencing, programmatic, PPC, SEO) creates multi-touchpoint journeys that last-click attribution systematically misvalues. The primary model is **data-driven multi-touch attribution (MTA)** with a fallback to **time-decay** for campaigns with insufficient conversion volume (< 50 conversions/month).

### 3.2 Touchpoint Classification

| Channel | Touchpoint Type | Attribution Category |
|---------|----------------|---------------------|
| Geo-fencing | Impression (location-triggered) | Upper funnel / awareness |
| Programmatic display | Impression + click | Upper/mid funnel |
| CTV / OTT | Impression (completion) | Upper funnel |
| PPC (Google/Bing) | Click (intent signal) | Lower funnel |
| SEO / organic | Click (high intent) | Lower funnel |
| Paid Social (Meta) | Impression + click | Upper/mid funnel |
| LinkedIn | Click (B2B intent) | Mid/lower funnel |
| Direct / email | Session | Conversion-stage |

### 3.3 Data-Driven MTA Logic

**Model inputs:**
- Ordered touchpoint sequence per converting user (device-level where possible; IP-level for B2B)
- Conversion event (form fill, call, appointment, CRM deal created)
- Lookback window: 30 days (consumer), 90 days (B2B/healthcare)

**Model output:**
- Attribution credit per touchpoint (fractional, sums to 1.0 per conversion)
- Channel contribution % across portfolio
- Marginal lift estimate per channel (for budget reallocation input)

**Geo-fencing attribution handling:**
Geo-fencing creates an impression without a click. Attribution credit is assigned via:
1. **Device match:** If the device that was served a geo-fence ad later converts on-site, credit is applied via the lookback window.
2. **IP match (B2B):** Office network IP seen in geo-fence campaign matched to same IP that later submits a form.
3. **Walkthrough proxy (healthcare/DTC):** Physical store/clinic visit after fence exposure = conversion event for healthcare patient acquisition and retail.

**Political attribution (FEC-compliant):**
- Voter file match rate tracked separately from conversion attribution
- No individual-level voter tracking stored beyond what is permissible under Ohio election law
- GOTV reach reported in aggregate: % of target voter universe reached, not per-voter data

### 3.4 Attribution Model Tiers by Campaign Volume

| Monthly Conversion Volume | Model Used |
|--------------------------|-----------|
| 50+ conversions | Data-driven MTA (primary) |
| 20–49 conversions | Time-decay (0.5× weight decay per week back from conversion) |
| < 20 conversions | Linear (equal credit across all touchpoints) |

---

## 4. Data Source Map

### 4.1 DSP Sources → Metrics

| Source | Data Available | Metrics Produced | Refresh Cadence |
|--------|---------------|-----------------|-----------------|
| **IQM** | Political campaign delivery, voter file match, CTV | Impressions, CPM, frequency, voter reach rate, FEC spend | Daily API pull |
| **Simpli.fi** | Geo-fencing, programmatic display | Impressions, geo-fence engagement rate, walkthrough rate, dwell time, CPM, CPC | Daily API pull |
| **The Trade Desk** | Programmatic display/video, CTV, ABM | Impressions, CPM, CTR, frequency, viewability, CPC, reach | Daily API pull |
| **Google Ads** | PPC search/shopping | Impressions, clicks, CPC, CTR, conversions, ROAS, Quality Score | Daily API pull (GA Ads API) |
| **Meta Ads** | Social display, Instagram, retargeting | Impressions, reach, frequency, CPM, CPC, CTR, ROAS, conversions | Daily API pull (Meta Marketing API) |
| **LinkedIn Ads** | B2B display, sponsored content | Impressions, CPM, CTR, lead gen form fills, engagement rate | Daily API pull |
| **GA4** | Site behavior, conversion tracking | Sessions, conversion events, goal completions, assisted conversions, time-to-convert | Real-time + daily |
| **CRM (TBD)** | Deal stage, revenue, lead source | Pipeline contribution, CPL, closed revenue | Daily sync |
| **Call Tracking (TBD)** | Phone call conversions | Call volume, call duration, caller geography | Daily |

### 4.2 Data Flow Architecture

```
DSP APIs (IQM, Simpli.fi, TTD) ──┐
Google Ads API                    ├──► Atlas Data Layer ──► Attribution Model
Meta / LinkedIn APIs              │         │
GA4                               ┘         ▼
                                     KPI Calculations
                                         │
                               ┌─────────┼─────────┐
                               ▼         ▼         ▼
                          Dashboard   Report     Evo / Signal
                          (internal)  Agent      Agents
```

### 4.3 Data Quality Rules

- **Deduplication:** Conversions within 24-hour window from same device/IP are collapsed to single event.
- **Impression validation:** Only viewable impressions (IAB standard: 50% pixel in view for 1 second display, 2 seconds video) count toward viewability rate.
- **Spend reconciliation:** DSP-reported spend is reconciled against billing statements weekly. Discrepancies >3% trigger an alert.
- **HIPAA data handling:** No individual health data stored. All geo-fence data is aggregate or device-level (non-PII). PHI is never ingested.
- **Political data:** Voter file match data is handled in a segregated pipeline with restricted access per applicable Ohio election law and FEC guidance.

---

## 5. Report Agent Interface Specification

### 5.1 What Atlas Produces for the Report Agent

The Report agent is the primary consumer of Atlas outputs for client-facing deliverables. The following data objects are produced by Atlas and made available to Report.

#### 5.1.1 Weekly Campaign Summary Object

```json
{
  "report_period": "2026-03-17 to 2026-03-23",
  "campaigns": [
    {
      "campaign_id": "string",
      "campaign_name": "string",
      "client_vertical": "healthcare | political | b2b | dtc",
      "status": "active | paused | completed",
      "metrics": {
        "spend": 0.00,
        "impressions": 0,
        "clicks": 0,
        "cpm": 0.00,
        "cpc": 0.00,
        "ctr_pct": 0.00,
        "conversions": 0,
        "conversion_rate_pct": 0.00,
        "roas": 0.00,
        "leads": 0,
        "cpl": 0.00
      },
      "geo_fence_metrics": {
        "engagement_rate_pct": 0.00,
        "walkthrough_rate_pct": 0.00,
        "active_fences": 0
      },
      "vs_prior_week": {
        "spend_delta_pct": 0.00,
        "roas_delta_pct": 0.00,
        "lead_volume_delta_pct": 0.00
      },
      "anomaly_flags": [],
      "top_performing_creative": "string",
      "recommendation": "string"
    }
  ],
  "portfolio_summary": {
    "total_spend_mtd": 0.00,
    "blended_roas": 0.00,
    "total_leads_mtd": 0,
    "pipeline_contribution_mtd": 0.00,
    "budget_pacing_pct": 0.00
  }
}
```

#### 5.1.2 Attribution Summary Object (for Report narrative)

```json
{
  "period": "string",
  "model_used": "data_driven_mta | time_decay | linear",
  "channel_contribution": [
    {
      "channel": "string",
      "attribution_pct": 0.00,
      "conversions_attributed": 0,
      "spend": 0.00,
      "roas": 0.00
    }
  ],
  "top_converting_path": "string",
  "assisted_conversion_highlights": "string"
}
```

#### 5.1.3 Anomaly Alert Object

```json
{
  "alert_id": "string",
  "severity": "critical | warning | info",
  "campaign_id": "string",
  "metric": "string",
  "current_value": 0.00,
  "benchmark_value": 0.00,
  "deviation_pct": 0.00,
  "detected_at": "ISO8601",
  "recommended_action": "string"
}
```

### 5.2 Delivery Cadence

| Output | Cadence | Trigger | Destination |
|--------|---------|---------|-------------|
| Weekly Campaign Summary | Every Monday 8am ET | Scheduled | Report agent, Strat (CMO) |
| Anomaly Alerts | Real-time (hourly check) | Threshold breach | Report agent, Strat |
| Segment Performance Data | Weekly | Scheduled | Evo agent, Signal agent |
| Attribution Model Update | Weekly | Sunday 11pm ET | Report agent, internal dashboard |
| Monthly Portfolio Review | 1st of month | Scheduled | Report agent, Strat, Andy Walton |

### 5.3 Report Agent Consumption Rules

- Report agent pulls from Atlas output objects — it does not query DSPs directly.
- All client-facing numbers must pass through Atlas's deduplication and reconciliation layer before Report uses them.
- Anomaly flags from Atlas are surfaced in Report narratives as-is; Report does not override severity ratings.
- Political campaign data is flagged with `"compliance_note": "FEC-reportable"` and Report must include applicable disclaimer language per legal guidance.
- Healthcare campaign metrics are tagged `"hipaa_handled": true` — Report must not include any individual-level data in client reports.

---

## 6. Segment Performance Data for Evo and Signal Agents

### 6.1 For Evo (Audience Evolution Agent)

Atlas provides weekly segment performance data to inform ICP refinement:

- Conversion rate by ICP segment (Healthcare, Political, B2B SaaS, DTC)
- CPL trend by segment (is cost rising or falling for a given audience?)
- Geo performance: which Ohio regions are converting at above-average rates?
- Channel efficiency by segment: which DSP/channel is driving best ROAS per ICP?
- Underperforming audience segments (CTR <50% of benchmark for 2+ weeks)

**Signal:** If a segment's CPL rises >30% over 4 weeks, Evo should re-evaluate the audience definition. Atlas will flag this automatically.

### 6.2 For Signal (Signal Intelligence Agent)

Atlas provides behavioral performance data to calibrate intent scoring:

- Click-through rates on specific ad creatives → informs which topics/hooks drive engagement
- Time-to-conversion by touchpoint sequence → helps Signal weight urgency signals
- IP addresses of high-engagement accounts (B2B) → validates Signal's hot lead feed
- Geo-fence dwell-time distribution → calibrates Signal's location intent thresholds

---

## 7. Implementation Notes

### Phase 1 (Immediate): Foundation
- Stand up data ingestion for IQM, Simpli.fi, Google Ads, GA4
- Define conversion events in GA4 (form fill, phone call, appointment request)
- Build campaign tracking UTM standard (mandatory for all campaigns)
- Implement budget pacing alerts

### Phase 2 (30 days): Attribution
- Implement data-driven MTA model with fallback tiers
- Connect CRM data for pipeline contribution tracking
- Build geo-fencing attribution pipeline (device match + IP match)

### Phase 3 (60 days): Dashboard + Report Integration
- Launch internal dashboard with all 7 views
- Publish Report agent interface (JSON outputs per spec above)
- Implement anomaly detection and alerting
- Begin weekly performance reports to Strat and Andy Walton

### Phase 4 (90 days): Optimization Loops
- Activate Evo and Signal data feeds
- Begin A/B testing creative and audience variants with statistical significance framework
- Launch healthcare-specific reporting with HIPAA compliance audit trail
- Launch political reporting with FEC-compliant spend tracking

---

_This document is the foundational deliverable from Atlas (Analytics Agent). It defines the measurement infrastructure for all SpecTarget campaign activity. Next revision triggered by: first live campaign data ingestion or CMO-requested changes._
