# LeadEngine Dual-Channel Ambush — Workflow Spec v1

_Owner: Sales (Sales Enablement Agent) · Produced: 2026-03-27_
_Status: Phase A deliverable — build assigned to Auto + Addy in Phase B_
_Parent: SPE-60 / LeadEngine Phase A_
_Depends on: lead-scoring-algorithm-v1.md, hubspot-schema-v1.md, signal-scoring-system-v1.md_

---

## Purpose

This document defines the **Dual-Channel Ambush (DCA)** — SpecTarget's signature GTM motion and primary competitive differentiator. The DCA weaponizes SpecTarget's IP targeting and geo-fencing moat into a coordinated, simultaneous programmatic ad + personalized outreach email strike at the exact moment a prospect is actively in-market.

No regional Ohio competitor can execute this motion. It is the unfair advantage that LeadEngine must expose at scale.

**Build owners:**
- **Addy** — programmatic ad layer (DCA ad sets, targeting activation)
- **Auto** — HubSpot workflow automation + trigger logic
- **Sales** (this document) — workflow spec, HubSpot config definition, campaign type definition

---

## 1. Workflow Definition

### 1.1 The Dual-Channel Ambush Motion

```
TRIGGER → SURROUND → STRIKE → FOLLOW
```

**Step 1: TRIGGER — Identify In-Market Company**
IP targeting or behavioral signal identifies a target company in active research phase. This is the foundational trigger that no competitor can replicate.

Qualifying trigger events (any one):
- Company IP range detected visiting SpecTarget competitor site or consuming programmatic/geo-fencing content
- IP targeting hit: known target company IP on SpecTarget's monitoring list engages with relevant digital content
- Bombora topic surge: account surging on SpecTarget service keywords (programmatic advertising, geo-fencing, HIPAA marketing, political DSP)
- Geo-fence: device from target company detected at competitor agency event, marketing conference, or medical conference
- Signal Hot Lead Feed: account reaches Intent Score ≥ 60 (normalized) within a 7-day window

**Step 2: SURROUND — Activate Programmatic Ad**
Within 2 hours of trigger confirmation, Addy activates a targeted programmatic display campaign against the identified company. The prospect starts seeing SpecTarget brand before any direct contact.

- Ad format: display + CTV/pre-roll (where available) targeting company IP range and/or cookie pool
- Creative: vertical-specific (Healthcare / Political / B2B / RE / Finance — see creative brief)
- Message: brand awareness + proof point (not hard offer — match the research-phase intent)
- Duration: 7-day initial burn; extended to 30 days if outreach engagement fires
- Frequency cap: 5–8 impressions/day per device; no overserving

**Step 3: STRIKE — Send Personalized Outreach Email**
Simultaneously with or within 30 minutes of ad activation, Scout fires a personalized outreach email to the identified decision-maker at the target company.

- Trigger: `leadengine_dca_enrolled = True` fires Scout sequence "DCA — Touch 1"
- Email is personalized using enrichment data:
  - Company name and industry
  - Specific pain point mapped to their vertical and the triggering signal type
  - Reference to SpecTarget's relevant capability (geo-fencing, IP targeting, IQM political DSP, HIPAA compliance)
- Subject line template: Vertical-specific (see §3 — Campaign Type Definition for subject line variants)
- From: Andy Walton (personal send, not marketing automation — this is a 1:1 outreach)
- CTA: Low-friction ask — "15 minutes?" or link to calendar

**Step 4: FOLLOW — Escalation on Engagement**
If the prospect engages with either the email OR the ad AND revisits SpecTarget's site:

- **Email engagement (open + click or reply):**
  - Auto-escalate to Andy task: "DCA contact engaged — [Company Name]. Email clicked. Follow up within 2 hours."
  - Escalate Scout sequence to "DCA — Touch 2 (Value Hook)" — send within 24 hours
  - Update `leadengine_composite_score` and `leadengine_lead_tier`

