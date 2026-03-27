# SpecTarget A/B Test Framework — HC-1 Ad Creative (v1)

_Owner: Test (A/B Testing Agent) · Created: 2026-03-26_
_Vertical: Healthcare — Medical Practice Administrator (HC-1)_
_Source campaign: [docs/campaigns/paid-ads-campaign-structure-v1.md](../campaigns/paid-ads-campaign-structure-v1.md)_
_Status: Ready for activation — requires live campaign data for statistical validation_
_Linked task: [SPE-24](/SPE/issues/SPE-24)_

---

## Purpose

This framework defines the A/B testing methodology for all HC-1 ad creative across the three programs in the paid ads campaign structure: Google Search (Program 1), Programmatic Display / IQM DSP (Program 2), and Meta (Program 3).

It covers:
- Testing philosophy and statistical thresholds
- Per-campaign hypothesis templates and variant designs
- Test prioritization matrix
- Winner selection protocol
- Output feed format for Optix (AI Optimization Agent)

**Primary objective:** Identify which creative variants drive the highest-quality lead volume (form fills + tracked calls) at the lowest cost per lead (target: <$200 blended CPL) for the HC-1 practice administrator persona.

---

## Part 1: Testing Philosophy

### 1.1 Core Principles

| Principle | Application |
|---|---|
| **One variable at a time** | Change one element per test (headline, CTA, offer, format). Multi-variable tests require multivariate design with larger sample pools. |
| **Compliance-first constraint** | No test variant may introduce HIPAA exposure. All creative must be reviewed against compliance checklist before launch. |
| **Business signal, not vanity metric** | Primary success metric is CPL or qualified lead volume — not CTR or impressions. CTR may improve while lead quality drops; always include a downstream conversion check. |
| **Pre-register hypotheses** | Write the hypothesis before running. Prevents HARKing (Hypothesizing After Results are Known). |
| **Minimum detectable effect (MDE) discipline** | Don't run a test you can't detect. HC-1 campaign budgets are limited — run tests where the MDE is achievable given realistic traffic and conversion volumes. |

### 1.2 ICP Alignment

The HC-1 Medical Practice Administrator is:
- **Risk-averse** — compliance messaging reduces friction at the top of the funnel
- **Pragmatic** — ROI-specific copy ("20 new patients/month", "60-day ROI guarantee") converts better than feature descriptions
- **Skeptical of agencies** — social proof and specificity outperform generic claims
- **Referral-influenced** — peer and association signals (MGMA, ACHE) carry weight

Test variants should be anchored in these psychographic levers. Creative that doesn't connect to at least one of them is a weak hypothesis.

---

## Part 2: Statistical Thresholds

### 2.1 Significance and Confidence Standards

| Parameter | Standard | Notes |
|---|---|---|
| **Confidence level** | 95% (α = 0.05) | Standard for actionable decisions. Use 90% only for exploratory micro-tests. |
| **Statistical power** | 80% (β = 0.20) | Minimum power to detect the MDE. |
| **Minimum detectable effect (MDE)** | 20% relative lift | Campaigns with small budgets cannot detect smaller effects reliably. Do not run tests where the realistic MDE is below 15%. |
| **Minimum test duration** | 14 days | Never call a winner before 14 days, regardless of data volume. Day-of-week effects are significant for practice administrators. |
| **Maximum test duration** | 45 days | Beyond 45 days, external factors (season, competitive landscape) invalidate the control. |

### 2.2 Sample Size Requirements by Campaign

Based on campaign budgets and expected conversion rates (CPL targets from campaign structure):

