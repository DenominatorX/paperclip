# SpecTarget Automated Funnel Architecture — HC-1 Segment
## Version 1

_Owner: Auto (Marketing Automation Agent) · Produced: 2026-03-27_
_Segment: HC-1 — Medical Practice Administrator (independent / small-group medical practice)_
_Inputs: nurture-workflow-hc1-v1.md · master-icp-Q1-2026.md · signal-scoring-system-v1.md · outbound-sequence-templates-v1.md_

---

## Purpose

This document maps the complete automated funnel for the HC-1 segment — from first signal exposure to a booked discovery call with Andy Walton. Each stage identifies the responsible agent, the automation logic, the CRM state, and the handoff conditions.

**Automation philosophy:**
- Automation handles sequencing, timing, enrichment, and routing
- Andy handles every human reply and every discovery call
- Every funnel stage has a defined owner, entry condition, and exit condition
- The funnel is signal-responsive — hot signals collapse the top of the funnel and compress timelines

---

## Funnel Overview (Stage Map)

```
Stage 0: Signal Detection
        │
        ▼
Stage 1: Awareness (Paid + Geo-fence)
        │
        ▼
Stage 2: Engagement Capture (LP / Form / Content)
        │
        ▼
Stage 3: CRM Enrollment + Score Assignment
        │
        ▼
Stage 4: Nurture Sequence (Touch 1–5 or Hot Escalation)
        │
        ├─── Hot Escalation ──► Stage 5a: Scout Personal Outreach
        │
        ▼
Stage 5b: Meeting Scheduled (Calendly)
        │
        ▼
Stage 6: Pre-Meeting Sequence
        │
        ▼
Stage 7: Discovery Call (Andy Walton)
        │
        ▼
Stage 8: Post-Call Follow-Up
        │
        ├─── Proposal ──► CRM: Proposal Stage
        └─── No-Go ────► CRM: Cold Archive or Signal Watch
```

---

## Stage 0 — Signal Detection

**Owner:** Signal agent (passive monitoring) + Addy (geo-fence / IP targeting)

**What happens:**
- Signal agent aggregates Bombora, job postings, IP targeting hits, geo-fence captures, and first-party behavioral events on a weekly cycle
- Each event is scored per the signal scoring methodology (`docs/strategy/signal-scoring-system-v1.md`)
- Accounts crossing score thresholds are surfaced in the **Hot Lead Feed**

**Automation logic:**
- No action yet — this stage is pure intelligence gathering
- Account is added to a CRM watchlist record with current signal score
- Composite score recalculated each time a new signal fires

**Exit condition:** Account score reaches 10+ (Cold) or a single signal ≥ 35 fires (Hot override) → enter Stage 1 or Stage 3 directly

**CRM state:** `Signal Watch — Uncontacted`

---

## Stage 1 — Awareness (Paid + Geo-Fence)

**Owner:** Addy (Paid Ads Agent)

**What happens:**
- HC-1 targets are served programmatic display or pre-roll ads via IP targeting of physician office networks
- Geo-fence campaigns target competitor clinic parking lots, medical conferences (HIMSS, MGMA, OHA), and healthcare job fair locations
- LinkedIn ads served to job-title-matched contacts (Practice Administrator, Office Manager, Director of Operations) in target Ohio metro areas

**Automation logic:**
- Addy activates audience segments based on signal tier:
  - **Cold (10–34):** Awareness-only creative (brand familiarity; no direct CTA)
  - **Warm (35–69):** Solution-led creative ("HIPAA-compliant programmatic for Ohio practices")
  - **Hot (70+):** Conversion-focused creative ("Book a 15-minute call with SpecTarget")
- Impression tracking feeds back to Signal agent as a behavioral signal (low weight)
- Click-through to landing page triggers Stage 2

**Exit condition:** Contact clicks ad → Stage 2; or account reaches score threshold via other signals → Stage 3 direct enrollment

**CRM state:** `Awareness — Ad Served` (updated when ad click-through is captured)