- **Site revisit detected (any SpecTarget page after DCA enrollment):**
  - Addy shifts ad creative from brand awareness → "offer/proof" creative (case study or vertical-specific ROI claim)
  - Scout sends "DCA — Touch 2 (Site Revisit Variant)" — same day
  - Andy notified: "DCA target revisited site — [Company]. High intent signal."

- **No engagement within 5 days:**
  - Addy maintains ad rotation (awareness phase)
  - Scout sends "DCA — Touch 2 (Follow-up)" at Day 5
  - If no engagement by Day 10: Scout sends "DCA — Breakup Email (T3)"
  - If no response by Day 14: DCA cycle ends; contact moves to Warm nurture sequence; ad budget reduced to low-frequency retargeting

---

### 1.2 Trigger Qualification Gates

Before DCA enrollment activates, a contact must pass all of the following gates:

| Gate | Condition | Fail Action |
|------|-----------|------------|
| ICP qualification | `leadengine_vertical` is set AND `leadengine_lead_tier` is Warm or Hot | Do not enroll; add to standard nurture |
| HIPAA gate (HC only) | If `leadengine_vertical = Healthcare`: `leadengine_hipaa_flag` must be "Cleared — HC Compliant Outreach OK" | Hold enrollment; flag for compliance review |
| Email validity | `leadengine_email_valid = Valid` (NeverBounce verified) | Do not enroll; re-verify email; flag for Scout manual review |
| Decision-maker confirmed | `leadengine_decision_maker_confirmed = True` | Hold; flag for manual review before sending |
| Budget floor | Company does not have `leadengine_sub_budget_flag = True` | Do not enroll; route to partner referral |
| De-duplication | Contact not already in an active DCA cycle (`leadengine_dca_enrolled = True AND dca_enrollment_date < 30 days ago`) | Do not re-enroll within 30 days of prior DCA cycle |

---

## 2. HubSpot Workflow Configuration

### Workflow Name: `[DCA] Dual-Channel Ambush — Master Trigger`

**Type:** Contact-based
**Trigger type:** Contact property change OR custom behavioral event
**Re-enrollment:** No within 30 days (checked via `leadengine_dca_enrollment_date`)

---

### Enrollment Trigger

Enrollment fires when **any** of the following conditions are met:

```
Trigger Option A — Signal Score Threshold:
  → Contact property: leadengine_intent_score ≥ 60
  AND leadengine_lead_tier = Warm OR Hot
  AND leadengine_dca_enrolled is NOT True (or enrollment date > 30 days ago)

Trigger Option B — IP Targeting Event:
  → Custom behavioral event fires: "IP Targeting Hit — Target Company"
  (event pushed via Zapier from IP targeting data layer)
  AND all qualification gates pass (see §1.2)

Trigger Option C — Bombora Surge:
  → Company property: leadengine_bombora_surge = True
  AND leadengine_composite_score ≥ 50
  AND all qualification gates pass

Trigger Option D — Manual Enrollment:
  → Andy or Sales team member manually enrolls contact
  (available as override for high-priority accounts)
```

---

### Workflow Actions

