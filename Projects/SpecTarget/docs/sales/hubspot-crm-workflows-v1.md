# SpecTarget HubSpot CRM Workflows — v1

_Owner: Sales (Sales Enablement Agent) · Produced: 2026-03-26_
_Status: Implementation-ready — configure in HubSpot Workflows_
_Depends on: lead-scoring-model-v1.md, signal-scoring-system-v1.md_

---

## Overview

This document defines all HubSpot automation workflows for SpecTarget's CRM. Each workflow has a trigger, enrollment criteria, action sequence, and exit condition. Workflows are organized by function: scoring, routing, nurture, and pipeline management.

**HubSpot tier required:** HubSpot Sales Hub Professional or Enterprise (for workflows + sequences).

---

## Workflow 1: Intent Score Increment

**Name:** `[Score] Intent Event — Log and Increment`
**Type:** Contact-based
**Purpose:** Increment the `spectarget_intent_score` property every time a qualifying signal event fires.

### Trigger
Custom behavioral event OR form submission OR webhook (from Scout, IQM signal feed, Bombora).

### Enrollment Criteria
- Any contact in HubSpot
- Re-enrollment: Yes (fires on each new event)

### Actions

```
1. Check: Which event type fired? (branch by event name)
   ├── Pricing page visit        → Add 30 to spectarget_intent_score
   ├── Services page visit       → Add 15 to spectarget_intent_score
   ├── Content download          → Add 25 to spectarget_intent_score
   ├── Webinar registered        → Add 22 to spectarget_intent_score
   ├── Webinar attended (live)   → Add 30 to spectarget_intent_score
   ├── Email click (Scout)       → Add 15 to spectarget_intent_score
   ├── Email open (Scout)        → Add 5 to spectarget_intent_score
   ├── Email reply (Scout)       → Add 35 to spectarget_intent_score
   ├── LinkedIn ad click         → Add 15 to spectarget_intent_score
   ├── Geo-fence: conference     → Add 28 to spectarget_intent_score
   ├── Geo-fence: competitor HC  → Add 22 to spectarget_intent_score
   ├── FEC filing signal         → Add 35 to spectarget_intent_score
   └── Ohio SOS registration     → Add 30 to spectarget_intent_score

2. Recalculate combined score:
   → Set spectarget_combined_score = spectarget_fit_score + spectarget_intent_score

3. Update lead tier label:
   → If combined ≥ 140 AND fit ≥ 60 AND intent ≥ 80: Set label = "HOT"
   → Else if intent ≥ 80: Set label = "WARM+"
   → Else if fit ≥ 60 AND intent ≥ 20: Set label = "WARM"
   → Else: Set label = "COLD"

4. Update Lifecycle Stage:
   → If intent ≥ 50: Set lifecycle = Marketing Qualified Lead
   → If HOT or WARM+: Set lifecycle = Sales Qualified Lead
```

### Exit
Fires per event; no persistent enrollment.

---

## Workflow 2: HOT Lead Alert — Andy Walton

**Name:** `[Routing] HOT Lead — Notify Andy`
**Type:** Contact-based
**Purpose:** Alert Andy immediately when a contact reaches HOT tier so he can follow up within the 4-hour SLA.

### Trigger
Contact property `spectarget_lead_tier` is updated to "HOT"

### Enrollment Criteria
- `spectarget_lead_tier` = HOT
- Re-enrollment: No (alert fires once per HOT transition; re-triggers if contact drops and re-qualifies after 30 days)

### Actions

```
1. Create task for Andy Walton:
   Subject: "🔴 HOT LEAD — [Contact Name] at [Company]"
   Body: |
     Lead: [Contact First Name] [Contact Last Name]
     Title: [Job Title]
     Company: [Company Name]
     Vertical: [spectarget_vertical]
     Fit Score: [spectarget_fit_score]
     Intent Score: [spectarget_intent_score]
     Most recent signal: [Last Signal Event]
     CRM: [HubSpot Contact URL]
   Due date: Today + 4 hours
   Priority: HIGH

2. Send internal Slack notification (Zapier or HubSpot Slack integration):
   Channel: #sales-hot-leads
   Message: "🔴 HOT LEAD: [Contact Name] ([Job Title] at [Company]) just crossed threshold.
   Vertical: [spectarget_vertical]. Intent score: [spectarget_intent_score].
   [HubSpot link]"

3. Enroll in Deal: Create deal in "SpecTarget New Business" pipeline at Stage 1 (Qualified Lead)
   → Deal name: "[Company] — [Vertical] — [Month YYYY]"
   → Deal owner: Andy Walton
   → Close date: Today + 60 days (default; Andy adjusts based on vertical)
   → Amount: $0 (to be set at Stage 2 post-discovery)

4. Wait 1 hour → Check: Has Andy viewed/edited the contact?
   → No: Send second Slack ping to Andy direct message
   → Yes: Exit workflow
```