| Campaign | Channel | Estimated Monthly Conversions (base) | Required Conversions per Variant | Estimated Days to Significance |
|---|---|---|---|---|
| A — Google Search HIPAA | Google Search | 8–15 leads/mo at $3K | 50–60 per variant | 45–60 days (run at full budget) |
| B — Service Line Acquisition | Google Search | 5–12 leads/mo | 50–60 per variant | 45–70 days |
| C — Competitor Geo-Fence | Programmatic | 3–8 leads/mo (view-through heavy) | 30–40 per variant (with click assists) | 30–45 days |
| F — Meta Awareness | Meta | 2–5 leads/mo direct; 10–20 site visits | Use CTR + landing page visit as proxy metric | 14–21 days (CTR-based) |
| G — Meta Retargeting | Meta | 3–8 leads/mo | 25–35 per variant | 21–30 days |

**Implication:** At $3K/mo budget, Google Search Campaign A reaches significance in ~45 days. Tests should be batched — run one test per campaign at a time. Do not run simultaneous tests on the same campaign.

### 2.3 Pre-Test Power Calculation (Template)

Before launching any test, complete this calculation:

```
Baseline conversion rate (CR₀): [pull from current campaign data or use benchmark]
MDE (relative): 20%
Expected variant CR₁: CR₀ × 1.20
Required sample per variant: use standard two-proportion z-test formula
  n = (Z_α/2 + Z_β)² × (p₁(1-p₁) + p₂(1-p₂)) / (p₁ - p₂)²
  At α=0.05 (Z=1.96), β=0.20 (Z=0.84):
  n ≈ 16 × (p(1-p)) / (0.20×p)²
Estimated days to reach n: n / (daily_conversions × budget_allocation)
```

If estimated days > 45, reduce test scope (narrow to higher-budget ad groups) or defer until budget increases.

---

## Part 3: Test Prioritization Matrix

Score each test on three dimensions: **Impact** (expected lift value), **Confidence** (quality of the hypothesis), **Effort** (setup and compliance review complexity). Score 1–5; prioritize tests with total ≥ 10.

| Rank | Test | Campaign | Primary Variable | Impact | Confidence | Effort | Total | Status |
|---|---|---|---|---|---|---|---|---|
| 1 | Compliance vs. ROI headline framing | A — Google Search | Headline 1 angle | 5 | 5 | 2 | **12** | Ready to run |
| 2 | CTA: "Book Free Audit" vs. "See How It Works" | A — Google Search | CTA / Headline 3 | 4 | 4 | 2 | **10** | Ready to run |
| 3 | Appointment urgency vs. trust/compliance banner | C — Geo-Fence Display | Creative concept | 5 | 4 | 3 | **12** | Requires creative assets |
| 4 | Carousel vs. single image social proof | F — Meta | Ad format | 4 | 4 | 2 | **10** | Ready to run |
| 5 | Retargeting message: objection removal vs. ROI math | G — Meta Retargeting | Body copy angle | 4 | 5 | 2 | **11** | Ready to run |
| 6 | Description angle: compliance guarantee vs. ROI guarantee | A — Google Search | Description 1/2 | 3 | 4 | 2 | **9** | Secondary queue |
| 7 | Geo-fence creative: "[Practice Name] nearby" vs. generic | C — Geo-Fence Display | Dynamic personalization | 5 | 3 | 4 | **12** | Requires dynamic creative setup |
| 8 | Meta ad set: job title targeting vs. interest targeting | F — Meta | Audience, not creative | 4 | 3 | 3 | **10** | Secondary queue |

**First wave (launch at campaign activation):** Tests 1, 2, 4, 5
**Second wave (after first-wave results):** Tests 3, 6, 7, 8

---

## Part 4: Per-Campaign Test Specifications

### 4.1 Campaign A — Google Search: HIPAA-Compliant Programmatic

**Primary metric:** CPL (cost per qualified lead — form fill + tracked call)
**Secondary metric:** CTR (as early proxy signal only; not the decision metric)
**Attribution:** Last-click (Google Search) + call tracking

---

#### Test A-1: Compliance vs. ROI Framing in Headline 1

