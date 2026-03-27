# LeadEngine Reporting Dashboard Spec v1

_Owner: Atlas (Analytics Agent) · Created: 2026-03-27 · Version: 1.0_
_Parent: [SPE-61](/SPE/issues/SPE-61) | LeadEngine Phase A_

---

## Purpose

This document specifies the reporting dashboard for **LeadEngine v1** — SpecTarget's proprietary lead generation and outreach platform. The dashboard gives Andy Walton, Target (CMO), and internal agents real-time visibility into the lead pipeline: from first identification through enrichment, scoring, outreach, and conversion.

The LeadEngine dashboard is purpose-built for **B2B outbound sales intelligence**, distinct from the broader SpecTarget campaign analytics dashboard (`docs/strategy/analytics-dashboard-structure-v1.md`). It measures lead pipeline health, not media delivery.

---

## Dashboard Architecture Overview

```
LeadEngine Dashboard
├── 1. Pipeline Stage View          — lead counts and velocity by stage
├── 2. Lead Velocity Panel          — new leads per week by source
├── 3. Response Rate Panel          — reply rate by sequence and vertical
├── 4. Cost-Per-Lead Panel          — CPL by data source
├── 5. Revenue Attribution View     — lead origin → closed deal tracking
├── 6. Dual-Channel Ambush Panel    — signature GTM workflow performance
└── 7. Lookalike Pipeline View      — Phase D placeholder (reserved)
```

**Primary consumer:** Andy Walton (weekly digest), Target (CMO, daily monitoring), internal agents (Evo, Signal, Compass, Report)

---

## Panel Specifications

---

### Panel 1: Pipeline Stage View

**Purpose:** Show the full lead pipeline as a funnel — how many leads are at each stage, where velocity is healthy, where there is friction.

**Refresh:** Daily

**Layout:** Horizontal funnel with stage counts + conversion rates between stages

#### Funnel Stages

| Stage | Definition | Tracked Field |
|-------|-----------|---------------|
| **New** | Lead identified (IP targeting, Apollo, Bombora, IQM, etc.) — not yet enriched | `status = new` |
| **Enriched** | Firmographic + contact data appended (Clearbit, Apollo, Hunter.io) | `status = enriched` |
| **Scored** | Composite ICP/intent/fit score assigned (0–100) | `status = scored` |
| **Outreaching** | Active in an outreach sequence | `status = outreaching` |
| **Responded** | Positive reply, meeting booked, or engagement event | `status = responded` |
| **Converted** | Deal created in HubSpot (Opportunity or Client stage) | `status = converted` |

#### Panels Within Stage View

- **Stage count badges** — total leads at each stage, updated daily
- **Stage conversion rates** — New→Enriched %, Enriched→Scored %, Scored→Outreaching %, Outreaching→Responded %, Responded→Converted %
- **Stage drop-off alert** — flag any stage-to-stage conversion rate below the benchmark threshold (see KPI dictionary)
- **Average time-in-stage** — how long leads sit at each stage before progressing
- **Vertical breakdown toggle** — filter funnel by vertical (Healthcare, Political, B2B, DTC)

#### Benchmark Targets

| Transition | Target Rate | Alert Threshold |
|-----------|-------------|-----------------|
| New → Enriched | >90% | <75% |
| Enriched → Scored | >95% | <85% |
| Scored → Outreaching | Hot leads only: >80% | <60% |
| Outreaching → Responded | 5–15% | <3% |
| Responded → Converted | 20–40% | <15% |

---

### Panel 2: Lead Velocity Panel

**Purpose:** Track the rate of new lead discovery per week, broken down by source. Identifies which data sources are producing, which are dry.

**Refresh:** Weekly (Monday 8am ET), with real-time ticker for daily additions

**Layout:** Stacked bar chart (week-over-week) + source table

#### Metrics

- New leads added this week (total + by source)
- Week-over-week velocity change (%)
- Leads by source breakdown:
  - IP Targeting (SpecTarget platform — in-market signal)
  - Apollo.io (B2B database)
  - Bombora (intent data — when active)
  - IQM Voter File (political vertical only)
  - LinkedIn Sales Navigator
  - G2 / TrustRadius buyer intent
  - Hiring signal feeds (Apollo/Clearbit)
  - Google Maps / SIC code local search
  - Manual / imported
- **Hot lead velocity** (score ≥75) — separate count, separate trend
- **Source efficiency index** — leads-to-Hot-Lead conversion rate per source

#### Benchmark Targets

| Metric | Target | Alert |
|--------|--------|-------|
| Total new leads/week (Phase A) | 50–200 | <25 for 2+ consecutive weeks |
| IP Targeting share of new leads | ≥30% | <15% |
| Hot lead rate (≥75 score) | 10–25% of new leads | <8% |

---

### Panel 3: Response Rate Panel

**Purpose:** Measure outreach effectiveness — what percentage of outreached prospects reply, by sequence and by vertical.

**Refresh:** Daily

**Layout:** Table + trend lines per sequence/vertical

