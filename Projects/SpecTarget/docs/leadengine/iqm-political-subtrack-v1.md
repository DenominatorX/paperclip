# LeadEngine — IQM / Political Sub-Track Spec v1

_Owner: Signal Intelligence Agent · Last updated: 2026-03-27_
_Cycle: 2026 Midterm — Primary season through November general election_
_Status: Phase A — Architecture complete. Activation pending IQM credentials confirmation._

---

## Overview

This document defines the IQM integration spec, voter file query templates, political compliance rules, and political intent scoring model for LeadEngine's political sub-track.

SpecTarget's IQM partnership is a technical moat: access to a purpose-built political DSP with voter file matching, compliant CTV inventory, and FEC-grade reporting. No Ohio regional competitor has equivalent access.

**Cycle timing:** 2026 midterms. Primary season Q1–Q2; general election push September–November 2026. Signal intensity ramps from July 2026 onward.

**Target states/races:** Ohio-primary. Key districts: OH-1, OH-7, OH-9, OH-13 (congressional). Ohio House/Senate races in Columbus, Cleveland, and Cincinnati corridors. Ballot initiative campaigns.

---

## 1. IQM Integration Spec

### 1.1 Platform Overview

IQM is a political-specific DSP that provides:
- Access to premium political ad inventory (mainstream platforms restrict this to certified buyers)
- Voter file matching — campaign CRM/list → addressable device ID pool
- Full-compliance delivery (FEC disclaimers, Ohio SOS reporting compatibility)
- CTV/OTT inventory for streaming household targeting by district

### 1.2 LeadEngine Integration Points

IQM connects to LeadEngine at two levels:

**Level 1 — Audience Activation (Addy-owned):**
IQM is used by Addy to activate audiences once Signal has scored and flagged a political prospect. LeadEngine feeds the segmented audience list; Addy pushes it to IQM for ad delivery.

**Level 2 — Signal Ingestion (Signal-owned):**
IQM's voter file and engagement data feeds back into LeadEngine as input signals for political intent scoring.

### 1.3 IQM API Query Architecture

> **Note:** Exact IQM API endpoints are subject to platform documentation review once credentials are confirmed. The structure below reflects the data objects and query patterns expected from IQM's documented capabilities.

**Authentication:**
- IQM API uses bearer token authentication
- Credentials managed by Signal; shared with Addy for audience push operations
- Store in environment secrets — never hardcoded in LeadEngine config

**Core query pattern for voter segment retrieval:**

```json
POST /api/v1/audience/voter-segment
{
  "district": "OH-13",
  "filters": {
    "party_registration": ["D", "R", "I"],
    "turnout_history": "high_propensity",
    "geography": {
      "state": "OH",
      "county": ["Franklin", "Hamilton"],
      "precinct_ids": ["..."]
    }
  },
  "audience_name": "LE-POL-{campaign_slug}-{date}",
  "match_type": "voter_file",
  "output_format": "device_id_pool"
}
```

**Donor data overlay query:**

```json
POST /api/v1/audience/donor-overlay
{
  "base_audience_id": "{voter_segment_id}",
  "donor_filters": {
    "fec_contribution_min": 500,
    "fec_contribution_max": null,
    "contribution_cycle": ["2024", "2022"],
    "candidate_state": "OH"
  }
}
```

**Campaign engagement signal pull:**

```json
GET /api/v1/signals/engagement
{
  "date_range": "last_30_days",
  "signal_types": ["ad_click", "ad_view_complete", "site_visit"],
  "audience_id": "{audience_id}",
  "output": "account_level"
}
```

### 1.4 Data Sync Schedule

| Data Type | Frequency | Trigger |
|---|---|---|
| Voter segment refresh | Weekly (Mondays) | Automated pull every Monday 7am ET |
| FEC filing pull | Weekly (Wednesdays) | FEC EFTS API — new committee filings, contribution records |
| Ohio SOS pull | Weekly (Wednesdays) | Ohio SOS campaign registration filings |
| IQM engagement signals | 3x/week | Tues/Thurs/Sat for active campaign periods |
| Donor overlay update | Bi-weekly | Tied to FEC contribution data refresh |