### Exit
Andy logs activity OR deal advances to Stage 2.

---

## Workflow 3: Score Decay

**Name:** `[Score] Monthly Intent Decay`
**Type:** Contact-based (scheduled)
**Purpose:** Decay intent scores to prevent stale leads from inflating tier counts.

### Trigger
Scheduled: Runs on the 1st of each month, 8:00 AM ET.

### Enrollment Criteria
- `spectarget_intent_score` > 0
- `hs_last_sales_activity_date` is more than 30 days ago
- Re-enrollment: Yes (monthly)

### Actions

```
1. Calculate decayed score:
   → Set spectarget_intent_score = spectarget_intent_score × 0.90
   (HubSpot math: use calculated property formula or copy-property with multiplier)

2. Recalculate spectarget_combined_score

3. Recalculate spectarget_lead_tier label (per Workflow 1, Step 3)

4. If contact was HOT and is now < 80 intent:
   → Set label to WARM
   → Create Andy notification task: "Lead tier downgrade: [Contact Name] dropped from HOT to WARM. Last signal: [date]."

5. Exception — Political vertical during election window:
   → If spectarget_vertical = "Political" AND current date is within 60 days of election_day_property:
   → Skip decay (exit branch without modifying scores)
```

### Exit
Decay applied; scores updated.

---

## Workflow 4: Healthcare — Practice Admin Nurture Sequence

**Name:** `[Nurture] Healthcare — HC-1 Practice Admin (WARM)`
**Type:** Contact-based
**Purpose:** Keep HC-1 contacts engaged until they hit SQL threshold. Feeds Scout email sequence data and retargeting suppression/elevation to Addy.

### Enrollment Criteria
- `spectarget_vertical` = "Healthcare"
- `spectarget_icp_segment` = "HC-1" OR job title contains "Practice Admin" OR "Office Manager"
- `spectarget_lead_tier` = WARM
- Lifecycle Stage ≠ Customer, Opportunity, Closed Lost

### Actions (Drip sequence over 45 days)

```
Day 0:
→ Enroll in Scout email sequence: "Healthcare — HC-1 Touch 1 (Compliance Hook)"
→ Set retargeting property: spectarget_ad_audience = "HC1_Warm_Nurture"
   (Addy picks this up to enroll in programmatic nurture ad set)

Day 4:
→ Check: Email opened or clicked?
   → Yes: Continue to Day 8 sequence
   → No: Send Scout follow-up T2 (Patient Volume ROI)

Day 8:
→ Check: Reply received?
   → Yes: Escalate to Andy (task: "Warm lead replied — HC-1. Review and follow up.")
          → Move lifecycle to MQL; update spectarget_lead_tier = WARM+
   → No: Continue sequence

Day 15:
→ Send Scout T3 (Social proof / case study variation)
→ Update retargeting audience to "HC1_Mid_Nurture" (higher frequency/urgency creative)

Day 22:
→ Send Scout T4 (LinkedIn outreach — manual step assigned to Andy)
   → Create Andy task: "LinkedIn outreach — [Contact Name] at [Company]. They're in HC-1 nurture, 22 days in. Drop a connection request with [suggested message]."

Day 29:
→ Check: Any engagement in last 14 days?
   → Yes: Hold in sequence; check again at Day 36
   → No: Send Scout T5 (Breakup email)
          → If no reply by Day 36: Downgrade to COLD; remove from active ad audience

Day 45:
→ If still no engagement: Set lifecycle = Lead (from MQL)
→ Set spectarget_lead_tier = COLD
→ Remove from active retargeting audience
→ Log note: "45-day HC-1 nurture cycle completed. No response. Re-evaluate at 90 days."
```

