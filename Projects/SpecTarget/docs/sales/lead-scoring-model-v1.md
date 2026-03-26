# SpecTarget Lead Scoring Model — v1

_Owner: Sales (Sales Enablement Agent) · Produced: 2026-03-26_
_Status: Active — feed into HubSpot CRM workflows_
_Source inputs: signal-scoring-system-v1.md, master-icp-Q1-2026.md, analytics-dashboard-structure-v1.md_

---

## Purpose

This model defines how SpecTarget scores, segments, and prioritizes leads in HubSpot. It translates the signal scoring system (raw event scores) into actionable HubSpot lifecycle stages, deal pipeline stages, and automated routing rules.

**Consumers:** Scout (outbound sequencing), Addy (retargeting suppression/acceleration), Andy Walton (direct sales follow-up), HubSpot CRM workflows.

---

## 1. Scoring Architecture

### 1.1 Two-Axis Model

Every contact is scored on two independent axes:

| Axis | What It Measures | Range |
|------|-----------------|-------|
| **Fit Score (FS)** | How well the contact matches our ICP (firmographics, vertical, title, budget proxy) | 0–100 |
| **Intent Score (IS)** | How actively the contact is signaling purchase intent (behavioral, third-party, geo) | 0–200 |

**Combined Lead Score:** `FS + IS` (max 300)

**Quadrant model:**

| | High Fit (FS ≥ 60) | Low Fit (FS < 60) |
|---|---|---|
| **High Intent (IS ≥ 80)** | **HOT** — Immediate follow-up | **WARM+** — Qualify fit, do not discard |
| **Low Intent (IS < 80)** | **WARM** — Nurture + signal watch | **COLD** — Nurture only |

---

### 1.2 Fit Score (FS) — HubSpot Property: `spectarget_fit_score`

Fit score is set or updated when a contact is created or enriched. Primarily based on firmographic data from HubSpot Company record + manual enrichment.

#### Vertical / Industry Fit

| Condition | Points |
|-----------|--------|
| Healthcare (medical practice, hospital, pharma, medtech) | +35 |
| Political (campaign, PAC, advocacy org) | +30 |
| Local Business — high-LTV category (legal, dental, home services, auto, financial) | +20 |
| Other Ohio B2B | +10 |
| Out-of-state, non-strategic vertical | 0 |

#### Title / Role Fit

| Contact Title | Points |
|--------------|--------|
| Practice Administrator, Office Manager — medical | +25 |
| VP Marketing, Director Digital — health system | +25 |
| Campaign Manager, Digital Director — political | +25 |
| PAC Director, Political Director, Exec Director | +22 |
| Pharma Brand Manager, Field Marketing — pharma/medtech | +22 |
| Business Owner, Founder, President — local SMB | +20 |
| Communications Director — advocacy | +18 |
| Marketing Manager (non-decision-maker level) | +10 |
| Other / Unknown | 0 |

#### Budget Proxy

| Signal | Points |
|--------|--------|
| Company revenue ≥ $5M (enriched) OR monthly ad budget ≥ $5K (self-reported) | +20 |
| Revenue $1M–$5M OR ad budget $2K–$5K | +12 |
| Revenue < $1M OR budget < $2K | +5 |
| Unknown | 0 |

#### Geography

| Signal | Points |
|--------|--------|
| Ohio-based (Columbus metro primary) | +10 |
| Ohio-based (secondary market) | +7 |
| Midwest non-Ohio (expansion target) | +3 |
| Outside Midwest | 0 |

---

### 1.3 Intent Score (IS) — HubSpot Property: `spectarget_intent_score`

Intent score increments via HubSpot workflow triggers and signal feed from the Signal Scoring System. Scores decay at 10% per 30 days of inactivity (HubSpot calculated property).

#### High-Weight Intent Events (30–35 points each)

| Event | IS Points | HubSpot Trigger |
|-------|----------|----------------|
| Email reply — any reply to Scout/outbound sequence | +35 | Scout reply webhook → HubSpot |
| Website pricing page visit | +30 | HubSpot tracking code |
| Webinar attendance (live) | +30 | Event integration (Zoom/HubSpot) |
| FEC filing — new Ohio campaign committee | +35 | Signal feed (manual or Zapier) |
| Ohio SOS new campaign registration | +30 | Signal feed |

#### Medium-Weight Intent Events (15–28 points each)

| Event | IS Points | HubSpot Trigger |
|-------|----------|----------------|
| Medical / political conference attendance (geo-fence) | +28 | IQM geo-fence match → Signal feed |
| PAC filing or fundraising activity (Ohio) | +28 | Signal feed |
| Bombora topic surge — SpecTarget keywords | +25 | Bombora → HubSpot integration |
| Content download (gated whitepaper, case study) | +25 | HubSpot form |
| Webinar registration | +22 | HubSpot event |
| Competitor facility visit — healthcare geo-fence | +22 | IQM match → Signal feed |
| Email click — outbound sequence | +15 | Scout click webhook |
| Website services page visit | +15 | HubSpot tracking code |
| LinkedIn ad click-through | +15 | LinkedIn Insight Tag |
| G2 competitor review activity | +20 | G2 Buyer Intent → HubSpot |

