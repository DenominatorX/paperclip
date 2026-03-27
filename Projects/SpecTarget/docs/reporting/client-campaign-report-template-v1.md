# SpecTarget Client Campaign Report — Template v1

_Owner: Report Agent · Created: 2026-03-26_
_Vertical coverage: Healthcare (HC-1), Political, Local Business / B2B_
_Status: Template — populate with live Atlas data feed before client delivery_
_Source inputs: [analytics-dashboard-structure-v1.md](../strategy/analytics-dashboard-structure-v1.md), [paid-ads-campaign-structure-v1.md](../campaigns/paid-ads-campaign-structure-v1.md), [master-icp-Q1-2026.md](../strategy/master-icp-Q1-2026.md)_
_Related: [client-comms-framework-v1.md](../strategy/client-comms-framework-v1.md) · [client-report-template-hc1-v1.md](../strategy/client-report-template-hc1-v1.md)_

---

## Report Layer Architecture

This template is the **Report Agent's internal working document** — the full data-rich version used to populate analysis and drive narrative. It is **not sent directly to clients**.

The client-facing delivery flow is:

```
Atlas data feed (JSON)
        │
        ▼
Report Agent (this template) — full analysis + narrative drafting
        │
        ▼
Client Agent review — tone calibration per comms framework
        │
        ▼
[client-report-template-hc1-v1.md] — simplified monthly brief sent to Andy Walton / client
        │
        ▼
Canvas Agent — cover page + PDF export
```

For tone and translation rules governing client-facing language, see [client-comms-framework-v1.md](../strategy/client-comms-framework-v1.md).

---

## How to Use This Template

1. **Replace all `[PLACEHOLDER]` values** with live data from the Atlas weekly campaign summary object.
2. **Select the vertical-specific KPI section** that matches the client (Section 4). Delete the others before delivery.
3. **Complete the compliance block** (Section 7) — this is mandatory and cannot be omitted.
4. **Tone:** Internal analysis language is fine here. When writing narrative text that will flow into the client-facing template, apply the translation rules in Section 0 below.
5. **Delivery:** This document feeds [client-report-template-hc1-v1.md](../strategy/client-report-template-hc1-v1.md). Full export (PDF) is handled by Canvas agent after Client agent review.

---

## Section 0 — Narrative Translation Reference

_Apply when converting internal analysis into client-facing language. Source: [client-comms-framework-v1.md](../strategy/client-comms-framework-v1.md) Part 3._

| Internal Language | Client-Facing Translation |
|---|---|
| "Data-driven MTA attribution model" | "We connect your ad spend to real outcomes — leads, calls, appointments — not just clicks" |
| "Geo-fence 150m perimeter, dwell ≥5min" | "We fence [Competitor's building]. Anyone who spends time there in the next 30 days sees your ad" |
| "IP targeting — physician office ranges" | "We reach doctors at their desks — not random users who match a demographic profile" |
| "CPM optimization, frequency cap 7×" | "We control how often people see your ads — enough to build recognition, not so much they tune you out" |
| "Programmatic display viewability 72%" | "7 in 10 of your ads are actually seen on-screen, not buried at the bottom of a page" |
| "CTR 0.12% — above benchmark" | "Your click rate is healthy — we're reaching the right people, and the right people are engaging" |
| "Anomaly flag — pacing deviation +18%" | "We spotted your campaign spending slightly ahead of pace. We're adjusting so you don't overspend your budget" |
| "Attribution window — 30-day lookback" | "If someone saw your ad and then called you within 30 days, we credit that ad for helping generate the call" |
| "Segment CPL rising — audience fatigue" | "Your cost per lead is trending up — time to refresh the creative or expand reach" |
| "IQM DSP — voter file match" | "We match your voter list to real ad inventory. Your message reaches your exact voters" |

**Tone by vertical (summary):**
- **HC-1 (Practice Admin):** Trust-first, plain language, lead with compliance confirmation, quantify in patient terms. Never use DSP/MTA/programmatic jargon without plain-language follow-up.
- **HC-2 (Health System VP):** Executive-level, data-confident, competitive framing, share-of-voice language.
- **POL-1 (Campaign Manager):** Urgent, direct, daily cadence during 90-day window, lead with blockers first.
- **LB-1 (Columbus SMB):** Conversational, hyper-local, keep reports to 1 page, lead with calls/customers not impressions.

---

## COVER

