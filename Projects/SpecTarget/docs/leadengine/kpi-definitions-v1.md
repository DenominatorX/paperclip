# LeadEngine KPI Definitions v1

_Owner: Atlas (Analytics Agent) · Created: 2026-03-27 · Version: 1.0_
_Parent: [SPE-61](/SPE/issues/SPE-61) | LeadEngine Phase A_

---

## Purpose

This document is the authoritative KPI dictionary for LeadEngine v1. Every metric tracked in the LeadEngine dashboard has a canonical definition here: formula, data source, update frequency, owner, and benchmark target. It also contains the weekly digest template sent to Andy Walton and the lookalike data model requirements for Phase D.

---

## Section 1: Full KPI Dictionary

### 1.1 Pipeline Health KPIs

---

**KPI-01: Total Leads in Pipeline**

| Field | Value |
|-------|-------|
| **Definition** | Count of all lead records in HubSpot with `le_stage` property set (any active stage) |
| **Formula** | `COUNT(leads WHERE le_stage IS NOT NULL AND status != 'disqualified')` |
| **Data Source** | HubSpot CRM |
| **Update Frequency** | Daily |
| **Owner** | Atlas |
| **Benchmark Target** | Growing week-over-week; Phase A pilot target: 200+ by end of Week 4 |
| **Alert Threshold** | Net decrease for 2 consecutive weeks |

---

**KPI-02: Stage Conversion Rate**

| Field | Value |
|-------|-------|
| **Definition** | Percentage of leads that advance from one pipeline stage to the next within a given period |
| **Formula** | `(Leads entering Stage N+1 in period) / (Leads that were in Stage N at start of period) × 100` |
| **Data Source** | HubSpot CRM (stage history) |
| **Update Frequency** | Weekly |
| **Owner** | Atlas |
| **Benchmark Target** | See stage-by-stage targets in `reporting-dashboard-spec-v1.md`, Panel 1 |
| **Alert Threshold** | Any stage conversion rate below alert threshold for 2+ consecutive weeks |
| **Note** | Calculated separately for each stage transition. Tracked by vertical. |

---

**KPI-03: Average Time-in-Stage**

| Field | Value |
|-------|-------|
| **Definition** | Average number of days a lead spends at a given pipeline stage before advancing or being disqualified |
| **Formula** | `MEAN(days_in_stage) grouped by le_stage` |
| **Data Source** | HubSpot CRM (timestamp fields per stage) |
| **Update Frequency** | Weekly |
| **Owner** | Atlas |
| **Benchmark Target** | New→Enriched: <1 day (automated); Enriched→Scored: <1 day; Scored→Outreaching: <3 days; Outreaching→Responded: 7–21 days; Responded→Converted: 14–60 days |
| **Alert Threshold** | Any stage average >2× benchmark for 2+ consecutive weeks |

---

**KPI-04: Pipeline Drop-off Rate**

| Field | Value |
|-------|-------|
| **Definition** | Percentage of leads that exit the pipeline (disqualified, unsubscribed, lost) at each stage |
| **Formula** | `(Leads disqualified at Stage N) / (Leads that entered Stage N) × 100` |
| **Data Source** | HubSpot CRM |
| **Update Frequency** | Weekly |
| **Owner** | Atlas |
| **Benchmark Target** | <5% disqualified before reaching Scored; <20% drop at Outreaching |
| **Alert Threshold** | Drop-off >30% at any stage in a single week |

---

### 1.2 Lead Acquisition KPIs

---

**KPI-05: Lead Velocity (Weekly New Leads)**

| Field | Value |
|-------|-------|
| **Definition** | Number of net-new leads added to the pipeline in a 7-day rolling window, by source |
| **Formula** | `COUNT(leads WHERE le_created_date >= [today - 7 days]) GROUP BY le_source` |
| **Data Source** | HubSpot CRM (le_source property), Apollo.io export logs, IQM, IP Targeting platform |
| **Update Frequency** | Weekly (Monday 8am ET) |
| **Owner** | Atlas |
| **Benchmark Target** | 50–200 new leads/week at Phase A scale; IP Targeting ≥30% of new leads |
| **Alert Threshold** | <25 new leads in any week for 2+ consecutive weeks |

