# SpecTarget Platform Integrations Map — v1

_Owner: Link (Integration Agent) · Produced: 2026-03-26 · Updated: 2026-03-26_
_Status: Architecture draft — ready for implementation phasing_
_Linked tasks: [SPE-23](/SPE/issues/SPE-23) · [SPE-31](/SPE/issues/SPE-31)_

---

## Purpose

This document maps every platform integration in SpecTarget's agentic marketing stack — CRM, ad platforms, DSPs, analytics, and internal agent systems. It defines data flow direction, sync points, sync cadence, and ownership for each connection. This is the canonical reference for implementation sequencing and pipeline reliability.

---

## 1. Integration Topology Overview

```
                        ┌─────────────────────────────────────────┐
                        │           EXTERNAL PLATFORMS             │
                        │                                          │
                        │  AD PLATFORMS        DSPs                │
                        │  ┌──────────┐    ┌──────────┐           │
                        │  │ Google   │    │   IQM    │           │
                        │  │  Ads     │    │(Political)│          │
                        │  └────┬─────┘    └────┬─────┘           │
                        │  ┌────┴─────┐    ┌────┴─────┐           │
                        │  │  Meta    │    │Simpli.fi │           │
                        │  │  Ads     │    │(Geo-Fence)│          │
                        │  └────┬─────┘    └────┬─────┘           │
                        │  ┌────┴─────┐    ┌────┴─────┐           │
                        │  │LinkedIn  │    │The Trade │           │
                        │  │  Ads     │    │   Desk   │           │
                        │  └────┬─────┘    └────┬─────┘           │
                        │       │               │                  │
                        │  ┌────┴───────────────┴─────┐           │
                        │  │        GA4               │           │
                        │  │  (Site / Conversion)     │           │
                        │  └────────────┬─────────────┘           │
                        │               │                          │
                        │  ┌────────────┴─────────────┐           │
                        │  │     CRM (HubSpot)        │           │
                        │  │  Pipeline / Lead Source  │           │
                        │  └────────────┬─────────────┘           │
                        └───────────────┼─────────────────────────┘
                                        │ Inbound data
                                        ▼
                        ┌───────────────────────────────────────────┐
                        │         ATLAS DATA LAYER (Internal)        │
                        │  Ingestion → Dedup → Attribution → KPIs   │
                        └──────────────┬────────────────────────────┘
                                       │
              ┌───────────┬────────────┼──────────┬──────────────┐
              ▼           ▼            ▼          ▼              ▼
         Dashboard    Report        Evo          Signal        Optix
         (internal)   (client)  (Audience    (Intent       (AI Optim.)
                                Evolution)   Scoring)
```

---

## 2. Platform Inventory

### 2.1 Ad Platforms

| Platform | Type | Primary Use Case | Vertical |
|---|---|---|---|
| **Google Ads** | PPC Search/Shopping | High-intent acquisition, HIPAA-keyword search | Healthcare, B2B |
| **Meta Ads** | Paid Social (FB/IG) | Awareness, retargeting, lookalike audiences | All verticals |
| **LinkedIn Ads** | B2B Social | Sponsored content, lead gen forms, ABM | B2B SaaS, Healthcare (HCP) |

### 2.2 DSPs (Demand-Side Platforms)

| Platform | Type | Primary Use Case | Vertical |
|---|---|---|---|
| **IQM** | Political DSP | Voter file targeting, CTV delivery, FEC spend tracking | Political |
| **Simpli.fi** | Geo-Fence DSP | Geo-fencing, programmatic display, walkthrough attribution | Healthcare, DTC, Local |
| **The Trade Desk** | Full-Stack DSP | Programmatic display/video, CTV, ABM IP targeting | Healthcare, B2B, DTC |

### 2.3 Analytics & Tracking

| Platform | Type | Primary Use Case | Vertical |
|---|---|---|---|
| **GA4** | Web Analytics | Conversion tracking, site behavior, UTM attribution | All |
| **CallRail** | Call Attribution | Phone call volume, caller geography, source attribution | Healthcare, Local |

### 2.4 CRM

| Platform | Type | Primary Use Case | Status |
|---|---|---|---|
| **HubSpot** | CRM / Sales Pipeline + Forms | Pipeline contribution, lead source, deal stage, revenue attribution; HIPAA-compliant lead forms (Enterprise BAA) | Platform confirmed |

---

## 3. Integration Specifications

