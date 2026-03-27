# SpecTarget Signal Scoring System — v1

_Owner: Signal Intelligence Agent · Last updated: 2026-03-26_

---

## Overview

This document defines SpecTarget's signal scoring system — the methodology for identifying, weighting, and prioritizing high-intent accounts and individuals across all four ICP segments. The output of this system feeds the weekly **Hot Lead Feed** consumed by Scout (outbound) and Addy (paid ads).

**Design principle:** Catch buyers before they raise their hand. Score signals that indicate research, proximity, or lifecycle triggers — not just form fills or direct inquiries.

---

## 1. Signal Taxonomy

Signals are organized into five categories. Each category contains specific signal types with a base score contribution.

### Category A — Third-Party Intent Data

Signals from Bombora, G2, or equivalent intent data providers indicating active research behavior.

| Signal Type | Description | Base Score |
|---|---|---|
| **Bombora topic surge** | Account is surging on topics matching SpecTarget's service keywords (programmatic advertising, geo-fencing, political advertising, HIPAA marketing) | 25 |
| **G2 product review activity** | Account employees viewing competitor profiles (e.g., competitor agencies, DSP platforms) on G2 | 20 |
| **Search intent — HIPAA advertising** | Active research on HIPAA-compliant ad platforms, healthcare programmatic | 20 |
| **Search intent — political DSP** | Active research on political advertising platforms, voter file targeting | 20 |
| **Search intent — geo-fencing vendor** | Active research on geo-fencing providers, location-based advertising | 18 |
| **Search intent — programmatic ABM** | Active research on account-based programmatic, IP targeting | 18 |

---

### Category B — Behavioral Signals (First-Party + Observed)

Signals from website visits, content consumption, event attendance, and digital engagement.

| Signal Type | Description | Base Score |
|---|---|---|
| **SpecTarget website visit — pricing page** | Direct high-intent page visit | 30 |
| **SpecTarget website visit — services page** | Research-stage page visit | 15 |
| **Content download (gated)** | Downloaded whitepaper, case study, or compliance guide | 25 |
| **Webinar registration** | Registered for SpecTarget-hosted content event | 22 |
| **Webinar attendance (live)** | Actually attended (not just registered) | 30 |
| **LinkedIn ad engagement (click-through)** | Clicked a SpecTarget LinkedIn ad | 15 |
| **Email open (cold outreach)** | Opened a Scout or email campaign (single) | 5 |
| **Email click (cold outreach)** | Clicked a link in Scout/email outreach | 15 |
| **Email reply (cold outreach)** | Replied to Scout outreach (any reply) | 35 |
| **LinkedIn profile view of key team member** | Viewed Andy Walton or SpecTarget key personnel on LinkedIn | 10 |

---

### Category C — Geo-Fence Trigger Signals

Signals derived from physical location activity captured via geo-fencing campaigns or event intelligence.

| Signal Type | Description | Base Score |
|---|---|---|
| **Competitor clinic / facility visit (healthcare)** | Device observed at competitor medical facility — geo-fenced conquest zone | 22 |
| **Medical conference attendance** | Device observed at HIMSS, MGMA, or comparable health marketing conference | 28 |
| **Political event attendance** | Device observed at Ohio campaign event, political fundraiser, or party meeting | 25 |
| **Trade show attendance (B2B SaaS)** | Device observed at SaaStr, HubSpot INBOUND, or Midwest B2B conference | 20 |
| **Competitor agency event** | Device observed at event hosted by competing agency (The Media Captain, OuterBox, etc.) | 20 |
| **Early voting location / precinct geo-fence (political)** | Device in high-propensity precinct during active GOTV window | 18 |

---

### Category D — Political Donation & IQM Signals

Signals unique to the political vertical, leveraging IQM data and FEC/Ohio SOS records.

| Signal Type | Description | Base Score |
|---|---|---|
| **FEC filing activity — new committee** | Campaign committee filed or updated with FEC (signals active campaign with budget) | 35 |
| **Ohio SOS campaign registration** | New or renewed campaign registration in Ohio | 30 |
| **Political donation — $1K+ (individual)** | Individual donor at $1K+ to Ohio candidate (high-value donor signal) | 25 |
| **Political donation — $500–$999** | Mid-range donor activity | 15 |
| **Political PAC/SuperPAC activity** | PAC filing or fundraising activity in Ohio races | 28 |
| **Voter file match — high-propensity district** | IQM voter data match to target congressional or state legislative district | 20 |
| **Campaign media consultant engagement** | Known media consultant connected to Ohio race is engaging with SpecTarget content | 32 |

---

### Category E — Health Condition & Healthcare Lifecycle Signals

Signals specific to the healthcare vertical. **Note: All signals in this category are strictly location- and context-based. No PHI, no health condition identification of individuals. HIPAA compliance is non-negotiable.**