### 1.5 Credentials Requirement

> **Open item:** IQM credentials confirmation is required before live activation. Addy currently holds the IQM DSP credentials for ad delivery. Signal requires read-access API credentials for voter file queries and signal ingestion. **Action:** CMO (Target) to confirm whether Signal receives separate API credentials or queries through Addy's existing connection.

---

## 2. Voter File Query Templates

These templates define the segmentation logic for each major political campaign use case. Signal produces the query output; Addy uses the resulting audience pool for IQM ad delivery.

### Template 1 — Persuasion Audience (District-Level)

**Use case:** Target low-propensity swing voters in target district. Core persuasion campaign (60–90 days out).

```
Segment Name: PERSUASION-{district}-{date}
Geography: {district boundary — precinct polygon or ZIP list}
Party: Independent + weak partisan (I, soft-D, soft-R based on available modeling)
Turnout history: Medium propensity (voted in 1–2 of last 4 elections)
Age: 25–65
Exclude: Strong base partisans (not persuadable), confirmed opposition donors
Household income proxy: All (persuasion is broad)
Device match: Voter file → device ID pool (IQM match)
Estimated reach: 15K–80K depending on district size
```

---

### Template 2 — GOTV Base Activation

**Use case:** Mobilize high-propensity supporters who need activation. Used 14–30 days out.

```
Segment Name: GOTV-{district}-{date}
Geography: {high-propensity precinct clusters within district}
Party: Aligned base (D or R depending on client)
Turnout history: High propensity but NOT guaranteed (voted in 2–3 of last 4; skipped midterms)
Age: 18–75 (broad base activation)
Exclude: Consistent voters (already voting — don't waste budget)
Geo-fence layer: Add early voting location + precinct polling place fence (Addy activates)
Device match: Voter file → device ID pool
Estimated reach: 5K–25K depending on district
```

---

### Template 3 — Donor Acquisition

**Use case:** Identify and target likely donors for fundraising digital outreach.

```
Segment Name: DONOR-ACQ-{candidate}-{date}
Geography: {district + adjacent affluent ZIP codes}
Party: Aligned
Household income proxy: Top 40% (high-net-worth zip codes as proxy — IQM model)
Donor history: Prior contributions to aligned candidates $250+ (FEC/IQM overlay)
Exclude: Previous donors to this candidate (already in CRM — don't burn impressions)
Ad format: CTV (household-level), mobile display, high-impact rich media
Device match: Voter file + donor model → device ID pool
Estimated reach: 3K–15K
```

---

### Template 4 — Opponent Conquest / Event Conquest

**Use case:** Target voters attending opponent events or in opponent-heavy precincts.

```
Segment Name: CONQUEST-{opponent_event_or_precinct}-{date}
Geography:
  Option A (event): Venue perimeter geo-fence, 100–300m radius, event day ± 2 days
  Option B (precinct): High-propensity opponent precinct polygon
Party: Independent + soft opposition (persuasion target)
Turnout history: Medium–High (worth the impression)
Message type: Contrast (not base activation)
Ad format: Mobile (highest relevance for event-based conquest), display
Device match: Geo-fence observation → device ID pool (IQM location-based audience)
Estimated reach (event): 1K–8K per event
Estimated reach (precinct): 5K–30K
```

---

### Template 5 — Ballot Initiative Issue Audience

**Use case:** Target specific constituent segments for issue-based campaigns (healthcare, education, labor, energy ballot measures).