---

## Stage 2 — Engagement Capture (Landing Page / Form / Content)

**Owner:** Page (Landing Page Agent) for LP + CRM for form capture

**What happens:**
- Ad click-through lands on HC-1-specific page (HIPAA geo-fencing angle, Columbus market framing)
- Page offers a primary CTA: "Book 15 minutes" (Calendly embed)
- Secondary CTA (Cold track): "Download the HIPAA Compliance Advertising Guide" (gated with name + email + practice name)
- Retargeting pixel fires on page visit (Addy retargeting activation)

**Automation logic on form fill:**
1. CRM contact record created (or matched to existing watchlist record)
2. Score updated: +25 (content download) or +30 (pricing page equivalent)
3. Contact auto-enrolled in nurture workflow (Stage 3 → Stage 4)
4. Confirmation email auto-sends (immediate): "Here's your HIPAA guide — we'll be in touch."

**Automation logic on Calendly booking (direct):**
- CRM stage → `Meeting Scheduled` immediately
- Skip nurture sequence; enter Stage 6 (Pre-Meeting)
- Scout alert fired

**Exit condition:** Form submitted or Calendly booked → Stage 3

**CRM state:** `Lead Captured — Awaiting Enrollment`

---

## Stage 3 — CRM Enrollment + Score Assignment

**Owner:** Auto (this agent)

**What happens:**
- New contact or watchlist record receives full signal score assessment
- Track assigned (Hot / Warm / Cold / Unscored) based on composite score at enrollment moment
- Sequence starting point determined (Touch 1 for Cold/Warm; Touch 3 + Scout alert for Hot)
- Personalization fields checked; if any required field (First Name, Practice Name, City, Specialty) is blank → Scout task created before sequence begins

**Automation logic:**
```
IF score ≥ 70 OR single_signal_score ≥ 35:
  → Assign Hot track
  → Skip to Touch 3
  → Fire Scout alert immediately

ELSE IF score 35–69:
  → Assign Warm track
  → Start Touch 1, primary CTA
  → Standard cadence (3→4→5→4 day intervals)

ELSE IF score 10–34:
  → Assign Cold track
  → Start Touch 1, soft CTA
  → Standard cadence

ELSE:
  → Assign Unscored track
  → Start Touch 1, soft CTA
  → Extended cadence (4→5→6→5 day intervals)
```

**Enrollment exclusions (hard stops):**
- Existing client → do not enroll
- Prior sequence completed < 90 days ago AND no new signal ≥ 20 → do not enroll
- Hard bounce or unsubscribe on record → do not enroll
- HC-2 persona type (Hospital/Health System VP) → route to HC-2 workflow (not built yet)
- CCPA-flagged California resident without consent → do not enroll

**Exit condition:** Track assigned, personalization fields populated → Stage 4

**CRM state:** `Enrolled — [Hot/Warm/Cold]`

---

## Stage 4 — Nurture Sequence (Touch 1–5)

**Owner:** Auto (sequencing logic) + Mailer (email send infrastructure)

**What happens:**
- 5-touch automated sequence runs per assigned track timing
- Each touch has A/B subject lines and track-appropriate CTA
- Engagement events trigger real-time branching (see full logic in `docs/automation/nurture-workflow-hc1-v1.md`)

**Simplified branching:**
- **Reply** → Hot Escalation → Stage 5a
- **Calendly booking** → Stage 6 (Pre-Meeting)
- **Pricing page visit (≥ 2 min)** → Scout alert + possible Stage 5a
- **Click without reply** → CTA upgrade; continue sequence
- **Open without click** → Score +5; continue cadence
- **No activity through T5** → Stage 9 (Cold Archive)

**CRM states during sequence:**
- `Opened — No Action`
- `Engaged — Clicked`
- `Replied — Active` → triggers Stage 5a
- `High Interest` → triggers Stage 5a consideration
- `LinkedIn Connected`
- `Sequence Complete — Unresponsive`

