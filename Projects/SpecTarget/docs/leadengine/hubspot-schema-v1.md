# LeadEngine HubSpot Property Schema — v1

_Owner: Sales (Sales Enablement Agent) · Produced: 2026-03-27_
_Status: Phase A deliverable — configure in HubSpot before Phase B pipeline build_
_Parent: SPE-60 / LeadEngine Phase A_
_Depends on: lead-scoring-algorithm-v1.md, hubspot-crm-workflows-v1.md_

---

## Purpose

This document defines all custom HubSpot contact and company properties required for LeadEngine v1. It also maps how lead scores translate to HubSpot deal pipeline stages.

This schema extends the base properties defined in `hubspot-crm-workflows-v1.md` with LeadEngine-specific fields. Existing `spectarget_*` properties from the base schema remain in use. New `leadengine_*` properties are defined here.

**HubSpot admin:** All properties below must be created before LeadEngine workflows are activated in Phase B/C.

---

## 1. Custom Contact Properties

### 1.1 Scoring Properties (LeadEngine-specific)

| Property Name | Internal Name | Type | Values / Notes |
|--------------|--------------|------|---------------|
| LeadEngine ICP Match Score | `leadengine_icp_match_score` | Number | 0–100; set by Apollo enrichment pipeline; refreshed every 90 days |
| LeadEngine Intent Score (Normalized) | `leadengine_intent_score` | Number | 0–100; normalized from Signal Hot Lead Feed raw score (raw ÷ 1.5, capped at 100); decays 10%/30 days |
| LeadEngine Fit Score | `leadengine_fit_score` | Number | 0–100; set by Apollo enrichment + Semrush/LinkedIn signals |
| LeadEngine Composite Score | `leadengine_composite_score` | Number (calculated) | Formula: `(leadengine_icp_match_score × 0.40) + (leadengine_intent_score × 0.35) + (leadengine_fit_score × 0.25)` |
| LeadEngine Lead Tier | `leadengine_lead_tier` | Single select | Hot, Warm, Cold |
| LeadEngine Last Score Update | `leadengine_last_score_date` | Date | Date of most recent composite score recalculation |

### 1.2 Existing Scoring Properties (from `hubspot-crm-workflows-v1.md` — retained)

These properties remain and are used in parallel with the LeadEngine scoring model for inbound/contact-level scoring.

| Property Name | Internal Name | Type | Notes |
|--------------|--------------|------|-------|
| SpecTarget Fit Score | `spectarget_fit_score` | Number | 0–100; inbound/contact model |
| SpecTarget Intent Score | `spectarget_intent_score` | Number | 0–200; inbound/contact model |
| SpecTarget Combined Score | `spectarget_combined_score` | Number (calculated) | FS + IS |
| SpecTarget Lead Tier | `spectarget_lead_tier` | Single select | HOT, WARM+, WARM, COLD |

### 1.3 Lead Source & Enrichment Properties

| Property Name | Internal Name | Type | Values / Notes |
|--------------|--------------|------|---------------|
| LeadEngine Lead Source | `leadengine_lead_source` | Single select | IP Targeting, Apollo List, Bombora Intent, IQM Voter/Donor, G2 Intent, LinkedIn Sales Navigator, Hiring Signal, Google Maps / SIC, Inbound (form), Referral |
| LeadEngine Source Sub-Type | `leadengine_source_subtype` | Single-line text | Freeform detail — e.g. "Apollo vertical search: Healthcare OH" or "IQM political district OH-07" |
| Apollo Enriched | `leadengine_apollo_enriched` | Checkbox | True when Apollo enrichment has been run on this contact |
| Enrichment Date | `leadengine_enrichment_date` | Date | Date Apollo or Clearbit enrichment was last run |
| Enrichment Source | `leadengine_enrichment_source` | Single select | Apollo.io, Clearbit, ZoomInfo Healthcare, Manual |
| NeverBounce / Email Valid | `leadengine_email_valid` | Single select | Valid, Risky, Invalid, Unverified |
| Email Validation Date | `leadengine_email_validation_date` | Date | Date email was last verified via Hunter.io / NeverBounce |
| Decision-Maker Confirmed | `leadengine_decision_maker_confirmed` | Checkbox | True when contact title has been validated as decision-maker |