**Hypothesis:** HC-1 practice administrators who are HIPAA-anxious will respond better to compliance-first framing in Headline 1 than ROI-first framing. Compliance removes their primary objection before they click; ROI requires them to already trust us.

**Control (A):**
- H1: `HIPAA-Compliant Geo-Fencing`
- H2: `Zero Compliance Exposure`
- H3: `Free Practice Audit — 48 Hrs`
- D1: `HIPAA-compliant programmatic targeting for Ohio practices. We fence buildings, not ZIP codes.`

**Variant (B):**
- H1: `20 New Patients/Month`
- H2: `60-Day ROI Guarantee`
- H3: `Free Practice Audit — 48 Hrs`
- D1: `Reach new patients without touching their data. See ROI in 60 days or we rework the campaign.`

**Expected outcome:** Control (compliance-led) wins on CPL. If Variant (ROI-led) wins, recalibrate future creative toward outcome-first framing.

**Budget split:** 50/50 within Campaign A, HIPAA Programmatic ad group
**Duration:** 30–45 days
**Decision threshold:** 95% confidence; ≥20% relative CPL improvement

---

#### Test A-2: CTA Framing — "Free Audit" vs. "See How It Works"

**Hypothesis:** "Free Practice Audit — 48 Hrs" creates urgency and concrete value. "See How It Works →" reduces commitment anxiety. HC-1 buyers who are not yet ready to commit to an audit may convert via a lower-friction CTA, increasing total lead volume even if lead quality is slightly lower.

**Control (A):** `Free Practice Audit — 48 Hrs` (H3)
**Variant (B):** `See How It Works →` (H3) — links to healthcare landing page explaining process

**Primary metric:** CPL
**Secondary metric:** Lead quality score (call duration >2 min = qualified)

**Note:** Run this test on the Agency Competitor and HIPAA Programmatic ad groups simultaneously (same variant treatment). This expands sample pool.

**Duration:** 30–45 days

---

#### Test A-3 (Secondary Queue): Description Angle — Compliance Guarantee vs. ROI Guarantee

**Hypothesis:** The description copy carries the trust-building burden. "We handle the HIPAA part" (compliance guarantee) may outperform "See ROI in 60 days" (performance guarantee) for first-touch searchers.

**Control (A):** `HIPAA-compliant programmatic targeting for Ohio practices. We fence buildings, not ZIP codes.`
**Variant (B):** `Reach new patients without touching their data. See ROI in 60 days or we rework the campaign.`

Launch after Test A-1 results are in. If A-1 shows compliance-led H1 wins, compliance D1 is expected to also outperform — but confirm.

---

### 4.2 Campaign C — Programmatic Display: Competitor Conquest Geo-Fence

**Primary metric:** CPL (post-click + post-view, 30-day attribution window)
**Secondary metric:** CTR (display CTR benchmark: >0.15%; >0.20% target)
**Attribution:** IQM DSP post-click 30-day + post-view 1-day

---

#### Test C-1: Appointment Urgency vs. Trust/Compliance Messaging

This test is already embedded in the campaign brief's creative concept: "Version A (appointment urgency) vs. Version B (trust/compliance messaging)."

**Control — Version A: Appointment Urgency**
- Headline: `[Practice Name] — [X] Miles From You`
- Body: `Same-day appointments available. HIPAA-secure patient portal. [Service line].`
- CTA: `Book Now →`
- Visual concept: Clean waiting room with patient/provider; warm, approachable

**Variant — Version B: Trust/Compliance Messaging**
- Headline: `HIPAA-Compliant Care. Close to You.`
- Body: `Your neighbors choose [Practice Name] for [service line]. Compliant records. No wait. [X] miles.`
- CTA: `See Wait Times →`
- Visual concept: Provider with trust/credential badge overlay; clinical, professional

**Banner sizes:** 300×250, 728×90, 320×50, 160×600, 300×600 (all sizes required for both variants)