```
Segment Name: ISSUE-{initiative_slug}-{date}
Geography: {relevant Ohio geography — statewide or district-specific}
Party: Non-partisan (issue audiences cross party lines)
Issue interest flags (IQM model): {issue-specific — e.g., healthcare_consumers, senior_households, union_household, parent_household}
Age: Varies by issue (senior-heavy for healthcare; parent-heavy for education)
Household income proxy: Middle income primary (most issue votes come from middle income)
Exclude: Confirmed opposition donors, strongly partisan households (low persuadability)
Device match: Voter file + issue model → device ID pool
Estimated reach: 20K–200K depending on issue scope
```

---

### Template 6 — Advocacy / Labor Organization Audience

**Use case:** Reach union members, labor households, or affiliated constituent groups for advocacy or ballot initiative campaigns.

```
Segment Name: LABOR-{org_name}-{date}
Geography: {union hall cluster ZIPs + target district}
Union household flag: Yes (IQM / L2 labor data layer)
Party: Lean-D, Independent (labor audiences span)
Turnout history: High propensity (union households vote)
Geo-fence layer: Union halls, labor centers, employer facility perimeters (Addy activates)
Device match: Voter file + union household flag → device ID pool
Estimated reach: 5K–40K depending on industry sector
```

---

## 3. Political Compliance Rules

All political advertising delivered through LeadEngine must comply with the following. Signal owns compliance at the data/scoring layer; Addy owns ad delivery compliance.

### 3.1 FEC Disclaimer Requirements

All political ads must include paid-for disclaimers compliant with 52 U.S.C. § 30120:

- **Digital display/video:** Visible disclaimer text: "Paid for by [Committee Name]"
- **CTV/audio:** Spoken disclaimer at end of ad
- **Required fields in IQM campaign setup:** Committee name, FEC ID, treasurer name
- **Signal responsibility:** Verify that all accounts in the political intent pipeline are matched to a registered FEC or Ohio SOS committee before routing to Addy for activation

### 3.2 Ohio SOS / State-Level Requirements

Ohio campaign finance law (ORC Chapter 3517) requires:

- All campaign committees registered with the Ohio Secretary of State before accepting or spending on advertising
- Political advertising must carry disclaimer including "paid for by" + committee name as registered with Ohio SOS
- Independent expenditure campaigns must file with Ohio SOS before first independent expenditure over $100

**Signal's role:** Flag any Ohio prospect where committee registration is unconfirmed. Do not route to Hot queue for paid activation until registration is verified or client confirms.

### 3.3 Voter File Data Handling

IQM processes voter file data within its compliant DSP environment. LeadEngine does not store voter PII.

| What LeadEngine stores | What LeadEngine does NOT store |
|---|---|
| Account-level aggregate signal scores | Individual voter records or PII |
| Audience segment IDs (IQM-generated) | Name, address, or SSN from voter file |
| District-level intent summaries | Party registration at individual level |
| Donation amounts (public FEC record, aggregated) | Household-level financial data |

**Retention:** IQM audience IDs expire per IQM platform rules (typically 90–180 days). LeadEngine removes expired audience IDs from active account records on weekly cleanup sweep.

### 3.4 CCPA / State Privacy Laws

- California voters appearing in cross-state advocacy campaigns: exclude from targeting unless explicit consent pathway is established
- Ohio does not currently have a comprehensive state privacy law equivalent to CCPA; standard FEC/SOS rules apply
- If campaign operates in multiple states: Signal flags multi-state scope to CMO; legal review required before activation

### 3.5 Suppression Lists

Every political campaign must define suppression criteria before activation. Standard suppressions applied by default:

1. **Confirmed deceased voters** — IQM voter file includes deceased flag; suppress automatically
2. **Do-not-contact list** — Campaign's internal opt-out list synced to IQM audience exclusion
3. **Opposition hardcores** — Strong opposite-party voters with zero persuasion probability (resource efficiency, not compliance)
4. **Out-of-district** — Any voter record that falls outside target district boundary (geo-accuracy check)

**Suppression update frequency:** At audience refresh (weekly), suppression lists must be re-applied before activating updated audience pools.

### 3.6 Coordinate vs. Independent Expenditure