### Exit
Contact replies (escalate), books a meeting (move to SQL/Opportunity), or completes 45-day cycle with no response (downgrade).

---

## Workflow 5: Political — Fast-Track Sequence

**Name:** `[Routing] Political — FEC/SOS Signal Fast-Track`
**Type:** Contact-based
**Purpose:** Political contacts move on a compressed timeline. FEC or SOS signals skip nurture and route directly to Andy.

### Enrollment Criteria
- `spectarget_vertical` = "Political"
- Signal event logged: FEC new committee filing OR Ohio SOS campaign registration

### Actions

```
Immediate:
→ Set spectarget_lead_tier = HOT (override scoring model; FEC/SOS = confirmed budget)
→ Set lifecycle = SQL

Immediate + 5 min:
→ Create Andy task (HIGH priority, due same day):
   "🗳️ POLITICAL FAST-TRACK: [Contact/Org Name]
   Trigger: [FEC filing / Ohio SOS registration]
   District: [if available]
   Campaign type: [congressional / state legislative / PAC / ballot initiative]
   Source: Signal feed
   Action needed: Call within 4 hours. Cycle window is active. Reference IQM moat in opener."

→ Send Slack alert to #sales-hot-leads

Immediate + 15 min:
→ Enroll in Scout email sequence: "Political — Campaign Manager Fast-Track T1"
   (Do NOT use standard 3-day gap; send T1 same day, T2 within 2 days)

Day 3:
→ Check: Andy logged call or meeting?
   → Yes: Continue deal progression; exit nurture sequence
   → No: Create escalation task for Andy's manager (if applicable)
          → Log note: "Political fast-track: no contact in 3 days. Risk of cycle miss."
```

### Exit
Andy logs first call OR deal advances to Stage 2.

---

## Workflow 6: Local Business — SMB Qualification Gate

**Name:** `[Routing] Local Business — Budget Qualification Gate`
**Type:** Contact-based
**Purpose:** Filter out sub-minimum-budget SMB contacts before spending Scout or Andy time on them.

### Enrollment Criteria
- `spectarget_vertical` = "Local Business"
- `spectarget_lead_tier` = HOT OR WARM+

### Actions

```
Step 1: Check spectarget_monthly_budget_estimate
→ If budget < $2,000 (self-reported) OR company revenue < $500K (enriched):
   → Set spectarget_lead_tier = COLD
   → Add to contact list: "Sub-Minimum Budget — Partner Referral"
   → Log note: "Budget below SpecTarget minimum. Flagged for partner referral list."
   → EXIT (do not create deal or Andy task)

→ If budget ≥ $2,000 OR unknown/unconfirmed:
   → Continue to Step 2

Step 2: Create Andy task:
   "🏪 LOCAL BUSINESS LEAD: [Contact Name] — [Company]
   Category: [Industry — dental / legal / HVAC / etc.]
   Location: [City, OH]
   Budget signal: [self-reported amount OR 'unknown — qualify on call']
   Action: Call within 24h. Lead with geo-fencing competitor hook:
   'We can fence [nearest competitor] in your category within 24h of signing.'"

Step 3: Enroll in Scout sequence: "Local Business — SMB Owner T1 (Competitor Conquest Hook)"
```

### Exit
Budget disqualified (exit to partner list) OR Andy logs first call.

---

## Workflow 7: Deal Stage Progression Reminders

**Name:** `[Pipeline] Deal Stage Stale — Reminder Sequence`
**Type:** Deal-based
**Purpose:** Prevent deals from going dark. Alert Andy when deals stall at any stage.

### Trigger
Deal stage has not changed in X days (per-stage thresholds below).

### Per-Stage Stale Thresholds

| Pipeline Stage | Stale After | Action |
|---------------|-------------|--------|
| 1. Qualified Lead | 5 days | Task: "Call this lead — 5 days since SQL qualification." |
| 2. Discovery Call | 7 days | Task: "Follow up post-discovery — 7 days since call logged." |
| 3. Proposal Sent | 10 days | Task: "Proposal follow-up — 10 days, no response. Try a different angle." |
| 4. Proposal Under Review | 14 days | Task: "Proposal stalled 14 days. Consider a call to address objections directly." |
| 5. Contract Sent | 7 days | Task: "Contract stalled 7 days. Call to remove friction — offer DocuSign walkthrough." |