```
Step 1 — Gate Checks (run immediately on enrollment)

  Branch: leadengine_vertical = Healthcare?
    → Yes: Check leadengine_hipaa_flag
        → If "Cleared — HC Compliant Outreach OK": Continue
        → If NOT cleared:
            Set leadengine_outreach_status = "Hold — HIPAA Review Required"
            Create task for Sales: "HC DCA trigger held — HIPAA not cleared for [Company]"
            EXIT workflow

  Branch: leadengine_email_valid = Valid?
    → No:
        Create task: "DCA enrollment blocked — invalid email for [Contact Name]. Re-verify."
        EXIT workflow

  Branch: leadengine_decision_maker_confirmed = True?
    → No:
        Create task: "DCA enrollment held — decision-maker not confirmed for [Company]. Review title."
        EXIT workflow

  Branch: leadengine_sub_budget_flag = True?
    → Yes:
        Set leadengine_partner_referral_flag = True
        EXIT workflow

Step 2 — Set Enrollment Properties (immediate)

  → Set leadengine_dca_enrolled = True
  → Set leadengine_dca_enrollment_date = Today
  → Set leadengine_outreach_status = In Sequence
  → Snapshot composite score: Set leadengine_score_at_sql = leadengine_composite_score
  → Set spectarget_ad_audience = "DCA_[Vertical]_Active"
    (Addy picks this up within 2 hours to activate the programmatic ad set)

Step 3 — Notify Addy (immediate, via property trigger)

  → Update Company property: leadengine_company_tier = Hot Account
  → Addy automation detects spectarget_ad_audience change → activates DCA ad set
  (Addy workflow: see Addy agent's DCA ad activation spec — Phase B)

Step 4 — Fire Scout Outreach Email (within 30 minutes)

  → Enroll contact in Scout sequence: "DCA — T1 [Vertical]"
    (Vertical-specific sequences: DCA-HC, DCA-POL, DCA-RETAIL, DCA-RE, DCA-FIN, DCA-LB)
  → Task for Andy:
    "🎯 DCA LAUNCHED: [Contact Name] — [Job Title] at [Company]
    Trigger: [leadengine_lead_source / trigger event]
    Vertical: [leadengine_vertical]
    Composite Score: [leadengine_composite_score]
    Programmatic ad: ACTIVE (spectarget_ad_audience set)
    Email: T1 sending now
    Next: Watch for engagement. If reply within 24h, respond personally."

Step 5 — Wait 2 Days → Check Engagement

  Branch: Email opened or clicked?
    → Yes:
        Set leadengine_outreach_status = In Sequence (elevated)
        Create Andy task (HIGH): "DCA email engaged — [Contact]. Click/open detected. Follow up today."
        Enroll in Scout "DCA — T2 (Value Hook)"
        Update spectarget_ad_audience = "DCA_[Vertical]_Engaged" (Addy shifts to proof creative)
    → No: Continue to Step 6

  Branch: Site visit logged after DCA enrollment?
    → Yes:
        Create Andy task (HIGH): "DCA target revisited site — [Contact] at [Company]. [Page visited]. High intent."
        Enroll in Scout "DCA — T2 (Site Revisit Variant)"
        Update spectarget_ad_audience = "DCA_[Vertical]_Engaged"
    → No: Continue

Step 6 — Day 5: T2 Follow-up (if no engagement)

  → Enroll in Scout "DCA — T2 (Follow-up)"
  → Continue ad rotation (awareness frequency)

Step 7 — Day 5 Check: Reply received?

  → Yes:
      Set leadengine_outreach_status = Replied
      Set leadengine_lead_tier = Hot
      Recalculate leadengine_composite_score
      Create deal in "SpecTarget New Business" pipeline at Stage 1
      Create Andy task (CRITICAL): "DCA REPLY — [Contact Name] at [Company]. Deal created. Respond within 2 hours."
      Send Slack alert → #sales-hot-leads
      EXIT nurture sequence (do not send T3)

  → No: Continue to Step 8

Step 8 — Day 10: DCA Breakup Email (T3)

  → Enroll in Scout "DCA — T3 (Breakup)"
  → Reduce ad frequency to 1–2 impressions/day (light retargeting only)

Step 9 — Day 14: Evaluate Outcome

  Branch: Any engagement in full 14-day DCA window?
    → Yes (engaged but no reply):
        Set leadengine_outreach_status = In Sequence
        Move to Warm nurture sequence (standard vertical cadence)
        Maintain low-frequency retargeting ad
        Log note: "DCA 14-day cycle complete. Engagement detected, no reply. In Warm nurture."

    → No (no engagement):
        Set leadengine_outreach_status = Not Started (reset for future re-enrollment)
        Set leadengine_dca_enrolled = False
        Remove from DCA ad audience (spectarget_ad_audience = "Warm_Nurture_[Vertical]")
        Log note: "DCA 14-day cycle complete. No engagement. Reset for re-enrollment at 30 days."
        Move to standard Warm nurture sequence
```