- If LeadEngine is serving audiences for a campaign committee (coordinated): normal activation
- If LeadEngine is serving audiences for a PAC/SuperPAC making independent expenditures: ad content must not be coordinated with candidate campaign. Signal does not own this restriction but must flag the account type in the political intent brief so Addy and client are aware of the wall.

---

## 4. Political Intent Scoring

Political intent signals feed the Intent Score component of the composite lead score, with vertical weight modifier of 1.15× (cycle-active political accounts).

### 4.1 Political Signal Categories

#### FEC / Ohio SOS Filing Signals (Highest Priority)

| Signal | Base Points | Source |
|---|---|---|
| **New FEC committee filing** | 40 | FEC EFTS API — new PAC/campaign committee = active budget |
| **FEC contribution surge (single cycle)** | 35 | FEC individual contributions — $50K+ raised = viable campaign |
| **Ohio SOS new campaign registration** | 32 | Ohio SOS filings — state-level campaign entering the market |
| **Political PAC/SuperPAC filing (OH races)** | 30 | FEC PAC schedules — new or expanded PAC activity in Ohio |
| **FEC independent expenditure filing** | 28 | Campaign spending in Ohio districts — active buyer signal |

#### Political Donation Signals

| Signal | Base Points | Source |
|---|---|---|
| **Known donor — $5K+ to OH campaign** | 30 | FEC individual records (public) |
| **Known donor — $1K–$4,999 to OH campaign** | 22 | FEC individual records (public) |
| **Known donor — $500–$999 to OH campaign** | 15 | FEC individual records (public) |
| **PAC contribution to OH race ($10K+)** | 28 | FEC PAC disbursements |
| **Donor to multiple OH races (same cycle)** | +10 bonus | Multi-race donor = political infrastructure buyer |

#### IQM Platform / Campaign Activity Signals

| Signal | Base Points | Source |
|---|---|---|
| **IQM DSP query on Ohio audiences** | 35 | IQM signal (when available via API) |
| **Voter file match request (OH districts)** | 32 | IQM audience creation log |
| **CTV inventory inquiry for OH market** | 28 | IQM platform activity |
| **Campaign media consultant engagement** | 30 | Known OH media consultant contacts engaging with SpecTarget content |

#### Geo-Fence / Event Signals

| Signal | Base Points | Source |
|---|---|---|
| **Ohio political event attendance** | 25 | Geo-fence capture (Simpli.fi / IQM event fence) |
| **Opponent event attendance (conquest)** | 22 | Geo-fence capture at opposition event |
| **Party committee facility visit** | 20 | Geo-fence: Ohio Democratic Party, Ohio Republican Party HQ, county party offices |
| **Early voting location visit (high-propensity precinct)** | 18 | Geo-fence: early vote sites during active GOTV window |
| **Political consultant office visit** | 25 | Geo-fence: known OH political consulting firm offices |

#### Digital Behavioral Signals

| Signal | Base Points | Source |
|---|---|---|
| **Political DSP research (IP-detected)** | 25 | IP targeting — browsing IQM, political DSP platforms |
| **FEC.gov / Ohio SOS research** | 20 | IP targeting — visiting filing databases (opposition research = campaign ops signal) |
| **Politico / The Hill / Ohio Capital Journal engagement** | 12 | Content consumption signal (intent, not buying signal — weight accordingly) |
| **G2 political advertising category browse** | 28 | G2 buyer intent — evaluating political ad platforms |

### 4.2 Political Score Calculation

```
Political Raw Intent Score = Σ(Signal Base Points × Recency Multiplier) × 1.15 (political vertical modifier)
```

Recency multiplier is the same as the base model (1.0× for 0–7 days, decaying to 0.1× at 60+ days).

Political accounts activate at a lower composite threshold: **55** (vs standard 75). Compressed election cycles mean speed beats nurture.

### 4.3 Hot Lead Overrides (Political-Specific)