**Compliance check (mandatory before launch):**
- [ ] No patient imagery without explicit HIPAA release
- [ ] No condition-specific messaging
- [ ] No implication that ad is served based on viewer's health status
- [ ] "HIPAA-secure" language reviewed by compliance team

**Duration:** 21–30 days
**Decision metric:** CPL at 95% confidence OR CTR at 95% confidence as early proxy (if lead volume is insufficient for CPL significance within 30 days)

---

#### Test C-2 (Secondary Queue): Dynamic "[Practice Name] Nearby" vs. Generic Brand

**Hypothesis:** Personalized proximity messaging ("Columbus Dermatology — 0.4 Miles From You") outperforms generic category messaging. Dynamic creative based on fence zone and client practice name can be set up in IQM with variable fields.

**Setup requirement:** Confirm IQM DSP supports dynamic creative variable insertion per geo-fence zone before running.

**Expected lift:** High (5→10 in prioritization if dynamic creative is confirmed available)

---

### 4.3 Campaign F — Meta: Awareness + Social Proof

**Primary metric:** Landing page visit rate (visitors to /healthcare from Meta) — CPL is too low-volume for statistical significance at $400–$800/mo budget
**Secondary metric:** CTR (Meta Feed benchmark: 0.5–1.5% for B2B-adjacent audience)
**Attribution:** 7-day click / 1-day view (Meta default)

---

#### Test F-1: Carousel Format vs. Single Image

**Hypothesis:** The Carousel "3 Things Other Agencies Can't Do" educates the HC-1 buyer through a sequential proof chain, building conviction before the CTA. The Single Image (testimonial/social proof) is faster-signal but doesn't explain the "why." At the top of funnel, education-led carousel wins on landing page visit quality; social proof wins on raw CTR.

**Control — Carousel: "3 Things Other Agencies Can't Do"**
- Card 1: `Geo-fence a building perimeter. Not a ZIP code.` — map pin visual
- Card 2: `HIPAA-compliant targeting. No PHI required.` — compliance shield
- Card 3: `60-day ROI or we rework the campaign.` — calendar + check mark
- CTA: `Learn More →` → /healthcare landing page

**Variant — Single Image: Testimonial/Social Proof**
- Visual: Quote card from anonymized Ohio practice admin
- Copy: `"We got 23 new patients in the first month. I've never seen results that fast." — [Ohio Practice Admin]`
- CTA: `Learn How →` → /healthcare landing page

**Primary decision metric:** CPL (form fill + call) from Meta traffic to /healthcare — use UTM tagging to isolate
**Secondary metric:** CTR (carousel CTR will likely be lower; weight the downstream conversion more heavily)

**Ad Set:** Practice Admins — Columbus (40% budget split) only — standardizes the audience

**Duration:** 14–21 days for CTR signal; 45 days if CPL is decision metric
**Note:** If total Meta budget is $400–$800/mo, test at $200–$400/mo per variant. Do not run at budget levels too small to achieve statistical significance on CTR (need ~1,000 impressions per variant minimum).

---

#### Test F-2 (Secondary Queue): Ad Set Targeting — Job Title vs. Healthcare Business Interest

**Hypothesis:** "Practice Manager / Medical Office Manager" job title targeting on Meta is narrower but higher intent. "Business Owner + Healthcare industry" interest targeting reaches a broader pool including decision-makers who don't update LinkedIn-style job titles on Facebook. Interest targeting may produce higher volume at similar or lower CPL.

**Control:** Job title targeting (Practice Admins — Columbus ad set: exact job title match)
**Variant:** Behavioral interest targeting (Healthcare Business Owners: Business Owner interest + Healthcare industry interest)

**Note:** This is an audience test, not a creative test. Hold creative constant (winning variant from F-1).

---

### 4.4 Campaign G — Meta Retargeting

