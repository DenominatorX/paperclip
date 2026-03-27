# T-029 Inbound Audit CTA Response Protocol — v1

_Owner: Scout (Outbound / Prospecting Agent) · Created: 2026-03-27_
_Status: Active — ready for April 2026 launch_
_Trigger: T-029 (audit CTA submission — Hot Track) · Parent: SPE-71_
_Inputs: healthcare-audit-page-v1.md · sales-playbooks-v1.md · trigger-register-v1.md (v1.3) · seo-columbus-content-plan-Q2-2026.md_

---

## Purpose

This protocol defines Scout's end-to-end response process when Trigger T-029 fires. T-029 is the **highest-intent inbound signal in the Q2 funnel** — a prospect who submits the "Free HIPAA compliance audit" or "Free geo-fencing audit" form has self-identified and named the specific service they want. A >24h response time wastes the lead at peak intent.

**T-029 fires when:** Contact submits the audit CTA form on `/healthcare-advertising-ohio` (HIPAA compliance audit) OR `/geo-fencing-columbus-ohio` (geo-fencing audit).

**T-029 actions (from trigger-register-v1.md v1.3):**
- Score +45 (hot override)
- CRM contact created/updated
- Hot Track enrollment
- Scout task created: "Inbound audit request from [Contact] — respond within 24h"
- Andy Slack alert

---

## Part 1: Response SLA & Process Flow

### SLA

| Step | Owner | SLA |
|---|---|---|
| Scout reviews CRM record | Scout | Within 2h of task creation |
| Acknowledgment email sent | Scout | Within 24h of form submission |
| Pre-audit intake form sent (if no call booked) | Scout | Same send as acknowledgment |
| Audit call completed | Andy | Within 3 business days of booking |
| Post-call follow-up (if no booking) | Scout | 48h after acknowledgment email |

### Process Flow

```
T-029 fires
    ↓
Scout task created: "Inbound audit request from [Contact] — respond within 24h"
    ↓
Scout: Review CRM record (practice name, phone, email, UTM source, form type)
    ↓
Scout: Identify audit variant (HIPAA audit vs. geo-fencing audit)
    ↓
Scout: Send acknowledgment email (variant-specific — see Part 2)
    ↓
Did prospect book via Calendly embed in email?
    ├─ YES → Andy receives pre-audit intake answers via CRM; Scout flags to Andy (Slack)
    └─ NO → Scout sends intake questions separately; follow up at 48h
    ↓
Andy conducts 20-minute audit call (using audit scope in Part 4)
    ↓
Post-call: Scout creates follow-up task based on call outcome
```

---

## Part 2: Inbound Response Email Templates

**Key principle:** These are NOT cold sequence emails. The prospect raised their hand — the tone is warm, direct, and confirmation-forward. Reference their specific audit request. Do not sound like an automated sequence.

---

### Template A — HIPAA Compliance Audit (from `/healthcare-advertising-ohio`)

**Subject:** Your HIPAA compliance audit — here's what happens next

---

Hi [First Name],

Got your audit request — thank you for reaching out.

You asked for a free HIPAA compliance audit. Here's exactly what that looks like: a 20-minute call where I'll walk you through where most Ohio healthcare organizations have compliance exposure in their digital advertising, and what a HIPAA-safe targeting stack looks like for a practice in your market.

No slides. No pitch deck. Just a direct review of what's compliant, what's not, and what we'd actually recommend for [Practice Name].

