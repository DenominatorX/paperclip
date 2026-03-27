# LeadEngine Lead Scoring Algorithm — v1

_Owner: Sales (Sales Enablement Agent) · Produced: 2026-03-27_
_Status: Phase A deliverable — implementation target Phase C_
_Parent: SPE-60 / LeadEngine Phase A_
_Depends on: signal-scoring-system-v1.md, master-icp-Q1-2026.md, lead-scoring-model-v1.md_

---

## Purpose

This document defines the composite lead scoring algorithm that powers LeadEngine v1. It translates raw inputs from Apollo.io enrichment, IQM/Bombora intent feeds, and SpecTarget's signal scoring system into a single 0–100 composite score used to route leads into outreach, nurture, or holding.

This algorithm supersedes the two-axis FS+IS model in `lead-scoring-model-v1.md` for LeadEngine-generated leads. The existing model remains valid for inbound/contact-level scoring; this model governs the LeadEngine list-building pipeline.

---

## 1. Composite Score Model

### 1.1 Formula

```
Composite Score = (ICP Match Score × 0.40) + (Intent Score × 0.35) + (Fit Score × 0.25)
```

All three component scores are normalized to a **0–100 scale** before weighting.

**Maximum composite score: 100.**

| Component | Weight | What It Measures |
|-----------|--------|-----------------|
| **ICP Match Score** | 40% | How closely the company/contact matches SpecTarget's master ICP: industry, company size, geography, budget proxy, tech stack |
| **Intent Score** | 35% | Behavioral and third-party signals indicating active research or purchase intent — fed by Signal agent's model |
| **Fit Score** | 25% | Firmographic quality indicators: growth trajectory, decision-maker access, and budget indicators beyond ICP baseline |

---

### 1.2 ICP Match Score (0–100)

The ICP Match Score evaluates how closely an account matches the static profile of SpecTarget's ideal customer. It is set or updated during enrichment (Apollo.io, Clearbit, manual).

#### Industry Fit

| Condition | Points |
|-----------|--------|
| Healthcare (medical practice, hospital system, pharma, medtech) | 35 |
| Political (Ohio campaign, PAC, advocacy org, ballot committee) | 32 |
| B2B Retail / Retail brand with regional marketing budget | 18 |
| Real Estate (commercial developer, residential brokerage, property management) | 16 |
| Finance / Financial Services (RIA, regional bank, credit union, insurance) | 16 |
| Local Business — high-LTV (legal, dental, HVAC, auto, fitness) | 15 |
| Other Ohio B2B | 8 |
| Out-of-state, non-strategic vertical | 0 |

#### Company Size Fit

| Condition | Points |
|-----------|--------|
| Healthcare: 5–500 employees (practices → regional health systems) | 20 |
| Political: active campaign/PAC with confirmed budget | 20 |
| B2B/Retail/RE/Finance: $1M–$50M revenue, 10–250 employees | 16 |
| Local Business: $500K–$10M revenue | 12 |
| Outside ideal range (very large enterprise or micro-business) | 4 |

#### Geography Fit

| Condition | Points |
|-----------|--------|
| Ohio-based, Columbus metro primary | 15 |
| Ohio-based, secondary market (Cleveland, Cincinnati, Dayton) | 11 |
| Midwest, non-Ohio (expansion target: IN, MI, KY, PA) | 5 |
| Outside Midwest | 0 |

#### Budget Proxy Fit

| Condition | Points |
|-----------|--------|
| Healthcare: $5K–$100K/mo confirmed or enriched ad budget | 15 |
| Political: $25K–$2M cycle budget (FEC filing or declared) | 15 |
| B2B/Retail/RE/Finance: $3K–$30K/mo | 12 |
| Local Business: $2K–$15K/mo | 10 |
| Budget unknown (no enrichment signal) | 5 |
| Budget below SpecTarget minimum retainer | 0 |

#### Tech Stack / Platform Fit

| Condition | Points |
|-----------|--------|
| Uses HubSpot CRM (confirms CRM-compatible workflow) | 10 |
| Uses competitive DSP or programmatic platform (Semrush, DV360, StackAdapt) | 8 |
| No identifiable marketing tech stack | 3 |

> **ICP Match Score cap: 100.** Sum of sub-components is normalized if it exceeds 100.

---

### 1.3 Intent Score (0–100)

The Intent Score reflects Signal agent's behavioral and third-party intelligence, normalized to a 0–100 scale. Raw signal scores (from `signal-scoring-system-v1.md`) are converted using the following normalization:

```
Normalized Intent Score = MIN(100, (Raw Signal Score / 1.5))
```

This maps Signal's typical hot-lead composite score range (≥70) to a normalized threshold of ≥47, with high-signal accounts easily reaching 75–100.