| Signal Type | Description | Base Score |
|---|---|---|
| **Healthcare org Bombora surge (marketing services)** | Hospital/practice system surging on "healthcare marketing," "patient acquisition," "programmatic advertising" | 25 |
| **Health system RFP activity** | Observed RFP or vendor search activity (via intent data or job posting for "digital marketing agency") | 30 |
| **Healthcare job posting — marketing director** | Target org posted a VP Marketing, Digital Marketing Director, or CMO role (buying cycle indicator) | 20 |
| **Geo-fence: competitor clinic parking lot** | Consumer device captured at competing clinic — signals patient population for client conquest campaigns | 18 |
| **IP targeting: physician office** | Device on known physician office IP range engaging with health marketing content | 22 |
| **Healthcare conference attendance** | Device at HIMSS, HLTH, Ohio Hospital Association event | 28 |

---

## 2. Scoring Methodology

### Score Calculation

Each account or individual receives a **composite signal score** based on:

```
Signal Score = Σ(Base Score × Recency Multiplier × Vertical Weight)
```

**Recency Multiplier:**

| Signal Age | Multiplier |
|---|---|
| 0–7 days | 1.0× |
| 8–14 days | 0.8× |
| 15–30 days | 0.6× |
| 31–60 days | 0.35× |
| 60+ days | 0.1× (decay — signal considered cold) |

**Vertical Weight (applied if signal is in-vertical):**

| Segment | Vertical Weight |
|---|---|
| Healthcare (priority) | 1.2× |
| Political (cycle-active) | 1.15× |
| B2B SaaS | 1.0× |
| DTC / Consumer | 0.9× |

---

### Score Thresholds

| Tier | Score Range | Classification | Action |
|---|---|---|---|
| **Hot** | 70–100+ | Immediate activation | → Scout outreach within 48h; → Addy activates retargeting/prospecting campaign |
| **Warm** | 35–69 | Nurture + watch | → Scout adds to cadence; → Addy serves awareness ads |
| **Cold** | 10–34 | Monitor | → Add to intent watchlist; no active outreach |
| **Unscored** | 0–9 | Insufficient signal | → No action; revisit if new signals appear |

**Hot Lead override rule:** Any single signal with a base score ≥ 35 (e.g., "Email reply," "FEC filing," "Health system RFP activity") automatically triggers a Hot classification regardless of composite score. High-intensity single signals indicate near-term buying behavior.

---

### Signal Stacking Bonus

When three or more signals from different categories fire on the same account within a 30-day window, apply a **+15 stacking bonus** to the composite score. Cross-category signal convergence is a strong buying indicator.

---

## 3. Data Source Mapping

| Signal Category | Primary Source | Secondary Source | Notes |
|---|---|---|---|
| Third-party intent (Bombora) | Bombora Company Surge | — | Weekly feed; pull top 20% surging accounts by topic |
| G2 intent | G2 Buyer Intent | — | Activate when SpecTarget competitors viewed |
| Search intent signals | Bombora keyword-level | SourcePoint / DV360 contextual | Map to ICP topic clusters |
| Website behavioral | HubSpot / GA4 | First-party pixel | Score by page depth and dwell time |
| Content/webinar engagement | HubSpot CRM | — | CRM-native; auto-score on form fill / attendance |
| Geo-fence triggers | Simpli.fi | IQM (political events) | Event calendar sync required |
| FEC / Ohio SOS political data | FEC.gov EFTS API | Ohio Secretary of State filings | Weekly pull; flag new committees |
| Political donation data | FEC individual contributions | IQM voter/donor layer | Match to known contact lists |
| IQM voter file | IQM DSP | — | District-level match; not individual PII |
| Healthcare IP targeting | IP targeting database (internal) | DSP data layer | Physician office + hospital campus IPs |
| Healthcare conference geo | Simpli.fi event geo | Conference attendee lists | Pre-event calendar required |

---

## 4. Priority Verticals — Scoring Focus Areas

### Healthcare Intent Signals (Vertical Priority #1)

**What to watch:**
- Bombora surges on: `healthcare programmatic advertising`, `HIPAA-compliant marketing`, `patient acquisition digital`, `geo-fencing healthcare`
- Health system job postings for marketing leadership (LinkedIn/Indeed monitoring)
- Ohio Hospital Association and HIMSS conference geo-fence activations
- IP targeting hits on hospital campus networks engaging with marketing content

**Activation threshold:** Score ≥ 55 (lower than standard Hot threshold) — healthcare sales cycles are long; get in early.

**Key accounts to monitor (seed list):**
- OhioHealth system (Columbus)
- Mount Carmel Health System (Columbus)
- Cleveland Clinic regional (central Ohio footprint)
- Independent specialty practices: orthopedics, cardiology, dermatology (Franklin County)
- Regional urgent care chains (Midwest market)

---

### Ohio Political Donor & Campaign Signals (Vertical Priority #2)

**What to watch:**
- New FEC committee filings for OH congressional districts: OH-1, OH-7, OH-9, OH-13
- Ohio SOS campaign registrations — state House and Senate seats in Columbus, Cleveland, Cincinnati corridors
- Individual donors at $1K+ to Ohio campaigns (proxy for campaign budget activity)
- Known Ohio political media consultants engaging with SpecTarget content