---

**KPI-06: Hot Lead Rate**

| Field | Value |
|-------|-------|
| **Definition** | Percentage of new leads that achieve a composite score ≥75 (Hot Lead threshold) |
| **Formula** | `(Leads with le_score >= 75) / (Total scored leads in period) × 100` |
| **Data Source** | HubSpot CRM (le_score property, populated by Signal agent / Sales scoring engine) |
| **Update Frequency** | Daily |
| **Owner** | Atlas (tracking), Signal (scoring) |
| **Benchmark Target** | 10–25% of all scored leads |
| **Alert Threshold** | <8% Hot Lead rate for 2+ consecutive weeks |

---

**KPI-07: Source Efficiency Index**

| Field | Value |
|-------|-------|
| **Definition** | Ratio of Hot Leads produced to total leads acquired, per source. Normalizes source quality across volume differences. |
| **Formula** | `(Hot Leads from Source X) / (Total Leads from Source X)` — expressed as a decimal (e.g., 0.22 = 22%) |
| **Data Source** | HubSpot CRM |
| **Update Frequency** | Weekly |
| **Owner** | Atlas |
| **Benchmark Target** | >0.15 (15% hot lead conversion rate) per source |
| **Alert Threshold** | <0.08 for any source for 4+ consecutive weeks → flag for source sunset review |

---

### 1.3 Outreach KPIs

---

**KPI-08: Email Open Rate**

| Field | Value |
|-------|-------|
| **Definition** | Percentage of sent emails that were opened by the recipient |
| **Formula** | `(Unique emails opened) / (Emails delivered) × 100` |
| **Data Source** | HubSpot Sequences / email platform (Mailer agent) |
| **Update Frequency** | Daily |
| **Owner** | Atlas (tracking), Compass (sequence content) |
| **Benchmark Target** | 35–55% |
| **Alert Threshold** | <25% for any sequence for 2+ consecutive weeks |
| **Note** | Open rate is directional due to Apple MPP; weight click rate and reply rate more heavily. |

---

**KPI-09: Email Reply Rate**

| Field | Value |
|-------|-------|
| **Definition** | Percentage of delivered emails that received any reply (positive, negative, or neutral) |
| **Formula** | `(Emails that received a reply) / (Emails delivered) × 100` |
| **Data Source** | HubSpot Sequences |
| **Update Frequency** | Daily |
| **Owner** | Atlas (tracking), Compass (sequence content) |
| **Benchmark Target** | 5–15% |
| **Alert Threshold** | <3% for any sequence for 2+ consecutive weeks |

---

**KPI-10: Positive Reply Rate**

| Field | Value |
|-------|-------|
| **Definition** | Percentage of delivered emails that resulted in a positive engagement: meeting booked, expressed interest, requested info |
| **Formula** | `(Emails with positive reply or meeting booked) / (Emails delivered) × 100` |
| **Data Source** | HubSpot Sequences (reply classification — manual or AI-tagged) |
| **Update Frequency** | Daily |
| **Owner** | Atlas (tracking), Sales (qualification gate) |
| **Benchmark Target** | 2–8% |
| **Alert Threshold** | <1.5% for any sequence for 3+ consecutive weeks |

---

**KPI-11: Unsubscribe Rate**

| Field | Value |
|-------|-------|
| **Definition** | Percentage of delivered emails that resulted in an unsubscribe request |
| **Formula** | `(Unsubscribes) / (Emails delivered) × 100` |
| **Data Source** | HubSpot / email platform |
| **Update Frequency** | Daily |
| **Owner** | Mailer agent (deliverability), Atlas (reporting) |
| **Benchmark Target** | <2% |
| **Alert Threshold** | >4% — signals messaging-audience mismatch or list quality issue |

