# SpecTarget Sales Enablement System — v1

_Owner: Sales (Sales Enablement Agent) · Produced: 2026-03-26_
_Status: Active — v1 initial framework_
_Inputs: signal-scoring-system-v1.md · master-icp-Q1-2026.md · nurture-workflow-hc1-v1.md · platform-integrations-map-v1.md · competitive-landscape-Q1-2026.md_

---

## Overview

This document is the sales enablement foundation for SpecTarget. It equips Andy Walton's team to identify high-value prospects, qualify and advance them through the pipeline, and close against any competitor in any vertical.

**Three sections:**
1. **Lead Scoring Model** — how signal data translates into prioritized outreach decisions in HubSpot
2. **HubSpot CRM Workflow Design** — pipeline stages, entry/exit criteria, automated task triggers, SLA rules
3. **HC-1 Sales Playbook** — talk track, objection handling, and qualification script for the Medical Practice Administrator persona

**Design principle:** The system hands Andy high-confidence opportunities at the right moment. Automation handles timing and scoring; Andy handles every conversation.

---

## Part 1: Lead Scoring Model

### 1.1 Overview

SpecTarget's lead scoring model converts raw signal data into a prioritized action queue for Scout (outbound) and Andy (personal follow-up). Scores are composite, recency-weighted, and vertically adjusted. The model outputs three usable tiers: **Hot**, **Warm**, and **Cold**.

**Primary input:** `docs/strategy/signal-scoring-system-v1.md` (signal taxonomy and base scores)
**Output delivery:** Weekly Hot Lead Feed to Scout and Addy (every Monday 9am ET)
**CRM home:** HubSpot contact/company records — `Lead Score` property (numeric) + `Score Tier` property (Hot/Warm/Cold)

---

### 1.2 Score Calculation

```
Lead Score = Σ(Base Score × Recency Multiplier × Vertical Weight)
```

**Signal base scores by category:**

| Category | Top Signals | Base Score |
|---|---|---|
| **A — Third-Party Intent** | Bombora topic surge (programmatic/HIPAA keywords) | 25 |
| | G2 competitor profile views | 20 |
| | Search intent — HIPAA advertising / geo-fencing vendor | 18–20 |
| **B — Behavioral (First-Party)** | Pricing page visit | 30 |
| | Email reply (any) | 35 |
| | Content download (gated) | 25 |
| | Webinar attendance (live) | 30 |
| | Calendly booking | +50 (stage trigger) |
| **C — Geo-Fence Triggers** | Medical conference attendance (HIMSS, MGMA, OHA) | 28 |
| | Competitor clinic / facility visit | 22 |
| | Trade show attendance (B2B) | 20 |
| **D — Political Signals** | FEC filing activity — new committee | 35 |
| | Ohio SOS campaign registration | 30 |
| | Campaign media consultant engagement | 32 |
| **E — Healthcare Lifecycle** | Health system RFP activity | 30 |
| | Healthcare job posting — marketing director | 20 |
| | IP targeting hit — physician office | 22 |

**Recency multiplier (signal age decay):**

| Signal Age | Multiplier |
|---|---|
| 0–7 days | 1.0× |
| 8–14 days | 0.8× |
| 15–30 days | 0.6× |
| 31–60 days | 0.35× |
| 60+ days | 0.1× (signal effectively cold) |

**Vertical weight:**

| Vertical | Weight |
|---|---|
| Healthcare (priority) | 1.2× |
| Political (cycle-active) | 1.15× |
| B2B SaaS | 1.0× |
| DTC / Consumer | 0.9× |

---

### 1.3 Score Tiers and Actions

| Tier | Score | CRM Label | Action |
|---|---|---|---|
| **Hot** | 70–100+ | `Hot` | Scout outreach within 48h; Addy activates retargeting/prospecting |
| **Warm** | 35–69 | `Warm` | Scout adds to cadence; Addy serves awareness ads |
| **Cold** | 10–34 | `Cold` | Add to intent watchlist; awareness-only ads |
| **Unscored** | 0–9 | `Unscored` | No action; revisit if new signals appear |