**Score feeds into LeadEngine via:**
- Weekly Hot Lead Feed (Signal agent, Monday 9am ET)
- Bombora API integration (when live)
- IQM intent signals (political vertical)
- HubSpot behavioral events (site visits, email interactions, content downloads)

**Key signal inputs (reference `signal-scoring-system-v1.md` for full taxonomy):**

| Signal Category | Example Signals | Normalized Contribution |
|----------------|----------------|------------------------|
| Third-Party Intent (Bombora, G2) | Topic surge, competitor page views | +15–25 |
| Behavioral (First-Party) | Pricing page visit, webinar attendance, email reply | +10–35 |
| Geo-Fence Triggers | Conference attendance, competitor facility visit | +12–22 |
| Political Signals | FEC filing, PAC activity, SOS registration | +20–35 |
| Healthcare Lifecycle | RFP activity, marketing director job posting, HC conference | +12–28 |

**Recency decay applies** (per Signal scoring system):
- 0–7 days: 1.0×
- 8–14 days: 0.8×
- 15–30 days: 0.6×
- 31–60 days: 0.35×
- 60+ days: 0.1×

**Signal stacking bonus:** +10 normalized points when 3+ signal categories fire on the same account within 30 days.

---

### 1.4 Fit Score (0–100)

The Fit Score captures firmographic quality markers that indicate sales readiness beyond ICP alignment. It is populated via Apollo.io enrichment + manual review.

#### Growth Trajectory

| Condition | Points |
|-----------|--------|
| Headcount growth >20% YoY (Apollo signal) | 25 |
| Headcount growth 5–20% YoY | 15 |
| Stable (0–5% change) | 8 |
| Declining or unknown | 3 |

#### Decision-Maker Access

| Condition | Points |
|-----------|--------|
| Contact is confirmed decision-maker title (see ICP segment roles) | 30 |
| Contact is influencer / senior marketing (non-final decision-maker) | 18 |
| Contact title unknown or entry-level | 5 |

#### Budget Indicators (secondary, beyond ICP proxy)

| Condition | Points |
|-----------|--------|
| Active digital ad spend detected (Semrush/Spyfu signal ≥ $1K/mo) | 25 |
| LinkedIn ad spending detected | 15 |
| No observable ad spend | 5 |

#### HIPAA / Compliance Readiness (Healthcare vertical only)

| Condition | Points |
|-----------|--------|
| Org has compliance officer or HIPAA-aware marketing team (signal from job postings or enrichment) | 20 |
| No HIPAA signal — standard healthcare org assumed | 10 |

> **Fit Score cap: 100.** Sum of sub-components normalized if it exceeds 100.

---

## 2. Threshold Routing Logic

| Tier | Composite Score | Routing Action | SLA |
|------|----------------|---------------|-----|
| **Hot** | 75–100 | Immediate outreach — Andy notified + Scout sequence activated within 24h | Andy responds within 4 business hours of notification |
| **Warm** | 50–74 | Nurture sequence — Scout long-form drip, Addy awareness ads enrolled | Scout T1 sends within 48h |
| **Cold** | <50 | Holding pool — logged in HubSpot, signal watch active | Re-evaluate quarterly or on new signal event |

**Override rules:**

1. **Political fast-track:** Any lead with a confirmed FEC filing or Ohio SOS registration event is auto-routed to Hot regardless of composite score. Political buying cycles are time-compressed.

2. **Healthcare HC-1/HC-2 floor:** Confirmed Practice Administrator or Health System VP contacts with a confirmed healthcare org receive a minimum composite score of 50 (Warm floor) — never Cold on first enrichment.

3. **Sub-budget disqualification:** If Apollo enrichment returns company revenue < $500K (Local Business) or no ad budget signal and the contact is not in HC/Political, cap composite score at 45 (Cold) and flag for partner referral list. Do not create Andy task.

4. **High-single-signal override:** Any single signal with a raw score ≥ 35 in Signal's system (e.g., "Email reply," "FEC filing," "Health system RFP") triggers Hot classification regardless of composite score.

---

## 3. Qualification Criteria by Vertical

### Healthcare

A lead is **qualified (SQL-eligible)** when:
- Org type is medical practice, hospital/health system, pharma, or medtech
- Geography: Ohio primary; Midwest expansion acceptable
- Monthly ad budget ≥ $3,000 (or unconfirmed but org size suggests it)
- Decision-maker title present: Practice Administrator, VP Marketing, Director Digital, CMO, Pharma Brand Manager
- No active HIPAA compliance investigation or known agency block
- If health system: 100+ beds OR multi-practice group with ≥ 5 providers

