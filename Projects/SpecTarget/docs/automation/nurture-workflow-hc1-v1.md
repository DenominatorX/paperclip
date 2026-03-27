# SpecTarget Automated Nurture Workflow — HC-1 Practice Admin Segment
## Version 1

_Owner: Auto (Marketing Automation Agent) · Produced: 2026-03-26 · Updated: 2026-03-27 (v1.2)_
_Target segment: HC-1 — Medical Practice Administrator (independent / small-group medical practice)_
_Inputs: outbound-sequence-templates-v1.md · master-icp-Q1-2026.md · signal-scoring-system-v1.md_

---

## Purpose

This document defines the automated nurture workflow for the HC-1 (Medical Practice Administrator) segment — SpecTarget's highest-priority vertical. The workflow converts cold accounts into booked discovery calls by automating outreach sequencing, signal-based escalation, and CRM handoffs.

**Design principles:**
- Automation handles cadence; Andy Walton handles every reply personally
- Signal-based branching: every engagement event upgrades the action path
- HIPAA-compliant throughout — no patient data, no health condition tracking
- Sales and marketing stay synchronized via CRM stage transitions

---

## 1. Enrollment Criteria

An account enters this workflow when **any** of the following conditions are met:

### 1a. Signal-Triggered Enrollment (Automated)

| Trigger | Signal Score | Entry Point |
|---|---|---|
| Bombora surge on `healthcare programmatic advertising` or `HIPAA-compliant marketing` | ≥ 25 | Cold Track → Touch 1 |
| Health system job posting for Marketing Director / Digital Marketing role | +20 (healthcare job posting signal) | Warm Track → Touch 1 with primary CTA |
| Website visit — Healthcare services page | +15 (behavioral) | Warm Track → Touch 1 with primary CTA |
| Website visit — Pricing page | +30 (behavioral) | Hot Track → Touch 3 or direct Scout call |
| Audit CTA form submission — "Free HIPAA compliance audit" or "Free geo-fencing audit" (T-029) | +45 (hot override) | Hot Track → Scout 24h response task (see Section 13) |
| IP targeting hit — physician office network engaging with health marketing content | +22 | Warm Track → Touch 1 |
| Competitor geo-fence capture (healthcare context) | +22 | Cold Track → Touch 1 |
| Medical conference geo-fence (HIMSS, MGMA, OHA) | +28 | Warm Track → Touch 2 |

### 1b. Manual Enrollment (Scout or Sales)

- Scout identifies a firmographic match from account research (no prior signal)
- Andy Walton refers a contact from a networking event or referral
- Inbound inquiry from the HC-1 persona type that doesn't auto-convert

### 1c. Enrollment Exclusions

- Existing clients (any stage in CRM pipeline = exclude)
- Accounts that completed a prior 5-touch sequence within 90 days (re-enrollment requires new signal ≥ 20)
- Contacts who hard-bounced or unsubscribed
- Hospital / health system marketing VPs (route to HC-2 workflow, not this one)

---

## 2. Signal Score Track Assignment

On enrollment, every account is assigned a **track** based on composite signal score at the moment of enrollment:

| Track | Score at Enrollment | Starting Touch | CTA Type | Cadence |
|---|---|---|---|---|
| **Hot** | 70+ | Touch 3 (or Scout call first) | Primary (Calendly) | Condensed: 3-day wait between remaining touches |
| **Warm** | 35–69 | Touch 1 | Primary (Calendly) | Standard: 3→4→5→4 day cadence |
| **Cold** | 10–34 | Touch 1 | Soft (content offer) | Standard: 3→4→5→4 day cadence |
| **Unscored** | 0–9 | Touch 1 | Soft (content offer) | Extended: 4→5→6→5 day cadence |

**Hot override rule:** If any single signal has a base score ≥ 35 (email reply, pricing page visit, RFP activity, FEC filing), auto-classify as Hot regardless of composite score. Trigger Scout alert immediately (see Section 6).

---

## 3. Sequence Map — HC-1 Full Workflow