**Hot override rule:** Any single signal with base score ≥ 35 (email reply, FEC filing, health system RFP, pricing page visit, Calendly booking) automatically classifies the account as **Hot** regardless of composite score. These indicate near-term buying behavior and trigger immediate Scout alert.

**Signal stacking bonus:** When 3+ signals from different categories fire on the same account within a 30-day window, apply **+15 to composite score**. Cross-category convergence is a strong purchase-intent indicator.

---

### 1.4 Vertical-Specific Activation Thresholds

Healthcare and political accounts have compressed activation thresholds — get in early.

| Vertical | Hot Activation Threshold | Rationale |
|---|---|---|
| Healthcare | 55+ (vs. standard 70) | Long sales cycles; early entry wins; competitors are absent |
| Political | 50+ | Compressed campaign windows; speed matters above all |
| B2B SaaS | 70 (standard) | Standard consideration timeline |
| DTC / Local | 70 (standard) | No urgency premium |

---

### 1.5 HubSpot Scoring Implementation

**Contact-level properties to configure in HubSpot:**

| Property | Type | Values | Auto-Updated |
|---|---|---|---|
| `Lead Score` | Number | 0–150+ | Yes (via workflow) |
| `Score Tier` | Dropdown | Hot / Warm / Cold / Unscored | Yes (via workflow) |
| `Last Signal Type` | Single-line text | e.g., "Bombora surge — HIPAA keywords" | Yes |
| `Last Signal Date` | Date | ISO date | Yes |
| `Vertical` | Dropdown | Healthcare / Political / B2B SaaS / DTC | Manual |
| `Signal Stack Count` | Number | Count of distinct categories in 30-day window | Yes |

**Company-level properties:**

| Property | Type | Purpose |
|---|---|---|
| `Account Score` | Number | Aggregate contact scores at company level |
| `Priority Segment` | Dropdown | HC-1 / HC-2 / HC-3 / POL-1 / POL-2 / LB-1 |
| `ICP Match` | Checkbox | Firmographic match to any ICP |
| `Competitor Used` | Single-line text | Current agency (populated from LinkedIn/ZoomInfo research) |

---

### 1.6 Weekly Hot Lead Feed

Every Monday at 9am ET, Signal agent produces the Hot Lead Feed. Sales team consumption:

- **Accounts 1–10:** Highest composite-score, most recent signals — work these first
- `recommended_action` field: outreach angle tied to the triggering signal (e.g., "Attended HIMSS 2026 — lead with HIPAA-compliant geo-fencing angle")
- `scout_outreach_flag: true` = cleared for active outreach; `false` = warm watch only
- `geo_fence_opportunities` = upcoming events for Addy to fence before Andy's team outreaches

---

## Part 2: HubSpot CRM Workflow Design

### 2.1 Pipeline Architecture

SpecTarget operates **one primary sales pipeline** in HubSpot with stage branching to reflect vertical differences in deal velocity and buyer behavior.

**Pipeline name:** SpecTarget Sales Pipeline

```
MQL → SQL → Discovery Scheduled → Proposal / Evaluation → Verbal Commit → Closed Won
                                                                              ↓
                                                                       Closed Lost
```

---

### 2.2 Stage Definitions

#### Stage 1: MQL (Marketing Qualified Lead)

**Definition:** Account has met minimum signal threshold and is eligible for outreach but has not yet engaged with SpecTarget directly.

| Criteria | Requirement |
|---|---|
| Entry | Lead Score ≥ 35 (Warm) OR any Hot override signal fires |
| Exit | Scout initiates contact (any channel) → moves to SQL |
| Vertical override | Healthcare MQL threshold: Score ≥ 30 (lower; early entry wins) |
| Responsible | Automation (signal-triggered enrollment) + Scout (manual list adds) |
| SLA | Scout must attempt first contact within 5 business days of MQL creation |

**Automated actions on entry:**
- Add to HC-1 nurture workflow (if HC-1 segment)
- Trigger Scout task: "New MQL — review signal context and initiate outreach"
- Addy: activate awareness ad targeting for company domain/IP

---

#### Stage 2: SQL (Sales Qualified Lead)