> **[CLIENT PRACTICE NAME]**
> Campaign Performance Report
>
> **Period:** [e.g., March 10–31, 2026]
> **Prepared by:** SpecTarget
> **Account Lead:** Andy Walton
> **Date Delivered:** [YYYY-MM-DD]

---

## Section 1 — Executive Summary

**One paragraph. Written for the practice administrator. Lead with the win, then context, then what's next.**

> [CLIENT NAME]'s campaign delivered **[X] qualified leads** in [period] — [Y new patient appointment inquiries and Z tracked phone calls] — at a blended cost of **$[CPL] per lead**, within the $[target CPL] target range. Total ad spend was **$[spend]**, producing an estimated **[ROAS]× return** based on a $[avg patient value] average new patient value. [One sentence on strongest performing channel.] The next optimization priority is [one sentence].

### Headline Numbers

| Metric | This Period | Prior Period | Change |
|---|---|---|---|
| Total Spend | $[X] | $[X] | [±%] |
| Qualified Leads (Form + Call) | [X] | [X] | [±%] |
| Cost per Lead (Blended) | $[X] | $[X] | [±%] |
| Estimated ROAS | [X]× | [X]× | [±%] |
| New Patient Inquiries | [X] | [X] | [±%] |
| Budget Pacing | [X]% of plan | [X]% of plan | — |

> **Compliance note:** All metrics above are aggregate and device-level only. No patient health information (PHI) is present in any data cited in this report. See Section 7.

---

## Section 2 — Campaign Performance by Program

### Program 1: Google Search

| Campaign | Spend | Impressions | Clicks | CTR | CPC | Conversions | Conv. Rate | CPL |
|---|---|---|---|---|---|---|---|---|
| [A] HIPAA-Intent | $[X] | [X] | [X] | [X]% | $[X] | [X] | [X]% | $[X] |
| [B] Service Line Acquisition | $[X] | [X] | [X] | [X]% | $[X] | [X] | [X]% | $[X] |
| **Program Total** | **$[X]** | | | | | **[X]** | | **$[X]** |

**Performance vs. benchmark:**
- CTR target: >4.0% → Actual: [X]% → [✅ On target / ⚠️ Below target]
- CPL target: <$250 → Actual: $[X] → [✅ On target / ⚠️ Above target]

**Top search terms driving conversions this period:**
1. [term] — [X] conversions
2. [term] — [X] conversions
3. [term] — [X] conversions

**Action items from Google Search:**
- [ ] [e.g., Add negative keywords: [list]; rationale: [X] clicks from irrelevant terms]
- [ ] [e.g., Increase bid on [ad group]; CTR is [X]% above account average]

---

### Program 2: Programmatic Display (IQM DSP)

| Campaign | Spend | Impressions | CPM | CTR | Viewability | Conv. | CPL |
|---|---|---|---|---|---|---|---|
| [C] Competitor Geo-Fence | $[X] | [X] | $[X] | [X]% | [X]% | [X] | $[X] |
| [D] Catchment Area Reach | $[X] | [X] | $[X] | [X]% | [X]% | [X] | $[X] |
| [E] HCP/Practice IP (ABM) | $[X] | [X] | $[X] | [X]% | [X]% | [X] | $[X] |
| **Program Total** | **$[X]** | | | | | **[X]** | **$[X]** |

**Geo-Fence Detail (Campaign C):**

| Fence Location | Impressions Served | Dwell Match Rate | Walkthrough Rate | Fence Precision Score |
|---|---|---|---|---|
| [Competitor Clinic 1] | [X] | [X]% | [X]% | [X]/100 |
| [Competitor Clinic 2] | [X] | [X]% | [X]% | [X]/100 |
| [Urgent Care Chain — Location] | [X] | [X]% | [X]% | [X]/100 |

- Target dwell match rate: >40% → Actual: [X]% → [✅ / ⚠️]
- Target walkthrough rate: 2–8% → Actual: [X]% → [✅ / ⚠️]
- Fence precision score floor: >85/100 → All fences at: [min score seen]

> **Why this matters:** Competitor geo-fencing reaches patients who physically visited a competing practice in the last 30 days. These are not cold audiences — they are active healthcare decision-makers. A [X]% walkthrough rate means approximately [X patients] from this fence returned to a tracked location or completed a conversion event within the attribution window.

---

### Program 3: Meta (Facebook / Instagram)