#### Low-Weight Intent Events (5–10 points each)

| Event | IS Points | HubSpot Trigger |
|-------|----------|----------------|
| LinkedIn profile view (Andy or SpecTarget team) | +10 | LinkedIn Sales Navigator → manual |
| Email open — outbound sequence | +5 | Scout open webhook |
| Political donation $1K+ (individual) | +25 | Signal feed |
| Political donation $500–$999 | +15 | Signal feed |

---

## 2. Lead Tiers and SLA

| Tier | Criteria | Label | Follow-Up SLA | Owner |
|------|----------|-------|--------------|-------|
| **HOT** | FS ≥ 60 AND IS ≥ 80 | 🔴 Hot | Andy responds within 4 business hours | Andy Walton |
| **WARM+** | FS < 60 AND IS ≥ 80 | 🟠 Warm+ | Scout sequence escalated; Andy reviews within 24h | Scout + Andy |
| **WARM** | FS ≥ 60 AND IS < 80 | 🟡 Warm | Active nurture sequence; Signal watch | Scout nurture |
| **COLD** | FS < 60 AND IS < 80 | ⚪ Cold | Quarterly check; low-touch nurture only | Scout automated |

---

## 3. HubSpot Lifecycle Stage Mapping

| Stage | Trigger Condition | Notes |
|-------|-----------------|-------|
| **Subscriber** | Email list add (newsletter, content download) | No sales action; nurture only |
| **Lead** | IS ≥ 15 (any signal event logged) | Scout sequence eligible |
| **Marketing Qualified Lead (MQL)** | IS ≥ 50 OR (IS ≥ 30 AND content download) | Scout active sequence running |
| **Sales Qualified Lead (SQL)** | HOT or WARM+ tier (FS + IS threshold met) | Andy notified; deal created in pipeline |
| **Opportunity** | First call completed or proposal sent | Active deal in HubSpot pipeline |
| **Customer** | Contract signed | CRM account created; campaign brief initiated |

---

## 4. Deal Pipeline Stages

HubSpot pipeline: **SpecTarget New Business**

| Stage | Description | Probability | Exit Criteria |
|-------|-------------|-------------|--------------|
| 1. Qualified Lead | SQL threshold met; Andy to initiate | 10% | First call booked |
| 2. Discovery Call | First call completed; needs identified | 25% | Verbal confirmation of fit + budget |
| 3. Proposal Sent | Proposal/deck delivered | 45% | Client reviewing |
| 4. Proposal Under Review | Client actively reviewing; follow-up cadence active | 60% | Verbal go-ahead OR revision request |
| 5. Contract Sent | MSA/SOW delivered | 80% | Awaiting signature |
| 6. Closed Won | Signed. Campaign brief initiated. | 100% | Scout suppressed; onboarding started |
| 7. Closed Lost | Deal lost; reason logged | 0% | Reason required before closing |

**Closed Lost Reason picklist:** Budget (no fit), Timing (too early), Competitor (named), Compliance concerns, No response (ghosted), Internal decision (went in-house), Other

---

## 5. Score Decay Rules

To prevent stale leads from clogging the hot/warm tier:

- **IS decays 10% every 30 days** with no new signal events (HubSpot calculated property).
- **HOT → WARM auto-downgrade:** If IS drops below 80 with no new signal in 45 days, HubSpot label updates automatically and Andy is notified.
- **MQL → Lead auto-downgrade:** If IS drops below 50 with no engagement in 60 days.
- **Exception: Political vertical** — No decay during 60 days pre-election. Scores frozen at last recorded value.

---

## 6. Vertical-Specific Scoring Overrides

### Healthcare Override
- If contact title is **Practice Administrator** OR **VP Marketing (health system)** AND company type is confirmed healthcare: FS floor = 60 regardless of other factors.
- Reason: Any confirmed HC-1/HC-2 contact is automatically minimum WARM tier and SQL-eligible upon IS threshold.

### Political Override
- If FEC or Ohio SOS filing is confirmed (score event logged): IS floor = 60 regardless of prior history.
- Reason: A live Ohio campaign with active filing = confirmed budget signal. Skip standard nurture cadence.

### Local Business Override
- SMB accounts with monthly ad budget < $2K self-reported: FS cap = 50.
- Reason: Sub-$2K budget is below SpecTarget minimum retainer. Disqualify from SQL pipeline; route to partner referral list instead.

---

## Revision History

| Date | Author | Notes |
|------|--------|-------|
| 2026-03-26 | Sales | Initial version |
