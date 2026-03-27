# LeadEngine — Intent Scoring Model v1

_Owner: Signal Intelligence Agent · Last updated: 2026-03-27_
_Status: Phase A — Active. Bombora integration spec is a placeholder pending Phase C activation._

---

## Overview

This document defines how LeadEngine scores intent signals to produce the **Intent Score** component of the composite lead score. The Intent Score (35% of total composite) measures behavioral evidence that a prospect is actively in-market for SpecTarget's services.

**Phase A signal sources (live):**
- IP targeting signals (site visits, network-level behavioral data)
- Apollo / hiring signals (job posting activity)
- G2 / TrustRadius buyer intent
- Competitor site visits (detected via IP targeting layer)

**Phase C signal source (future — not blocking Phase A):**
- Bombora Company Surge intent data (placeholder section below)

> **Design principle:** Score signals that indicate active research, competitive evaluation, or organizational growth triggers — not just form fills. Catch buyers before they raise their hand.

---

## 1. LeadEngine Composite Score Structure

LeadEngine generates a composite lead score (0–100) for each account. The Intent Score is one of three components:

| Component | Weight | Description |
|---|---|---|
| **ICP Match Score** | 40% | Alignment to master ICP: industry, company size, geography, budget proxy, tech stack |
| **Intent Score** | 35% | Behavioral signals indicating active research or buying intent _(this document)_ |
| **Fit Score** | 25% | Firmographic quality: growth trajectory, decision-maker access, budget indicators |

**Score thresholds (composite):**

| Tier | Range | Routing |
|---|---|---|
| **Hot** | 75–100 | Immediate outreach queue → Scout within 48h; Addy activates targeting |
| **Warm** | 50–74 | Nurture sequence → Scout cadence; Addy serves awareness ads |
| **Cold** | <50 | Holding pool; re-evaluate quarterly |

---

## 2. Signal → Score Weight Mapping

The raw Intent Score (0–100 points, before weighting into composite) is calculated from the signal categories below.

### 2.1 IP / Site Visit Signals

These are Phase A primary signals — identified via SpecTarget's IP targeting layer and first-party behavioral data.

| Signal | Description | Base Points |
|---|---|---|
| **SpecTarget site visit — pricing page** | Account device/IP visits pricing or "get a quote" page | 35 |
| **SpecTarget site visit — services page** | Account device/IP visits services or capabilities page | 18 |
| **SpecTarget site visit — case study / results page** | Research-stage engagement with proof content | 22 |
| **Competitor site visit (IP-detected)** | Account IP observed visiting a competing agency's site (The Media Captain, OuterBox, WebFX, etc.) | 28 |
| **Competitor agency research (multi-site)** | Account IP observed visiting 2+ competitor sites within 14 days (active vendor evaluation signal) | 40 |
| **Programmatic / geo-fencing research** | Account IP browsing DSP educational content, "what is geo-fencing" type queries | 20 |
| **Healthcare programmatic research** | Account IP consuming HIPAA-compliant marketing or healthcare programmatic content | 25 |
| **Political DSP research** | Account IP consuming political advertising or IQM/DSP content | 25 |

---

### 2.2 Hiring Signal (Apollo / Job Posting)

Job postings indicate organizational investment in marketing capabilities — a reliable mid-funnel buying signal.

| Signal | Description | Base Points |
|---|---|---|
| **Marketing Director / VP Marketing hire** | Target org posted VP Marketing, Director of Marketing, or CMO role (active budget = active buyer) | 30 |
| **Digital Marketing Manager hire** | Posted digital marketing or demand gen role — tech stack expansion signal | 22 |
| **Programmatic / paid media specialist hire** | Explicitly hiring for programmatic or paid media — evaluating or scaling this capability | 35 |
| **Healthcare marketing role hire** | Healthcare org posting any marketing role — practice growth signal | 28 |
| **Geo-fencing / location marketing role hire** | Any org posting geo-fencing, location-based marketing, or DSP-specific roles | 38 |

---

### 2.3 G2 / TrustRadius Buyer Intent

G2 and TrustRadius provide account-level signals when users from a target company are researching competitive products or services.

| Signal | Description | Base Points |
|---|---|---|
| **G2 — competitive agency profile view** | Account employees viewing profiles of competing agencies or DSP vendors on G2 | 25 |
| **G2 — programmatic / DSP category browse** | Account browsing the programmatic advertising or DSP category on G2 | 20 |
| **TrustRadius — marketing tech evaluation** | Account evaluating marketing automation, ad tech, or agency management tools | 18 |
| **G2 — HIPAA marketing / healthcare ad tech** | Account viewing healthcare-specific ad tech profiles (strong vertical intent signal) | 30 |
| **G2 — political advertising platforms** | Account browsing political advertising or political DSP category | 28 |