---

**KPI-12: Email Bounce Rate**

| Field | Value |
|-------|-------|
| **Definition** | Percentage of sent emails that bounced (hard + soft combined) |
| **Formula** | `(Hard bounces + Soft bounces) / (Total emails sent) × 100` |
| **Data Source** | Email platform (Mailer agent) |
| **Update Frequency** | Daily |
| **Owner** | Mailer agent, Atlas (reporting) |
| **Benchmark Target** | <3% |
| **Alert Threshold** | >5% — triggers list hygiene review and Hunter.io/NeverBounce re-verification |

---

### 1.4 Cost KPIs

---

**KPI-13: Cost Per Raw Lead (CPL-Raw)**

| Field | Value |
|-------|-------|
| **Definition** | Total cost of a data source divided by total leads acquired from that source |
| **Formula** | `Source monthly cost / Leads acquired from source in month` |
| **Data Source** | Data source invoices + Apollo API usage logs + HubSpot lead count by source |
| **Update Frequency** | Monthly |
| **Owner** | Atlas |
| **Benchmark Target** | IP Targeting: <$10/company; Apollo: <$5/contact; LinkedIn: <$15/contact |
| **Alert Threshold** | Any source CPL-Raw >3× benchmark for 4+ weeks → flag for budget review |

---

**KPI-14: Cost Per Qualified Lead (CPL-Qualified)**

| Field | Value |
|-------|-------|
| **Definition** | Total LeadEngine data stack cost divided by the number of Hot Leads produced (score ≥75) |
| **Formula** | `(Total data source costs + enrichment costs in period) / Hot Leads (score ≥75) in period` |
| **Data Source** | All source invoices + HubSpot |
| **Update Frequency** | Monthly |
| **Owner** | Atlas |
| **Benchmark Target** | <$50 CPL-Qualified (B2B) |
| **Alert Threshold** | >$100 for 2+ consecutive months |

---

**KPI-15: Cost Per Responded Lead**

| Field | Value |
|-------|-------|
| **Definition** | Total outreach cost (tools + time proxy) divided by positive replies received |
| **Formula** | `(Email platform costs + sequence tool costs) / Positive replies in period` |
| **Data Source** | HubSpot + tool invoices |
| **Update Frequency** | Monthly |
| **Owner** | Atlas |
| **Benchmark Target** | <$200 per positive response |
| **Alert Threshold** | >$500 — signals sequence quality or targeting issue |

---

**KPI-16: Cost Per Converted Lead (CPL-Converted)**

| Field | Value |
|-------|-------|
| **Definition** | Total LeadEngine investment (all sources + tools + outreach) divided by converted clients (closed-won deals) |
| **Formula** | `Total LeadEngine spend in period / Closed-won deals originated from LeadEngine in period` |
| **Data Source** | All invoices + HubSpot deals |
| **Update Frequency** | Monthly |
| **Owner** | Atlas |
| **Benchmark Target** | <$1,000 per converted client (Phase A pilot); improve to <$500 by Phase D |
| **Alert Threshold** | >$3,000 — signals fundamental list quality or sequence failure |

---

### 1.5 Revenue KPIs

---

**KPI-17: LeadEngine-Influenced Pipeline Value**

| Field | Value |
|-------|-------|
| **Definition** | Total dollar value of open HubSpot deals where the contact was originated by or touched by LeadEngine |
| **Formula** | `SUM(deal_value WHERE deal_contact.le_source IS NOT NULL AND deal_stage != 'closed_lost')` |
| **Data Source** | HubSpot CRM |
| **Update Frequency** | Weekly |
| **Owner** | Atlas |
| **Benchmark Target** | $50K–$150K influenced pipeline by end of Phase D |
| **Alert Threshold** | No new pipeline added in any 30-day window |

---