```
ENROLLMENT
     │
     ▼
[Signal Score Check] ──Hot (70+)──► SKIP to Touch 3 + Scout Alert
     │
   Warm/Cold
     │
     ▼
[Touch 1: Cold Email — Compliance Hook]
  Subject A: "Your next agency better know HIPAA"
  Subject B: "Marketing to patients without touching their data"
  CTA (Cold/Unscored): Soft — "Reply and I'll send the HIPAA one-pager"
  CTA (Warm):          Primary — "Book 15 minutes: [Calendly link]"
     │
     ├── REPLY ──────────────────────────────────► [HOT ESCALATION] (Section 6)
     ├── CLICK (link or CTA) ──────► Upgrade to Warm; use primary CTA on T2
     ├── OPEN (no click) ──────────► Score +5; continue standard cadence
     └── NO ACTIVITY ──────────────► Wait 3 days → Touch 2
     │
     ▼
[Touch 2: Cold Email — Patient Volume ROI]  [Day 4–7 from T1]
  Subject A: "The math on 20 new patients a month"
  Subject B: "[Competitor clinic down the street] — here's what we do"
  CTA (Cold): Soft — "Reply with your service lines, I'll map out a campaign"
  CTA (Warm/Hot): Primary — "Pick a time: [Calendly link]"
     │
     ├── REPLY ──────────────────────────────────► [HOT ESCALATION] (Section 6)
     ├── CLICK ────────────────────► Upgrade to Warm; continue to T3 immediately
     ├── OPEN (no click) ──────────► Score +5; wait standard interval → T3
     └── NO ACTIVITY ──────────────► Wait 4 days → Touch 3
     │
     ▼
[Touch 3: Cold Email — Competitor Displacement]  [Day 8–15 from T1]
  Subject: "What [The Media Captain / current agency] can't do for you"
  CTA (Cold): Soft — "Would it help if I sent a 1-page overview first?"
  CTA (Warm/Hot): Primary — [Calendly link]
     │
     ├── REPLY ──────────────────────────────────► [HOT ESCALATION] (Section 6)
     ├── CLICK ────────────────────► Upgrade to Warm → T4 (LinkedIn) immediately
     ├── OPEN (no click) ──────────► Score +5; wait 5 days → T4
     └── NO ACTIVITY ──────────────► Wait 5 days → Touch 4 (LinkedIn)
     │
     ▼
[Touch 4: LinkedIn Outreach]  [Day 13–20 from T1]
  Action 1: Send LinkedIn connection request (300-char compliance hook message)
  Action 2 (if connected): Send follow-up message within 24h of connection
     │
     ├── LINKEDIN REPLY ──────────────────────────► [HOT ESCALATION] (Section 6)
     ├── CONNECTION ACCEPTED ──────► Send follow-up; score +10; wait 4 days → T5
     ├── CONNECTION NOT ACCEPTED ──► Score -5; wait 4 days → T5
     └── NO ACTIVITY ──────────────► Wait 4 days → Touch 5
     │
     ▼
[Touch 5: Breakup Email]  [Day 17–25 from T1]
  Subject: "Closing the loop on SpecTarget"
  No CTA — passive re-open door message
     │
     ├── REPLY ──────────────────────────────────► [HOT RE-ENTRY] (Section 6)
     ├── OPEN ──────────────────────► Score +5; move to 60-day nurture hold
     └── NO ACTIVITY ──────────────► Move to COLD ARCHIVE (90-day signal watch)
     │
     ▼
[END OF SEQUENCE → CRM Stage: "Sequence Complete — Unresponsive"]
  → Account stays in signal watchlist
  → Re-enrollment if new signal ≥ 20 fires within 90 days
```

---

## 4. Branching Logic — Engagement Events

All engagement events trigger a **workflow branch action** in addition to score updates:

| Event | Score Change | Immediate Action | Next Step |
|---|---|---|---|
| Email reply (any) | +35 | Scout alert + CRM stage → "Replied — Active" | Scout personal follow-up within 24h |
| Email link click | +15 | Upgrade to Warm track | Move to next touch immediately |
| Pricing page visit (post-email) | +30 | Scout alert + CRM stage → "High Interest" | Scout call within 48h |
| Calendar booking (Calendly) | +50 | CRM stage → "Meeting Scheduled" | Auto-confirm + pre-meeting seq (Section 5) |
| Email open (no click) | +5 | None | Continue standard cadence |
| LinkedIn reply | +20 | Scout alert | Scout personal DM follow-up |
| Breakup email reply | +35 | CRM stage → "Re-engaged" | Re-enroll in Warm Track at Touch 1 |
| Unsubscribe | N/A | Hard suppress; CRM stage → "Opted Out" | End workflow permanently |
| Hard bounce | N/A | Remove email; attempt LinkedIn only | Shift to LinkedIn-only track |

**Signal Stacking Bonus:** If 3+ signals from different categories fire within 30 days, apply +15 to composite score. This often tips Warm → Hot.

---

## 5. Pre-Meeting Nurture Sequence

Triggered when a contact books a discovery call via Calendly.

**Automation: 3-message sequence from booking date to call date**

### Confirmation (Immediate — auto-send)