---

### 2.4 Competitor Evaluation Signals (Observed)

Signals indicating a prospect is in active vendor evaluation mode.

| Signal | Description | Base Points |
|---|---|---|
| **Competitor proposal / RFP activity** | Observable signal that account has issued or is receiving agency pitches (job posts, consultant engagement, social signals) | 40 |
| **Contract renewal window** | Known vendor contract renewal period based on engagement history or public records | 25 |
| **Agency dissatisfaction signal** | Account personnel posts or engagement signals indicating frustration with current agency | 30 |

---

### 2.5 Content & Engagement Signals (First-Party)

Signals from SpecTarget's own content and outreach.

| Signal | Description | Base Points |
|---|---|---|
| **Gated content download** | Downloaded whitepaper, case study, or guide from SpecTarget site | 28 |
| **Webinar registration** | Registered for SpecTarget webinar or event | 22 |
| **Webinar live attendance** | Attended live (higher intent than just registering) | 32 |
| **Email reply (any)** | Replied to Scout cold outreach sequence | 38 |
| **Email click** | Clicked a link in outreach email | 15 |
| **LinkedIn ad click-through** | Clicked a SpecTarget LinkedIn ad (not organic page visit) | 14 |
| **LinkedIn profile view (key personnel)** | Viewed Andy Walton or senior SpecTarget team on LinkedIn | 10 |

---

### 2.6 Bombora Surge Intent — PLACEHOLDER (Phase C)

> **Board directive 2026-03-27:** Bombora integration is on hold. This section is a design placeholder for Phase C activation. Phase A proceeds without Bombora.

When activated, Bombora will provide account-level topic surge scores. The integration will slot in as follows:

| Signal (Future) | Description | Planned Base Points |
|---|---|---|
| **Bombora surge — programmatic advertising** | Account surging on "programmatic advertising," "display advertising," "DSP" topics | 30 |
| **Bombora surge — geo-fencing** | Account surging on "geo-fencing," "location-based advertising," "mobile targeting" topics | 28 |
| **Bombora surge — healthcare marketing** | Account surging on "healthcare programmatic," "HIPAA marketing," "patient acquisition digital" | 32 |
| **Bombora surge — political advertising** | Account surging on "political digital," "voter targeting," "political DSP" | 30 |
| **Bombora surge — ABM / IP targeting** | Account surging on "account-based marketing," "IP targeting," "ABM platform" | 25 |

**Activation requirements for Phase C:**
- Bombora API access provisioned (or weekly CSV export configured)
- Topic cluster definitions confirmed with Signal + Atlas
- HubSpot property schema updated to receive Bombora surge scores
- Threshold calibration: pull top 20% surging accounts per topic cluster weekly

---

## 3. Score Calculation

### Raw Intent Score Formula

```
Raw Intent Score = Σ(Base Points × Recency Multiplier)
```

**Recency Multiplier:**

| Signal Age | Multiplier |
|---|---|
| 0–7 days | 1.0× |
| 8–14 days | 0.8× |
| 15–30 days | 0.6× |
| 31–60 days | 0.35× |
| 60+ days | 0.1× (signal cold — effectively decayed) |

**Signal cap:** Maximum raw Intent Score before composite weighting = 100 points. Scores above 100 are capped.

**Multi-signal stacking bonus:** If 3+ signals from different categories (§2.1–§2.5) fire on the same account within a 30-day window, apply +15 stacking bonus before cap. Cross-category convergence is a strong purchase indicator.

### Composite Contribution

```
Intent Component = min(Raw Intent Score, 100) × 0.35
```

This Intent Component feeds into:
```
Composite Score = (ICP Match Score × 0.40) + (Intent Component) + (Fit Score × 0.25)
```

---

## 4. Hot Lead Alert Rules

Hot Lead Alerts trigger immediate routing to Scout and Addy outside of the weekly feed cycle.

### 4.1 Score-Based Alert

Any account reaching a composite score ≥ 75 triggers a Hot Lead Alert within the current processing cycle (daily).

### 4.2 Single-Signal Override Alerts

The following individual signals — regardless of composite score — trigger immediate Hot classification:

| Trigger Signal | Override Threshold | Rationale |
|---|---|---|
| Email reply (any) | Any reply | Replied = engaged; outreach is live |
| Competitor multi-site evaluation | 2+ competitor sites in 14 days | Active vendor evaluation window |
| Competitor proposal / RFP signal | Any observation | Near-term decision |
| Programmatic specialist hire posting | Base ≥ 35 | Explicit budget activation |
| Healthcare org RFP for marketing | Any observation | Long cycles mean get in early |
| G2 HIPAA marketing / healthcare ad tech | Base ≥ 30 | Vertical-specific, high value |
| Political DSP research signal | Any observation | Compressed cycle; move fast |

