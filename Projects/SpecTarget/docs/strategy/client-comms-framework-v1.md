# SpecTarget Client Communications Framework — v1

_Owner: Client (Client Strategy Agent) · Created: 2026-03-26_
_Status: Living document — update at quarterly review or after major client feedback cycles_

---

## Purpose

This document is the operating standard for all client-facing communication at SpecTarget. It governs how we set expectations, translate internal strategy into client language, report results, and handle escalations across all three verticals (Healthcare, Political, Local Business).

Every client touchpoint — from the first onboarding call to a monthly performance brief — should be traceable to this framework.

---

## Part 1: Communication Architecture

### 1.1 Client Touchpoint Map

```
Client Lifecycle
├── 1. Pre-Sale
│   └── Qualification brief · Proposal · Contract
├── 2. Onboarding (Days 0–14)
│   ├── Kickoff call
│   ├── Expectation-setting document
│   └── Campaign setup confirmation
├── 3. Active Campaign
│   ├── Weekly: Status ping (async, <200 words)
│   ├── Monthly: Campaign Performance Brief (full report)
│   ├── Quarterly: Strategic Review (QBR format)
│   └── Ad-hoc: Escalation, anomaly alert, or opportunity flag
└── 4. Renewal / Offboarding
    ├── 60-day ROI review
    ├── Renewal brief
    └── Exit debrief (if churning)
```

### 1.2 Communication Cadence by Client Tier

| Tier | Monthly Budget | Weekly Ping | Monthly Report | QBR | Dedicated Slack/Email |
|------|---------------|-------------|---------------|-----|-----------------------|
| Anchor | $20K+ | ✅ | ✅ | ✅ | ✅ |
| Standard | $5K–$19K | ✅ | ✅ | Bi-annual | Email |
| Starter | <$5K | Bi-weekly | ✅ | Annual | Email |

> **Note for political clients:** Replace cadence with sprint model. Campaign managers get daily or every-other-day updates during the 90-day election window. No QBR format — end-of-cycle debrief instead.

---

## Part 2: Expectation Setting

### 2.1 Onboarding Expectation Document

Every new client receives an Expectation-Setting Document at kickoff. It is signed (acknowledged) by the primary client contact before campaigns launch. Key sections:

**A. What We Will Deliver**
- Campaign channels and why each was chosen
- KPI targets for Month 1, Month 3, and Month 6
- Reporting cadence and format
- What "success" looks like for this specific client (defined in their terms, not ours)

**B. What We Will NOT Do**
- Guarantees on specific lead counts (we guarantee campaign execution quality, not market behavior)
- Overnight results (programmatic builds — typically 2–4 weeks before optimization data is meaningful)
- Exact attribution of individual patients/voters to specific ad impressions (we provide statistical attribution, not 1:1 tracking)

**C. What We Need From the Client**
- Appointment/conversion data sharing for attribution (healthcare)
- Competitor list validation at launch and quarterly review
- Timely creative approvals (48-hour SLA from SpecTarget request)
- A single primary contact with decision authority

**D. Timeline & Milestones**
- Days 0–7: Campaign setup, pixel installation, geo-fence build
- Days 7–14: Campaigns live; learning period (no optimization yet)
- Day 30: First performance data review
- Day 60: Full optimization cycle complete; ROI assessment
- Day 90: Renewal decision window opens

### 2.2 KPI Expectation Tiers by Vertical

#### Healthcare (Practice Admin / HC-1)
| KPI | Conservative | Target | Stretch |
|-----|-------------|--------|---------|
| Cost per Lead (CPL) | ≤$200 | ≤$150 | ≤$100 |
| Monthly leads (Scenario A, $5K/mo) | 10 | 20 | 35 |
| Geo-fence walkthrough rate | 2% | 4% | 7% |
| Google Search CTR | 3% | 5% | 8% |
| Time to first lead | Day 14 | Day 10 | Day 7 |

#### Healthcare (Health System VP / HC-2)
| KPI | Conservative | Target | Stretch |
|-----|-------------|--------|---------|
| Cost per Lead (CPL) | ≤$300 | ≤$200 | ≤$150 |
| Monthly leads | 5 | 15 | 30 |
| HCP IP reach rate | 30% | 50% | 70% |
| Service-line impression share | 20% | 35% | 50% |