### Actions per Trigger
```
→ Create task for deal owner (Andy):
   "[Stage] STALE: [Deal Name] — [Days Stale] days, no movement."
   Include: Contact name, company, vertical, last activity date, deal amount.
   Due: Same day.

→ If deal stale > 2× threshold with no Andy activity:
   → Send Slack alert to #sales-pipeline
   → Add deal label: "At Risk"
```

---

## Workflow 8: Customer Onboarding Trigger

**Name:** `[Onboarding] New Customer — Campaign Brief Trigger`
**Type:** Deal-based
**Purpose:** When a deal closes, automatically initiate the campaign onboarding sequence.

### Trigger
Deal stage set to "Closed Won"

### Actions

```
Immediate:
→ Set contact lifecycle = Customer
→ Remove contact from all nurture ad audiences (spectarget_ad_audience = "Customer — Suppress Prospecting")
→ Remove from Scout active sequences

+1 hour:
→ Create task for Andy:
   "✅ CLOSED WON: [Company Name] — [Vertical]
   Next steps:
   1. Send campaign onboarding questionnaire (link)
   2. Schedule kickoff call within 5 business days
   3. Copy [Campaign Brief Template] and complete with client inputs"

+1 day:
→ Send onboarding email to client contact (template: "Welcome to SpecTarget"):
   From: Andy Walton
   Subject: "Your SpecTarget campaign — getting started"
   Body: [Onboarding email template — confirm kickoff date, what to expect in Week 1]

+3 days (if kickoff not scheduled):
→ Create follow-up task for Andy: "Kickoff still not scheduled — reach out to [Contact]."
```

### Exit
Kickoff call logged as activity in HubSpot.

---

## Custom HubSpot Properties Required

The following custom properties must be created in HubSpot before workflows are activated.

### Contact Properties

| Property Name | Type | Values / Notes |
|--------------|------|---------------|
| `spectarget_fit_score` | Number | 0–100; set on contact creation/enrichment |
| `spectarget_intent_score` | Number | 0–200; incremented by Workflows 1, 3 |
| `spectarget_combined_score` | Number (calculated) | FS + IS; formula property |
| `spectarget_lead_tier` | Single select | HOT, WARM+, WARM, COLD |
| `spectarget_vertical` | Single select | Healthcare, Political, Local Business, Other |
| `spectarget_icp_segment` | Single select | HC-1, HC-2, HC-3, POL-1, POL-2, POL-3, LB-1 |
| `spectarget_ad_audience` | Single select | Maps to Addy retargeting lists |
| `spectarget_monthly_budget_estimate` | Number | Self-reported or enriched monthly ad budget |
| `spectarget_last_signal_event` | Single-line text | Name of last signal that incremented IS |
| `spectarget_last_signal_date` | Date | Date of last IS increment |

### Deal Properties

| Property Name | Type | Values / Notes |
|--------------|------|---------------|
| `spectarget_vertical` | Single select | Healthcare, Political, Local Business |
| `spectarget_closed_lost_reason` | Single select | Budget, Timing, Competitor, Compliance, No Response, In-House, Other |

---

## Integration Requirements

| Integration | Tool | Purpose |
|-------------|------|---------|
| Scout (outbound) | Webhook → HubSpot | Sync reply/click/open events → IS increment |
| IQM / geo-fence signal feed | Zapier → HubSpot | Geo-fence match events → IS increment |
| Bombora intent data | Bombora HubSpot app | Company-level surge signals → IS increment |
| Slack | HubSpot Slack integration | HOT lead and political fast-track alerts |
| LinkedIn Sales Navigator | Native HubSpot integration | Profile view logging |
| Call tracking (CallRail or similar) | HubSpot call tracking | Phone call → activity logged; attribution to campaign |

---

## Revision History

| Date | Author | Notes |
|------|--------|-------|
| 2026-03-26 | Sales | Initial version |