**Activation threshold:** Score ≥ 50 — political cycles are compressed; speed matters more than nurture.

**Cycle timing:** 2026 primary season begins Q1; general election push September–November 2026. Signal monitoring intensity should increase from July 2026 onward.

---

### Local SMB Buying Signals (Verticals #3 and #4)

**What to watch:**
- B2B SaaS: Bombora surges on `ABM platform`, `IP targeting software`, `account-based advertising`; LinkedIn ad engagement from target account employees; job postings for VP Demand Gen
- DTC / Consumer: geo-fence engagement near competitor retail; Meta/Google spend signal (via third-party ad intelligence tools); Q4 seasonal triggers (October–November surge in retail ad buying)

**Activation threshold:** Standard Hot = 70. These segments have longer consideration phases and less urgency than healthcare or political.

---

## 5. Hot Lead Feed — Format Specification

The Hot Lead Feed is a weekly prioritized output delivered to Scout (outbound) and Addy (paid ads) every Monday by 9am ET.

### Feed Structure

```json
{
  "feed_date": "YYYY-MM-DD",
  "generated_by": "Signal Intelligence Agent",
  "hot_leads": [
    {
      "rank": 1,
      "account_name": "string",
      "contact_name": "string | null",
      "contact_title": "string | null",
      "contact_linkedin": "url | null",
      "segment": "healthcare | political | b2b_saas | dtc",
      "signal_score": 0,
      "score_tier": "hot | warm | cold",
      "top_signals": ["signal_type_1", "signal_type_2"],
      "signal_recency_days": 0,
      "recommended_action": "string",
      "addy_targeting_flag": true,
      "scout_outreach_flag": true,
      "notes": "string | null"
    }
  ],
  "warm_watch_list": [...],
  "geo_fence_opportunities": [
    {
      "event_name": "string",
      "event_date": "YYYY-MM-DD",
      "location": "string",
      "segment": "string",
      "recommended_fence_radius": "string",
      "estimated_reach": "string",
      "priority": "high | medium | low"
    }
  ],
  "political_intent_brief": {
    "new_fec_filings": [],
    "active_ohio_races": [],
    "donor_activity_summary": "string",
    "cycle_urgency": "low | moderate | high | critical"
  }
}
```

### Consumption Instructions for Scout

- Work accounts ranked 1–10 first; these are the highest-composite-score accounts with recent signal activity.
- `recommended_action` field contains suggested outreach angle tied to the triggering signal (e.g., "Attended HIMSS 2026 — lead with HIPAA-compliant geo-fencing angle").
- `scout_outreach_flag: true` = this account is cleared for active outreach. `false` = warm watch only; do not cold contact.

### Consumption Instructions for Addy

- `addy_targeting_flag: true` = activate this account/person in programmatic targeting (retargeting if site visitor, prospecting if intent-only signal).
- Use `segment` to select appropriate ad creative and channel mix (per ICP doc).
- `geo_fence_opportunities` = event-based geo-fence activations; Addy should set up fences ≥ 5 days before event date.
- `political_intent_brief` = input to IQM campaign activation; review `cycle_urgency` to calibrate budget pacing.

---

## 6. Governance & Privacy

- **Healthcare signals:** No PHI or health condition data is used at the individual level. All healthcare intent scoring relies on account-level Bombora data, location signals (geo-fence), and IP-level behavioral data. Individual health condition inferences are prohibited.
- **Political signals:** Voter file data is used only as an audience matching layer within IQM's compliant political DSP. Voter PII is not stored in SpecTarget systems. FEC/Ohio SOS donation data used is public record.
- **PII handling:** Contact names/LinkedIn URLs in the Hot Lead Feed are sourced from public professional profiles (LinkedIn, company websites). No scraped or purchased PII outside of licensed data sources.
- **CCPA compliance:** Any California-resident data encountered in signal feeds must be flagged and excluded from targeting activations unless explicit consent is established.
- **Data retention:** Signal scores decay per the recency multiplier above. Raw signal logs should be purged after 90 days unless required for audit.

---

## 7. Next Steps / Open Items

| Item | Owner | Target |
|---|---|---|
| Integrate Bombora feed (API connection or weekly CSV export) | Signal + Atlas | April 2026 |
| Build geo-fence event calendar sync with Simpli.fi | Signal + Addy | April 2026 |
| Activate FEC EFTS API weekly pull | Signal | April 2026 |
| Define CRM scoring fields in HubSpot (map signal categories to HubSpot contact/company properties) | Signal + Atlas | May 2026 |
| First Hot Lead Feed delivery (manual, pre-integration) | Signal | April 7, 2026 |
| Calibration review: revisit score thresholds after 4 weeks of live data | Signal + Strat | May 2026 |

---

_v1 — Initial framework. Thresholds to be calibrated after first 30 days of live signal data. Review with Strat (CMO) for approval before full Scout/Addy activation._
