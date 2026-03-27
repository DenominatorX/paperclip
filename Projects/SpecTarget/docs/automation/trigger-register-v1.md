# SpecTarget Automation Trigger Register — v1

_Owner: Auto (Marketing Automation Agent) · Produced: 2026-03-27 · Updated: 2026-03-27 (v1.6)_
_Status: Living document — update when new triggers are implemented or modified_
_Inputs: signal-scoring-system-v1.md · nurture-workflow-hc1-v1.md · funnel-architecture-hc1-v1.md · sales-enablement-v1.md_

---

## Purpose

This register is the canonical catalog of every automation trigger live (or planned) across SpecTarget's marketing stack. For each trigger:
- **Source:** what system or event fires it
- **Condition:** the exact logic that must be true
- **Action(s):** what automation executes
- **Owner agent:** who is responsible for the execution
- **Segment(s):** which ICP segments this trigger applies to
- **Status:** Live / Planned / Requires integration

Use this register to audit automation coverage, identify gaps, and coordinate with Link agent on integration requirements.

---

## Trigger Categories

1. [Intent / Signal Triggers](#1-intent--signal-triggers)
2. [Behavioral / Engagement Triggers](#2-behavioral--engagement-triggers)
3. [Geo-Fence Triggers](#3-geo-fence-triggers)
4. [CRM Stage Triggers](#4-crm-stage-triggers)
5. [Sequence Event Triggers](#5-sequence-event-triggers)
6. [Calendar / Meeting Triggers](#6-calendar--meeting-triggers)
7. [Suppression / Exclusion Triggers](#7-suppression--exclusion-triggers)
8. [Re-Enrollment Triggers](#8-re-enrollment-triggers)
9. [Post-Call / Pipeline Triggers](#9-post-call--pipeline-triggers)

---

## 1. Intent / Signal Triggers

| ID | Trigger Name | Source | Condition | Action(s) | Owner | Segment | Status |
|---|---|---|---|---|---|---|---|
| T-001 | Bombora Healthcare Surge | Bombora intent feed | Account surging on `healthcare programmatic advertising` OR `HIPAA-compliant marketing`; base score ≥ 25 | Add to signal watchlist; if composite ≥ 10 → enroll in nurture | Auto, Signal | HC-1, HC-2 | Planned |
| T-002 | Bombora Political Surge | Bombora intent feed | Account surging on `political advertising`, `voter file targeting`, `DSP programmatic`; base score ≥ 25 | Add to signal watchlist; enroll in POL-1 workflow if composite ≥ 10 | Auto, Signal | POL-1 | Planned |
| T-003 | Healthcare Marketing Job Posting | Job data feed (ZoomInfo / LinkedIn) | Target org posts VP Marketing, Digital Marketing Director, or CMO role | Score +20; if composite ≥ 35 → warm-track enrollment | Auto, Signal | HC-1, HC-2 | Planned |
| T-004 | Health System RFP Activity | Intent data | Observed RFP or vendor search for "digital marketing agency" | Score +30; single-signal Hot override if ≥ 35 → immediate Scout alert | Auto, Signal, Scout | HC-2 | Planned |
| T-005 | FEC New Committee Filing | FEC data feed | New campaign committee filed or updated | Score +35; immediate Hot override; Scout alert for POL-1 | Auto, Signal, Scout | POL-1 | Planned |
| T-006 | Ohio SOS Campaign Registration | Ohio SOS data | New/renewed campaign registration in Ohio | Score +30; enroll in POL-1 workflow | Auto, Signal | POL-1 | Planned |
| T-007 | Political Donation $1K+ | FEC donor data | Individual donor at $1K+ to Ohio candidate | Score +25; warm-track enrollment for POL-1 | Auto, Signal | POL-1 | Planned |
| T-008 | IP Targeting Hit — Physician Office | DSP / IP targeting | Device on known physician office IP range engaging with health marketing content | Score +22; add to CRM watchlist | Auto, Addy, Signal | HC-1 | Planned |
| T-009 | G2 Competitor View | G2 activity feed | Account employee viewing competing agency profiles on G2 | Score +20; add to signal watchlist | Auto, Signal | HC-1, HC-2, B2B | Planned |
| T-010 | Signal Stacking Bonus | Internal scoring engine | 3+ signals from different categories fire on same account within 30 days | Apply +15 bonus to composite score; re-evaluate tier | Auto, Signal | All | Planned |

---

## 2. Behavioral / Engagement Triggers

| ID | Trigger Name | Source | Condition | Action(s) | Owner | Segment | Status |
|---|---|---|---|---|---|---|---|
| T-020 | Pricing Page Visit (High-Intent) | Website analytics | Contact visits pricing page; session ≥ 2 min | Score +30; CRM stage → `High Interest`; Scout alert within 48h | Auto, Scout | All | Planned |
| T-021 | Services Page Visit | Website analytics | Contact visits healthcare services page | Score +15; add to warm watchlist if not enrolled | Auto, Signal | HC-1, HC-2 | Planned |
| T-022 | Content Download (Gated) | Landing page / form | Contact downloads gated asset (whitepaper, case study, HIPAA guide) | Score +25; CRM contact created; confirmation email auto-sends; enroll in nurture | Auto, Mailer | HC-1 | Planned |
| T-023 | Webinar Registration | Event platform | Contact registers for SpecTarget-hosted webinar | Score +22; enroll in pre-webinar email sequence | Auto, Mailer | All | Planned |
| T-024 | Webinar Attendance (Live) | Event platform | Contact actually attends live webinar (not just registered) | Score +30; upgrade to warm/hot track; Scout alert if Hot | Auto, Scout | All | Planned |
| T-025 | LinkedIn Ad Click-Through | LinkedIn Campaign Manager | Contact clicks SpecTarget LinkedIn ad | Score +15; retargeting audience update; if no CRM record → create from LinkedIn data | Auto, Addy | HC-1, POL-1 | Planned |
| T-026 | LinkedIn Profile View (Key Personnel) | LinkedIn Sales Navigator | Contact views Andy Walton or SpecTarget team member profile | Score +10; note in CRM activity | Signal | All | Planned |
| T-027 | Retargeting Pixel Fire (LP Visit) | Addy DSP | Contact visits any SpecTarget landing page (page tracked) | Addy activates retargeting sequence; score update per page type | Addy, Auto | All | Planned |
| T-028 | SEO Landing Page Arrival — Vertical-Specific | Website analytics (page tracking) | Contact visits any Q2 2026 SEO vertical landing page: `/healthcare-advertising-ohio`, `/geo-fencing-columbus-ohio`, `/political-advertising-columbus-ohio`, `/programmatic-advertising-agency-columbus` | Score +18 (segment-matched); update Addy retargeting audience for that vertical; if composite ≥ 35 → enroll in matching segment nurture (HC-1 for healthcare/geo-fence pages, POL-1 for political page); `/programmatic-advertising-agency-columbus` routes to `ALL` — Addy retargeting only, no nurture enrollment until B2B segment workflow is built | Auto, Addy, Signal | HC-1, POL-1, All | Planned (Q2 2026 — pending landing page launch) |
| T-029 | Audit CTA Submission — High-Intent Form | Website form (any SEO landing page audit CTA) | Contact submits "Free HIPAA compliance audit" OR "Free geo-fencing audit" consultation form | Score +45 (hot override); CRM contact created/updated; Hot Track enrollment; Scout task: "Inbound audit request from [Contact] — respond within 24h"; Andy Slack alert | Auto, Scout | HC-1 | **Activation Ready** (pending: SPE-69 Link HubSpot form wiring + SPE-73 Andy HubSpot BAA confirmation); ⚠️ **Email actions hard-gated on HubSpot HIPAA BAA** — Scout protocol ready (`docs/outbound/t029-inbound-audit-response-protocol-v1.md`, SPE-71 done) |
| T-022a | Content Download — HIPAA Compliance Checklist | Landing page form (Piece 1: `/healthcare-advertising-ohio`) | Contact downloads HIPAA compliance checklist (gated asset from Q2 SEO Piece 1) | Score +25; CRM contact created; confirmation email; enroll in HC-1 Cold/Warm Track based on composite score | Auto, Mailer | HC-1 | Planned (Q2 2026 — pending Piece 1 publish, April 2026) |
| T-022b | Content Download — Geo-Fencing ROI Calculator | Landing page form (Piece 3: `/geo-fencing-columbus-ohio`) | Contact downloads geo-fencing ROI calculator (gated asset from Q2 SEO Piece 3) | Score +25; CRM contact created; confirmation email; enroll in HC-1 Cold/Warm Track based on composite score | Auto, Mailer | HC-1 | Planned (Q2 2026 — pending Piece 3 publish, June 2026) |

---

## 3. Geo-Fence Triggers

| ID | Trigger Name | Source | Condition | Action(s) | Owner | Segment | Status |
|---|---|---|---|---|---|---|---|
| T-030 | Competitor Clinic Geo-Fence | DSP geo-fence campaign | Device captured in competitor medical facility geo-fence zone | Score +22; add to HC-1 watchlist; serve awareness ad (Stage 1) | Addy, Auto, Signal | HC-1 | Planned |
| T-031 | Medical Conference Geo-Fence | DSP geo-fence campaign | Device captured at HIMSS, MGMA, or OHA conference | Score +28; serve warm-track ad; if contact in CRM → upgrade track | Addy, Auto, Signal | HC-1, HC-2 | Planned |
| T-032 | Political Event Geo-Fence | DSP geo-fence campaign | Device captured at Ohio campaign event, political fundraiser, or party meeting | Score +25; add to POL-1 watchlist; serve political ad creative | Addy, Auto, Signal | POL-1 | Planned |
| T-033 | Competitor Agency Event Geo-Fence | DSP geo-fence campaign | Device captured at event hosted by The Media Captain, OuterBox, WebFX (Columbus office confirmed 2026-03-27), or comparable Ohio agency | Score +20; serve competitive displacement ad | Addy, Auto, Signal | HC-1, B2B | Planned |
| T-034 | Trade Show Geo-Fence | DSP geo-fence campaign | Device captured at SaaStr, HubSpot INBOUND, or Midwest B2B conference | Score +20; add to B2B watchlist | Addy, Auto, Signal | B2B | Planned |
| T-035 | Early Voting / GOTV Geo-Fence | DSP geo-fence campaign | Device in high-propensity precinct during active GOTV window | Score +18; update voter contact pool for POL-1 | Addy, Signal | POL-1 | Planned |

---

## 4. CRM Stage Triggers

| ID | Trigger Name | Source | Condition | Action(s) | Owner | Segment | Status |
|---|---|---|---|---|---|---|---|
| T-040 | Enrollment — Cold Track | CRM automation rule | Contact enrolled, score 10–34 | Start nurture Touch 1; soft CTA; standard cadence | Auto, Mailer | HC-1 | Planned |
| T-041 | Enrollment — Warm Track | CRM automation rule | Contact enrolled, score 35–69 (Healthcare: 30–54) | Start nurture Touch 1; primary CTA (Calendly); standard cadence | Auto, Mailer | HC-1 | Planned |
| T-042 | Enrollment — Hot Track | CRM automation rule | Contact enrolled, score ≥ 70 (Healthcare override: ≥ 55) OR single signal ≥ 35 | Skip to Touch 3; Scout alert immediately | Auto, Scout | HC-1 | Planned |
| T-043 | Stage → MQL Entry | CRM stage transition | Lead Score ≥ 35 (Healthcare: ≥ 30) AND not existing client | Enroll in HC-1 nurture workflow; Scout task: "New MQL — review signal context and initiate outreach"; Addy activates awareness ad targeting | Auto, Scout, Addy, Mailer | HC-1 | Planned |
| T-044 | Stage → SQL Entry | CRM stage transition | Reply to any outreach OR click on primary CTA OR Scout confirms firmographic qualification | Pause nurture sequence; Scout task: "Qualify and schedule discovery call within 5 business days"; apply score +35 if reply event | Auto, Scout | HC-1 | Planned |
| T-045 | Stage → High Interest | CRM stage transition | CRM stage set to `High Interest` | Scout task created: call within 48h | Scout | HC-1 | Planned |
| T-046 | Stage → Replied — Active | CRM stage transition | CRM stage set to `Replied — Active` | Pause automation; Scout task: respond within 24h; Andy Slack alert | Auto, Scout | HC-1 | Planned |
| T-047 | Stage → No-Show — Rebook | CRM stage transition | CRM stage set to `No-Show — Rebook Pending` | Scout task: phone follow-up within 24h | Scout | HC-1 | Planned |
| T-048 | Stage → Sequence Complete | CRM stage transition | T5 sent, no engagement → `Sequence Complete — Unresponsive` | Move to 90-day signal watchlist; no active outreach | Auto, Signal | HC-1 | Planned |
| T-049 | Stage → Re-engaged | CRM stage transition | Reply received after T5 breakup email | Re-enroll in Warm Track at Touch 1; Scout alert | Auto, Scout | HC-1 | Planned |
| T-049b | Personalization Field Missing | CRM data check | At-send check: required field (First Name, Practice Name, City, Specialty) is blank | Hold touch; create Scout task: "Populate [field] for [contact] before T[N] send" | Auto, Scout | HC-1 | Planned |

---

## 5. Sequence Event Triggers

| ID | Trigger Name | Source | Condition | Action(s) | Owner | Segment | Status |
|---|---|---|---|---|---|---|---|
| T-050 | Email Open — No Click | Email platform | Touch N opened, no link click | Score +5; continue standard cadence | Auto | HC-1 | Planned |
| T-051 | Email Click — Any Link | Email platform | Any link in Touch N is clicked | Score +15; upgrade to Warm CTA; accelerate next touch | Auto | HC-1 | Planned |
| T-052 | Email Reply — Any | Email platform | Contact replies to any touch email | Score +35; Hot escalation protocol (pause sequence; Scout alert; Andy Slack notification) | Auto, Scout | HC-1 | Planned |
| T-053 | Breakup Email Reply | Email platform | Contact replies to Touch 5 breakup email | Score +35; CRM → `Re-engaged`; re-enroll in Warm Track | Auto, Scout | HC-1 | Planned |
| T-054 | Hard Bounce | Email platform | Email address hard bounces | Remove email; CRM flag `Hard Bounce`; shift to LinkedIn-only track | Auto | HC-1 | Planned |
| T-055 | LinkedIn Connection Accepted | LinkedIn (manual) | Touch 4 connection request accepted | Score +10; send T4 follow-up message within 24h; continue cadence | Scout | HC-1 | Manual |
| T-056 | LinkedIn Connection Not Accepted | LinkedIn (manual) | T4 connection not accepted after 4 days | Score -5; continue to T5 on schedule | Scout | HC-1 | Manual |
| T-057 | LinkedIn Reply | LinkedIn (manual) | Contact replies to T4 LinkedIn message | Score +20; Scout alert; Scout personal DM follow-up | Scout | HC-1 | Manual |
| T-058 | Warm Track Upgrade (Mid-Sequence) | Internal scoring | Score crosses 35 during active sequence | Upgrade CTA on next scheduled touch to primary (Calendly) | Auto | HC-1 | Planned |

---

## 6. Calendar / Meeting Triggers

| ID | Trigger Name | Source | Condition | Action(s) | Owner | Segment | Status |
|---|---|---|---|---|---|---|---|
| T-060 | Calendly Booking (Any) | Calendly webhook | Contact books any meeting via Calendly embed | Score +50; CRM → `Meeting Scheduled`; pause nurture sequence; fire pre-meeting sequence; Scout + Andy alert | Auto, Mailer | HC-1 | Planned |
| T-061 | Pre-Meeting Confirmation | Mailer / automation | Immediate post-booking | Send confirmation email (personalized; no homework required copy) | Mailer, Auto | HC-1 | Planned |
| T-062 | Pre-Call Brief | Mailer / automation | 1 day before scheduled call | Send pre-call brief email (1-3 agenda items + 15 min / no slides framing) | Mailer, Auto | HC-1 | Planned |
| T-063 | No-Show Detection | Calendly + CRM | Call time passed; no "attended" flag in 2 hours | Send no-show re-book email; CRM → `No-Show — Rebook Pending`; Scout task: phone follow-up within 24h | Auto, Mailer, Scout | HC-1 | Planned |
| T-064 | No-Show Re-Enrollment | CRM | No rebook after 7 days from no-show | Re-enter Hot Escalation stage (Stage 5a) with no-show context note for Scout | Auto, Scout | HC-1 | Planned |

---

## 7. Suppression / Exclusion Triggers

| ID | Trigger Name | Source | Condition | Action(s) | Owner | Segment | Status |
|---|---|---|---|---|---|---|---|
| T-070 | Unsubscribe | Email platform | Contact clicks unsubscribe link | Hard suppress immediately; CRM → `Opted Out`; end all workflows permanently | Auto | All | Planned |
| T-071 | Existing Client Exclusion | CRM | CRM pipeline stage = any active client stage at enrollment check | Block enrollment; do not contact | Auto | All | Planned |
| T-072 | 90-Day Re-Enrollment Lockout | CRM | Prior sequence completed within 90 days; no new signal ≥ 20 | Block re-enrollment until 90-day window expires or new signal fires | Auto | HC-1 | Planned |
| T-073 | CCPA California Exclusion | CRM contact flag | Contact flagged as California resident without explicit consent | Block from automated enrollment | Auto | All | Planned |
| T-074 | HC-2 Routing Exclusion | Contact type check | Enrolled contact is Hospital/Health System VP or CMO | Reroute to HC-2 workflow (not built); do not run HC-1 sequence | Auto | HC-2 | Planned |

---

## 8. Re-Enrollment Triggers

| ID | Trigger Name | Source | Condition | Action(s) | Owner | Segment | Status |
|---|---|---|---|---|---|---|---|
| T-080 | Signal-Triggered Re-Enrollment | Signal feed | Account in `Cold Archive` or signal watch; new signal ≥ 20 fires within 90 days | Re-enroll in Warm Track; start at Touch 1 with primary CTA | Auto, Signal | HC-1 | Planned |
| T-081 | Hot Signal Re-Entry | Signal feed | Account in `Sequence Complete` or `Cold Archive`; single signal ≥ 35 fires | Hot override: re-enroll directly at Touch 3; Scout alert | Auto, Signal, Scout | HC-1 | Planned |

---

## 9. Post-Call / Pipeline Triggers

| ID | Trigger Name | Source | Condition | Action(s) | Owner | Segment | Status |
|---|---|---|---|---|---|---|---|
| T-090 | Post-Call Follow-Up Reminder | CRM | CRM stage = `Call Completed — Qualified`; no update for 3 days | Auto-create Scout task: "Follow up on [Contact] discovery call — proposal or next steps needed" | Auto, Scout | HC-1 | Planned |
| T-091 | Proposal Stale — 14 Days | CRM | CRM stage = `Proposal / Evaluation`; no activity for 14 days | Auto-create Scout task: "Re-engage [Contact] — proposal stale" | Auto, Scout | HC-1 | Planned |
| T-091b | Proposal Stale — 21 Days (At Risk) | CRM | CRM stage = `Proposal / Evaluation`; no activity for 21 days | Auto-create Scout task: "Consider adjusting scope or timeline — deal at risk" | Auto, Scout | HC-1 | Planned |
| T-091c | Proposal Dead — 30 Days | CRM | CRM stage = `Proposal / Evaluation`; no activity for 30 days | Prompt: "Move to Closed Lost or Re-engage 90 days" — Andy decision required; create task | Auto, Scout | HC-1 | Planned |
| T-092 | Closed Won — Client Onboard | CRM | CRM stage → `Closed Won` | Remove from all marketing automation; notify execution agents (vertical, budget, start date); Scout onboarding task: "Confirm integration setup and kickoff call date"; update company record: `Client Status = Active` | Auto, Scout | All | Planned |
| T-093 | Closed Lost — Signal Watch | CRM | CRM stage → `Closed Lost`; Loss Reason = `Timing` or `No Budget` | Move to 180-day signal watchlist; suppress from active sequences; if Hot signal fires within 180 days → auto-create Scout re-engagement task | Auto, Signal, Scout | All | Planned |

---

## Trigger Coverage Summary

| Category | Total Triggers | Live | Planned | Manual |
|---|---|---|---|---|
| Intent / Signal | 10 | 0 | 10 | 0 |
| Behavioral / Engagement | 12 | 0 | 11 | 1 |
| Geo-Fence | 6 | 0 | 6 | 0 |
| CRM Stage | 11 | 0 | 11 | 0 |
| Sequence Events | 9 | 0 | 7 | 2 |
| Calendar / Meeting | 5 | 0 | 5 | 0 |
| Suppression / Exclusion | 5 | 0 | 5 | 0 |
| Re-Enrollment | 2 | 0 | 2 | 0 |
| Post-Call / Pipeline | 7 | 0 | 7 | 0 |
| **Total** | **67** | **0** | **64** | **3** |

**Current state:** All triggers are in planned status pending HubSpot CRM configuration and integration setup. 3 triggers (LinkedIn T4 outreach + LinkedIn reply) remain manual until LinkedIn automation is available.

**v1 → v1.1 changes (2026-03-27):** Added MQL/SQL pipeline stage entry triggers (T-043, T-044); added healthcare vertical threshold overrides to T-041/T-042; added 21-day and 30-day proposal stale alerts (T-091b, T-091c); expanded Closed Won (T-092) and Closed Lost (T-093) automation per `sales-enablement-v1.md`.

**v1.1 → v1.2 changes (2026-03-27):** T-033 updated to explicitly name WebFX as a geo-fence target following confirmed active Columbus OH office (see competitive-intel.md, SPE-64). ADM geo-fencing moat confirmed intact — OuterBox acquisition did NOT include geo-fencing capability.

**v1.2 → v1.3 changes (2026-03-27):** Added 4 new triggers from Q2 2026 SEO content plan (`seo-columbus-content-plan-Q2-2026.md`): T-028 (SEO landing page vertical arrival), T-029 (audit CTA high-intent submission — Hot Track), T-022a (HIPAA checklist download), T-022b (geo-fencing ROI calculator download). All 4 are Planned pending Q2 landing page and content launch (April–June 2026).

**v1.3 → v1.4 changes (2026-03-27):** Added HIPAA BAA gate to Governance section — no email sequences may activate until HubSpot BAA is confirmed by Andy Walton + Link. T-029 status updated to reflect email action gate. Surfaced by Mailer agent review of T-029 co-ownership scope (SPE-68).

**v1.4 → v1.5 changes (2026-03-27):** T-029 status updated from `Planned` to `Activation Ready` — SPE-71 done (Scout confirmed 24h response process; full protocol at `docs/outbound/t029-inbound-audit-response-protocol-v1.md`). SPE-72 cancelled. Remaining gates: SPE-69 (Link HubSpot form wiring) + SPE-73 (Andy HubSpot BAA confirmation). T-029 owner updated to Auto + Scout (Mailer removed — Scout handles acknowledgment email per protocol doc).

**v1.5 → v1.6 changes (2026-03-27):** T-028 segment decision resolved for `/programmatic-advertising-agency-columbus` — formally assigned to `ALL` (Addy retargeting only; no nurture enrollment). Rationale: page targets broad commercial buyers; no B2B segment workflow exists yet. Decision: when B2B segment workflow is scoped, re-point this page. Closes open item in integrations.md Dependencies table.

**Path to live:** Link agent to configure HubSpot integrations per `Integration Requirements` in funnel-architecture-hc1-v1.md. Once CRM + email platform + Calendly are live, triggers T-040 through T-063 can activate first (core nurture flow). Signal-triggered enrollment (T-001 through T-010) activates when Signal agent's weekly feed is connected.

---

## Governance

- **Andy Walton approval required** before any trigger activates outbound contact (sequences, Scout tasks, alerts)
- **HIPAA BAA gate:** No email sequence (T-022, T-022a, T-022b, T-029, T-040 through T-063) may activate until Andy Walton confirms HubSpot HIPAA BAA status. This is a hard compliance gate — the email platform must have a signed BAA in place before any healthcare contact data flows through it. Confirmation required from Link + Andy before Mailer sequences go live.
- **HIPAA:** No PHI in any trigger condition or action payload. Healthcare triggers use only firmographic and behavioral data
- **Trigger version control:** Any changes to trigger conditions or actions must be logged here with version date and reason

---

_v1.1 — Updated by Auto (Marketing Automation Agent) · 2026-03-27_
_Changes: MQL/SQL pipeline stage triggers added; healthcare threshold overrides documented; proposal stale alert cadence expanded; Closed Won/Lost automation updated per sales-enablement-v1.md_

_v1.2 — Updated by Auto (Marketing Automation Agent) · 2026-03-27_
_Changes: T-033 updated — WebFX explicitly named as Columbus geo-fence target following confirmed active Columbus OH office (20 S 3rd St). Competitive threat elevated to Critical per competitive-intel.md update (SPE-64). ADM geo-fencing moat confirmed intact — OuterBox acquisition did NOT include geo-fencing capability._

_v1.3 — Updated by Auto (Marketing Automation Agent) · 2026-03-27_
_Changes: Added T-028 (SEO vertical landing page arrival), T-029 (audit CTA submission — Hot Track), T-022a (HIPAA compliance checklist download), T-022b (geo-fencing ROI calculator download). Sourced from seo-columbus-content-plan-Q2-2026.md. 67 total triggers (64 Planned, 3 Manual)._

_v1.4 — Updated by Auto (Marketing Automation Agent) · 2026-03-27_
_Changes: HIPAA BAA gate added to Governance. T-029 email action flagged as gated on HubSpot BAA confirmation. Compliance dependency surfaced by Mailer (SPE-68)._

_v1.5 — Updated by Auto (Marketing Automation Agent) · 2026-03-27_
_Changes: T-029 flipped to Activation Ready. SPE-71 done — Scout response protocol complete (`docs/outbound/t029-inbound-audit-response-protocol-v1.md`). SPE-72 cancelled. T-029 owner updated to Auto + Scout. Remaining gates: SPE-69 (Link) + SPE-73 (Andy BAA)._

_v1.6 — Updated by Auto (Marketing Automation Agent) · 2026-03-27_
_Changes: T-028 segment decision for `/programmatic-advertising-agency-columbus` — formally `ALL` (Addy retargeting only; no nurture enrollment until B2B segment workflow exists). Closes open decision item in integrations.md._
_Companion docs: nurture-workflow-hc1-v1.md · funnel-architecture-hc1-v1.md · sales-enablement-v1.md · competitive-intel.md · seo-columbus-content-plan-Q2-2026.md · battle-card-webfx-v2.md · battle-card-outerbox-v2.md_
_Consumer agents: Scout, Addy, Mailer, Signal, Link, Page_