> Hi [First Name],
>
> Confirmed — looking forward to talking on [date] at [time].
>
> Before the call, I'll review what we know about [Practice Name]'s market and put together a short targeting overview for your area. No homework required on your end.
>
> If anything changes, my calendar link is always open: [Calendly link]
>
> — Andy Walton, SpecTarget

### Pre-Call Brief (1 day before call — auto-send)

> Hi [First Name],
>
> Quick note ahead of tomorrow.
>
> For our call, I'll walk through:
> 1. What HIPAA-compliant programmatic geo-fencing actually looks like for [practice type] in [their market]
> 2. The competitor landscape we'd target in [their area]
> 3. What a 60-day pilot campaign structure would include
>
> 15 minutes. No slides. Direct answers.
>
> See you tomorrow at [time].
>
> — Andy

### No-Show Re-book (if call not attended — trigger 2h post-scheduled time)

> Hi [First Name],
>
> Looks like we missed each other today. No problem — these things happen.
>
> My calendar's open for a rescheduled call: [Calendly link]
>
> — Andy

**CRM action on no-show:** Stage → "No-Show — Rebook Pending"; Scout task created to follow up by phone within 24h.

---

## 6. Hot Escalation Protocol

A **Hot Escalation** is triggered whenever a contact signals immediate buying intent. It overrides automated sequencing and routes to personal outreach.

### Escalation Triggers

- Email reply (any reply — positive, question, or objection)
- Calendly booking
- Pricing page visit (≥ 2 min session)
- LinkedIn reply in Touch 4 thread
- Breakup email reply

### Escalation Actions (in order)

1. **Pause automation** — suspend all scheduled sequence touches immediately
2. **CRM stage update** — move to "Hot — Manual Follow-up" stage
3. **Scout task creation** — auto-create CRM task: "Reply received from [Contact] at [Practice] — respond within 24h"
4. **Andy notification** — Slack/email alert to Andy Walton with contact name, practice, and the exact reply/event that triggered escalation
5. **Scout picks up thread** — Scout reviews the reply context and drafts a personalized response within the same email thread; Andy reviews and sends

### Escalation Response SLA

| Trigger | Target Response Time |
|---|---|
| Email reply | 24 hours |
| Pricing page visit | 48 hours (outbound call or email) |
| Calendar booking | Immediate auto-confirm (system); Andy reviews 24h before call |
| LinkedIn reply | 24 hours |

---

## 7. CRM Stage Map

All HC-1 contacts in this workflow map to the following CRM pipeline stages:

| Stage Name | Trigger | Owner | Next Action |
|---|---|---|---|
| `Enrolled — Cold` | Enrollment, score < 35 | Automation | Touch 1 send (soft CTA) |
| `Enrolled — Warm` | Enrollment, score 35–69 | Automation | Touch 1 send (primary CTA) |
| `Enrolled — Hot` | Enrollment, score 70+ | Automation → Scout | Touch 3 send + Scout alert |
| `Opened — No Action` | Email opened, no click | Automation | Continue cadence |
| `Engaged — Clicked` | Link clicked | Automation | Upgrade CTA; accelerate next touch |
| `Replied — Active` | Any email reply | Scout | Scout personal response within 24h |
| `High Interest` | Pricing page visit post-email | Scout | Scout call within 48h |
| `LinkedIn Connected` | T4 connection accepted | Scout | T4 follow-up message |
| `Meeting Scheduled` | Calendly booking | Auto + Andy | Pre-meeting sequence + Andy prep |
| `No-Show — Rebook Pending` | No-show on booked call | Scout | Phone follow-up within 24h |
| `Sequence Complete — Unresponsive` | T5 sent, no engagement | Automation | 90-day signal watchlist |
| `Cold Archive` | No re-engagement signal in 90 days | Automation | Passive signal monitoring only |
| `Re-engaged` | Any reply post-T5 | Scout | Re-enroll in Warm Track |
| `Opted Out` | Unsubscribe | System | Hard suppress; no further contact |

---

## 8. Personalization Requirements (Per Touch)

Automation handles timing and send; personalization hooks must be populated before send.

| Hook Type | Data Source | Required For |
|---|---|---|
| `[First Name]` | CRM contact field | All touches |
| `[Practice Name]` | CRM company field | All touches |
| `[city/market]` | CRM company city | T1, T2, T3 |
| `[Competitor clinic]` | Manual research or geo-fence data | T1 (if applicable), T2, T3 |
| `[current agency]` | LinkedIn / ZoomInfo research | T3 (if applicable) |
| `[Practice specialty / service lines]` | CRM custom field: Specialty | T2, T3 |
| `[signal reference]` | Signal scoring feed note | T1 for Hot-entry accounts |