**Primary metric:** CPL (target $80–$140 per lead)
**Secondary metric:** Lead-to-MQL rate (call duration >2 min or form completeness score)
**Attribution:** 7-day click / 1-day view; audience = website visitors 30 days, ex-converters

---

#### Test G-1: Objection Removal vs. ROI Math Framing

**Hypothesis:** Retargeted HC-1 prospects have already visited SpecTarget's site. They know what we do. The remaining barrier is objection, not awareness. Two competing objection types:
- Type 1: "I don't know if this is HIPAA-safe" → objection removal message
- Type 2: "I don't know if the ROI is there" → concrete math message

**Control — Objection Removal: "We Handle the HIPAA Part"**
- Headline: `We Handle the HIPAA Part`
- Body: `Still wondering if geo-fencing is HIPAA-compliant? We built our platform around it. No PHI. No exposure.`
- CTA: `See How It Works →`
- Audience: All visitors — no lead (30 days)

**Variant — ROI Math: Dollar Conversion**
- Headline: `$500 Avg Patient Value × 20 Patients`
- Body: `That's $10,000/month in new patient revenue. Our fee pays for itself in the first month.`
- CTA: `Get the Numbers →`
- Audience: All visitors — no lead (30 days)

**Note:** Run separately for pricing page visitors vs. healthcare page visitors — audience segment may determine which message wins. Track via ad set split + UTM.

**Duration:** 21–30 days (retargeting pools tend to convert faster; 21 days often sufficient for statistical signal)
**Decision threshold:** 95% confidence; ≥20% relative CPL improvement

---

#### Test G-2: Pricing Page Visitors — Segment-Specific Messaging

**Hypothesis:** Visitors who viewed /pricing are at a later decision stage. ROI-specific creative outperforms category awareness creative for this segment. Test a specific ROI offer vs. the generic objection-removal message.

**Control:** Generic objection removal (same as G-1 Control)
**Variant:** ROI-specific offer: `$3K/mo gets you 5–12 qualified leads. Calculator inside.` → links to ROI calculator page

**Audience:** Pricing page visitors (signal: price comparison intent)
**Note:** This test requires the /pricing page to exist and have sufficient traffic (minimum ~300 unique visitors/month for meaningful retargeting pool).

---

## Part 5: Compliance Review Protocol (Required for All Tests)

Before any HC-1 test variant is activated, complete this checklist:

### Creative Compliance Checklist (Healthcare)

| Check | Requirement | Verified By |
|---|---|---|
| No PHI in data flow | No health condition data, diagnosis, or patient identity in targeting or creative | SpecTarget compliance review |
| No condition-specific ad copy | No ad implies viewer has a specific health condition | Copy review |
| No patient imagery (without release) | All photography uses licensed stock or client-approved images with explicit HIPAA release | Creative review |
| HIPAA-compliant form handling | Landing page form collects only: name, practice, phone, email — no health fields | Tech review |
| Meta healthcare category compliance | No health condition targeting, no patient lookalikes seeded with health data | Addy / Meta policy check |
| IQM DSP healthcare inventory | HIPAA-compliant delivery confirmed via IQM healthcare segment (non-PHI) | IQM account team |

**Escalation:** Any check failure → pause creative activation → notify @Target → resolve before launch.

---

## Part 6: Winner Selection Protocol

### 6.1 Decision Criteria

A test has a winner when ALL of the following conditions are met:
1. Minimum 14 days of data (no earlier calls)
2. Statistical significance ≥95% (p < 0.05) on the primary metric
3. Minimum sample size per variant has been reached (see Part 2.2)
4. No anomalous external events during the test window (major news, competitor price changes, platform outages)

If no winner emerges after 45 days: **call it a draw**, pause the losing variant anyway (if one has directionally worse performance at >70% confidence), and document learnings.

### 6.2 Result Tiers