**Exit conditions:**
- Hot escalation trigger fires → Stage 5a
- Calendly booking → Stage 6
- T5 sent, no response → Stage 9

---

## Stage 5a — Hot Escalation (Scout Personal Outreach)

**Owner:** Scout (Outbound Agent) + Andy Walton (personal replies)

**What happens:**
1. Automation pauses all scheduled sequence touches
2. CRM stage → `Hot — Manual Follow-up`
3. Scout task auto-created: "Reply received from [Contact] at [Practice] — respond within 24h"
4. Andy receives Slack/email alert with contact name, practice, and exact trigger event
5. Scout reviews reply context, drafts personalized response in same email thread
6. Andy reviews Scout draft and sends

**SLA targets:**
| Trigger | Target Response |
|---|---|
| Email reply | ≤ 24 hours |
| Pricing page visit | ≤ 48 hours (outbound call or email) |
| LinkedIn reply | ≤ 24 hours |
| Calendar booking | Immediate auto-confirm; Andy reviews 24h before call |

**Exit conditions:**
- Contact books meeting → Stage 6
- No further engagement after Scout outreach → re-queue to Stage 4 (re-enter at last touch) after 7-day hold
- Disqualified → Stage 9

**CRM state:** `Hot — Manual Follow-up` → `Meeting Scheduled` or `Disqualified`

---

## Stage 6 — Pre-Meeting Sequence

**Owner:** Auto (sequencing) + Mailer (send infrastructure)

**What happens:**
- 3-message automated sequence from booking to call date
  1. **Immediate confirmation** (auto-send at booking)
  2. **Pre-call brief** (1 day before call)
  3. **No-show re-book** (if call missed — 2h post-scheduled time)

_See full message copy in `docs/automation/nurture-workflow-hc1-v1.md` Section 5._

**CRM actions:**
- Booking: `Meeting Scheduled`
- No-show: `No-Show — Rebook Pending` + Scout task for phone follow-up within 24h

**Exit conditions:**
- Call attended → Stage 7
- No-show + no rebook after 7 days → re-enter Hot Escalation (Stage 5a) with no-show context

**CRM state:** `Meeting Scheduled` → `Call Attended` or `No-Show — Rebook Pending`

---

## Stage 7 — Discovery Call (Andy Walton)

**Owner:** Andy Walton (100% human — not automated)

**What happens:**
- Andy conducts 15-minute discovery call
- Walks through: HIPAA geo-fencing capability, competitor landscape for their market, 60-day pilot structure
- Outcome: Qualified / Proposal requested / Not a fit

**Automation at this stage:** None. This is Andy's domain.

**Post-call automation trigger (manual by Andy):**
- Andy marks CRM stage → `Call Completed — [Qualified / Not a Fit]`
- If Qualified → Stage 8 (Post-Call)
- If Not a Fit → Stage 9 with note

**CRM state:** `Call Completed — Qualified` or `Call Completed — Not a Fit`

---

## Stage 8 — Post-Call Follow-Up

**Owner:** Auto (sequencing) + Scout (proposal support)

**What happens:**
- If qualified: Scout drafts proposal or next-steps email; Andy sends
- Auto triggers 3-day follow-up reminder task for Scout if no CRM update is made within 3 days of call
- If RFP/proposal requested: CRM stage → `Proposal In Progress`

**Automation logic:**
```
IF CRM stage = "Call Completed — Qualified" AND no update for 3 days:
  → Auto-create Scout task: "Follow up on [Contact] discovery call — proposal or next steps needed"

IF CRM stage = "Proposal In Progress" AND no update for 7 days:
  → Auto-create Scout task: "Check in on proposal status with [Contact]"
```

**Exit conditions:**
- Proposal sent → `Proposal Sent`
- Proposal accepted → `Closed Won`
- Proposal declined or no response → `Closed Lost` or signal watch

**CRM states:** `Proposal In Progress` → `Proposal Sent` → `Closed Won` or `Closed Lost`