### 3.1 Google Ads → Atlas

| Attribute | Detail |
|---|---|
| **Method** | Google Ads API (v17+) |
| **Auth** | OAuth 2.0, single service account at MCC level (inherits access to all child accounts) |
| **MCC Structure** | SpecTarget Agency MCC (top-level) → one child account per client (e.g., `HC-[CLIENT_CODE]: [Practice Name]`). Each client account is isolated — separate budget, billing, and campaign namespace. |
| **Billing** | Consolidated through SpecTarget MCC; per-client spend tracked via child account billing IDs → Atlas reconciliation layer |
| **API Auth Flow** | Service account provisioned at MCC level; OAuth scope `adwords` (read/write); daily pull job iterates child accounts via `CustomerService.listAccessibleCustomers` |
| **Account Naming** | `[VERTICAL]-[CLIENT_CODE]: [Client Name]` — e.g., `HC-MPC: Metro Primary Care` |
| **Data Pulled** | Impressions, clicks, CPC, CTR, conversions, ROAS, Quality Score, search terms, ad group performance |
| **Sync Cadence** | Daily (full pull, 1am ET) |
| **Granularity** | MCC → Child Account → Campaign → Ad Group → Ad level |
| **Key Fields** | `customer_id`, `campaign_id`, `campaign_name`, `impressions`, `clicks`, `cost`, `conversions`, `conversion_value` |
| **HIPAA Note** | No PHI in keyword data. Compliance review required for any remarketing list data ingestion. |
| **Owner (Integration)** | Link |
| **Consumer** | Atlas → Attribution model, Dashboard View 3, Report agent |

---

### 3.2 Meta Ads → Atlas

| Attribute | Detail |
|---|---|
| **Method** | Meta Marketing API (Graph API v20+) |
| **Auth** | System user token, per-ad-account access |
| **Data Pulled** | Impressions, reach, frequency, CPM, CPC, CTR, ROAS, conversions, spend, creative performance |
| **Sync Cadence** | Daily (full pull, 1am ET) + hourly spend/pacing |
| **Granularity** | Account → Campaign → Ad Set → Ad level |
| **Key Fields** | `campaign_id`, `adset_id`, `ad_id`, `impressions`, `reach`, `spend`, `clicks`, `actions` (conversion events) |
| **Retargeting Note** | Pixel-based audiences only — no patient or voter file data loaded into Custom Audiences. |
| **Owner (Integration)** | Link |
| **Consumer** | Atlas → Attribution model, Dashboard View 3 (Paid Social panel), Report agent |

---

### 3.3 LinkedIn Ads → Atlas

| Attribute | Detail |
|---|---|
| **Method** | LinkedIn Marketing API (v2) |
| **Auth** | OAuth 2.0, organization-level access token |
| **Data Pulled** | Impressions, CPM, CTR, lead gen form fills, engagement rate, company-level engagement (for ABM) |
| **Sync Cadence** | Daily (2am ET) |
| **Granularity** | Campaign Group → Campaign → Creative level |
| **Key Fields** | `campaign_id`, `impressions`, `clicks`, `spend`, `leadGenerationMailContactInfoShares`, `companyFollows` |
| **B2B Attribution Note** | Company-level engagement data feeds the Account Engagement Score in Atlas. Individual-level data not stored. |
| **Owner (Integration)** | Link |
| **Consumer** | Atlas → ABM attribution, Dashboard View 3 (LinkedIn panel), Signal agent (IP match), Report agent |

---

### 3.4 IQM (Political DSP) → Atlas

| Attribute | Detail |
|---|---|
| **Method** | IQM Reporting API |
| **Auth** | API key, per-campaign access |
| **Data Pulled** | Impressions, CPM, frequency, voter reach rate, CTV delivery, FEC-reportable spend, voter file match rate |
| **Sync Cadence** | Daily (3am ET) |
| **Granularity** | Campaign → Line Item level |
| **Key Fields** | `campaign_id`, `impressions`, `cpm`, `frequency`, `voter_reach_rate`, `fec_spend`, `voter_match_count` |
| **Compliance Note** | FEC-reportable spend flagged separately. Voter file match data stored in segregated pipeline with restricted access per Ohio election law. No individual voter tracking persisted. |
| **FEC Pipeline Status** | **PENDING_LEGAL_REVIEW** — Architecture ready. Activation blocked pending board approval (Andy Walton). Escalated 2026-03-26 by @Spec. Do not build or activate voter file ingestion pipeline until sign-off received. |
| **HC-1 Note** | IQM used for HC-1 healthcare programmatic (Campaigns C, D, E) — FEC/voter file rules do NOT apply to healthcare vertical. HC-1 IQM integration is unblocked. |
| **Owner (Integration)** | Link |
| **Consumer** | Atlas → Political attribution pipeline, Dashboard View 3 (Programmatic panel), Report agent (FEC-flagged output) |

