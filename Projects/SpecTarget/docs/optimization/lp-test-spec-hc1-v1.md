# HC-1 Landing Page A/B Test Specifications — v1

_Owner: Test (A/B Testing Agent) · Created: 2026-03-26_
_Vertical: Healthcare — Medical Practice Administrator (HC-1)_
_Source: [landing-page-cro-framework-v1.md](landing-page-cro-framework-v1.md) § Part 8 × [ab-test-framework-hc1-v1.md](ab-test-framework-hc1-v1.md)_
_Status: Ready — awaiting live `/healthcare` page and campaign traffic data_

---

## Purpose

This document formalizes LP-1 through LP-5 as defined in the Landing Page CRO Framework (SPE-36). Each test follows the same statistical standards as campaign A/B tests (see `ab-test-framework-hc1-v1.md` Part 2).

**Critical constraint:** Landing page tests must be sequenced against campaign creative tests to avoid confounding variables. Do not run a campaign headline test and a landing page headline test simultaneously (they share the same conversion funnel).

---

## Sequencing Map

| Phase | Campaign Test | Landing Page Test | Condition |
|---|---|---|---|
| Weeks 1–6 | Test A-1 (Compliance vs. ROI headline) | **Hold LP constant** | Let campaign winner resolve first |
| Weeks 7–9 | Test A-2 (CTA framing) | **Test LP-1** (hero headline — align with A-1 winner) | Coordinate headlines |
| Weeks 10–12 | Campaign tests paused between waves | **Test LP-2** (CTA button copy) | Independent of campaign tests |
| Weeks 13+ | Wave 2 campaign tests begin | **Test LP-3** (social proof placement) | Coordinate with campaign timing |
| Month 3+ | TBD | **Test LP-4** (form field count) | After LP-1/LP-2 learnings |
| Month 4+ | TBD | **Test LP-5** (pricing page ROI math) | After main page CVR baseline established |

---

## Test LP-1 — Hero Headline: Compliance-First vs. ROI-First

**Target activation:** Weeks 7–9 (after Test A-1 declares a winner)
**Dependency:** A-1 winner must be known before LP-1 launches — align landing page headline with the winning campaign headline to maximize message match.

### Hypothesis

> HC-1 practice administrators who arrive from a compliance-framed ad will convert at the same rate regardless of headline framing — BUT visitors from ROI-framed ads will convert at a higher rate when the landing page headline mirrors the ROI message.
>
> **Prediction:** The variant (ROI-first) will outperform the control by ≥20% CVR if A-1 winner is ROI. If A-1 winner is Compliance, the control is expected to match or beat the variant.

### Variants

| | Control (LP-1A) | Variant (LP-1B) |
|---|---|---|
| **Headline** | "Reach New Patients Without Touching Their Data." | "20 New Patients Per Month. Zero Compliance Exposure." |
| **Sub-headline** | Shared: "HIPAA-compliant geo-fencing for Ohio practices. No PHI. No compliance exposure. 60-day ROI or we rework the campaign." | Same |
| **URL** | `/healthcare/hipaa-compliant` | `/healthcare/new-patients` |
| **All other elements** | Locked (identical) | Locked (identical) |

### Routing

Traffic split by UTM source:
- Campaign A (Google Search, HIPAA intent) → `/healthcare/hipaa-compliant` (Control)
- Campaign A (Google Search, ROI variant, if A-1 winner is ROI) → `/healthcare/new-patients` (Variant)
- Direct / organic → `/healthcare` (not part of this test — excluded)

### Success Criteria

| Metric | Control | Variant | Winner Threshold |
|---|---|---|---|
| **Primary: CVR** (form submit / unique visitors) | Baseline (target 3–6%) | ≥20% relative lift | 95% confidence |
| **Secondary: CPL** | Tracking only — expected to improve if CVR lifts | — | Direction signal |
| Min duration | 14 days | 14 days | No early calls |
| Max duration | 30 days | 30 days | Draw if no winner |
| Min conversions/variant | 30 | 30 | Estimate 14–21 days at ≥150 daily visitors |

### Pre-Flight Checklist

- [ ] Test A-1 winner declared before LP-1 activates
- [ ] Both landing page variants live at their respective URLs
- [ ] UTM routing confirmed: `utm_content=[ad-variant]` maps correctly to landing page variant
- [ ] Conversion tracking: `lead_form_submit` event firing on `/thank-you` for both variant URLs
- [ ] GA4 audience segmentation: separate page/URL dimension for LP-1A vs. LP-1B in reporting
- [ ] Experiment not overlapping with Test A-2 (campaign CTA test) — **check with Addy before activating**

---

## Test LP-2 — CTA Button Copy