**Definition:** Account has been contacted AND has responded or engaged meaningfully (email reply, link click, LinkedIn connection accepted, or a confirmed identity via phone).

| Criteria | Requirement |
|---|---|
| Entry | Reply to any outreach; OR click on primary CTA; OR Scout confirms firmographic qualification via research |
| Exit | Discovery call booked → moves to Discovery Scheduled |
| Responsible | Scout (engagement tracking) + Andy (qualification judgment) |
| SLA | Personal follow-up within 24 hours of any reply |

**Qualification filters (before advancing to SQL):**
- Org type matches an ICP vertical (Healthcare, Political, B2B SaaS, Local Business)
- Decision-maker title confirmed (Practice Admin, VP Marketing, Campaign Manager, etc.)
- Revenue/budget range plausible for SpecTarget services ($2K+/mo)
- Not an existing client

**Automated actions on entry:**
- CRM stage update triggers Scout task: "Qualify and schedule discovery call within 5 business days"
- Score +35 (reply event) applied to contact
- Pause nurture automation sequence — Andy's team takes over cadence

---

#### Stage 3: Discovery Scheduled

**Definition:** A discovery call is booked via Calendly or direct scheduling.

| Criteria | Requirement |
|---|---|
| Entry | Calendly booking event OR Scout confirms calendar hold |
| Exit | Discovery call completed → Andy updates to Proposal or Closed Lost (no fit) |
| Responsible | Andy Walton |
| SLA | Pre-call brief sent 1 day before (auto, via nurture sequence) |

**Automated actions on entry:**
- Pre-meeting nurture sequence triggered (3 messages: confirmation, pre-call brief, no-show re-book)
- Score +50 applied to contact
- Andy Walton Slack alert: "Discovery call booked — [Contact] at [Practice/Org] — [date/time]"
- CRM task created: "Prep targeting overview for [Company] ahead of [date] call"

**Andy's pre-call prep checklist:**
- Pull company's market: who are their geo-fence targets in their city?
- Pull competitor intel: what local agency might they be using?
- Draft 1-page targeting overview for their vertical/location
- Note any signals that triggered their Hot classification (mention naturally in call)

---

#### Stage 4: Proposal / Evaluation

**Definition:** Discovery call completed, mutual interest confirmed. Proposal has been sent or is in active evaluation.

| Criteria | Requirement |
|---|---|
| Entry | Andy marks "Discovery Complete — Good Fit" OR sends a proposal document |
| Exit | Verbal commit (enter Stage 5) OR no response 14 days post-proposal (re-engagement task) |
| Responsible | Andy Walton |
| SLA | Proposal delivered within 5 business days of discovery call |

**Vertical SLAs (adjusted for deal velocity):**

| Vertical | Proposal SLA | Follow-Up Cadence |
|---|---|---|
| Healthcare | 5 business days | 7-day check-in post-proposal |
| Political | 48 hours | Daily touch during active campaign window |
| B2B SaaS | 5 business days | 7-day check-in |
| Local Business | 48 hours (verbal is often enough) | 3-day check-in |

**Deal velocity alerts (automated):**
- Proposal open 14 days with no activity → Task: "Re-engage [Contact] — proposal stale"
- Proposal open 21 days → Task: "Consider adjusting scope or timeline — deal at risk"
- No activity 30 days → Prompt: Move to `Closed Lost` or `Re-engage 90 days`

---

#### Stage 5: Verbal Commit

**Definition:** Prospect has verbally agreed to move forward. Contract/SOW in preparation.

| Criteria | Requirement |
|---|---|
| Entry | Andy logs verbal agreement in CRM |
| Exit | Contract signed → Closed Won; or prospect goes cold → Closed Lost |
| Responsible | Andy Walton |
| SLA | Contract delivered within 3 business days of verbal commit |

---

#### Stage 6: Closed Won

**Definition:** Contract signed. Client onboarding begins.

**Automated actions on close:**
- Notify relevant execution agents of new client (vertical, budget, start date)
- Create onboarding task for Scout: "Confirm integration setup and kickoff call date"
- Update company record: `Client Status = Active`

---

#### Stage 7: Closed Lost