### 1.4 Vertical & Segmentation Properties

| Property Name | Internal Name | Type | Values / Notes |
|--------------|--------------|------|---------------|
| LeadEngine Vertical | `leadengine_vertical` | Single select | Healthcare, Political, B2B Retail, Real Estate, Finance, Local Business, Other |
| ICP Segment | `leadengine_icp_segment` | Single select | HC-1 (Practice Admin), HC-2 (Health System VP), HC-3 (Pharma/MedTech), POL-1 (Campaign Manager), POL-2 (PAC Director), POL-3 (Advocacy Comms), LB-1 (Columbus SMB), RETAIL-1, RE-1, FIN-1 |
| Political District | `leadengine_political_district` | Single-line text | Ohio congressional/state district — e.g. "OH-07", "OH State Senate 15" |
| Election Cycle | `leadengine_election_cycle` | Single select | 2026 Midterm, 2027 Odd Year, 2028 Presidential, N/A |
| Healthcare Organization Type | `leadengine_hc_org_type` | Single select | Independent Practice, Multi-Provider Group, Hospital System, Pharma, MedTech, Urgent Care Chain |

### 1.5 HIPAA & Compliance Properties

| Property Name | Internal Name | Type | Values / Notes |
|--------------|--------------|------|---------------|
| HIPAA Flag | `leadengine_hipaa_flag` | Single select | **Pending Review**, Cleared — No Outreach Restriction, Cleared — HC Compliant Outreach OK, Hold — Compliance Review Required |
| HIPAA Review Date | `leadengine_hipaa_review_date` | Date | Date HIPAA flag was last reviewed/updated |
| HIPAA Compliance Notes | `leadengine_hipaa_notes` | Multi-line text | Notes from compliance review; specific restrictions or cleared pathways |

> **Rule:** All Healthcare-vertical contacts must be created with `leadengine_hipaa_flag = Pending Review`. No outreach sequence (Scout or Dual-Channel Ambush) activates until flag is set to one of the "Cleared" values. HC-1 HIPAA checklist governs the review process.

### 1.6 Pipeline Routing Properties

| Property Name | Internal Name | Type | Values / Notes |
|--------------|--------------|------|---------------|
| LeadEngine Outreach Status | `leadengine_outreach_status` | Single select | Not Started, In Sequence, Replied, Booked — Discovery Call, Disqualified, Customer — Suppress |
| Sub-Minimum Budget Flag | `leadengine_sub_budget_flag` | Checkbox | True when Apollo enrichment indicates budget below SpecTarget minimum retainer |
| Partner Referral Flag | `leadengine_partner_referral_flag` | Checkbox | True when contact has been routed to partner referral list (sub-budget or out-of-ICP) |
| Dual-Channel Ambush Enrolled | `leadengine_dca_enrolled` | Checkbox | True when contact has been enrolled in the Dual-Channel Ambush workflow |
| DCA Enrollment Date | `leadengine_dca_enrollment_date` | Date | Date of Dual-Channel Ambush enrollment |
| Ad Audience Segment | `spectarget_ad_audience` | Single select | (Existing property) — maps to Addy targeting lists; LeadEngine sets this on enrollment |

---

## 2. Custom Company Properties