**Target activation:** Weeks 10–12 (campaign tests paused between waves — clean window)
**Dependency:** `/healthcare` primary page live; ≥200 weekly unique visitors for statistical velocity

### Hypothesis

> "Get Free Practice Audit" carries a high perceived commitment signal for first-time visitors. "See How It Works" reduces friction at the cost of a softer ask, potentially attracting lower-intent visitors but at a higher click rate.
>
> **Prediction:** "Get Free Practice Audit" (control) converts at a higher rate for bottom-funnel intent; "See How It Works" may win on CTR but lose on lead quality. Primary metric is CVR not CTR.

### Variants

| Element | Control (LP-2A) | Variant (LP-2B) |
|---|---|---|
| **CTA button copy** | "Get Free Practice Audit" | "See How It Works" |
| **Button placement** | Hero + repeat at bottom | Identical |
| **Form header** | "Get Your Free Practice Audit (48-Hour Response)" | "See How We Help Ohio Practices (48-Hour Response)" |
| **All other elements** | Locked | Locked |

### Success Criteria

| Metric | Control | Variant | Winner Threshold |
|---|---|---|---|
| **Primary: CVR** (form submit / page visitors) | Baseline | ≥20% relative lift | 95% confidence |
| **Secondary: Form start rate** | Tracking | Tracking | Directional |
| Min duration | 14 days | 14 days | |
| Max duration | 30 days | 30 days | |
| Min conversions/variant | 30 | 30 | |

### Pre-Flight Checklist

- [ ] Test A-1 and LP-1 both completed (no active campaign or landing page tests)
- [ ] URL parameter routing configured (e.g., `/healthcare?v=cta-b`) or separate page variant
- [ ] CTA click micro-conversion event (`cta_hero_click`, `cta_repeat_click`) firing for both variants in GA4
- [ ] Test window confirmed to not overlap with any Wave 2 campaign creative tests

---

## Test LP-3 — Social Proof Placement

**Target activation:** Weeks 13+ (Wave 2 campaign period; coordinate with campaign tests to avoid confounds)
**Dependency:** LP-1 and LP-2 completed; social proof content populated (Ohio practice testimonials/logos)

### Hypothesis

> HC-1 buyers require the trust sequence: Compliance → Capability → ROI → Peer Validation. Moving social proof closer to the hero may short-circuit this sequence — or it may reduce anxiety before the form ask, improving CVR.
>
> **Prediction:** Social proof immediately below hero (Variant) will outperform current placement (after compliance section) for visitors who arrive pre-warmed by referral or brand awareness campaigns. May underperform for cold bottom-funnel intent visitors.

### Variants

| Element | Control (LP-3A) | Variant (LP-3B) |
|---|---|---|
| **Social proof bar position** | After compliance section (Section 4 of page) | Immediately below hero (Section 2 of page) |
| **Content** | Identical: Ohio practice logos + "Trusted by X Ohio medical practices" | Same |
| **All other elements** | Locked | Locked |

### Success Criteria

| Metric | Control | Variant | Winner Threshold |
|---|---|---|---|
| **Primary: CVR** | Baseline | ≥20% relative lift | 95% confidence |
| **Secondary: Scroll depth to compliance section** | Tracking | Tracking — expect lower if social proof top | Directional |
| Min duration | 14 days | 14 days | |
| Max duration | 30 days | 30 days | |
| Min conversions/variant | 30 | 30 | |

### Pre-Flight Checklist

- [ ] Social proof content live (minimum 3 Ohio practice references — anonymized OK)
- [ ] Scroll depth event (`compliance_section_scroll`) firing in GA4
- [ ] No concurrent LP headline or CTA tests running

---

## Test LP-4 — Form Field Count

**Target activation:** Month 3+ (after LP-1/LP-2 learnings establish baseline CVR)
**Dependency:** Minimum CVR baseline established from LP-1 and LP-2. Low-risk test — form still collects all needed data in either variant.

### Hypothesis

> Reducing form fields from 4 to 3 (removing First Name, keeping Practice Name + Phone + Email) reduces completion friction and increases form start-to-submit conversion rate.
>
> **Prediction:** The 3-field variant will improve form completion rate by ≥15% for mobile visitors and ≥10% overall, at no meaningful cost to lead quality (practice name is sufficient for personalization).

### Variants

| Element | Control (LP-4A) | Variant (LP-4B) |
|---|---|---|
| **Fields** | First Name, Practice Name, Phone, Email (4 fields) | Practice Name, Phone, Email (3 fields) |
| **Optional field** | Service Lines (both variants) | Same |
| **Form header** | "Get Your Free Practice Audit" | Same |
| **All other elements** | Locked | Locked |

### Success Criteria