#### Political (Campaign Manager / POL-1)
| KPI | Conservative | Target | Stretch |
|-----|-------------|--------|---------|
| Voter file match rate | 50% | 65% | 80% |
| GOTV reach (% of target universe) | 40% | 60% | 80% |
| Cost per voter contact | $0.08 | $0.05 | $0.03 |
| Geo-fence polling place engagement | 1% | 2.5% | 5% |

#### Local Business (Columbus SMB / LB-1)
| KPI | Conservative | Target | Stretch |
|-----|-------------|--------|---------|
| Cost per Lead (CPL) | ≤$75 | ≤$50 | ≤$30 |
| Monthly leads (Scenario A, $3K/mo) | 15 | 30 | 50 |
| Competitor geo-fence engagement rate | 0.5% | 1.5% | 3% |
| Time to first conversion | Day 21 | Day 14 | Day 7 |

---

## Part 3: Strategy Translation Guide

### 3.1 The Translation Principle

Every internal strategy concept has a client-facing equivalent. Never lead with the technical method — always lead with the client's business outcome, then explain how we achieve it.

| Internal Language | Client-Facing Translation |
|-------------------|--------------------------|
| "Data-driven MTA attribution model" | "We connect your ad spend to real outcomes — leads, calls, appointments — not just clicks" |
| "Geo-fence 150m perimeter, dwell ≥5min" | "We fence [Competitor's building]. Anyone who spends time there in the next 30 days sees your ad" |
| "IP targeting — physician office ranges" | "We reach doctors at their desks — not random users who match a demographic profile" |
| "IQM DSP — voter file match" | "We match your voter list to real ad inventory. Your message reaches your exact voters, not a lookalike audience" |
| "CPM optimization, frequency cap 7×" | "We control how often people see your ads — enough to build recognition, not so much they tune you out" |
| "Programmatic display viewability 72%" | "7 in 10 of your ads are actually seen on-screen, not buried at the bottom of a page" |
| "CTR 0.12% — above benchmark" | "Your click rate is healthy — we're reaching the right people, and the right people are engaging" |
| "Anomaly flag — pacing deviation +18%" | "We spotted your campaign spending slightly ahead of pace. We're adjusting so you don't overspend your budget" |
| "Attribution window — 30-day lookback" | "If someone saw your ad and then called you within 30 days, we credit that ad for helping generate the call" |
| "Segment CPL rising — audience fatigue" | "Your cost per lead is trending up. This usually means the audience has seen your ads enough — time to refresh the creative or expand reach" |

### 3.2 When to Go Deep vs. Stay Surface

**Stay surface (most client comms):**
- Weekly pings: headline numbers only — leads, spend, trend direction
- Status emoji (🟢🟡🔴) before any detailed explanation
- One action item per update, not a list of everything in flight

**Go deep (monthly report + QBR):**
- Full metric table with context for each number
- Attribution narrative: where leads came from and why
- Forward-looking recommendations with rationale
- Competitive landscape reference (if notable shifts)

**Never go deep in writing:**
- Don't explain programmatic auction mechanics to a practice admin
- Don't detail DSP inventory logic to a campaign manager under 30-day deadline pressure
- Don't present raw data without interpretation — every number needs a "here's what this means for you" sentence

### 3.3 The ROI Translation Formula (All Verticals)

For every campaign, maintain a live ROI narrative:

```
[N] leads generated
× [X]% appointment/conversion rate (client-provided or estimated)
× $[avg patient/customer value] per conversion
= $[estimated revenue]
÷ $[total ad spend]
= [X]:1 estimated ROAS
```

This formula should appear in every monthly report and QBR. If the client does not share conversion data, use conservative vertical benchmarks and note the assumption clearly.

---

## Part 4: Communication Tone & Style by Vertical

### 4.1 Healthcare (Practice Admin / HC-1)

**Profile:** HIPAA-anxious, pragmatic, ROI-driven, has been burned by agencies before.
**Tone:** Professional, trust-first, plain language. No agency jargon.