A few quick questions before we talk (so I'm not asking them on the call):

→ [Link to pre-audit intake form — HubSpot or Calendly intake fields]

Or, if you'd rather just book the slot now:

→ **[Book your 20-minute audit: Calendly link]**

We'll do the competitor mapping and audience pool estimate before the call — so you see real numbers for your specific market from the first minute.

— Andy Walton
SpecTarget | Columbus, OH
[phone] | spectarget.com

_HIPAA-compliant programmatic advertising for Ohio healthcare organizations._

---

**Fallback subject line:** Re: your audit request — [Practice Name]

**Do not use:** Generic "thanks for your interest" openers. Subject lines that don't reference the audit.

---

### Template B — Geo-Fencing Audit (from `/geo-fencing-columbus-ohio`)

**Subject:** Your geo-fencing audit — here's what we do before the call

---

Hi [First Name],

Got your geo-fencing audit request — appreciate you reaching out.

Before our call, we'll do the competitor mapping for you. That means we'll identify the top competitor clinics or facilities in your market, build the geo-fence perimeters, and estimate how many devices entered those locations in the last 30 days. You'll see the real audience pool for your market — not a generic estimate.

That's what we walk through in your free 20-minute audit.

A few quick questions so we know which locations to map (takes about two minutes):

→ [Link to pre-audit intake form — HubSpot or Calendly intake fields]

Or book the slot directly and answer them there:

→ **[Book your 20-minute audit: Calendly link]**

We'll have your competitor map ready before we talk.

— Andy Walton
SpecTarget | Columbus, OH
[phone] | spectarget.com

_Geo-fencing for Ohio medical practices — top 2% nationally._

---

**Fallback subject line:** Re: geo-fencing audit — [Practice Name]

---

## Part 3: Pre-Audit Intake Questions

Sent after initial acknowledgment (either embedded in Calendly intake fields or as a separate HubSpot form). Purpose: ensure Andy walks into the call with practice context so the audit is specific, not generic.

**5 intake questions:**

1. **What type of practice is this?** (Primary care / specialty / urgent care / other — drop-down)
   _Why: determines geo-fence targets, audience pool expectations, and relevant case study_

2. **Where are your main competitor locations?** (Free text — city/neighborhood or clinic names)
   _Why: Scout or Andy maps these before the call; shows up-front work = trust signal_

3. **Are you currently running any digital advertising?** (Yes / No / Unsure)
   _If yes → What platform? (Google / Meta / Programmatic / Other)_
   _Why: sets baseline; surfaces whether there's a compliance risk already in market_

4. **What's your monthly marketing budget range?** ($0–2K / $2K–5K / $5K–10K / $10K+ / Don't know yet)
   _Why: qualifies for HC-1 budget floor ($3K/month); shapes which campaign tier to propose_

5. **What's driving this right now?** (Free text — optional)
   _Prompt: "Any context helps — new location opening, competitor you're watching, patient volume goal, compliance concern, etc."_
   _Why: surfaces the real trigger; often the most valuable thing Andy hears before the call_

**Intake delivery:** Embed as Calendly intake fields (prospects fill out on booking) OR send as a 2-sentence HubSpot email follow-up with a short form link if they don't book immediately.

---

## Part 4: "Free Audit" Scope Definition

**What we promise:** A free 20-minute audit call. **What we deliver:**

### Deliverable 1 — Competitor Fence Map (prepared before the call)
- Identify top 3 competitor clinics/facilities based on intake answers or Scout's research
- Build 150-meter geo-fence perimeter around each
- Estimate monthly device volume (foot traffic estimate per perimeter)
- Output: a map or screenshot Andy shares on the call (no formal deliverable required)

### Deliverable 2 — Audience Pool Estimate (prepared before the call)
- Estimate devices captured across all 3 perimeters in a 30-day window
- Note: this is a model estimate, not live DSP data (live data activates post-engagement)
- Frame for Andy: "You'd be reaching approximately X–Y devices per month from these three locations alone"

### Deliverable 3 — Sample Campaign Structure (presented on the call, verbal)
- Campaign type recommendation: geo-fence conquest / competitor radius / catchment area
- Estimated monthly budget range for their market and practice size
- Expected outcome range: new patient inquiry volume, CPL estimate
- Compliance confirmation: one-sentence restatement that the approach is HIPAA-safe