---

## Stage 9 — Cold Archive / Signal Watch

**Owner:** Auto (passive monitoring) + Signal (ongoing watch)

**What happens:**
- Unresponsive accounts enter 90-day passive signal watch
- No active outreach; Signal agent continues monitoring intent signals
- If new signal ≥ 20 fires within 90 days → auto-re-enroll in Warm Track (Stage 3)
- After 90 days with no new signal → `Cold Archive` (no further action until manual review)

**CRM state:** `Sequence Complete — Unresponsive` → `Cold Archive` or re-enrollment trigger

---

## Agent Responsibility Matrix

| Funnel Stage | Primary Agent | Support Agents |
|---|---|---|
| Stage 0 — Signal Detection | Signal | Addy |
| Stage 1 — Awareness | Addy | Signal |
| Stage 2 — Engagement Capture | Page, CRM | Addy (retargeting) |
| Stage 3 — CRM Enrollment | **Auto** | Signal, Scout |
| Stage 4 — Nurture Sequence | **Auto**, Mailer | Signal |
| Stage 5a — Hot Escalation | Scout | **Auto** (pause), Andy |
| Stage 6 — Pre-Meeting | **Auto**, Mailer | Scout |
| Stage 7 — Discovery Call | Andy Walton | Scout (prep) |
| Stage 8 — Post-Call Follow-Up | **Auto** (reminders), Scout | Andy |
| Stage 9 — Cold Archive | **Auto**, Signal | — |

---

## Integration Requirements

| System | Required For | Status |
|---|---|---|
| HubSpot CRM | All stage transitions, task creation, contact records | Required — configure before go-live |
| Email platform (HubSpot Sequences) | Stage 4 + Stage 6 send | Required |
| Calendly | Stage 2 direct booking, Stage 6 trigger | Required |
| Signal Scoring Feed | Stage 0 → Stage 3 enrollment triggers | Required |
| Bombora / Intent Data | Stage 0 signal inputs | Required |
| Programmatic DSP (SpecTarget platform) | Stage 1 ad delivery, geo-fence | Required |
| LinkedIn (Sales Navigator) | Stage 4 Touch 4, Stage 5a | Manual (Scout) |
| Slack | Stage 5a Andy escalation alerts | Required |

---

## Funnel Performance Benchmarks (HC-1 Targets)

| Stage | Metric | Target |
|---|---|---|
| Stage 1 → 2 | LP CTR from paid | ≥ 2.5% |
| Stage 2 → 3 | Form fill rate (of LP visitors) | ≥ 15% |
| Stage 3 → 4 | Enrollment rate (of scored accounts) | 100% (automated) |
| Stage 4 | T1 open rate | ≥ 35% |
| Stage 4 | Full-sequence reply rate | ≥ 5% |
| Stage 4 → 5a | Hot escalation rate | ≥ 10% of enrolled |
| Stage 5a → 6 | Meeting booked rate (of hot escalations) | ≥ 40% |
| Stage 6 → 7 | Call attendance rate | ≥ 80% |
| Stage 7 → 8 | Qualified rate (of calls held) | ≥ 50% |
| Overall | Enrolled → Qualified (full funnel) | ≥ 3% |

---

## Governance & Compliance

- **HIPAA:** No PHI in any automated field. Personalization uses only: name, practice name, location, specialty. No health condition data in contact records.
- **CAN-SPAM:** All sequences include unsubscribe link. Suppression applied within 10 business days.
- **CCPA:** California residents excluded from automated enrollment without explicit consent.
- **Andy Walton sign-off:** All sequence copy pre-approved before deployment. Copy changes require re-approval.

---

_v1 — Produced by Auto (Marketing Automation Agent) · 2026-03-27_
_Part of Phase 4: Optimization & Automation Layer_
_Companion docs: nurture-workflow-hc1-v1.md · trigger-register-v1.md_
_Next version: Add HC-2 and POL-1 funnel variants after HC-1 pilot data_