**Definition:** Deal did not close. Reason logged.

**Required fields on Closed Lost:**
- `Loss Reason`: Price / Timing / Competitor Won / No Budget / No Response / Wrong Fit
- `Competitor Won` field: which competitor?
- `Re-engage Date`: if timing was the issue, set a 90-day re-engagement task

**Closed Lost nurture:** Accounts closed as "Timing" or "No Budget" re-enter the signal watchlist. If a new Hot signal fires within 180 days, auto-create a re-engagement task for Scout.

---

### 2.3 Automated Task Triggers Summary

| Event | Trigger | Task Created | Assignee | SLA |
|---|---|---|---|---|
| Lead Score ≥ 35 | MQL entry | "New MQL — initiate outreach" | Scout | 5 business days |
| Email reply received | SQL entry | "Reply received — respond within 24h" | Scout → Andy | 24 hours |
| Pricing page visit ≥ 2 min | Hot override | "Pricing page visit — hot signal — reach out" | Scout | 48 hours |
| Calendly booking | Discovery Scheduled | "Discovery call prep for [Company]" | Andy | Before call date |
| No-show on booked call | Stage hold | "No-show — rebook within 24h" | Scout | 24 hours |
| Proposal open 14 days, no activity | Proposal / Evaluation | "Re-engage [Contact] — proposal stale" | Andy | 3 days |
| Verbal commit | Verbal Commit | "Deliver contract within 3 business days" | Andy | 3 business days |
| Closed Won | Onboarding | "Confirm kickoff and integration setup" | Scout | 5 business days |
| Closed Lost (Timing) | 90-day hold | "Re-engage [Contact] at [Date]" | Scout | 90 days |

---

### 2.4 Deal Velocity SLAs by Vertical

| Vertical | MQL → SQL | SQL → Discovery | Discovery → Proposal | Proposal → Close | Typical Total Cycle |
|---|---|---|---|---|---|
| Healthcare (Practice Admin) | 7–14 days | 7–10 days | 5 days | 30–45 days | 60–90 days |
| Healthcare (Health System VP) | 14–21 days | 10–14 days | 7 days | 45–75 days | 90–120 days |
| Political (Campaign Manager) | 2–5 days | 2–3 days | 48 hours | 7–14 days | 14–30 days |
| Political (PAC Director) | 7–14 days | 7 days | 5 days | 14–30 days | 30–60 days |
| Local Business (SMB Owner) | 3–7 days | 3–5 days | 48 hours | 7–14 days | 14–30 days |

**Political sprint rule:** During the 90-day election window (August–November 2026), all Political-vertical SLAs compress by 50%. Daily deal velocity review required for any political account in Proposal / Evaluation or beyond.

---

### 2.5 Re-Engagement Workflows

**Healthcare accounts — 60-day nurture hold:**
- Accounts that complete the 5-touch HC-1 nurture sequence with no response enter a 60-day hold
- Any new signal ≥ 20 fires: auto-re-enroll in Warm Track (Touch 1, primary CTA)
- Account executive review at 60-day mark: should this account be dropped or given a manual call?

**Political accounts — cycle timing re-engagement:**
- Closed Lost (Timing) accounts from current cycle → re-engage at 90-day pre-election mark for next cycle
- FEC filing trigger: if a Closed Lost political account registers a new FEC committee, auto-create re-engagement task (immediate)

---

## Part 3: HC-1 Practice Admin Sales Playbook

_Segment: HC-1 — Medical Practice Administrator_
_Reference persona: `docs/strategy/master-icp-Q1-2026.md` — HC-1_

---

### 3.1 Persona Snapshot

**Who they are:** Office manager, practice administrator, or director of operations at an independent or small-group medical practice (primary care, cardiology, orthopedics, dermatology, urgent care) in Ohio.

**What keeps them up at night:**
- HIPAA exposure from digital advertising vendors who don't know what they're doing
- Competitor practices winning patients they used to get
- Ad spend that generates clicks but not patients
- Limited budget with no room for a 6-month vendor ramp-up