---

### 3.5 Simpli.fi (Geo-Fence DSP) → Atlas

| Attribute | Detail |
|---|---|
| **Method** | Simpli.fi Reporting API |
| **Auth** | API key, per-organization access |
| **Data Pulled** | Impressions, geo-fence engagement rate, walkthrough rate, dwell time, CPM, CPC, fence-level performance, active fence list |
| **Sync Cadence** | Daily (3am ET) |
| **Granularity** | Campaign → Geo-fence polygon level |
| **Key Fields** | `campaign_id`, `fence_id`, `fence_name`, `impressions`, `engagement_rate`, `walkthrough_count`, `dwell_time_distribution`, `cpm`, `cpc` |
| **Attribution Pipeline** | Walkthrough events (device match) ingest into Atlas geo-attribution layer. Device IDs not stored beyond attribution lookback window (30 days). |
| **HIPAA Note** | No PHI in fence data. All data is device-level aggregate. |
| **Owner (Integration)** | Link |
| **Consumer** | Atlas → Geo-attribution model, Dashboard View 3 (Geo-Fencing sub-panel), Report agent |

---

### 3.6 The Trade Desk (TTD) → Atlas

| Attribute | Detail |
|---|---|
| **Method** | The Trade Desk Reporting API (v3) |
| **Auth** | API key + partner ID |
| **Data Pulled** | Impressions, CPM, CTR, frequency, viewability rate, CPC, reach, CTV completions, ABM account-level engagement |
| **Sync Cadence** | Daily (2am ET) |
| **Granularity** | Campaign → Ad Group → Creative level |
| **Key Fields** | `campaign_id`, `adgroup_id`, `impressions`, `clicks`, `spend`, `cpm`, `viewability_rate`, `frequency`, `reach` |
| **ABM Note** | IP-level account targeting data (B2B) feeds Signal agent for intent scoring. No individual-level storage. |
| **Owner (Integration)** | Link |
| **Consumer** | Atlas → Attribution model, Dashboard View 3 (Programmatic and CTV panels), Signal agent |

---

### 3.7 GA4 → Atlas

| Attribute | Detail |
|---|---|
| **Method** | Google Analytics Data API (GA4) + BigQuery export |
| **Auth** | Service account, property-level access |
| **Data Pulled** | Sessions, conversion events, goal completions, UTM source/medium/campaign, assisted conversions, time-to-convert, page-level engagement |
| **Sync Cadence** | Real-time (streaming) + daily full refresh (4am ET) |
| **Granularity** | Session → Event level (anonymized) |
| **Key Fields** | `session_id`, `utm_source`, `utm_campaign`, `event_name`, `conversion_event`, `device_category`, `geo_country`, `time_to_convert` |
| **UTM Standard** | All campaigns must use UTM tagging per SpecTarget standard: `?utm_source=[platform]&utm_medium=[cpc/display/social]&utm_campaign=[campaign_id]&utm_content=[ad_id]` |
| **HIPAA Note** | GA4 must NOT be used to store any health-condition-specific user data. Event names must not reference health conditions. Conversion events are action-based only (form_fill, phone_call, appointment_request). |
| **Owner (Integration)** | Link |
| **Consumer** | Atlas → Attribution model, Dashboard View 5 (Attribution Analysis), Report agent, Evo agent |

---

### 3.8 CRM (HubSpot) → Atlas