| Metric | Control | Variant | Winner Threshold |
|---|---|---|---|
| **Primary: Form completion rate** (submit / form start) | Baseline | ≥15% relative lift | 95% confidence |
| **Secondary: Lead quality** (sales-qualified / total) | Track via HubSpot | Should not decline | Disqualifying if lead quality drops >10% |
| Min duration | 14 days | 14 days | |
| Max duration | 30 days | 30 days | |
| Min form starts/variant | 100 | 100 | More achievable metric than conversions |

### Pre-Flight Checklist

- [ ] HubSpot Forms supports field-level A/B variant or two separate form instances with tracking
- [ ] Lead quality tracking pipeline set up in HubSpot (stage: MQL → SQL or equivalent)
- [ ] Mobile form analytics: confirm tracking distinguishes mobile vs. desktop form completions
- [ ] Sales handoff note: if First Name removed from form, confirm sales team aware (first name collected on discovery call)

---

## Test LP-5 — Pricing Page: ROI Math Display

**Target activation:** Month 4+ (pricing page live, retargeting audiences built)
**Dependency:** `/pricing` page live; Test G-2 (pricing visitors retargeting) audience building; 50+ monthly pricing page visitors

### Hypothesis

> Displaying inline ROI math next to each pricing tier ("$6K spend → 8–20 leads → $4K–$10K in new patient revenue") materially reduces price anchoring objections and increases pricing page → form conversion rate.
>
> **Prediction:** Variant (tiers + ROI math) outperforms control (tiers only) by ≥20% on pricing-page-to-form CVR. HC-1 buyers are ROI-driven; showing the math reduces perceived risk.

### Variants

| Element | Control (LP-5A) | Variant (LP-5B) |
|---|---|---|
| **Pricing tier display** | Budget + channels + expected leads | Budget + channels + expected leads + ROI math inline |
| **ROI math line** | Not shown | "$6K spend → 8–20 leads → at $500/patient = $4K–$10K/month in new patient revenue" |
| **"Most Popular" callout** | Present on Scenario B (both) | Same |
| **CTA** | "Start with [Tier Name]" (both) | Same |

### Success Criteria

| Metric | Control | Variant | Winner Threshold |
|---|---|---|---|
| **Primary: CVR** (/pricing → form submit) | Baseline | ≥20% relative lift | 95% confidence |
| **Secondary: Pricing page bounce rate** | Tracking | Should decrease | Directional |
| Min duration | 21 days | 21 days | Pricing page has lower traffic — needs longer window |
| Max duration | 45 days | 45 days | |
| Min conversions/variant | 20 | 20 | Lower threshold — pricing intent traffic is higher quality |

### Pre-Flight Checklist

- [ ] `/pricing` page live
- [ ] `pricing_page_visit` micro-conversion event firing in GA4
- [ ] GA4 retargeting audience "Visited /pricing" active (feeds Test G-2)
- [ ] Pricing ROI math figures validated with @Target before display — ensure numbers match current performance benchmarks

---

## Active Test Register

| Test ID | Type | Status | Start | End | Primary Metric | Notes |
|---|---|---|---|---|---|---|
| LP-1 | Hero headline | Not started | Wk 7 | Wk 9 | CVR | Depends on A-1 winner |
| LP-2 | CTA button copy | Not started | Wk 10 | Wk 12 | CVR | Clean window |
| LP-3 | Social proof placement | Not started | Wk 13+ | — | CVR | Coord. with Wave 2 |
| LP-4 | Form field count | Not started | Mo 3+ | — | Form completion rate | After LP-1/LP-2 |
| LP-5 | Pricing page ROI math | Not started | Mo 4+ | — | /pricing CVR | After /pricing live |

---

## Integration with Campaign Test Register

| Campaign Test | Linked LP Test | Conflict Rule |
|---|---|---|
| Test A-1 (headline) | LP-1 (headline) | **Do not run simultaneously** — LP-1 activates only after A-1 completes |
| Test A-2 (CTA framing) | LP-2 (CTA copy) | Can run simultaneously IF headlines are locked |
| Test G-2 (pricing retargeting) | LP-5 (pricing page) | Can run simultaneously — different funnel layers |
| Tests C-1, F-1, G-1 | LP-3 (social proof) | Coordinate timing — avoid campaign + page variable changes in same week |

---

## Revision History

| Date | Author | Notes |
|---|---|---|
| 2026-03-26 | Test (A/B Testing Agent) | v1 — initial LP test specs (LP-1 through LP-5); synthesized from CRO framework (SPE-36) Part 8 and A/B test framework (SPE-24) |

---

_Feeds: Sage (LP test coordination), Addy (campaign test sequencing), Optix (LP performance signals), Atlas (GA4 event tracking per test), Page (variant URL structure)_
_Next revision trigger: Test A-1 declares winner → update LP-1 with aligned headline variants_