**What makes them buy:**
- A compliance-first pitch (lead with HIPAA, not with features)
- A peer referral from another practice admin
- Clear ROI math: "X new patients at $Y revenue each = Z per month"
- A Columbus/Ohio-local agency that knows their market

**Their decision mode:** Risk-averse, pragmatic, peer-driven. They've been burned before. Move them to "this vendor is safe and will prove it fast" — then convert.

---

### 3.2 Talk Track: Cold Outreach → Discovery → Proposal → Close

#### Phase 1: Cold Outreach (Touch 1–3)

**Opening hook options (match to what triggered their score):**

_If Bombora/intent signal triggered:_
> "I came across [Practice Name] while researching independent practices in [city] — you showed up on our radar because of research activity around HIPAA-compliant digital advertising. Figured it was worth a direct note."

_If competitor geo-fence triggered:_
> "We run geo-fence campaigns for healthcare clients in [city]. One of our campaigns recently captured device activity at [competitor clinic area] — which tells us patients in your market are actively moving around. Worth a quick conversation about what that looks like for [Practice Name]."

_If website visit triggered:_
> "You visited our site recently and looked at our healthcare services. Happy to be direct: we build HIPAA-compliant programmatic campaigns for independent practices in Ohio. Would it make sense to see what that looks like for [specialty/city]?"

**Subject lines that perform (per HC-1 nurture doc):**
- "Your next agency better know HIPAA"
- "Marketing to patients without touching their data"
- "The math on 20 new patients a month"
- "[Competitor clinic down the street] — here's what we do"

**Cold CTA (Warm/unscored):** Soft — "Reply and I'll send the HIPAA one-pager"
**Warm CTA:** Primary — "Book 15 minutes: [Calendly link]"

---

#### Phase 2: Discovery Call (15–30 minutes)

**Goal:** Qualify, build trust, surface the real pain point, and make HIPAA safe harbor feel solved.

**Opening (first 2 minutes):**
> "Before I tell you anything about us — tell me what's going on at [Practice Name] right now. Are you running any digital advertising? What's working, what isn't?"

**Discovery questions:**

_Qualifying the pain:_
- "How are you currently acquiring new patients — are you running any paid digital?"
- "Have you worked with a digital marketing agency before? What happened?"
- "Do you have compliance or HIPAA concerns when it comes to digital advertising?"
- "How do you measure success right now — are you tracking new patient volume month over month?"

_Qualifying budget/authority:_
- "Who's involved in this kind of decision — is it just you, or does the physician owner weigh in?"
- "Do you have a monthly marketing budget set, or is this exploratory?"
- "Are you comparing us to other agencies or is this a fresh evaluation?"

_Surfacing the trigger:_
- "What made you want to look at this now? Budget review period? A competitor you've noticed?"
- "Have you seen [competitor practice] doing any kind of advertising you've noticed?"

**Pivot to SpecTarget (after 10 minutes of listening):**
> "Here's what I'm hearing: you need more new patients, you're worried about HIPAA compliance in how you advertise, and you've probably had a vendor before who didn't get healthcare. Does that sound right?"

**The HIPAA proof statement (deliver this every call):**
> "The way we run healthcare programmatic: no patient data, no health condition tracking. We geo-fence competitor locations, medical conferences, and high-intent neighborhoods — and serve your ads to people who physically visited those places. It's location-based, not patient-data-based. That's what makes it HIPAA-compliant. We'll never run something we can't put in front of your compliance team."

**The ROI bridge:**
> "If your average new patient generates $500 to $1,000 in annual revenue, and we can drive 15–25 new patients a month through targeted programmatic — the math works fast. Most of our healthcare clients are at $3,000–$10,000/month in media spend. Want to see what a 60-day pilot would look like for [Practice Name]?"

**Closing the discovery call:**
> "I'm going to put together a 1-page targeting overview showing what a campaign in [city/zip] would look like — competitor locations we'd fence, event targets, estimated reach. Can I get that to you in 48 hours and then we can go from there?"

---

#### Phase 3: Proposal