| Attribute | Detail |
|---|---|
| **Method** | HubSpot CRM API (v3) |
| **Auth** | Private app token |
| **Data Pulled** | Contact records, deal stage, lead source, pipeline contribution, revenue attributed, deal close date |
| **Sync Cadence** | Daily (5am ET) |
| **Granularity** | Contact → Deal level |
| **Key Fields** | `deal_id`, `lead_source`, `campaign_attribution`, `deal_stage`, `deal_value`, `close_date`, `contact_id` |
| **Attribution Join** | CRM lead source matched to Atlas attribution touchpoints via `campaign_attribution` field (UTM-populated at form fill). Pipeline contribution = sum of deal values where SpecTarget touchpoint exists in attribution path. |
| **HubSpot Notes** | HIPAA BAA available on Enterprise tier. Native ad platform integrations (Google, Meta, LinkedIn) reduce custom sync work. Recommended for marketing-agency use case. |
| **Status** | **Platform confirmed: HubSpot** — pending credentials provisioning and Enterprise tier confirmation for HIPAA BAA. |
| **Owner (Integration)** | Link |
| **Consumer** | Atlas → Pipeline contribution metric, Dashboard View 1 (Executive panel), Report agent (monthly) |

---

### 3.9 CallRail → Atlas

| Attribute | Detail |
|---|---|
| **Method** | CallRail API |
| **Auth** | API key |
| **Data Pulled** | Call volume, call duration, caller geography, tracking number matched to UTM source |
| **Sync Cadence** | Daily (5am ET) |
| **Key Fields** | `call_id`, `tracking_number`, `utm_source`, `call_duration`, `caller_city`, `call_date` |
| **Attribution Note** | Phone call conversions fed into Atlas as conversion events; joined to campaign UTM via tracking number mapping. DNI (Dynamic Number Insertion) per UTM source. |
| **Native Integrations** | Google Ads (call conversion import), Meta Ads, GA4 (call events), HubSpot CRM (call logging) — reduces custom pipeline work. |
| **HC-1 DNI Config** | One DNI tracking number per HC-1 campaign UTM source (Campaigns A–G). @Addy to configure before wave 1 activation. |
| **HIPAA Note** | No caller health data stored. Aggregate call metrics only. BAA covers all data handling under CallRail Healthcare plan. |
| **Status** | **✅ CONFIRMED 2026-03-26 — CallRail Healthcare plan (HIPAA BAA). CEO decision ([SPE-36](/SPE/issues/SPE-36)). Pending: account provisioning by @Addy.** |
| **Owner (Integration)** | Link |
| **Consumer** | Atlas → CPL calculation, Dashboard View 2 (Campaign detail), Report agent |

---

## 4. Internal Agent Data Flows

### 4.1 Atlas → Internal Consumers

| Consumer Agent | Data Received | Cadence | Purpose |
|---|---|---|---|
| **Dashboard** | All KPI objects, geo-fence metrics, pacing data | Hourly (pacing/alerts) / Daily (full) | Internal performance monitoring across 7 views |
| **Report** | Weekly Campaign Summary, Attribution Summary, Anomaly Alerts | Weekly / Real-time alerts / Monthly | Client-facing campaign reports |
| **Evo (Audience Evolution)** | Segment performance data, CPL trend, channel efficiency by ICP | Weekly | ICP refinement — flag underperforming segments |
| **Signal (Intent Scoring)** | IP engagement data (B2B), CTR by creative, geo-fence dwell data | Weekly | Calibrate intent signal weights |
| **Optix (AI Optimization)** | A/B test results (from Test agent), full KPI history | On demand / Weekly | Budget reallocation, predictive modeling |

### 4.2 Agent → Atlas Data Pushes (Inbound)

| Source Agent | Data Sent | Purpose |
|---|---|---|
| **Addy (Paid Ads)** | Campaign IDs, UTM structures, bid strategy parameters | Campaign config registration for tracking |
| **Compass (Outbound)** | Sequence campaign IDs, lead source tags | Outbound attribution tracking in CRM |
| **Test (A/B Testing)** | Variant IDs, experiment metadata, statistical significance results | A/B result ingestion for Optix |

---

## 5. Sync Point Summary

| Integration | Direction | Cadence | Status |
|---|---|---|---|
| Google Ads → Atlas | Inbound | Daily | Ready to implement |
| Meta Ads → Atlas | Inbound | Daily + Hourly | Ready to implement |
| LinkedIn Ads → Atlas | Inbound | Daily | Ready to implement |
| IQM → Atlas | Inbound | Daily | Ready to implement |
| Simpli.fi → Atlas | Inbound | Daily | Ready to implement |
| The Trade Desk → Atlas | Inbound | Daily | Ready to implement |
| GA4 → Atlas | Inbound | Real-time + Daily | Ready to implement |
| CRM (HubSpot) → Atlas | Inbound | Daily | **Platform confirmed — pending credentials** |
| CallRail → Atlas | Inbound | Daily | **Platform confirmed — pending account provisioning** |
| Atlas → Dashboard | Outbound | Hourly / Daily | Ready to implement |
| Atlas → Report | Outbound | Weekly / Monthly | Ready to implement |
| Atlas → Evo | Outbound | Weekly | Ready to implement |
| Atlas → Signal | Outbound | Weekly | Ready to implement |
| Atlas → Optix | Outbound | On-demand | Ready to implement |