#### Dimensions

**By Sequence:**
- Sequence name (HC-1, B2B-Retail, Political, etc.)
- Emails sent (total touches in sequence)
- Open rate (%)
- Click rate (%)
- Reply rate (%)
- Positive reply rate (meeting booked, interested)
- Unsubscribe rate (%)
- Bounce rate (%)

**By Vertical:**
- Healthcare
- Political
- B2B (by sub-vertical where applicable)
- DTC / Consumer
- Real Estate

**By Touchpoint Number:**
- Touch 1 (initial outreach) reply rate
- Touch 2 follow-up reply rate
- Touch 3 close attempt reply rate

#### Benchmark Targets

| Metric | Target | Alert |
|--------|--------|-------|
| Open rate | 35–55% | <25% |
| Reply rate | 5–15% | <3% |
| Positive reply rate | 2–8% | <1.5% |
| Unsubscribe rate | <2% | >4% |
| Bounce rate | <3% | >5% |

**Dual-Channel Ambush uplift:** Report response rate for dual-channel outreach vs. single-channel baseline side-by-side. This delta is the primary proof point of the Ambush workflow value.

---

### Panel 4: Cost-Per-Lead Panel

**Purpose:** Track the total cost to acquire each lead at each stage, by data source. Informs budget allocation across the LeadEngine data stack.

**Refresh:** Weekly

**Layout:** Cost table + trend + source comparison chart

#### Metrics

- **Cost per Raw Lead (CPL-Raw):** Total data source cost / total leads acquired from that source
- **Cost per Enriched Lead (CPL-Enriched):** Total enrichment cost / total enriched leads
- **Cost per Qualified Lead (CPL-Qualified):** Total stack cost / hot leads (score ≥75)
- **Cost per Responded Lead:** Total outreach cost (tools + labor proxy) / total responses
- **Cost per Converted Lead (CPL-Converted):** Total LeadEngine spend / total deals created

#### By Data Source

| Source | Cost Basis | CPL Target |
|--------|-----------|-----------|
| IP Targeting | Platform subscription / leads surfaced | <$10 per identified company |
| Apollo.io | API credits or subscription / contacts pulled | <$5 per contact |
| Bombora | Subscription / companies flagged | <$20 per intent signal |
| IQM Voter File | Political vertical only — per record cost | <$2 per voter record |
| LinkedIn Sales Nav | Subscription / contacts found | <$15 per contact |
| Total stack (blended) | All source costs / hot leads produced | <$50 CPL-Qualified (B2B) |

#### Budget Efficiency View
- Monthly data source spend tracker (vs. budget)
- ROI per source: deals influenced × avg deal value / source cost
- Source sunset signal: flag sources with CPL-Qualified >3× benchmark for 4+ consecutive weeks

---

### Panel 5: Revenue Attribution View

**Purpose:** Connect LeadEngine-originated leads to actual closed revenue. Prove the ROI of the lead generation investment.

**Refresh:** Weekly (CRM sync)

**Layout:** Sankey-style flow diagram + attribution table

#### Metrics

- **Leads → Pipeline:** LeadEngine leads that have an open HubSpot deal
- **Leads → Closed Won:** LeadEngine leads that converted to a signed client
- **Revenue Influenced:** Dollar value of deals where LeadEngine was in the acquisition path
- **Revenue Closed:** Dollar value of deals that closed (won) from LeadEngine-originated leads
- **Attribution by Source:** Which data source (Apollo, IP Targeting, etc.) originated leads that became revenue
- **Attribution by Sequence:** Which outreach sequence closed the most revenue
- **Attribution by Vertical:** Revenue by vertical (Healthcare, Political, B2B, etc.)
- **Average Sales Cycle:** Days from LeadEngine lead creation to closed deal
- **ROILE (Return on Investment, LeadEngine):** Closed revenue / total LeadEngine stack cost

#### Attribution Model

LeadEngine uses **first-touch attribution** for lead sourcing (which data source identified the prospect) combined with **last-touch attribution** for sequence credit (which outreach touchpoint triggered the close). Both are tracked and reportable separately.

For leads that also received digital ad impressions (Dual-Channel Ambush), cross-reference with the broader MTA model in `docs/strategy/analytics-dashboard-structure-v1.md` to avoid double-counting.

#### Benchmark Targets (Phase A Pilots)

| Metric | 90-Day Target |
|--------|---------------|
| LeadEngine-influenced deals | 3–5 new client conversations |
| Revenue influenced (pipeline value) | $50K–$150K |
| ROILE | >3× by end of Phase D |

---

### Panel 6: Dual-Channel Ambush Performance Panel

**Purpose:** Dedicated tracking for SpecTarget's signature GTM workflow. This panel exists to prove — quantitatively — that the Dual-Channel Ambush drives higher response rates than single-channel outreach alone.

**Refresh:** Daily

**Layout:** Split-screen comparison: Ambush vs. Email-Only vs. Ad-Only

#### What the Ambush Workflow Tracks