| Campaign | Spend | Reach | Impressions | CPM | CTR | CPC | Leads | CPL |
|---|---|---|---|---|---|---|---|---|
| [F] Awareness / Social Proof | $[X] | [X] | [X] | $[X] | [X]% | $[X] | [X] | $[X] |
| [G] Retargeting | $[X] | [X] | [X] | $[X] | [X]% | $[X] | [X] | $[X] |
| **Program Total** | **$[X]** | | | | | | **[X]** | **$[X]** |

**Campaign G — Retargeting Ad Set Breakdown (GA4 audience segments):**

| Ad Set | GA4 Segment | Audience Size | Spend | Leads | CPL | Target CPL |
|---|---|---|---|---|---|---|
| G-1: Core retargeting | `healthcare_no_lead` (30-day, excl. converters) | [N] users | $[X] | [X] | $[X] | $100–$140 |
| G-2: Pricing intent | `pricing_intent` (30-day) | [N] users | $[X] | [X] | $[X] | $80–$120 |
| G-3: Compliance warm | `compliance_engaged` (30-day, excl. converters) | [N] users | $[X] | [X] | $[X] | $100–$140 |

_Note: Campaign G requires minimum 100 users per GA4 segment before Meta can deliver. Flag in anomaly log if any segment falls below threshold. Segments built via Meta Pixel + Conversions API (server-side, required for iOS signal recovery). Landing page: `/healthcare/audit`._

**Meta compliance reminder:** No health condition targeting, no lookalike audiences seeded with health data, no creative implying knowledge of viewer's health status. All placements confirmed compliant this period: [✅ Yes / ⚠️ Review needed].

---

## Section 3 — Attribution Analysis

### 3.1 Multi-Touch Attribution Model

**Model applied this period:** [Data-Driven MTA / Time-Decay / Linear] ([X] total conversions this period; model threshold: 50+ for MTA)

**Attribution lookback window:** [30 days (consumer) / 90 days (B2B/healthcare)]

### Channel Contribution to Conversions

| Channel | Attributed Conversions | Attribution % | Spend | Channel ROAS |
|---|---|---|---|---|
| Google Search | [X] | [X]% | $[X] | [X]× |
| Programmatic — Geo-Fence | [X] | [X]% | $[X] | [X]× |
| Programmatic — Catchment | [X] | [X]% | $[X] | [X]× |
| Meta | [X] | [X]% | $[X] | [X]× |
| **Total** | **[X]** | 100% | **$[X]** | **[X]×** |

**Most common conversion path this period:**
> [e.g., Geo-fence impression → Google Search click → Form submission] — [X]% of tracked conversions

**Assist channel highlight:**
> [e.g., Programmatic catchment display appeared in the path for [X]% of Google Search conversions, contributing credit despite not being the last touch. Without this channel, estimated lead volume would be [X]% lower at current budget.]

### 3.2 Estimated Pipeline Value