| Property Name | Internal Name | Type | Values / Notes |
|--------------|--------------|------|---------------|
| LeadEngine Company Composite Score | `leadengine_company_composite_score` | Number | Company-level aggregate; max score across all contacts at company |
| LeadEngine Company Tier | `leadengine_company_tier` | Single select | Hot Account, Warm Account, Cold Account |
| Apollo Company ID | `leadengine_apollo_company_id` | Single-line text | Apollo.io unique company identifier; required for enrichment refresh |
| Estimated Monthly Ad Spend | `leadengine_estimated_ad_spend` | Number | Enriched from Semrush/Spyfu; in USD/month |
| Technographic — Marketing Stack | `leadengine_tech_stack` | Multi-line text | Key marketing tech detected (BuiltWith/HG Insights): e.g. "HubSpot, Google Ads, Meta Business, StackAdapt" |
| BuiltWith Last Scanned | `leadengine_builtwidth_scan_date` | Date | Date of last BuiltWith/HG Insights scan |
| IP Targeting — Company IP Range | `leadengine_ip_range_flag` | Checkbox | True when company IP range has been loaded into SpecTarget IP targeting database |
| Bombora Surge Active | `leadengine_bombora_surge` | Checkbox | True when Bombora currently shows this company surging on SpecTarget-relevant topics |
| Bombora Surge Topics | `leadengine_bombora_topics` | Multi-line text | Active Bombora surge topic strings |
| Bombora Last Checked | `leadengine_bombora_date` | Date | Last Bombora data pull for this company |

---

## 3. Deal Properties

These properties are added to deals in the **SpecTarget New Business** pipeline. They extend the base deal properties from `hubspot-crm-workflows-v1.md`.

| Property Name | Internal Name | Type | Values / Notes |
|--------------|--------------|------|---------------|
| LeadEngine Source | `leadengine_deal_source` | Single select | LeadEngine — IP Targeting, LeadEngine — Apollo, LeadEngine — IQM, LeadEngine — Bombora, Inbound — Organic, Inbound — Referral, Outbound — Manual Prospect, Dual-Channel Ambush |
| LeadEngine Composite Score at SQL | `leadengine_score_at_sql` | Number | Snapshot of composite score when deal was created (Qualified Lead stage) |
| Campaign Vertical | `spectarget_vertical` | Single select | (Existing property) Healthcare, Political, B2B Retail, Real Estate, Finance, Local Business |
| HIPAA Campaign Required | `leadengine_hipaa_campaign` | Checkbox | True when deal involves healthcare campaign requiring HIPAA-compliant execution protocol |
| IQM Campaign Required | `leadengine_iqm_campaign` | Checkbox | True when deal involves political DSP/voter file targeting via IQM |
| Dual-Channel Ambush Origin | `leadengine_dca_origin` | Checkbox | True when the deal originated from a Dual-Channel Ambush trigger event |
| Closed Lost Reason | `spectarget_closed_lost_reason` | Single select | (Existing property) Budget, Timing, Competitor, Compliance, No Response, In-House, Other |

---

## 4. Deal Stage Mapping

### 4.1 Pipeline: SpecTarget New Business

How LeadEngine composite scores map to HubSpot deal pipeline stages:

| Deal Stage | Entry Condition | Composite Score at Entry | Close Probability | SLA |
|-----------|----------------|------------------------|-------------------|-----|
| **1. Qualified Lead** | `leadengine_composite_score` ≥ 75 (Hot) OR political FEC/SOS override | 75–100 | 10% | Andy first touch within 4 business hours |
| **2. Discovery Call** | First call logged by Andy | N/A (already qualified) | 25% | Call within 5 business days of Stage 1 entry |
| **3. Proposal Sent** | Proposal or deck delivered | N/A | 45% | Proposal within 7 business days of discovery |
| **4. Proposal Under Review** | Client verbal confirmation proposal received | N/A | 60% | Follow-up within 3 business days |
| **5. Contract Sent** | MSA/SOW sent via DocuSign | N/A | 80% | Follow-up within 3 business days if unsigned |
| **6. Closed Won** | Contract signed | N/A | 100% | Campaign brief initiated within 48 hours |
| **7. Closed Lost** | Lost; reason required | N/A | 0% | Reason logged before close |

### 4.2 Score-to-Stage Routing Logic