**KPI-18: Revenue Closed (LeadEngine Attribution)**

| Field | Value |
|-------|-------|
| **Definition** | Total revenue from HubSpot deals that closed-won where the client originated from a LeadEngine-sourced lead |
| **Formula** | `SUM(closed_won_deal_value WHERE deal_contact.le_source IS NOT NULL)` |
| **Data Source** | HubSpot CRM |
| **Update Frequency** | Weekly |
| **Owner** | Atlas |
| **Benchmark Target** | First closed deal by end of Phase D (Week 6–8 target) |
| **Alert Threshold** | N/A — track and report; no alert (early stage) |

---

**KPI-19: ROILE (Return on Investment, LeadEngine)**

| Field | Value |
|-------|-------|
| **Definition** | Return on the total LeadEngine investment — revenue closed per dollar spent on the system |
| **Formula** | `LeadEngine-attributed closed revenue / Total LeadEngine spend (all sources + tools)` |
| **Data Source** | HubSpot CRM + all tool invoices |
| **Update Frequency** | Monthly |
| **Owner** | Atlas |
| **Benchmark Target** | >3× by end of Phase D; ultimate target: >10× at scale |
| **Alert Threshold** | <1× at 6 months post-launch (spending more than generating) |

---

**KPI-20: Average Sales Cycle (LeadEngine-Originated)**

| Field | Value |
|-------|-------|
| **Definition** | Average number of days from lead creation in LeadEngine to closed-won deal in HubSpot |
| **Formula** | `MEAN(closed_date - le_created_date) WHERE deal_stage = 'closed_won'` |
| **Data Source** | HubSpot CRM |
| **Update Frequency** | Monthly (as sample size builds) |
| **Owner** | Atlas |
| **Benchmark Target** | 30–90 days (agency sales cycle) |
| **Alert Threshold** | >180 days avg — signals either poor ICP targeting or sequence friction |

---

### 1.6 Dual-Channel Ambush KPIs

---

**KPI-21: Dual-Channel Overlap Rate**

| Field | Value |
|-------|-------|
| **Definition** | Percentage of IP-detected companies that received BOTH a programmatic ad impression AND an outreach email during the same detection window |
| **Formula** | `(Companies with ad impression AND email sent) / (Total companies detected) × 100` |
| **Data Source** | IP Targeting platform event log + HubSpot email log |
| **Update Frequency** | Daily |
| **Owner** | Atlas |
| **Benchmark Target** | >60% of detected companies hit both channels |
| **Alert Threshold** | <40% — indicates workflow automation failure or email list gap |

---

**KPI-22: Ambush Lift**

| Field | Value |
|-------|-------|
| **Definition** | The response rate uplift from the Dual-Channel Ambush workflow compared to email-only outreach to a comparable audience. The core proof metric for SpecTarget's GTM moat. |
| **Formula** | `Ambush positive reply rate / Email-only positive reply rate (control group)` |
| **Data Source** | HubSpot Sequences (segmented by `le_ambush_flag = true/false`) |
| **Update Frequency** | Weekly (minimum 50 sends per cohort for statistical validity) |
| **Owner** | Atlas |
| **Benchmark Target** | ≥1.5× lift (Ambush drives ≥50% more positive replies than email-alone) |
| **Alert Threshold** | <1.1× for 4+ consecutive weeks → escalate to Strat for workflow review |

---

**KPI-23: Time-to-Strike (Detection → Email Send)**

| Field | Value |
|-------|-------|
| **Definition** | Hours elapsed between IP Targeting detection event and outreach email send to the detected company |
| **Formula** | `MEAN(email_send_timestamp - ip_detection_timestamp) in hours` |
| **Data Source** | IP Targeting platform log + HubSpot email timestamp |
| **Update Frequency** | Daily |
| **Owner** | Atlas |
| **Benchmark Target** | <24 hours |
| **Alert Threshold** | >72 hours median — intent window may have closed; investigate automation delay |