### 4.3 Vertical-Adjusted Activation Thresholds

Healthcare and political accounts activate at lower composite thresholds due to sales cycle dynamics:

| Vertical | Hot Threshold | Rationale |
|---|---|---|
| Healthcare | 60 (vs standard 75) | Long sales cycles; get in early |
| Political | 55 (vs standard 75) | Compressed cycle; speed beats nurture |
| B2B SaaS | 75 (standard) | Standard consideration cycle |
| Local Business / SMB | 70 | Shorter cycle but lower urgency |

### 4.4 Vertical Weight Modifier

Applied to raw Intent Score before composite roll-up:

| Vertical | Modifier |
|---|---|
| Healthcare (active account) | 1.2× |
| Political (cycle-active) | 1.15× |
| B2B SaaS | 1.0× |
| Local Business | 0.9× |

### 4.5 Alert Routing

| Alert Type | Destination | SLA |
|---|---|---|
| Hot Lead Alert (score-based) | Scout (outreach), Addy (targeting) | Within 48h of alert generation |
| Single-signal override | Scout (priority queue) | Within 24h |
| Geo-fence event trigger | Addy (campaign activation) | 5+ days before event |
| Political cycle alert | Addy, CMO | Same-day delivery |

---

## 5. Data Source Integration Map

| Signal Category | Primary Source (Phase A) | Secondary | Future (Phase C) |
|---|---|---|---|
| IP / site visit | SpecTarget IP targeting layer, HubSpot/GA4 pixel | First-party cookieless ID | — |
| Competitor site visits | IP targeting (reverse lookup) | DV360 contextual | — |
| Hiring signals | Apollo.io API (job posting feed) | LinkedIn Sales Navigator | — |
| G2 / TrustRadius | G2 Buyer Intent feed, TrustRadius intent | — | — |
| Content / webinar | HubSpot CRM (form fill, attendance log) | — | — |
| Email engagement | HubSpot sequence tracking | Scout outreach platform | — |
| Bombora | — | — | Bombora Company Surge API |

---

## 6. HubSpot Property Schema (Signal-Owned Fields)

These contact/company properties must be created in HubSpot to store intent scoring data. Defined here for Atlas to implement.

| Property Name | Type | Populated By | Description |
|---|---|---|---|
| `le_intent_score_raw` | Number | Signal / LeadEngine | Raw intent score (0–100) |
| `le_intent_score_updated` | Date | Signal / LeadEngine | Last score calculation date |
| `le_top_signals` | Multi-line text | Signal / LeadEngine | Comma-separated list of triggering signal types |
| `le_signal_recency_days` | Number | Signal / LeadEngine | Days since most recent signal |
| `le_hot_alert_triggered` | Boolean | Signal / LeadEngine | Whether a single-signal override fired |
| `le_composite_score` | Number | Sales / LeadEngine | Final 0–100 composite score |
| `le_score_tier` | Dropdown | LeadEngine | hot / warm / cold |
| `le_vertical` | Dropdown | Scout / Signal | healthcare / political / b2b_saas / local |
| `le_bombora_surge_topics` | Multi-line text | Signal (Phase C) | Bombora topic surge labels when active |

---

## 7. Governance & Privacy

- **IP signals:** IP-level signals identify company/network, not individual users. No PII is captured or stored at the individual IP-match level.
- **Healthcare intent:** No PHI or individual health condition inference. All healthcare intent signals are account-level (company IP, org-level G2 activity, job postings).
- **CCPA:** California-resident data encountered in IP signals must be flagged. Exclude from targeting unless consent is established.
- **Bombora (when active):** Bombora Company Surge data is account-level only. No individual-level behavioral data is ingested.
- **Data retention:** Raw signal logs purged after 90 days. Scored records retained for 12 months for calibration purposes.

---

## 8. Calibration & Review Schedule

| Review | Frequency | Owner | Trigger |
|---|---|---|---|
| Threshold calibration | After first 30 days of live data | Signal + Strat | First Hot Lead Feed delivery |
| Signal weight review | Quarterly | Signal | After each full quarter of pipeline data |
| Bombora activation review | Phase C kickoff | Signal + CMO | Board Bombora budget decision |
| Vertical modifier review | Bi-annual | Signal + Strat | Post election cycle (Nov 2026) |

---

_v1 — Phase A. Bombora slot reserved. Thresholds to be calibrated after first live data cycle. Review with Strat (CMO) before full Scout/Addy activation._