---

## 3. Campaign Type Definition

### 3.1 DCA as a Reportable Campaign Type in HubSpot

The Dual-Channel Ambush must be tracked as a distinct, reportable campaign type so Andy and the team can measure its performance against standard outbound sequences.

**HubSpot campaign name format:** `DCA — [Vertical] — [Month YYYY]`

Examples:
- `DCA — Healthcare — March 2026`
- `DCA — Political — April 2026`
- `DCA — B2B Retail — Q2 2026`

**Tracking properties (set on all DCA-originated contacts and deals):**
- Contact: `leadengine_dca_enrolled = True` + `leadengine_dca_enrollment_date`
- Deal: `leadengine_dca_origin = True` + `leadengine_deal_source = "Dual-Channel Ambush"`
- HubSpot campaign association: all DCA email sends (Scout sequence T1–T3) tagged to the active DCA campaign

---

### 3.2 DCA Sequence Templates (by Vertical)

Scout owns the email copy. These are the required sequence names and positioning intent:

| Vertical | T1 Sequence Name | T1 Positioning | T2 Value Hook | T3 Breakup |
|----------|-----------------|---------------|--------------|------------|
| Healthcare | `DCA-HC — T1 (HIPAA Compliance Hook)` | "Reach new patients without touching their data" | Case study or "20 patients/month" ROI proof | "Last reach out — are you looking at programmatic for patient acquisition?" |
| Political | `DCA-POL — T1 (IQM Differentiator)` | "We have IQM — voter file + geo-fencing in one buy" | Ohio district-specific win story or cycle urgency | "Election window is open — one last note before I move on" |
| B2B Retail | `DCA-RETAIL — T1 (Competitor Conquest)` | "We geo-fence your competitors' stores — when their customers walk in, they see your brand" | Foot traffic / ROAS story | "Still thinking about it? Here's what it costs to not try this" |
| Real Estate | `DCA-RE — T1 (Geo-Fence Launch)` | "We geo-fence open houses and competitor listings" | Listing-to-close attribution story | "One last note — happy to set up a 15-minute demo" |
| Finance | `DCA-FIN — T1 (High-Net-Worth Reach)` | "Reach high-net-worth prospects via IP targeting — before your competitors do" | AUM growth story or competitor displacement | "No response — fair enough. Just want to leave one resource." |
| Local Business | `DCA-LB — T1 (Competitor Conquest Local)` | "When someone visits [Competitor], they see your ad. We can set that up in 24 hours." | "X new customers in 30 days" local proof point | "Last one — what would it take to try this for 30 days?" |

**Subject line variants (A/B test on T1):**
- Healthcare A: "HIPAA-compliant geo-fencing — quick question" | B: "How [similar practice] gets 20+ new patients/month"
- Political A: "IQM access for [District]" | B: "One vendor for voter file + geo-fencing + GOTV"
- B2B Retail A: "Your competitor's customers are fair game" | B: "Foot traffic attribution — 3-minute explainer"
- Real Estate A: "Geo-fence your next open house" | B: "Reach buyers before they visit the competition"
- Finance A: "IP targeting for high-net-worth prospecting" | B: "Your competitors are already buying this inventory"
- Local Business A: "Quick question about [competitor name]" | B: "Geo-fence [Competitor] — 24-hour setup"

---

### 3.3 DCA Programmatic Ad Creative Requirements

Addy is responsible for building DCA-specific ad sets. The following creative requirements must be briefed to the Designer agent:

| Vertical | Ad Message Angle (Awareness Phase) | Ad Message Angle (Engaged Phase) |
|----------|-----------------------------------|----------------------------------|
| Healthcare | Brand + HIPAA compliance claim | ROI proof point + CTA to audit |
| Political | IQM capability claim + Ohio specificity | Cycle urgency + case study |
| B2B Retail | Competitor conquest concept | Foot traffic + ROAS results |
| Real Estate | "Reach buyers in this neighborhood" | Development launch story |
| Finance | High-net-worth targeting claim | AUM growth + compliance-safe |
| Local Business | "Fence [Competitor]" direct message | "X calls in 30 days" proof |

**Ad specs required:** 300×250, 728×90, 160×600, 320×50 (mobile), 1200×628 (social/CTV pre-roll where applicable).

---

### 3.4 DCA Reporting Dashboard Requirements (for Atlas)

Atlas should include a dedicated DCA section in the SpecTarget reporting dashboard with the following metrics:

| Metric | Definition |
|--------|-----------|
| DCA Enrollments (this month) | Count of contacts where `leadengine_dca_enrolled = True AND leadengine_dca_enrollment_date` is in period |
| DCA Email Open Rate | T1 opens ÷ T1 sends (by sequence/vertical) |
| DCA Email Reply Rate | T1–T3 replies ÷ total DCA enrollments |
| DCA → SQL Rate | Deals created with `leadengine_dca_origin = True` ÷ DCA enrollments |
| DCA → Closed Won Rate | `Closed Won` deals with `leadengine_dca_origin = True` ÷ DCA enrollments |
| Average Composite Score at DCA Enrollment | Mean `leadengine_composite_score` on enrollment date |
| Ad Impressions per DCA Contact | Addy-side metric; imported via analytics integration |
| Time from DCA Enrollment to First Reply | Average days from `leadengine_dca_enrollment_date` to first Scout reply |
| Revenue Attributed to DCA (Closed Won) | Sum of deal amounts where `leadengine_dca_origin = True AND deal_stage = Closed Won` |

**Breakdown by vertical** for all metrics above.

---

## 4. DCA Governance Rules

1. **Andy approval for accounts > $50K/year estimated value:** For any account where estimated deal value ≥ $50K, Andy must manually confirm DCA enrollment before T1 sends. Auto-workflow pauses; creates Andy task for approval.

2. **One active DCA cycle per contact at a time.** If contact is already in DCA cycle, do not re-enroll.

3. **30-day re-enrollment cooldown.** After a DCA cycle closes (with or without response), contact may not be re-enrolled in a new DCA cycle for 30 days. This prevents spam and protects domain reputation.

4. **Political DCA time window:** Political DCA cycles compress to 7 days (vs. 14). T1 same day, T2 at Day 3, T3 at Day 5. Election cycles move fast.

5. **Healthcare HIPAA gate is hard-stop.** No exceptions. No manual override for HIPAA-uncleaned HC contacts. Compliance must clear `leadengine_hipaa_flag` before any DCA enrollment proceeds.

6. **Domain warming protection:** During first 60 days of LeadEngine operation, limit DCA enrollments to 10/day to protect Scout sending domain from reputation damage. Expand to 25/day after 60 days if delivery rates remain above 95%.

---

## 5. Phase B Build Assignments

| Agent | Phase B DCA Deliverable |
|-------|------------------------|
| **Auto** | Build HubSpot Dual-Channel Ambush master workflow per §2 spec |
| **Addy** | Build DCA ad sets by vertical; configure `spectarget_ad_audience` property monitoring; activate IP targeting layer |
| **Scout** | Build DCA T1–T3 email sequences per §3.2 (vertical-specific) |
| **Compass** | Write DCA email copy for all 6 verticals × 3 touchpoints = 18 email drafts |
| **Atlas** | Add DCA reporting section to analytics dashboard per §3.4 |
| **Designer** | Produce DCA ad creatives per §3.3 specs (6 verticals × 2 phases × 5 ad sizes) |

---

## Revision History

| Date | Author | Notes |
|------|--------|-------|
| 2026-03-27 | Sales | Initial version — LeadEngine Phase A deliverable |