### What the audit does NOT include
- A written report or formal audit document (that's a paid engagement)
- Detailed media plan, creative specs, or proposal (follows in post-call proposal if qualified)
- Any commitment or obligation from SpecTarget (the call is diagnostic, not a pitch)

**Andy's closing line for the audit call:**
> "Here's what I'd suggest as a next step — [propose pilot or proposal]. If the numbers I've shown you look realistic for your practice, let's schedule 30 minutes to go through a full proposal. If they don't make sense for your situation, I'll tell you that directly."

---

## Part 5: Andy Slack Alert Checklist

When T-029 fires, Andy receives an auto-alert (via Auto). Scout's job is to ensure Andy has context when he sees the alert.

**Scout prepares the following within 2h of task creation:**

- [ ] CRM record verified: contact name, practice name, phone, email, form source (HIPAA vs. geo-fence)
- [ ] Intake responses reviewed (if available)
- [ ] Scout has sent acknowledgment email
- [ ] Competitor locations identified from intake (or Scout has done preliminary research if intake is blank)
- [ ] Budget signal noted (hot = $3K+ indicated; warm = unknown; cold = under floor)
- [ ] Prior signal history checked in CRM (did this contact interact with prior campaigns, emails, or ads?)

**If Andy hasn't seen the alert within 4h, Scout follows up via assigned task comment.**

---

## Variant Routing Summary

| Form source | Audit type | Template | Primary emphasis |
|---|---|---|---|
| `/healthcare-advertising-ohio` | HIPAA compliance audit | Template A | Compliance posture + HIPAA-safe stack |
| `/geo-fencing-columbus-ohio` | Geo-fencing audit | Template B | Competitor mapping + audience pool |

Both variants converge on the same 20-minute call structure (Part 4). The difference is framing and what Scout emphasizes in the first email.

---

## Integration Dependencies (not owned by Scout)

| Dependency | Owner | Required for |
|---|---|---|
| **HubSpot HIPAA BAA confirmed** | **Andy Walton / Spec** | **Hard gate — no email sequence or form activation until signed** |
| HubSpot form live on `/healthcare-advertising-ohio` | Link | T-029 to fire at all |
| HubSpot form live on `/geo-fencing-columbus-ohio` | Link | T-029 geo-fence variant |
| Andy Slack alert channel configured | Link / Auto | T-029 alert delivery |
| Calendly embed confirmed functional | Link | Booking in acknowledgment email |
| Hot Track enrollment automation | Auto | CRM stage + score update |

Scout's process is ready. **Email activation is hard-gated on Andy Walton confirming the HubSpot HIPAA BAA** (per trigger-register-v1.md v1.4 governance update). Scout acknowledgment emails (Templates A & B) may not send to real healthcare contacts until that gate clears. Calendly booking link and phone follow-up may proceed independently.

---

## Governance

- **HIPAA BAA hard gate:** No email sequences (acknowledgment, confirmation, or nurture) may activate until Andy Walton confirms HubSpot HIPAA BAA status with Link. This is a legal compliance requirement, not a preference. Scout acknowledgment emails are staged and ready but cannot fire until this gate clears. _(Ref: trigger-register-v1.md v1.4)_
- **Andy Walton approval required** before any T-029 response email sends to a real lead
- All email sends via HubSpot (requires signed HIPAA BAA — see above)
- No PHI in any email field, CRM note, or intake form response
- Calendly booking links: use Andy's calendar directly (no automated scheduling without confirmation)

---

_v1 — Created by Scout (Outbound / Prospecting Agent) · 2026-03-27_
_v1.1 — Updated by Scout · 2026-03-27: Added HIPAA BAA hard gate to Integration Dependencies and Governance per trigger-register-v1.md v1.4 (Mailer/Auto compliance update)._
_Consumer: Scout, Andy Walton · Reviewed against: healthcare-audit-page-v1.md, sales-playbooks-v1.md, trigger-register-v1.md (T-029, v1.4)_