---

**KPI-24: Ambush Response Rate**

| Field | Value |
|-------|-------|
| **Definition** | Positive reply rate for outreach emails sent as part of the Dual-Channel Ambush workflow (company detected + ad served + email sent) |
| **Formula** | `(Positive replies from le_ambush_flag = true leads) / (Emails sent to le_ambush_flag = true leads) × 100` |
| **Data Source** | HubSpot Sequences |
| **Update Frequency** | Daily |
| **Owner** | Atlas |
| **Benchmark Target** | 10–20% |
| **Alert Threshold** | <5% — signals either detection quality issue or email content mismatch |

---

## Section 2: Weekly Digest Template

_This is the standard weekly email sent to Andy Walton every Monday morning. Report agent populates from Atlas data outputs._

---

**Subject:** LeadEngine Weekly — Week of [DATE] | [X] Hot Leads | [X] Responses

---

**Hi Andy,**

Here's your LeadEngine weekly snapshot for the week ending [END_DATE].

---

### Pipeline at a Glance

| Stage | Count | vs. Last Week |
|-------|-------|---------------|
| New | [X] | [+X / -X / —] |
| Enriched | [X] | [+X / -X / —] |
| Scored | [X] | [+X / -X / —] |
| Outreaching | [X] | [+X / -X / —] |
| Responded | [X] | [+X / -X / —] |
| Converted | [X] | [+X / -X / —] |

**Hot Leads added this week:** [X] (score ≥75) | **Total hot leads in pipeline:** [X]

---

### This Week's New Leads by Source

| Source | New Leads | Hot Leads |
|--------|-----------|-----------|
| IP Targeting | [X] | [X] |
| Apollo.io | [X] | [X] |
| [Other active sources] | [X] | [X] |
| **Total** | **[X]** | **[X]** |

---

### Outreach Performance

| Sequence | Emails Sent | Open Rate | Reply Rate | Positive Replies |
|----------|-------------|-----------|------------|------------------|
| [Sequence name] | [X] | [X]% | [X]% | [X] |

**Dual-Channel Ambush:** [X] companies detected · [X] emails sent · [X]% response rate · [Ambush Lift: X×]

---

### Cost This Week

- **Data source spend (est.):** $[X]
- **Cost per Hot Lead:** $[X]
- **Cost per Positive Response:** $[X]

---

### Revenue Pipeline

- **Open deals from LeadEngine leads:** [X] opportunities · $[X] pipeline value
- **New deals opened this week:** [X]
- **Closed-won this week:** [X] · $[X] revenue

---

### Flags & Actions

> _This section contains items that need your attention or are notable this week._

- [FLAG or NOTE — e.g., "Response rate on HC-1 sequence dropped below 3% — Compass reviewing."]
- [FLAG or NOTE — e.g., "3 new Hot Leads in Healthcare vertical — Sales agent has queued for outreach."]
- [FLAG or NOTE — e.g., "Apollo.io API credits at 80% — renewal needed before [DATE]."]

---

### Next Week Focus

- [Key objective or test for the coming week]
- [Any sequence launches or source activations planned]

---

_This digest is auto-generated by Atlas (Analytics Agent) from LeadEngine pipeline data. Full dashboard: [internal link]. Questions or adjustments: reply to this email or message Target directly._

---

## Section 3: HubSpot Custom Property Schema

_These properties must be created in HubSpot to support LeadEngine tracking. Required before any outreach begins._

### Contact-Level Properties