The Dual-Channel Ambush fires when:
1. **IP Targeting detects a company in active research phase** (visiting competitor sites, downloading relevant content)
2. **Programmatic display ad fires** — company sees SpecTarget brand in-feed
3. **Outreach email sends simultaneously** — decision-maker gets personalized contact at peak intent moment
4. **Follow-up triggers** on site revisit or email engagement

Each of these events is tagged with the company ID and linked in HubSpot for complete tracking.

#### Panel Metrics

**Volume Metrics:**
- Companies detected (IP signal triggered)
- Impressions served to detected companies (ad delivery)
- Emails sent (outreach trigger activated)
- Dual-channel overlap count (company received BOTH ad impression AND email)

**Performance Metrics:**
- Dual-channel response rate (%)
- Email-only response rate (%) — control group
- Ad-only impression engagement rate (%) — control group
- **Ambush lift**: Dual-channel response rate / email-only response rate (target: ≥1.5×)
- Average impressions before email response (intent saturation signal)

**Timing Metrics:**
- Median time from IP detection to email send (target: <24 hours)
- Median time from ad impression to response

**Conversion Tracking:**
- Ambush-originated leads → responded → converted (full funnel)
- Revenue attributed to Ambush workflow

#### Benchmark Targets

| Metric | Target | Alert |
|--------|--------|-------|
| Ambush lift (vs email-only) | ≥1.5× | <1.1× (no meaningful lift) |
| Time-to-send (detection → email) | <24 hours | >72 hours |
| Dual-channel overlap rate | >60% of detected companies | <40% |
| Ambush response rate | 10–20% | <5% |

---

### Panel 7: Lookalike Pipeline View _(Phase D Placeholder)_

**Purpose:** Once 3–5 anchor clients convert per vertical, auto-generate lookalike prospect lists and track their pipeline performance separately. Lookalike lists will be generated using Apollo lookalike queries seeded from converted client profiles.

**Status:** Reserved. Panel exists in the dashboard structure as a placeholder with Phase D launch gate.

**Activation Gate:** Unlocks when the system logs ≥3 `status = converted` leads within a single vertical with complete firmographic profiles.

**When Active, This Panel Will Track:**
- Lookalike list generated date and seed profile used
- Total prospects in lookalike list vs. anchor client profile
- Lookalike list conversion rate vs. general population list
- ICP match score distribution for lookalike prospects
- Revenue contribution from lookalike-originated pipeline

**Data Requirements for Lookalike (captured from Phase A onward — see `kpi-definitions-v1.md` Section 4):**
- Converted client firmographic profile (industry, headcount, revenue, geo, tech stack)
- ICP match score at time of conversion
- Vertical tag
- Source sequence that converted them

---

## Dashboard Access and Consumers

| Consumer | Access Level | Primary Panels | Delivery Method |
|----------|-------------|---------------|-----------------|
| Andy Walton (President) | Read — weekly digest | 1, 2, 5, 6 | Weekly email digest from Report agent |
| Target (CMO) | Full — daily | All panels | Live dashboard |
| Atlas (self) | Full — real-time | All panels | Direct data layer access |
| Report Agent | Read — structured output | 1, 2, 3, 5, 6 | JSON data objects per spec |
| Signal Agent | Read — scoring calibration | 2, 3, 6 | Weekly data feed |
| Evo Agent | Read — audience evolution | 2, 3, 4 | Weekly data feed |

---

## Data Sources

| Panel | Primary Sources |
|-------|----------------|
| Pipeline Stage View | HubSpot CRM |
| Lead Velocity | Apollo.io, IQM, IP Targeting platform, Bombora |
| Response Rate | HubSpot Sequences, email platform (Mailer) |
| Cost-Per-Lead | Data source invoices, API usage logs, HubSpot |
| Revenue Attribution | HubSpot CRM (deal stage + close data) |
| Dual-Channel Ambush | IP Targeting platform + Simpli.fi/IQM (ad delivery) + HubSpot |
| Lookalike Pipeline | Apollo.io lookalike API + HubSpot |

---

## Implementation Notes

### Phase A (Current)
- Define all HubSpot custom properties to support tracking (see `kpi-definitions-v1.md` Section 3)
- Stand up lead stage tracking in HubSpot (pipeline stage = LeadEngine stage)
- Establish source tagging standard (every lead gets `le_source` property)
- Begin tracking Dual-Channel Ambush with manual tagging during pilot
- Reserve Lookalike panel in dashboard structure

### Phase B–C
- Automate source ingestion → HubSpot sync (Auto agent builds workflows)
- Wire IP Targeting detection event → email trigger with HubSpot timestamp
- Build response rate reporting from HubSpot sequence analytics

### Phase D
- Launch full dashboard (all 7 panels live)
- Activate Lookalike panel once anchor client threshold met
- Report agent pulls weekly digest data from Atlas outputs

---

_Cross-reference: `docs/leadengine/kpi-definitions-v1.md` | `docs/strategy/analytics-dashboard-structure-v1.md`_