---

## 6. Implementation Phases

### Phase 1 (Immediate) — Ad Platform Foundations
**Priority: HIGH — required for first live campaign (HC-1)**

1. Set up Google Ads API connection — MCC service account, daily pull job
2. Set up Meta Marketing API connection — system user, ad account access
3. Set up LinkedIn Ads API — OAuth token, campaign-level reporting
4. Implement GA4 tracking standard — UTM convention enforcement, conversion event definitions
5. Configure Atlas ingestion jobs for above 4 sources
6. Validate data via Dashboard View 7 (Data Freshness panel)

### Phase 2 (30 days) — DSP + Attribution
**Priority: HIGH — required for geo-fencing and political campaigns**

1. Connect Simpli.fi API — geo-fence data ingestion + walkthrough attribution pipeline
2. Connect IQM API — political campaign data + FEC-segregated pipeline setup
3. Connect The Trade Desk API — programmatic/CTV data
4. Build Atlas attribution model — data-driven MTA with time-decay fallback
5. Stand up geo-fencing attribution layer (device match + IP match)

### Phase 3 (60 days) — CRM + Pipeline Attribution
**Priority: MEDIUM — CRM platform confirmed (HubSpot)**

1. ~~Select CRM platform~~ — **HubSpot confirmed** (2026-03-26)
2. Connect HubSpot CRM API (v3) — deal stage, lead source, revenue fields
3. Build UTM → CRM attribution join — link GA4 form fills to CRM deal records
4. Connect call tracking platform — call attribution pipeline
5. Enable pipeline contribution metric in Atlas → Dashboard → Report

### Phase 4 (90 days) — Optimization Loop Enablement
**Priority: MEDIUM — feeds Optix and A/B testing**

1. Publish Atlas → Evo segment feed (weekly automated)
2. Publish Atlas → Signal IP/behavioral feed (weekly automated)
3. Build A/B test result ingestion pipeline (Test agent → Atlas → Optix)
4. Enable Optix real-time budget reallocation signals

---

## 7. Compliance & Data Handling Summary

| Concern | Platforms Affected | Rule |
|---|---|---|
| **HIPAA** | Simpli.fi, GA4, Meta, Google | No PHI ingested. All data device-level or aggregate. Conversion events action-only (form_fill, appointment_request). |
| **FEC Compliance** | IQM | Voter file data in segregated pipeline. FEC-reportable spend flagged. No individual voter tracking stored. |
| **Retargeting Restrictions** | Meta, Google | No patient data in Custom Audiences. No voter file data in lookalike seeds. |
| **Data Retention** | All platforms | Device IDs for geo-attribution: 30-day retention max. B2B IP data: 90-day lookback only. |
| **Spend Reconciliation** | All ad platforms | DSP-reported spend reconciled against billing weekly. >3% discrepancy triggers alert. |
| **API Credentials** | All | Credentials stored in secrets manager (not in code). Per-client ad account access isolated. |

---

## 8. HC-1 Campaign — Priority Integration Requirements

**Campaign:** Healthcare Medical Practice Administrator — first live SpecTarget campaign
**Campaign structure doc:** `docs/campaigns/paid-ads-campaign-structure-v1.md`
**Launch readiness:** Pending client selection + budget confirmation

### 8.1 HC-1 Integration Stack (Required for Launch)

| Priority | Integration | Why Critical | Status |
|---|---|---|---|
| **P0** | Google Ads API → Atlas | Campaign A (HIPAA-Compliant Programmatic Search) + Campaign B (Branded). Daily spend pull, conversion tracking, Quality Score. | Ready to implement |
| **P0** | GA4 → Atlas | Conversion events: `form_fill`, `appointment_request`, `phone_call`. UTM attribution for all 7 campaigns. HIPAA event naming enforced. | Ready to implement |
| **P0** | IQM → Atlas | Campaigns C, D, E — programmatic display and geo-fence delivery. Voter reach data NOT applicable for HC-1 (healthcare vertical). | Ready to implement |
| **P1** | Meta → Atlas | Campaigns F + G — awareness and retargeting. Hourly pacing pull required for frequency capping (target: 3–7×). | Ready to implement |
| **P1** | CallRail → Atlas | Healthcare CPL model requires phone call attribution. **Platform confirmed: CallRail Healthcare plan (HIPAA BAA).** | **Pending @Addy account provisioning** |
| **P2** | CRM (HubSpot) → Atlas | Pipeline contribution metric. Can launch without it — add within 60 days of first lead flow. | **Platform confirmed — pending credentials** |