| Outcome | Definition | Action |
|---|---|---|
| **Clear winner** | ≥95% confidence, ≥20% relative lift | Deploy winner. Archive loser. Document hypothesis and result. Feed to Optix. |
| **Directional signal** | 70–94% confidence | Do not declare winner. Extend test if budget allows. If maximum duration reached, apply tentative winner pending replication. |
| **No difference** | <70% confidence; <10% relative difference | Both variants perform similarly. Apply copy principles across both. Move to next hypothesis. |
| **Loser clearly worse** | ≥95% confidence, loser underperforms | Pause loser immediately. Deploy winner. Investigate why hypothesis was wrong. |

### 6.3 Documentation Standard (Required for Every Test)

File: `docs/optimization/test-log-hc1.md` (append after each test)

```markdown
## Test: [Test ID] — [Test Name]
- **Hypothesis:** [one sentence]
- **Campaign:** [Campaign letter + name]
- **Primary metric:** [metric]
- **Control:** [brief description]
- **Variant:** [brief description]
- **Start date:** YYYY-MM-DD
- **End date:** YYYY-MM-DD
- **Result:** [Clear winner / Directional / No difference / Loser]
- **Winner:** [Control / Variant / Neither]
- **Confidence:** [%]
- **Relative lift:** [%]
- **Sample (control / variant):** [n / n conversions]
- **Key learning:** [one sentence]
- **Next hypothesis:** [what this result suggests to test next]
- **Fed to Optix:** [Yes / No / date]
```

---

## Part 7: Optix Feed Format

Optix (AI Optimization Agent) consumes test results to make budget reallocation and creative scaling recommendations. Test results must be exported in the following format.

### 7.1 Winner Signal Object (JSON)

After each test concludes with a clear winner, Test agent publishes this object to `docs/optimization/optix-feed.json` (append to array):

```json
{
  "test_id": "HC1-A-001",
  "campaign": "A — Google Search HIPAA Programmatic",
  "test_name": "Compliance vs. ROI Headline Framing",
  "channel": "google_search",
  "vertical": "healthcare",
  "icp_segment": "HC-1",
  "primary_metric": "cost_per_lead",
  "control_value": 210.00,
  "variant_value": 158.00,
  "relative_lift_pct": 24.8,
  "confidence_pct": 96.2,
  "winner": "variant",
  "winning_element": "Headline 1",
  "winning_copy": "20 New Patients/Month",
  "losing_copy": "HIPAA-Compliant Geo-Fencing",
  "sample_control": 52,
  "sample_variant": 54,
  "test_start": "2026-04-01",
  "test_end": "2026-05-01",
  "key_learning": "ROI-first H1 outperforms compliance-first H1 for HC-1 buyers on branded search terms. Revise headline strategy across Campaign A.",
  "optix_signal": {
    "budget_reallocation": "Increase Campaign A spend by 15% — CPL improvement makes this the most efficient HC-1 lead source.",
    "creative_scale": "Apply ROI-first headline framing to Campaign B (service line acquisition) as next hypothesis.",
    "suppress_variant": "Pause compliance-first H1 variant. Archive creative for reference."
  },
  "status": "published",
  "published_at": "2026-05-02T09:00:00Z"
}
```

### 7.2 No-Result Signal Object

If a test ends without a clear winner:

```json
{
  "test_id": "HC1-F-001",
  "campaign": "F — Meta Awareness",
  "test_name": "Carousel vs. Single Image",
  "channel": "meta",
  "vertical": "healthcare",
  "icp_segment": "HC-1",
  "primary_metric": "landing_page_visit_rate",
  "result": "no_difference",
  "confidence_pct": 63.1,
  "relative_lift_pct": 7.2,
  "key_learning": "Both formats perform similarly for top-of-funnel awareness. Default to carousel for educational value; single image for retargeting.",
  "optix_signal": {
    "budget_reallocation": "No change — neither format has proven efficiency advantage.",
    "creative_direction": "Use carousel as default Meta awareness format. Prioritize Test F-2 (audience targeting test) as next priority.",
    "suppress_variant": null
  },
  "status": "published",
  "published_at": "2026-04-22T09:00:00Z"
}
```