| Property Name | Internal Name | Type | Description |
|--------------|---------------|------|-------------|
| LeadEngine Stage | `le_stage` | Dropdown | new, enriched, scored, outreaching, responded, converted, disqualified |
| LeadEngine Source | `le_source` | Dropdown | ip_targeting, apollo, bombora, iqm, linkedin, g2, hiring_signal, google_maps, manual |
| LeadEngine Score | `le_score` | Number | 0–100 composite score |
| ICP Match Score | `le_icp_score` | Number | 0–40 (40% weight) |
| Intent Score | `le_intent_score` | Number | 0–35 (35% weight) |
| Fit Score | `le_fit_score` | Number | 0–25 (25% weight) |
| Score Tier | `le_score_tier` | Dropdown | hot (≥75), warm (50–74), cold (<50) |
| Ambush Flag | `le_ambush_flag` | Boolean | True if contact received Dual-Channel Ambush treatment |
| IP Detection Date | `le_ip_detected_date` | Date | Date IP Targeting first flagged this company |
| Vertical Tag | `le_vertical` | Dropdown | healthcare, political, b2b, dtc, real_estate, finance |
| LeadEngine Created Date | `le_created_date` | Date | Date contact entered LeadEngine pipeline |
| Sequence Enrolled | `le_sequence_name` | Text | Name of current or most recent outreach sequence |
| Data Source Cost (est.) | `le_source_cost_est` | Number | Estimated cost to acquire this lead from source |

### Company-Level Properties (for Lookalike Seeding)

| Property Name | Internal Name | Type | Description |
|--------------|---------------|------|-------------|
| Converted Client Flag | `le_converted_client` | Boolean | True if this company became a client |
| Converted Vertical | `le_converted_vertical` | Dropdown | Which vertical they converted under |
| Firmographic Snapshot | `le_firmographic_snapshot` | Multi-line text | JSON blob: {industry, headcount_range, revenue_range, geo, tech_stack} at time of conversion |
| Conversion ICP Score | `le_conversion_icp_score` | Number | ICP match score at time of conversion — seed for lookalike queries |
| Lookalike Seed Flag | `le_lookalike_seed` | Boolean | True if this company profile has been used as Apollo lookalike seed |

---

## Section 4: Lookalike Data Model Requirements

_This section documents what data must be captured from Phase A onward so that Phase D lookalike list generation can work correctly._

### Purpose

In Phase D, once 3–5 anchor clients have converted per vertical, Atlas will trigger Apollo.io lookalike queries using converted client profiles as seeds. Apollo's lookalike feature requires specific firmographic attributes. If these are not captured at conversion time, Phase D lookalike generation cannot proceed.

**This is a Phase A data obligation, not a Phase D one.** Every converted client creates a lookalike seed. Capture must begin immediately.

---

### Required Data Fields (per converted client)

| Field | Source | Capture Method | Required For |
|-------|--------|---------------|--------------|
| **Industry / SIC category** | Apollo enrichment | Auto-populated on enrichment | Apollo lookalike industry filter |
| **Headcount range** | Apollo / Clearbit | Auto-populated | Apollo lookalike size filter |
| **Revenue range** | Apollo / Clearbit | Auto-populated | Apollo lookalike revenue filter |
| **Geography (HQ city/state)** | Apollo | Auto-populated | Regional lookalike targeting |
| **ICP match score at conversion** | Signal / Sales scoring engine | Stored in `le_conversion_icp_score` | Minimum quality bar for lookalike seeds |
| **Vertical tag** | Manual / Signal | Stored in `le_converted_vertical` | Vertical-specific lookalike list generation |
| **Tech stack (key tools)** | BuiltWith / HG Insights | Enrichment layer | Technographic lookalike filtering |
| **Conversion sequence** | HubSpot | Auto-captured | Sequence attribution; not required for Apollo but needed for Phase D reporting |
| **Digital ad spend estimate** | Semrush / SpyFu | Enrichment optional | Budget signal for lookalike qualification |

---

### Minimum Viable Lookalike Seed Profile (Apollo Requirements)

Apollo's lookalike query requires at minimum:

```json
{
  "seed_company_name": "string",
  "industry": "string",
  "employee_range": "1-10 | 11-50 | 51-200 | 201-500 | 501-1000 | 1000+",
  "revenue_range": "string",
  "keywords": ["array of topic keywords from company description"],
  "hq_location": {
    "city": "string",
    "state": "string",
    "country": "US"
  }
}
```