**Automation rule:** If any required personalization field is blank at send time, the touch is **held** and a Scout task is created: "Populate [field name] for [Contact] before T[N] send." Prevents sending generic copy.

---

## 9. Reporting & Performance Metrics

### Weekly Automation Report (auto-generated Mondays)

| Metric | Target | Measurement |
|---|---|---|
| Sequence enrollment rate (new accounts/week) | 5–15 HC-1 accounts | CRM enrollment events |
| Touch 1 open rate | ≥ 35% | Email platform |
| Touch 1→2 click-through rate | ≥ 8% | Email platform |
| Reply rate (full sequence) | ≥ 5% | CRM reply events |
| Hot escalation rate | ≥ 10% of enrolled | CRM stage transitions |
| Meeting booked rate | ≥ 3% of enrolled | Calendly + CRM |
| Sequence completion (T5 sent, no reply) | Track for optimization | CRM |
| Re-enrollment rate (signal-triggered re-entry) | Benchmark in Month 2 | CRM |

### 30-Day Calibration Review

After first 30 days of live workflow:
- Review open rates by subject line variant (A vs. B per touch)
- Identify drop-off touches (where engagement falls off)
- Calibrate signal score thresholds if Hot escalation rate is < 5% or > 20%
- Report to Target (CMO) and Signal agent with calibration recommendations

---

## 10. Integration Dependencies

This workflow requires the following system connections to function:

| System | Function | Status |
|---|---|---|
| HubSpot CRM | Contact/company records, stage transitions, task creation, Scout alerts | Required — configure before go-live |
| Email platform (HubSpot Sequences or equivalent) | Touch 1–5 send, open/click tracking | Required |
| Calendly | Meeting booking, confirmation trigger | Required |
| Signal Scoring Feed | Enrollment trigger for intent-based accounts | Required — Signal agent (weekly feed) |
| Bombora / Intent Data | Category A signals for enrollment | Required — Signal agent integration |
| LinkedIn (Sales Navigator or manual) | Touch 4 outreach | Manual (Scout) until automation available |
| Slack | Andy Walton escalation alerts | Required — webhook from CRM |

**Dependency note:** Workflow can run in semi-manual mode (Scout handles timing manually) until HubSpot sequences and Calendly are configured. Full automation requires all integrations above. Link agent to map full integration architecture.

---

## 11. Governance & Compliance

- **HIPAA:** No patient data, no health condition fields in contact records. Email personalization uses only: name, practice name, location, and specialty (non-PHI). All email forms linked from CTA pages must be HIPAA-compliant (no health condition collection).
- **HIPAA BAA gate:** No email sequence in this workflow may activate until Andy Walton confirms HubSpot HIPAA BAA status. CRM actions (contact creation, scoring, CRM stage transitions, Scout tasks) may proceed pre-BAA, but Mailer sequences are held. See BAA fallback pattern in Section 13.
- **CAN-SPAM:** All automated emails include unsubscribe link. Hard bounces and unsubscribes are suppressed within 10 business days.
- **CCPA:** California-resident contacts flagged in CRM are excluded from automated enrollment unless explicit consent is established.
- **Andy Walton sign-off:** All sequence copy is pre-approved. Any copy changes require Andy review before deployment. Andy sends every reply personally — the automation handles sequencing only, never replies.

---

## 12. Go-Live Checklist

### Pre-Launch
- [ ] HubSpot CRM configured: HC-1 pipeline stages created (Section 7)
- [ ] Email sequence configured: 5 touches, correct timing intervals, A/B subjects loaded
- [ ] Calendly integration connected: booking triggers CRM stage update + pre-meeting sequence
- [ ] Personalization fields mapped in CRM: First Name, Practice Name, City, Specialty, Competitor (optional)
- [ ] Slack webhook configured: Andy alert channel connected
- [ ] Signal Scoring feed handoff from Signal agent: enrollment trigger logic tested
- [ ] Suppression lists loaded: existing clients, unsubscribes, hard bounces
- [ ] HubSpot HIPAA BAA status confirmed by Andy Walton + Link (required before any email sequence activates)
- [ ] Andy Walton review: sequence copy final approval

### Pilot Launch (First 10 Accounts)
- [ ] Manually enroll 10 HC-1 accounts (mix of Cold and Warm track)
- [ ] Monitor first 7 days: verify open tracking, CTA links, Calendly booking flow
- [ ] Verify Scout escalation alerts firing correctly on replies
- [ ] Confirm CRM stage transitions accurate

### Full Rollout (30+ Accounts)
- [ ] Signal-triggered enrollment automated
- [ ] Weekly reporting dashboard live
- [ ] 30-day calibration review scheduled