**Disqualifiers:** Solo-provider private practice with no marketing staff; non-Ohio org without expansion intent.

**HIPAA gate:** All Healthcare leads must be flagged with `leadengine_hipaa_flag = pending` on creation. No automated HC outreach begins until flag is cleared by compliance review. See HC-1 HIPAA checklist.

---

### Political

A lead is **qualified** when:
- Active Ohio campaign, PAC, advocacy org, or ballot initiative committee
- FEC filing confirmed OR Ohio SOS registration active in current cycle
- Cycle budget: ≥ $25,000 estimated (congressional), ≥ $10,000 (state legislative), ≥ $20,000 (PAC/advocacy)
- Decision-maker: Campaign Manager, Digital Director, PAC Director, Political Director, Comms Director
- District is in SpecTarget's IQM-active coverage (OH-1, OH-7, OH-9, OH-13, Columbus/Cleveland/Cincinnati corridors)
- Race window: Active within 12 months of election day

**Disqualifiers:** Inactive committee (no spending in 180 days), federal-only advocacy org with no Ohio footprint.

---

### B2B Retail

A lead is **qualified** when:
- Retail brand, CPG company, or retail chain with regional Ohio presence
- Monthly digital ad budget ≥ $5,000 estimated
- Active programmatic or paid media investment (Semrush/Spyfu detectable)
- Decision-maker: VP Marketing, Digital Marketing Director, Performance Marketing Manager, CMO
- Use case fit: geo-fencing competitor retail, foot traffic driving, loyalty program prospecting, seasonal surge campaigns

**Disqualifiers:** Pure e-commerce with no physical locations (no geo-fence use case), franchise-only operations (national ad fund controls budget — no local decision-maker).

---

### Real Estate

A lead is **qualified** when:
- Developer, commercial real estate firm, large residential brokerage, or property management company
- Monthly marketing budget ≥ $2,500
- Ohio-based or active in Ohio market
- Decision-maker: Owner, Managing Broker, VP Marketing, Director of Sales
- Use case fit: geo-fencing competitor properties or open house events, reaching homebuyers in target neighborhoods, CTV/display for new development launches

**Disqualifiers:** Single-agent realtor (insufficient budget); REIT or national brokerage franchise (national agency controls budget).

---

### Finance / Financial Services

A lead is **qualified** when:
- RIA, regional bank, credit union, insurance agency, or financial advisory firm
- AUM ≥ $50M (for RIAs) OR revenue ≥ $1M (for regional banks/credit unions/insurance)
- Monthly marketing budget ≥ $2,500
- Ohio-based
- Decision-maker: CMO, VP Marketing, Marketing Director, Owner/Principal
- Use case fit: geo-fencing competitor branches or financial district offices, high-net-worth audience targeting, programmatic prospecting for retirement/wealth management services

**Disqualifiers:** National bank or mega-institution (centralized national marketing; no local decision-maker), sub-$500K AUM advisor (no realistic budget).

---

## 4. Scoring Operations

### Data Inputs by Source

| Score Component | Primary Source | Secondary Source | Update Frequency |
|----------------|---------------|-----------------|-----------------|
| ICP Match Score | Apollo.io enrichment | Manual review | On lead creation; refresh at 90 days |
| Intent Score | Signal Hot Lead Feed + Bombora | HubSpot behavioral events | Weekly (Signal feed) + real-time (HubSpot) |
| Fit Score | Apollo.io enrichment | Semrush/Spyfu (ad spend), LinkedIn (decision-maker) | On enrichment; refresh at 90 days |
| Composite Score | Calculated | — | Recalculated on each component update |

### Score Refresh Rules

- **Apollo enrichment refresh:** Every 90 days for Warm/Cold leads; every 60 days for Hot leads.
- **Intent Score decay:** Normalized Intent Score decays 10% every 30 days of inactivity (no new signal events). Exception: Political leads within 60 days of election day — scores frozen.
- **Manual override:** Sales (Andy Walton) can manually override composite score with a documented reason logged in HubSpot note.

---

## 5. LeadEngine Integration Points

| System | Role in Scoring | Integration Method |
|--------|----------------|-------------------|
| Apollo.io API | ICP Match + Fit Score inputs | API → Scout enrichment pipeline |
| Signal agent | Intent Score feed | Weekly Hot Lead Feed JSON + Zapier webhook |
| HubSpot | Score storage, routing, decay | Native properties + Workflows |
| Bombora | Intent Score contribution | Bombora HubSpot app (Phase C) |
| IQM | Political intent signals | IQM → Signal → HubSpot webhook |

---

## Revision History

| Date | Author | Notes |
|------|--------|-------|
| 2026-03-27 | Sales | Initial version — LeadEngine Phase A deliverable |