**Do:**
- Lead every communication with a compliance confirmation ("Your campaigns continue to run on a fully HIPAA-compliant basis — no patient data is used")
- Quantify outcomes in terms they care about: "20 new patient inquiries" not "12,500 impressions"
- Be honest about underperformance — they're more forgiving of truth than of surprise
- Reference their specific competitors by name when possible ("We fenced [Competitor Name] on [Street] again this month")

**Don't:**
- Use terms like "programmatic ecosystem," "DSP inventory," "MTA model"
- Lead with technical wins before business outcomes
- Over-explain how geo-fencing works every month — assume they remember, update with new data

**Sample tone — monthly email:**
> Month 2 summary is attached. Short version: 24 qualified new patient inquiries, $142 per lead — below our $150 target. Google Search is your strongest channel. One thing to flag: we're seeing slightly lower Meta performance; I've included a creative refresh recommendation on page 6. Call me if you want to walk through it.

### 4.2 Healthcare (Health System VP / HC-2)

**Profile:** Sophisticated buyer, accountable to CFO, institutional constraints, competitive pressure on service lines.
**Tone:** Executive-level, data-confident, strategic framing.

**Do:**
- Speak in share-of-voice, service-line revenue, and competitive positioning
- Connect campaign performance to board-level metrics when possible
- Acknowledge institutional complexity (legal, IT, compliance approvals) proactively
- Frame recommendations as "the next strategic lever" not "an optimization"

**Don't:**
- Oversimplify — they'll see through it
- Miss the compliance angle — it's always relevant for health systems
- Present data without competitive context (are we gaining or losing share vs. last quarter?)

### 4.3 Political (Campaign Manager / POL-1)

**Profile:** Operationally obsessed, speed-first, politically sophisticated, will vet vendor for reliability.
**Tone:** Urgent, direct, insider language. Operations-mode, not marketing theory.

**Do:**
- Use their language: "impressions delivered," "voter contact cost," "GOTV window"
- Give daily updates during the 90-day window — they need to know yesterday's numbers today
- Lead with any blockers or issues *first* — bad news early is forgiven, bad news late is not
- Reference the specific race, district, and opponent context they care about

**Don't:**
- Explain programmatic to them — they know what a DSP is
- Frame results in brand/awareness terms ("building share-of-voice") — every dollar needs to connect to votes
- Be late with anything — campaign timelines are immovable

**Sample tone — campaign period check-in:**
> Yesterday: 340K impressions delivered. Voter file match holding at 68%. GOTV fence around Franklin County early vote sites is live — engagement rate 2.1%. No pacing issues. One flag: CTV inventory in OH-7 is tightening — recommend we lock additional units by Thursday or risk losing reach. Can you approve $8K add?

### 4.4 Local Business (Columbus SMB / LB-1)

**Profile:** Time-poor, skeptical of agencies, wants leads not marketing theory, Columbus-local pride.
**Tone:** Conversational, direct, hyper-specific to their business and neighborhood.

**Do:**
- Use their business category language ("new patients," "booked installs," "calls from new customers")
- Reference local specifics: street names, competitor names, Columbus events
- Keep reports short — they will not read 8 pages, they'll read 1 page with the number that matters
- Celebrate wins loudly and specifically: "You got 34 calls last month. Here's what that means in dollars."

**Don't:**
- Use any digital marketing jargon without immediate plain-language follow-up
- Lead with impressions — they don't care about impressions, they care about calls and customers
- Present numbers without action ("Here's what we're changing because of it")

---

## Part 5: Escalation & Issue Management

### 5.1 Escalation Tiers

| Issue Type | Response Time | Who Communicates | Format |
|-----------|--------------|-----------------|--------|
| Campaign underperformance (≥2 weeks below target) | 48 hours | Account Lead | Written brief + call offer |
| Budget pacing anomaly (>15% deviation) | Same business day | Account Lead | Email with explanation + action |
| Creative rejection / platform issue | 24 hours | Account Lead | Email with resolution timeline |
| Compliance question (HIPAA / FEC) | Same business day | Account Lead + Legal | Written, with legal review confirmed |
| Data or attribution discrepancy | 48 hours | Account Lead | Written with reconciliation methodology |
| Client satisfaction concern (expressed or inferred) | 24 hours | Account Lead + Strat (CMO) | Call-first, then written follow-up |

### 5.2 Underperformance Communication Protocol

When a campaign is below target for 2+ consecutive weeks:

1. **Internal first:** Flag to Strat (CMO) and request optimization review before client communication.
2. **Frame proactively:** Don't wait for the client to ask — reach out before the monthly report.
3. **Lead with transparency:** "Here's what's happening, here's why we think it is, here's what we're doing."
4. **Give a specific action and timeline:** "We're refreshing the geo-fence targeting by [date]. Expect to see CPL improvement within 7–10 days."
5. **Document in the monthly report:** Include the underperformance, cause analysis, and corrective action taken.

**Template — underperformance reach-out:**
> Hi [Name] — I wanted to get ahead of the monthly report. We're seeing higher cost-per-lead this month than we'd like — [X]% above our target. I've dug into the data: [brief cause explanation]. Here's what we're doing: [specific action]. You'll see the change reflected in next week's data. I'll include the full picture in the monthly report, but wanted to flag it now. No action needed from you — I just don't like surprises and I know you don't either.

### 5.3 Positive Escalation — When to Celebrate

Don't only communicate problems. Flag wins proactively:

- First lead generated → congratulatory note with context
- Month where CPL comes in below target → highlight and explain what drove it
- Geo-fence walkthrough rate milestone → make the technology tangible ("X people physically visited your competitor and then saw your ad")
- ROAS crossing 5× → ROI summary with "here's the revenue this campaign is producing"

These moments build trust and justify renewal conversations before they formally begin.

---

## Part 6: Client Success Milestones

### 6.1 The 60-Day Proof Point

By Day 60, every client should be able to answer "yes" to:
- [ ] Are campaigns delivering leads at or below CPL target?
- [ ] Do I understand what I'm paying for and why it works?
- [ ] Has SpecTarget flagged and resolved at least one issue proactively?
- [ ] Do I have a clear picture of what Month 3–6 looks like?

If any answer is "no" at Day 60, escalate to Strat (CMO) and initiate a campaign rework plan.

### 6.2 Renewal Signal Indicators

Watch for these signals 30–45 days before contract end:

**Positive (renewal likely):**
- Client shares appointment/conversion data voluntarily (they're invested)
- Client references SpecTarget in peer conversations ("I told my colleague about you")
- Client asks forward-looking questions ("what would we do in Q3?")
- ROAS above 4× sustained for 30+ days

**Neutral (needs cultivation):**
- Client engaged but hasn't referenced outcomes in recent calls
- Month-over-month results flat (not declining, not growing)
- No requests for additional services or expanded budget

**At-risk (renewal intervention needed):**
- Client reducing response time to weekly pings
- Questions about competitor agencies
- Expressing frustration with attribution clarity
- CPL above target for 3+ consecutive weeks without improvement

For at-risk signals, escalate to Strat (CMO) immediately and schedule a strategic review call — do not wait for the renewal window.

---

## Part 7: Cross-Agent Coordination

### 7.1 What Client Pulls From Other Agents

| Source | What I Consume | Cadence |
|--------|---------------|---------|
| **Atlas (Analytics)** | Weekly campaign summary JSON, anomaly alerts, attribution model outputs | Weekly pull |
| **Report (Reporting Agent)** | Monthly report drafts for review before client delivery | Monthly |
| **Strat (CMO / Target)** | Campaign strategy changes, budget decisions, new vertical guidance | As needed |
| **Copy** | Messaging updates, new value proposition language | Per campaign cycle |
| **Compass / Sage** | Landing page performance for lead attribution accuracy | Monthly |

### 7.2 What Client Outputs to Other Agents

| Recipient | What I Provide | Trigger |
|-----------|---------------|---------|
| **Strat (CMO)** | Client satisfaction signals, renewal risk flags, upsell opportunities | Monthly + as needed |
| **Atlas** | Client-defined conversion events, CRM integration updates | At onboarding + changes |
| **Report** | Client context for narrative (what to emphasize, tone calibration) | Before monthly report |
| **Sales** | Referral signals (clients who mention peers) for outbound trigger | As detected |

---

## Revision History

| Date | Author | Notes |
|------|--------|-------|
| 2026-03-26 | Client | Initial version — Phase 5 deliverable |

---

_Feeds: Report (narrative context), Strat/Target (client satisfaction signals), Atlas (conversion event definitions), Sales (referral triggers)_