| Source | Leads | Avg Patient Value | Estimated Pipeline |
|---|---|---|---|
| Form submissions | [X] | $[X] | $[X] |
| Tracked phone calls | [X] | $[X] | $[X] |
| Appointment bookings (if pixel'd) | [X] | $[X] | $[X] |
| **Total** | **[X]** | | **$[X]** |

**Estimated ROAS:** $[pipeline] ÷ $[ad spend] = **[X]×**
_(Pipeline value based on $[avg patient value] average new patient lifetime value as provided by [CLIENT NAME]. Actual closed revenue not verified — estimate only.)_

---

## Section 4 — Vertical-Specific KPIs

_Select the applicable section below. Delete the others before delivery._

---

### 4A: Healthcare Vertical (HC-1: Medical Practice Administrator)

| KPI | Target | Actual | Status |
|---|---|---|---|
| New patient inquiry volume | [X]/mo | [X] | [✅/⚠️/🔴] |
| Cost per new patient inquiry | <$[X] | $[X] | [✅/⚠️/🔴] |
| HCP reach rate (IP targeting) | [X]% of target list | [X]% | [✅/⚠️/🔴] |
| HIPAA compliance flags | 0 | [X] | [✅ required] |
| Competitor fence dwell match rate | >40% | [X]% | [✅/⚠️/🔴] |

**HIPAA compliance status this period:** All confirmed compliant — no individual health data processed; all geo-fence data reported at aggregate/device level. [Or: ⚠️ Flag [description] — review required.]

---

### 4B: Political Vertical

| KPI | Target | Actual | Status |
|---|---|---|---|
| Voter file match rate | [X]% | [X]% | [✅/⚠️/🔴] |
| GOTV impression delivery rate | [X]% of target universe | [X]% | [✅/⚠️/🔴] |
| Cost per voter contact | <$[X] | $[X] | [✅/⚠️/🔴] |
| Geo-fence polling place engagement rate | >[X]% | [X]% | [✅/⚠️/🔴] |
| FEC-reportable spend tracked | 100% | [X]% | [✅ required] |

**FEC compliance note:** All political ad spend reported in this period is FEC-reportable. Spend breakdown by platform is available in the supplemental FEC exhibit (Appendix A). No individual-level voter tracking data is included in this report. See Section 7.

---

### 4C: B2B SaaS / ABM Vertical

| KPI | Target | Actual | Status |
|---|---|---|---|
| Named account reach rate | [X]% of target list | [X]% | [✅/⚠️/🔴] |
| Account engagement score (avg) | >[X] | [X] | [✅/⚠️/🔴] |
| Pipeline influenced (stage movement) | [X] accounts | [X] | [✅/⚠️/🔴] |
| LinkedIn engagement rate | >[X]% | [X]% | [✅/⚠️/🔴] |

---

### 4D: Local Business / DTC Vertical

| KPI | Target | Actual | Status |
|---|---|---|---|
| ROAS (Meta + Google) | >3× | [X]× | [✅/⚠️/🔴] |
| Store visit conversion rate | [X]% | [X]% | [✅/⚠️/🔴] |
| Seasonal pacing efficiency | 95–105% | [X]% | [✅/⚠️/🔴] |

---

## Section 5 — Optimization Activity This Period

### Active A/B Tests

| Test | Campaign | Variable Tested | Hypothesis | Start Date | Status |
|---|---|---|---|---|---|
| [Test ID] | [Campaign] | [Headline / Offer / CTA / Format] | [If we change X, we expect Y because Z] | [Date] | [Running / Winner: Variant A / Inconclusive] |

### Completed Tests — Results This Period

| Test | Winner | Lift | Action Taken |
|---|---|---|---|
| [Test ID] | [Variant A / B / Control] | [+X% CPL improvement] | [e.g., Scaled winner to 100% of impressions; added loser to exclusion list] |

### Budget Optimization Actions

| Date | Action | Rationale | Impact Estimate |
|---|---|---|---|
| [Date] | [e.g., Shifted $[X] from Meta awareness to Google Search HIPAA-intent] | [CTR on Search +[X]%; Meta CPL above target for 7 days] | [+[X] estimated leads/mo] |
| [Date] | [e.g., Paused [ad variant] in Campaign C geo-fence] | [CTR <0.05% for 14 days; A/B test inconclusive] | [Cost efficiency, no volume loss] |

---

## Section 6 — Anomaly Log

_Any anomalies detected by Atlas's automated monitoring during this period._

| Alert | Severity | Date | Metric | Value | Benchmark | Action Taken |
|---|---|---|---|---|---|---|
| [e.g., CPM spike — Campaign C] | Warning | [Date] | CPM | $[X] | $[X] (7-day avg) | [Bid cap applied; under review] |
| — | — | — | — | — | — | No anomalies detected this period |

---

## Section 7 — Compliance Statement

**This section is mandatory and must not be edited for substance. It may be reformatted for layout.**

### Healthcare Campaigns (HIPAA)

> This report contains only aggregate and device-level advertising performance data. No individually identifiable health information (PHI) as defined under HIPAA has been collected, processed, or included in this report. All geo-fence campaigns operated against device IDs only; no health condition data was used for targeting. SpecTarget's programmatic delivery complies with the Business Associate Agreement (BAA) in place between SpecTarget and all applicable ad technology vendors (IQM, Google, Meta). Compliance status this period: **[✅ Confirmed compliant / ⚠️ See flag in Section 4A]**.

### Political Campaigns (FEC)

> All political advertising expenditures reported herein are intended to comply with applicable Federal Election Commission (FEC) disclosure requirements. Individual-level voter data has not been stored or reported beyond what is permitted under Ohio election law and FEC guidance. GOTV reach metrics are reported in aggregate only. A full FEC-formatted spend exhibit is available as Appendix A upon request.

### General Data Notice

> All performance data in this report is sourced from SpecTarget's analytics platform (Atlas), which reconciles raw DSP data against billing statements. Numbers may differ slightly from platform-native dashboards due to deduplication, impression validation (IAB viewability standard), and attribution model normalization. Discrepancies >3% from DSP-reported spend are flagged for reconciliation before client delivery.

---

## Section 8 — Next Period Recommendations

**Lead with the highest-leverage action. Keep to 3–5 bullets. Be specific — no vague "continue to monitor" entries.**

1. **[Recommendation 1 — e.g., Launch Campaign E (HCP IP Targeting)]:** [Rationale: ABM layer will reinforce Scout outbound sequences to the same practice admin list. Expected impact: [X]–[X] net new decision-maker impressions at [X] target offices. Budget required: $[X]/mo additional.]

2. **[Recommendation 2 — e.g., Expand geo-fences to [2 new competitor locations]]:** [Rationale: [Competitor name] opened a second urgent care location in [Columbus suburb] in [month]. Adding this fence targets patients actively choosing between providers. No additional budget needed — reallocate [X]% from underperforming [Campaign D] catchment zone.]

3. **[Recommendation 3 — e.g., Activate CTV/OTT for catchment reach]:** [Rationale: Campaign D display performance has plateaued at [X]% CTR for 3 consecutive weeks. Adding CTV ($[X]/mo) introduces a new format to the same geographic audience. A/B: CTV+display vs. display-only for 30 days.]

4. **[Recommendation 4 — e.g., A/B test new offer: "Free HIPAA Compliance Audit"]:** [Rationale: Current offer ("Free Practice Audit — 48 hrs") is converting at [X]% on landing page. Hypothesis: explicitly naming HIPAA compliance reduces objection from risk-averse practice admins. MDE: 25% lift in form-fill rate. Duration: 21 days.]

5. **[Optional: Budget recommendation]:** [e.g., Current pacing at [X]% of plan. Budget on track / Recommend increasing to $[X]/mo to capture volume available in [channel] during [seasonal period].]

---

## Appendix A — FEC Spend Exhibit _(Political clients only)_

| Platform | Campaign | Ad Type | Period | Total Spend | FEC Category |
|---|---|---|---|---|---|
| IQM DSP | [Campaign name] | Digital display | [Date range] | $[X] | Independent expenditure |
| Google Ads | [Campaign name] | Search | [Date range] | $[X] | Independent expenditure |
| Meta | [Campaign name] | Social display | [Date range] | $[X] | Independent expenditure |
| **Total** | | | | **$[X]** | |

_Prepared for FEC disclosure reference. Final FEC filing is the responsibility of the authorized committee treasurer. SpecTarget provides this exhibit as a reporting aid only._

---

## Appendix B — Glossary _(include for first-time clients)_

| Term | Plain-English Definition |
|---|---|
| CPM | Cost per 1,000 ad impressions. Lower is more efficient for awareness campaigns. |
| CPC | Cost per click. Lower is more efficient for traffic-driving campaigns. |
| CTR | Click-through rate. % of people who saw the ad and clicked it. |
| Conversion Rate | % of clicks that completed the desired action (form fill, phone call). |
| ROAS | Return on ad spend. $3× ROAS = $3 in pipeline value per $1 of ad spend. |
| Geo-Fencing | Serving ads to people who physically enter a defined geographic boundary. |
| Walkthrough Rate | % of users served a geo-fence ad who later visited a tracked location. |
| CPL | Cost per lead. Total spend ÷ total qualified leads generated. |
| Attribution | The method for giving conversion credit to the ad touchpoints in a buyer's journey. |
| MTA | Multi-touch attribution. Distributes conversion credit across all ads in the path. |
| Programmatic | Automated, real-time ad buying via a DSP (demand-side platform) like IQM. |
| Viewability | % of ads meeting the IAB standard: 50% of pixels in view for ≥1 second. |

---

_Template v1 produced by Report Agent for Phase 5: Client & Creative Layer (SPE-6)._
_Updated: 2026-03-26 — added Section 0 translation reference (aligned with client-comms-framework-v1.md), updated Meta Campaign G with GA4 retargeting audience segments (aligned with paid-ads-campaign-structure-v1.md v2), added report layer architecture diagram._
_Next revision: After first live campaign data cycle or CMO-requested changes._
_Feeds: Canvas agent (cover design + PDF export), Client agent (delivery workflow + tone review), Strat/CMO (review before client send)._
_See also: [client-comms-framework-v1.md](../strategy/client-comms-framework-v1.md) · [client-report-template-hc1-v1.md](../strategy/client-report-template-hc1-v1.md)_