### 8.2 HC-1 UTM Convention (Required Day 1)

All HC-1 campaigns must tag with the SpecTarget UTM standard:

```
?utm_source=[google|meta|iqm]
&utm_medium=[cpc|display|social|programmatic]
&utm_campaign=[campaign_id]
&utm_content=[ad_id]
&utm_term=[keyword]  (Google Search only)
```

HC-1 specific campaign naming:
- Google Search: `utm_source=google&utm_medium=cpc&utm_campaign=hc1_google_search_[A|B]`
- IQM Programmatic: `utm_source=iqm&utm_medium=programmatic&utm_campaign=hc1_iqm_[C|D|E]`
- Meta: `utm_source=meta&utm_medium=social&utm_campaign=hc1_meta_[F|G]`

### 8.3 HC-1 HIPAA Integration Checklist

Before any HC-1 campaign data flows through Atlas:

- [ ] GA4 conversion event names reviewed — no health condition references
- [ ] Meta Custom Audiences: confirm no patient data in retargeting seeds
- [ ] Google Ads: confirm no PHI in keyword lists or ad copy
- [ ] IQM geo-fence polygons: hospital/clinic targeting treated as geographic, not patient-level
- [ ] Call tracking (when selected): no caller health data stored, aggregate only
- [ ] Atlas data model: HC-1 records flagged with `hipaa_scope: true` for access control
- [ ] Simpli.fi walkthrough attribution: device IDs purged at 30-day lookback

### 8.4 HC-1 Launch Sequence

```
Week 0: API credentials provisioned → Atlas ingestion jobs configured
Week 1: Google Ads + GA4 live → conversion tracking validated
Week 1: IQM geo-fence campaigns activated → delivery reporting confirmed
Week 2: Meta campaigns live → frequency cap monitoring active
Week 3: Dashboard View 7 (Data Freshness) shows all green
Week 4: First weekly Report agent output generated for client review
```

---

## 9. Open Items / Blockers

| # | Item | Owner | Priority | HC-1 Impact |
|---|---|---|---|---|
| 1 | ~~CRM platform selection~~ **RESOLVED: HubSpot confirmed** (2026-03-26) | @Spec | ~~High~~ **Done** | Unblocked — pending credentials + Enterprise HIPAA BAA |
| 2 | ~~Call tracking platform selection~~ **RESOLVED: CallRail (Healthcare plan, HIPAA BAA)** (2026-03-26) | @Spec | ~~High~~ **Done** | Unblocked — @Addy to provision account and deploy DNI numbers |
| 3 | Atlas data layer architecture — implementation spec (storage layer, pipeline framework) | @Link + Atlas agent | High | Core dependency for all integrations |
| 4 | ~~MCC structure for Google Ads~~ **RESOLVED: Agency MCC → per-client child accounts confirmed** (2026-03-26) | @Addy | ~~High~~ **Done** | Unblocked — Link can proceed with service account provisioning at MCC level |
| 5 | Meta system user token scope — confirm campaign creation + reporting permissions | @Link | Medium | Needed for HC-1 Meta campaigns F+G |
| 6 | IQM FEC-segregated pipeline — legal review of data handling requirements | **Andy Walton (board escalated 2026-03-26)** | High | Architecture ready; activation blocked on human legal sign-off before political campaign data flows |
| 7 | API credentials provisioning — Google, Meta, IQM ad account access | @Spec / Andy Walton | **Critical** | **Blocks all HC-1 launch** |

---

_This document covers the full integration architecture for SpecTarget's agentic marketing stack (SPE-23) and HC-1 campaign integration requirements (SPE-31). Platform decisions confirmed: HubSpot (CRM + Forms, 2026-03-26), CallRail (call tracking, 2026-03-26). Next revision triggered by: HC-1 campaign activation, Atlas data layer implementation kickoff, or API credentials provisioning._