```
Composite Score ≥ 75 (Hot)
  → Create deal at Stage 1 (Qualified Lead)
  → Andy notified immediately

Composite Score 50–74 (Warm)
  → No deal created yet
  → Enrolled in Scout nurture sequence
  → Enrolled in Addy awareness ad audience
  → Re-evaluate at 30-day intervals
  → If score reaches 75: auto-create Stage 1 deal

Composite Score < 50 (Cold)
  → No deal created
  → Added to HubSpot static list: "LeadEngine — Cold Holding Pool"
  → Re-scored at 90-day Apollo refresh
  → Signal watch active (new intent signal may trigger re-evaluation)
```

### 4.3 Vertical-Specific Deal Stage Adjustments

| Vertical | Default Close Date from Stage 1 | Notes |
|----------|--------------------------------|-------|
| Healthcare | Today + 75 days | 60–90 day sales cycle; pilot-friendly |
| Political | Today + 21 days | Sprint cycle; election window drives urgency |
| B2B Retail | Today + 45 days | Budget approval cycles vary; adjust post-discovery |
| Real Estate | Today + 45 days | Seasonal (spring/fall launches); note cycle timing |
| Finance | Today + 60 days | Compliance reviews slow decisions |
| Local Business | Today + 21 days | Founder decision; fast close or fast no |

---

## 5. HubSpot Property Setup Checklist

Before LeadEngine workflows (Phase B/C) can activate, the following must be completed in HubSpot:

### Contact Properties to Create
- [ ] `leadengine_icp_match_score` — Number
- [ ] `leadengine_intent_score` — Number
- [ ] `leadengine_fit_score` — Number
- [ ] `leadengine_composite_score` — Calculated number (formula property)
- [ ] `leadengine_lead_tier` — Single select (Hot / Warm / Cold)
- [ ] `leadengine_last_score_date` — Date
- [ ] `leadengine_lead_source` — Single select (see values §1.3)
- [ ] `leadengine_source_subtype` — Single-line text
- [ ] `leadengine_apollo_enriched` — Checkbox
- [ ] `leadengine_enrichment_date` — Date
- [ ] `leadengine_enrichment_source` — Single select
- [ ] `leadengine_email_valid` — Single select
- [ ] `leadengine_email_validation_date` — Date
- [ ] `leadengine_decision_maker_confirmed` — Checkbox
- [ ] `leadengine_vertical` — Single select (see values §1.4)
- [ ] `leadengine_icp_segment` — Single select (see values §1.4)
- [ ] `leadengine_political_district` — Single-line text
- [ ] `leadengine_election_cycle` — Single select
- [ ] `leadengine_hc_org_type` — Single select
- [ ] `leadengine_hipaa_flag` — Single select (see values §1.5)
- [ ] `leadengine_hipaa_review_date` — Date
- [ ] `leadengine_hipaa_notes` — Multi-line text
- [ ] `leadengine_outreach_status` — Single select
- [ ] `leadengine_sub_budget_flag` — Checkbox
- [ ] `leadengine_partner_referral_flag` — Checkbox
- [ ] `leadengine_dca_enrolled` — Checkbox
- [ ] `leadengine_dca_enrollment_date` — Date

### Company Properties to Create
- [ ] `leadengine_company_composite_score` — Number
- [ ] `leadengine_company_tier` — Single select
- [ ] `leadengine_apollo_company_id` — Single-line text
- [ ] `leadengine_estimated_ad_spend` — Number
- [ ] `leadengine_tech_stack` — Multi-line text
- [ ] `leadengine_builtwidth_scan_date` — Date
- [ ] `leadengine_ip_range_flag` — Checkbox
- [ ] `leadengine_bombora_surge` — Checkbox
- [ ] `leadengine_bombora_topics` — Multi-line text
- [ ] `leadengine_bombora_date` — Date

### Deal Properties to Create
- [ ] `leadengine_deal_source` — Single select
- [ ] `leadengine_score_at_sql` — Number
- [ ] `leadengine_hipaa_campaign` — Checkbox
- [ ] `leadengine_iqm_campaign` — Checkbox
- [ ] `leadengine_dca_origin` — Checkbox

---

## Revision History

| Date | Author | Notes |
|------|--------|-------|
| 2026-03-27 | Sales | Initial version — LeadEngine Phase A deliverable |