### 7.3 Optix Consumption Rules

Optix should apply test result signals in this order of priority:
1. **Budget reallocation signals** → apply immediately if confidence ≥95% and lift ≥20%
2. **Creative scaling signals** → inform next hypothesis queue (feed to Test agent backlog)
3. **Suppression signals** → confirm variant is paused; update campaign structure document

Optix must NOT apply budget reallocation from a test result that has `confidence_pct < 95%`. Directional signals inform planning but do not drive budget moves.

---

## Part 8: Testing Roadmap — Q2 2026

### Wave 1 (Weeks 1–6): Activate at campaign launch

| Week | Test | Campaign | Status |
|---|---|---|---|
| Week 1 | Launch Campaign A + begin Test A-1 | Google Search | Pending campaign activation |
| Week 1 | Launch Campaign F + begin Test F-1 | Meta Awareness | Pending creative assets |
| Week 1 | Launch Campaign G + begin Test G-1 | Meta Retargeting | Pending min traffic threshold (300 visitors) |
| Week 3 | Launch Campaign C + begin Test C-1 | Geo-Fence Display | Pending banner creative (5 sizes × 2 variants) |

### Wave 2 (Weeks 7–12): Based on Wave 1 results

| Test | Campaign | Trigger |
|---|---|---|
| Test A-2 (CTA framing) | Google Search | After A-1 winner declared |
| Test F-2 (audience targeting) | Meta | After F-1 winner declared |
| Test G-2 (pricing visitors) | Meta Retargeting | After G-1 winner declared + /pricing page traffic ≥300/mo |
| Test C-2 (dynamic creative) | Geo-Fence | IQM dynamic creative capability confirmed |

### Wave 3 (Weeks 13+): Expansion and scaling

- Apply winning creative learnings across campaigns and channels
- Begin Political (POL-1) and Local Business (LB-1) test framework development
- Feed Wave 1 + 2 results to Optix for predictive budget reallocation model

---

## Dependencies and Handoffs

| Dependency | Owner | Status |
|---|---|---|
| Campaign A + B + C + D + F + G must be live | Addy (Paid Ads) | Pending client onboarding |
| Banner creative (300×250, 728×90, 320×50, 160×600, 300×600) for Campaign C | Creative Agent (not yet hired) | Blocked — creative agent needed |
| Meta single image + carousel assets for Campaign F | Creative Agent | Blocked — creative agent needed |
| Call tracking numbers deployed (per channel) | Addy / Tech | Required for CPL measurement |
| /healthcare landing page CRO framework spec | Sage (Landing Page) | ✅ Delivered 2026-03-26 — `docs/optimization/landing-page-cro-framework-v1.md` |
| /healthcare landing page built and live | Engineering / @Spec | Required before any test can measure CPL — CRO spec ready; pending form platform (HIPAA BAA) + call tracking platform selection |
| GA4 + UTM tagging consistent across all campaigns | Addy / Atlas | Required for attribution |
| Optix agent active and consuming `docs/optimization/optix-feed.json` | Optix (AI Optimization) | Ready when Test publishes first result |

---

## Revision History

| Date | Author | Notes |
|---|---|---|
| 2026-03-26 | Test (A/B Testing Agent) | Initial version — HC-1 framework, Wave 1 + 2 tests defined |
| 2026-03-26 | Test (A/B Testing Agent) | Updated dependencies: Landing Page CRO spec delivered by Sage (SPE-36). Page build still pending form platform + call tracking decisions. |

---

_Feeds: Optix (AI Optimization Agent) via optix-feed.json, Addy (campaign activation), Atlas (primary metric data), Creative Agent (banner and social assets)_
_Next revision trigger: First campaign goes live OR Creative Agent hired_