Any of the following single signals triggers immediate Hot classification for political accounts, regardless of composite score:

| Override Signal | Rationale |
|---|---|
| New FEC committee filing (OH candidate) | Active campaign + budget = active buyer |
| IQM audience query (Ohio districts) | Direct in-platform buying signal |
| Campaign media consultant engaging with SpecTarget | Warm referral signal — move fast |
| Voter file match request | Campaign is in execution mode |
| $50K+ raised in current FEC quarter | Viable campaign with digital budget available |

### 4.4 Political Intent Brief — Weekly Output

Signal delivers a **Political Intent Brief** as part of the weekly Hot Lead Feed. Format:

```json
{
  "brief_date": "YYYY-MM-DD",
  "cycle_urgency": "low | moderate | high | critical",
  "new_fec_filings": [
    {
      "committee_name": "string",
      "fec_id": "string",
      "race": "string (e.g., OH-9 Congressional)",
      "amount_raised_current_cycle": 0,
      "signal_score": 0,
      "recommended_action": "string"
    }
  ],
  "active_ohio_races": [
    {
      "race": "string",
      "incumbent_party": "string",
      "competitiveness": "toss-up | lean-D | lean-R | safe",
      "known_campaigns_in_market": ["string"],
      "specTarget_engagement": "none | early | active"
    }
  ],
  "donor_activity_summary": "string (narrative — notable donation patterns this week)",
  "new_iqm_signals": [
    {
      "signal_type": "string",
      "account": "string",
      "score_impact": 0,
      "recommended_action": "string"
    }
  ],
  "geo_fence_events": [
    {
      "event_name": "string",
      "event_date": "YYYY-MM-DD",
      "location": "string",
      "fence_radius_recommended": "string",
      "audience_estimate": "string",
      "priority": "high | medium | low"
    }
  ]
}
```

**Delivery:** Political Intent Brief included in weekly Hot Lead Feed (Mondays 9am ET) to Scout, Addy, and CMO. When `cycle_urgency` is "high" or "critical," brief is also delivered same-day as a standalone alert.

---

## 5. 2026 Cycle Monitoring Calendar

| Period | Signal Intensity | Primary Activities |
|---|---|---|
| Now → June 2026 (Primary season) | Moderate | FEC weekly pull; identify active campaigns; build initial contact lists; outreach to consultants |
| July–August 2026 | High | Primary results in; campaigns scaling; IQM activation for early digital; post-primary pivot tracking |
| September–October 2026 (General push) | Critical | Full IQM activation; daily FEC monitoring; all event geo-fences active; daily political intent brief |
| November 2026 (Election month) | Critical → Wind-down | Peak delivery; final GOTV window monitoring; post-election wind-down; cycle retrospective |
| December 2026 | Low | Cycle retrospective; identify PAC/advocacy clients for year-round relationship |

**Key dates to monitor:**
- Ohio primary election: May 5, 2026
- General election: November 3, 2026
- Filing deadlines for 2026 cycle: March 31 and July 31 FEC quarterly reports (major signal events)

---

## 6. Open Items & Activation Prerequisites

| Item | Owner | Status | Target |
|---|---|---|---|
| IQM read-access API credentials (Signal) | CMO / Target | **Open — blocking live activation** | ASAP |
| FEC EFTS API weekly pull automation | Signal + Atlas | Ready to build once confirmed | April 2026 |
| Ohio SOS scraper / feed | Signal | Ready to build | April 2026 |
| Geo-fence event calendar sync (political events) | Signal + Addy | Needs political event calendar | April 2026 |
| Suppression list format confirmed with first political client | Signal + Scout | On client onboarding | Campaign kickoff |
| Multi-state scope legal review process | CMO + Legal | Define threshold | Before multi-state activation |

---

_v1 — Phase A architecture. Live activation requires IQM credentials confirmation. Review with CMO (Target) and Addy before first political campaign activation. All compliance rules to be verified against current FEC guidance at time of first Ohio campaign engagement._