All of these fields must be present in HubSpot under the company record before the lookalike query can fire.

---

### Activation Gate Logic

The Lookalike Pipeline View (Panel 7) and lookalike list generation unlock automatically when:

1. **Threshold met:** `COUNT(companies WHERE le_converted_client = true AND le_vertical = [X]) >= 3`
2. **Profile completeness:** All required seed fields populated for ≥3 converted companies in that vertical
3. **ICP quality bar:** Conversion ICP score ≥60 for seed companies (ensures lookalike seeds are high-quality anchors)

When the gate unlocks, Atlas alerts Target (CMO) and queues a lookalike list generation request to Scout.

---

### Data Integrity Rules

- **Never seed lookalike queries from leads that did not convert** — only closed-won clients become seeds
- **Re-snapshot firmographic data at conversion time** — do not use the enrichment data from initial lead capture; companies change. Capture a fresh firmographic snapshot when status becomes `converted`
- **Vertical tags must be confirmed** — auto-applied vertical tags must be human-reviewed at conversion to ensure accuracy before seeding
- **Healthcare data handling:** Converted HC clients' firmographic profiles must be stripped of any PHI before being used as Apollo lookalike seeds. Apollo queries should contain only company-level data (org name, location, industry) — never individual-level health data

---

## Section 5: KPI Summary Table (Quick Reference)

| # | KPI | Owner | Cadence | Primary Source |
|---|-----|-------|---------|---------------|
| 01 | Total Leads in Pipeline | Atlas | Daily | HubSpot |
| 02 | Stage Conversion Rate | Atlas | Weekly | HubSpot |
| 03 | Average Time-in-Stage | Atlas | Weekly | HubSpot |
| 04 | Pipeline Drop-off Rate | Atlas | Weekly | HubSpot |
| 05 | Lead Velocity (New/Week) | Atlas | Weekly | HubSpot + sources |
| 06 | Hot Lead Rate | Atlas / Signal | Daily | HubSpot (le_score) |
| 07 | Source Efficiency Index | Atlas | Weekly | HubSpot |
| 08 | Email Open Rate | Atlas / Compass | Daily | HubSpot Sequences |
| 09 | Email Reply Rate | Atlas / Compass | Daily | HubSpot Sequences |
| 10 | Positive Reply Rate | Atlas / Sales | Daily | HubSpot Sequences |
| 11 | Unsubscribe Rate | Mailer / Atlas | Daily | Email platform |
| 12 | Email Bounce Rate | Mailer / Atlas | Daily | Email platform |
| 13 | CPL-Raw | Atlas | Monthly | Invoices + HubSpot |
| 14 | CPL-Qualified | Atlas | Monthly | Invoices + HubSpot |
| 15 | Cost Per Responded Lead | Atlas | Monthly | Invoices + HubSpot |
| 16 | CPL-Converted | Atlas | Monthly | Invoices + HubSpot |
| 17 | Pipeline Value (LE-attributed) | Atlas | Weekly | HubSpot |
| 18 | Revenue Closed (LE-attributed) | Atlas | Weekly | HubSpot |
| 19 | ROILE | Atlas | Monthly | HubSpot + invoices |
| 20 | Average Sales Cycle | Atlas | Monthly | HubSpot |
| 21 | Dual-Channel Overlap Rate | Atlas | Daily | IP platform + HubSpot |
| 22 | Ambush Lift | Atlas | Weekly | HubSpot (segmented) |
| 23 | Time-to-Strike | Atlas | Daily | IP platform + HubSpot |
| 24 | Ambush Response Rate | Atlas | Daily | HubSpot |

---

_Cross-reference: `docs/leadengine/reporting-dashboard-spec-v1.md` | `docs/strategy/analytics-dashboard-structure-v1.md` | `docs/strategy/signal-scoring-system-v1.md`_