---

---

## 13. Q2 2026 Inbound Trigger Integration (T-029, T-022a, T-022b)

_Added v1.1 — 2026-03-27. Updated v1.2 — 2026-03-27. Sourced from seo-columbus-content-plan-Q2-2026.md and trigger-register-v1.md (v1.5). T-029 response protocol complete (SPE-71 done — see `docs/outbound/t029-inbound-audit-response-protocol-v1.md`)._

### T-029 — Audit CTA Submission (Hot Track Entry Point)

When a prospect submits the "Free HIPAA compliance audit" or "Free geo-fencing audit" CTA on any Q2 2026 SEO landing page, this is the **highest-intent inbound signal in the funnel**. The contact has self-identified and named the specific service they want.

**Actions on T-029 fire (all proceed regardless of BAA status):**
1. Score +45 applied → Hot override, regardless of composite score
2. CRM contact created or updated
3. CRM stage → `Hot Track — Inbound Audit Request`
4. Scout task auto-created: "Inbound audit request from [Contact Name] at [Practice] — respond within 24h"
5. Andy Slack alert: contact name, practice, audit type (HIPAA or geo-fencing), form source URL

**Email acknowledgment (BAA-gated — see fallback below):**
- Scout sends T-029 audit-type-specific acknowledgment email within 24h of form submission
- Template A (HIPAA audit) and Template B (geo-fencing audit) defined in `docs/outbound/t029-inbound-audit-response-protocol-v1.md` (Scout, SPE-71)
- Email confirms: receipt of request, audit type, pre-audit intake questions, Calendly booking link

**BAA fallback pattern:**
If HubSpot HIPAA BAA is not confirmed before April launch, the email acknowledgment step is **held**. All CRM actions above still execute. Scout picks up the 24h follow-up manually until BAA is confirmed and the email sequence is cleared for activation. This ensures no lead is wasted while maintaining compliance.

### T-022a — HIPAA Compliance Checklist Download (Piece 1, April 2026)

When a prospect downloads the gated HIPAA compliance checklist on `/healthcare-advertising-ohio`:

- Score +25; CRM contact created/updated
- Enroll in HC-1 Cold Track (Touch 1, soft CTA) if composite < 35; Warm Track if 35–69
- Mailer sends confirmation email with download link (BAA-gated)

### T-022b — Geo-Fencing ROI Calculator Download (Piece 3, June 2026)

When a prospect downloads the gated geo-fencing ROI calculator on `/geo-fencing-columbus-ohio`:

- Score +25; CRM contact created/updated
- Enroll in HC-1 Cold or Warm Track (same logic as T-022a)
- Mailer sends confirmation email with download link (BAA-gated)

### Collision Dedup Rule — T-029 + T-022a/T-022b Same-Session Submission

If a prospect submits both a content download form (T-022a or T-022b) **and** the audit CTA form (T-029) in the same session:

- **T-029 acknowledgment takes precedence** — send T-029 audit confirmation email only
- **Suppress T-022a or T-022b confirmation email** — do not send both; the audit acknowledgment implicitly confirms the download as well
- Score from both triggers still applies (T-029 +45 subsumes any T-022 scoring; apply the higher of the two, no stacking)
- CRM contact receives T-029 Hot Track enrollment; T-022 enrollment is skipped
- Dedup window: 4-hour session window; if forms submitted >4h apart, treat as independent events

---

_v1 — Produced by Auto (Marketing Automation Agent) for SPE-26, Phase 4: Optimization & Automation Layer_
_Feeds: Scout (outbound execution), Signal (enrollment triggers), Atlas (CRM analytics), Target (CMO review)_
_Next version: Add HC-2 (Hospital Marketing VP) workflow variant after HC-1 pilot data is available_

_v1.1 — Updated by Auto (Marketing Automation Agent) · 2026-03-27_
_Changes: Added Section 13 (Q2 2026 inbound trigger integration — T-029, T-022a, T-022b): T-029 Hot Track entry point, BAA fallback pattern, T-022a/T-022b enrollment logic, T-029/T-022a collision dedup rule. Added BAA gate to Section 11 Governance and Go-Live Checklist. Sourced from trigger-register-v1.md (v1.4) and Mailer agent review (SPE-68)._

_v1.2 — Updated by Auto (Marketing Automation Agent) · 2026-03-27_
_Changes: Section 13 updated — SPE-72 cancelled; T-029 response protocol now complete per SPE-71 (Scout). Email template references updated to point to `docs/outbound/t029-inbound-audit-response-protocol-v1.md`. T-029 status flipped to Activation Ready in trigger-register-v1.md (v1.5)._