**Proposal structure (1–2 pages max — practice admins don't read decks):**

1. **The opportunity:** What SpecTarget observed in their market (competitor activity, geo-fence data points, signal context)
2. **The campaign:** Proposed 60-day pilot — channels, geo-fence targets, budget, expected reach
3. **HIPAA compliance confirmation:** One clear statement: "Everything in this proposal is HIPAA-compliant. No PHI, no patient data, location-based only."
4. **The math:** Monthly spend → estimated new patient volume → estimated monthly patient revenue
5. **What happens next:** Kickoff timeline, onboarding steps, reporting cadence

**Proposal copy anchors:**
- "Reach new patients without touching their data."
- "HIPAA-compliant targeting — or we don't run it."
- "20 new patients/month at $500 avg revenue = $10K/mo. Our fee is $X."
- "60-day pilot. Real data. Full attribution."

---

#### Phase 4: Close

**Follow-up cadence (Proposal → Verbal):**
- Day 1 after proposal: Email check-in ("Any questions on the targeting overview?")
- Day 7: Direct call or email — "Before we finalize anything — is the budget still the right range, or do you want to adjust scope?"
- Day 14: Soft urgency — "We have a geo-fence campaign window opening for [competitor clinic zone] in [city] next month — worth reserving that placement"

**Close language:**
> "The next step is simple — I'll send a one-page agreement and we'll set a kickoff call for next week. The campaign can be live within 10 days. Want me to send that over?"

---

### 3.3 Objection Handling

#### Objection 1: "We're worried about HIPAA compliance"

**What they're really saying:** A previous vendor scared them, or they've read about HIPAA penalties and now assume all digital advertising is a liability.

**Response:**
> "That concern is exactly why we exist. The way we run healthcare campaigns: everything is location-based, not patient-data-based. We geo-fence a competitor's parking lot or a medical conference — and serve ads to devices that were physically there. No patient data, no health condition tracking, no PHI touches our campaign. We'll put our compliance posture in front of your legal team any time you want. HIPAA-compliant targeting isn't our workaround — it's our baseline."

**Supporting proof point:**
- Offer to walk their compliance contact through the data flow
- Mention: "We run HIPAA BAA with our partners where applicable. We can document every data source we use."

---

#### Objection 2: "We don't have the budget right now"

**What they're really saying:** They haven't seen the ROI math, or the timing is genuinely bad (fiscal year reset, just renewed a contract elsewhere).

**Response (ROI bridge):**
> "Let me make sure the math makes sense first — what does a new patient typically generate for the practice in the first year? [Hear answer.] Okay — if we drive 15 new patients a month at $X, that's $Y/month. Our pilot is $3,000/month in media spend. Does that pencil out? If the ratio works, this isn't a cost — it's the cheapest patient acquisition you've ever run."

**Response (bad timing):**
> "I hear you — let's not force this. When does your budget cycle reset? [Hear answer.] I'll put a note to follow up in [month]. In the meantime, let me send you the one-page HIPAA overview — it'll save you time when you're ready to evaluate."

---

#### Objection 3: "We're happy with our current agency"

**What they're really saying:** They have inertia; change feels risky. But they haven't necessarily seen what HIPAA-compliant programmatic looks like.

**Response:**
> "That's completely fair — if the relationship is working, I don't want to disrupt it. Let me ask: is your current agency running any programmatic geo-fencing for patient acquisition, or is it primarily SEO and Google Ads? [Hear answer.] That's what I suspected — most Ohio agencies aren't set up for HIPAA-compliant programmatic. It's not a knock on them; it's a different capability. We could actually run alongside your current agency — we cover the programmatic/geo-fencing layer they can't, and you don't have to change anything else."

**Displacement wedge by competitor:**

| Current Agency | SpecTarget Response |
|---|---|
| The Media Captain | "Great local agency for SEO and social. What they can't do: geo-fence competitor clinics, HIPAA-compliant programmatic, or IP targeting to physician office networks. We'd complement them, not replace them." |
| OuterBox | "Strong search and e-commerce team in Akron. Not built for healthcare programmatic — no HIPAA-compliant DSP capability. Different tool for a different job." |
| WebFX | "They have geo-fencing services, yes. But they're a national agency; your account isn't their focus. We're Ohio-local, healthcare-specific, and we've been doing precision targeting for 20 years." |
| Generic PPC shop | "If they're running Google Ads for you, that's a different channel entirely. We run programmatic geo-fencing — reaching patients who visited competitor facilities before they ever search. It's a top-of-funnel layer they're not covering." |

---

#### Objection 4: "We tried programmatic before and it didn't work"

**What they're really saying:** A previous agency ran generic display ads, burned budget, and delivered zero attribution. They're associating "programmatic" with that experience.

**Response:**
> "I believe you — most programmatic implementations for healthcare practices are built wrong. They buy broad audience segments, use cookie-based targeting that breaks down for healthcare, and report on impressions instead of patients. What we do is different: geo-fence the specific buildings where your target patients go — competitor clinics, urgent care chains, medical plazas. Every impression served is to a device that was physically at one of those locations. You know exactly what you're paying for. And we attribute back to calls and form fills — not just impressions."

---

#### Objection 5: "Can you prove ROI?"

**What they're really saying:** They need a number, not a concept. Attribution has been broken for them before.

**Response:**
> "Yes — and we set this up before the campaign starts. We use call tracking to tie phone calls back to programmatic impressions. Every campaign runs on a unique tracking phone number. You see calls, volume, new patient inquiries — tied back to the campaign that drove them. After 30 days, we produce a report showing: how many unique devices we reached, how many converted to a site visit, how many called. That's your attribution model. We can't guarantee patient count — no ethical agency can — but we can guarantee you know exactly what drove every lead."

---

### 3.4 BANT Qualification Script

Before Andy invests time in a proposal, confirm BANT + SpecTarget-specific criteria.

**Budget:**
- "Do you currently have a marketing budget allocated for patient acquisition?"
- "What range are you thinking — more like $1,000/month, or closer to $5,000–$10,000?"
- Minimum threshold for SpecTarget: **$2,500/month combined (media + management fee)**. Below this, refer to a lower-cost option or park for future cycle.

**Authority:**
- "Are you the decision-maker for marketing spend, or does the practice owner need to be involved?"
- If physician owner is decision-maker: "Would it make sense to include [them] on our next call so I can answer any compliance questions directly?"
- Red flag: If IT or compliance must approve and there's no champion, flag as high-friction and note timeline extension.

**Need:**
- "Are you currently running any digital patient acquisition campaigns?"
- "Are you seeing competitor practices winning patients you used to get?"
- "Do you have a specific service line that's losing volume you want to recover?"
- Red flag: If "no urgency, no specific pain," park in warm watch — do not push.

**Timeline:**
- "Is this something you'd want to have running in the next 30–60 days, or are you planning further out?"
- "Is there a specific campaign window — new service line launch, seasonal push, new location opening?"
- Red flag: "We're not really ready to move on this" → park in 90-day re-engagement queue.

**SpecTarget-specific qualifiers:**
- Ohio geography (or Midwest expansion target)?
- Independent / small-group practice (5–50 providers)? — If health system, route to HC-2 playbook.
- Decision-maker accessible within the sales cycle (not buried in committee approval)?
- HIPAA concern present but not paralyzing — willing to hear the compliance story?

**Disqualify if:**
- No marketing budget whatsoever (not even aspirational)
- Franchise or corporate-owned location with national agency relationship
- Health condition/patient data explicitly in their targeting ask (outside SpecTarget's compliance model)
- Geography outside Ohio primary or planned Midwest markets

---

### 3.5 Competitive Battle Cards (Quick Reference)

**When prospect mentions The Media Captain:**
> "We work in a different lane. They do SEO and social for Columbus SMBs. We run HIPAA-compliant geo-fencing and programmatic — capabilities they don't have. No conflict; different tools."

**When prospect mentions WebFX:**
> "WebFX ranks nationally for geo-fencing content — they're a great search agency at scale. For a Columbus-area practice, you'd be one of hundreds of accounts. We're Ohio-local, healthcare-specific, and our account team knows your market personally. Also: we've been doing precision geo-fencing for 20 years. That's not a search engine ranking — that's infrastructure."

**When prospect mentions "we'll just run Google Ads ourselves:**
> "Google Ads is a great tool — we run it too. But programmatic geo-fencing reaches patients before they search. We're upstream of Google — in the moment when a patient is visiting a competitor or leaving a clinic. By the time they search Google, you've already been in front of them twice. These work together, not instead of each other."

**When prospect hasn't heard of SpecTarget:**
> "SpecTarget is Andy Walton's precision targeting firm in Columbus — 20 years in programmatic geo-fencing, top 2% nationally. IQM DSP access for political clients, HIPAA-compliant programmatic for healthcare. We're small by choice — every account gets Andy's direct attention."

---

### 3.6 Referral Program

Referrals are SpecTarget's highest-trust channel. Every HC-1 client who completes a 60-day pilot should receive a direct referral ask.

**Referral ask script (post-pilot):**
> "The results we've seen in [month] are exactly what we hoped for. I want to ask — are there other practice administrators or office managers in your network who you think could benefit from this kind of targeting? I'd love to be introduced. Referrals are how we grow, and I'd rather earn a conversation through you than start cold."

**Referral capture:** Log referrals in HubSpot under `Lead Source = Referral` and `Referral Source = [Client Name]`. Priority-route all referrals to Andy for personal follow-up within 24 hours.

---

## Appendix: Quick-Reference Sales Assets

### A. One-Page HIPAA Compliance Statement (for email attach)

**"How SpecTarget Healthcare Advertising Works — HIPAA Compliance Summary"**

> SpecTarget runs HIPAA-compliant programmatic advertising for healthcare organizations using three methods:
>
> 1. **Geo-Fencing:** We draw a geographic boundary around a specific location (competitor clinic, hospital campus, medical conference). We serve ads to devices that physically visited that location. No patient data. No health condition inference. Location-only.
>
> 2. **IP Targeting:** We identify IP address ranges associated with physician offices, hospital campuses, and medical group headquarters. We serve ads to devices on those networks. No PHI. No individual identification.
>
> 3. **Contextual + Programmatic:** We serve ads to users browsing health-related content categories. No patient record data. No health condition association at the individual level.
>
> **What we never do:** Use patient records, EHR data, health condition identifiers, or any data source that would constitute PHI under HIPAA. We run HIPAA Business Associate Agreements with data partners where applicable.
>
> Questions? We'll walk your compliance team through our full data flow at any time.

---

### B. ROI Calculator Template

| Input | Value |
|---|---|
| Average new patient annual revenue | $______ |
| Target new patients per month | ______ |
| Monthly revenue from new patients | $______ |
| SpecTarget monthly media budget | $______ |
| SpecTarget monthly management fee | $______ |
| **Total monthly cost** | **$______** |
| **Monthly net revenue (patients − cost)** | **$______** |
| **12-month projected revenue from new patients** | **$______** |

**Typical HC-1 scenario:**
- 20 new patients/month × $800 average annual revenue = $16,000/month
- SpecTarget investment: $5,000/month (media + fee)
- Net revenue: $11,000/month
- 12-month projection: $192,000 incremental revenue

---

### C. 60-Day Pilot Campaign Structure (HC-1 Default)

| Channel | Description | Budget Allocation |
|---|---|---|
| Geo-Fence — Competitor Clinics | Fence 3–5 competitor locations in practice's market; 30-day retargeting window | 40% |
| Programmatic Display — Healthcare IP | Target physician office and hospital campus IP ranges with awareness ads | 25% |
| Google Ads — HIPAA Keywords | High-intent search terms: "HIPAA compliant digital advertising," "geo-fencing for medical practices" | 25% |
| Retargeting — Website Visitors | Retarget SpecTarget website visitors from the healthcare services page | 10% |

**Duration:** 60 days
**Reporting cadence:** Weekly email summary + 30-day mid-pilot review call
**Success metric:** New patient inquiries (calls + form fills) attributed to campaign

---

_v1 — Initial sales enablement framework. Produced by Sales Enablement Agent (SPE-40) for SpecTarget._
_Feeds: Scout (outreach execution), Andy Walton (personal sales), Target (CMO review)_
_Next update: After HC-1 first pilot data (target: Q2 2026) — calibrate objection responses and ROI benchmarks with real outcomes_
