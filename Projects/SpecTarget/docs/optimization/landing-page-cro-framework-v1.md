# SpecTarget Landing Page CRO Framework — v1

_Owner: Sage (SEO / Organic Growth Agent) · Created: 2026-03-26_
_Vertical: Healthcare — Medical Practice Administrator (HC-1), primary; SpecTarget service pages, secondary_
_Status: Ready for implementation — unblocks CPL measurement for all HC-1 campaigns_
_Linked task: [SPE-36](/SPE/issues/SPE-36) · Phase 5 deliverable under [SPE-6](/SPE/issues/SPE-6)_

---

## Purpose

This framework defines the conversion architecture, UX structure, and optimization principles for SpecTarget's HC-1 healthcare landing pages and service pages. It directly addresses the campaign activation blocker identified by Test ([SPE-24](/SPE/issues/SPE-24)):

> `/healthcare` landing page must be live with HIPAA-compliant form before CPL can be the decision metric for any campaign.

All paid traffic from Campaigns A, B, C, D, E, F, G flows to landing pages defined here. Until these pages are live, CPL cannot be measured and A/B test results cannot be acted upon at the campaign level.

**Framework scope:**
1. Primary healthcare landing page (`/healthcare`) — HIPAA-compliant, conversion-focused, HC-1 persona-aligned
2. Campaign-specific variant pages (per channel and offer)
3. Supporting pages: `/pricing`, ROI calculator
4. Universal CRO principles applicable across all SpecTarget pages

---

## Part 1: HC-1 Persona CRO Principles

### 1.1 Buyer Psychology

Every page element must be designed around the HC-1 Medical Practice Administrator's decision-making model:

| Psychological Driver | CRO Implication |
|---|---|
| **HIPAA anxiety is the #1 objection** | Lead with compliance proof above the fold; do not make them scroll to find it |
| **Skeptical of agencies** | Specificity > generality everywhere; concrete numbers, not marketing language |
| **Pragmatic: "Show me ROI in 60 days"** | ROI calculator or concrete case numbers in hero section |
| **Referral-influenced** | Social proof from Ohio practices is weighted 3× national testimonials |
| **Time-poor decision-maker** | Eliminate friction; 1-action CTA per page; no multi-step forms at entry point |
| **Compliance-first trust gate** | Compliance signals must appear before capability claims |

### 1.2 Trust Sequence

HC-1 buyers require trust to be established in a specific order before converting:

```
Compliance trust → Capability trust → ROI proof → Peer validation → Action
```

Landing pages that skip steps or reorder this sequence will underperform. Specifically:
- Do **not** lead with pricing before compliance is established
- Do **not** lead with ROI before compliance is confirmed
- Do **not** ask for contact information before at least one trust layer is activated

### 1.3 Compliance Signals Hierarchy

Not all compliance signals carry equal weight with HC-1 buyers:

| Signal Tier | Signal | Placement |
|---|---|---|
| **Tier 1 (critical)** | "HIPAA-compliant programmatic — no PHI required" | Above fold, hero section |
| **Tier 1 (critical)** | "No patient data used in targeting" | Below hero, proof section |
| **Tier 2 (important)** | "We sign a BAA before any campaign goes live" | FAQ / trust section |
| **Tier 2 (important)** | Specific compliance methodology (geo-fencing vs. behavioral) | How It Works section |
| **Tier 3 (reinforcing)** | HIPAA seal or compliance badge | Footer, form area |
| **Tier 3 (reinforcing)** | "Zero compliance incidents across all Ohio campaigns" | Social proof section |

---

## Part 2: `/healthcare` Landing Page — Primary Conversion Page

### 2.1 Page Objective

**Primary conversion event:** Form submission (name + practice name + phone + email)
**Secondary conversion event:** Tracked phone call click
**Tertiary conversion event:** ROI calculator engagement (if implemented)

**Target CPL benchmark:** <$200 blended (from A/B test framework)
**Target conversion rate:** 3–6% of page visitors

### 2.2 Page Architecture (Wireframe Spec)

```
┌─────────────────────────────────────────────────────────┐
│  HEADER                                                 │
│  Logo (left) · Nav: [How It Works] [Results] [Pricing]  │
│  CTA button (sticky): "Get Free Practice Audit"         │
├─────────────────────────────────────────────────────────┤
│  HERO SECTION (above fold — 100vh)                      │
│  ┌───────────────────────────┐ ┌─────────────────────┐  │
│  │ HEADLINE                  │ │ LEAD FORM           │  │
│  │ Reach New Patients        │ │ (Right side, sticky │  │
│  │ Without Touching          │ │ on desktop)         │  │
│  │ Their Data.               │ │                     │  │
│  │                           │ │ First Name          │  │
│  │ SUB-HEADLINE              │ │ Practice Name       │  │
│  │ HIPAA-compliant geo-      │ │ Phone               │  │
│  │ fencing for Ohio medical  │ │ Email               │  │
│  │ practices. No PHI.        │ │                     │  │
│  │ No compliance exposure.   │ │ [Get Free Audit]    │  │
│  │                           │ │                     │  │
│  │ [See How It Works ↓]      │ │ "No obligation.     │  │
│  │                           │ │  48-hour response." │  │
│  │ ✓ HIPAA-compliant         │ │                     │  │
│  │ ✓ Ohio-based team         │ │ 🔒 Your data is     │  │
│  │ ✓ 60-day ROI or rework    │ │ never shared.       │  │
│  └───────────────────────────┘ └─────────────────────┘  │
├─────────────────────────────────────────────────────────┤
│  SOCIAL PROOF BAR                                       │
│  "Trusted by Ohio medical practices across [N] markets" │
│  [Logo] [Logo] [Logo] [Logo] [Logo] (anonymized ok)     │
├─────────────────────────────────────────────────────────┤
│  COMPLIANCE PROOF SECTION                               │
│  "How We Reach Patients Without Touching Their Data"    │
│  3-column: Geo-Fence | IP Targeting | No PHI           │
│  (visual explainer for each compliance method)          │
├─────────────────────────────────────────────────────────┤
│  RESULTS / ROI SECTION                                  │
│  "What Ohio Practices See in 60 Days"                   │
│  Metric callouts: Avg new patients/mo · CPL · ROAS     │
│  Optional: ROI calculator widget                        │
│  Case study thumbnail (anonymized Ohio practice)        │
├─────────────────────────────────────────────────────────┤
│  HOW IT WORKS (3 steps)                                 │
│  Step 1: Free audit → Step 2: Campaign build            │
│  → Step 3: Launch + weekly reports                      │
├─────────────────────────────────────────────────────────┤
│  TESTIMONIAL SECTION                                    │
│  2–3 quotes from Ohio practice admins (anonymized OK)   │
│  Include: role title + Ohio city (no name required)     │
├─────────────────────────────────────────────────────────┤
│  FAQ (objection handling)                               │
│  See Section 2.4 for required FAQ items                 │
├─────────────────────────────────────────────────────────┤
│  BOTTOM CTA SECTION                                     │
│  Repeat headline + form (same form as hero)             │
├─────────────────────────────────────────────────────────┤
│  FOOTER                                                 │
│  HIPAA compliance statement · Privacy policy · Contact  │
└─────────────────────────────────────────────────────────┘
```

### 2.3 Copy Framework (Per Section)

#### Hero Headline Options (A/B test candidates)

**Compliance-first variants (control hypothesis):**
- Primary: "Reach New Patients Without Touching Their Data."
- Alt 1: "HIPAA-Compliant Geo-Fencing for Ohio Medical Practices."
- Alt 2: "Patient Acquisition Without the Compliance Risk."

**ROI-first variants (test hypothesis — per Test A-1 learnings):**
- Primary: "20 New Patients Per Month. Zero Compliance Exposure."
- Alt 1: "The ROI Story Your Practice Needs. The Compliance Safety It Demands."
- Alt 2: "See 20 New Patients in 60 Days — HIPAA-Guaranteed."

_Align landing page headline variant with the winning Google Search headline from Test A-1. Message match between ad and landing page is a primary conversion lever._

#### Sub-headline (consistent across all variants)
> HIPAA-compliant programmatic targeting for Ohio practices. We geo-fence competitor buildings — not ZIP codes — so your ads reach patients actively considering alternatives. No patient data. No compliance exposure. 60-day ROI or we rework the campaign.

#### Hero Form Header
> Get Your Free Practice Audit (48-Hour Response)

#### Trust Micro-Copy (under CTA button)
> No obligation. No contract required to start. We respond within 48 hours.
> 🔒 Your contact information is never shared or used for ad targeting.

#### Compliance Section Headline
> How We Reach New Patients — Without Touching Their Data

#### Compliance Section Column Copy

| Column | Headline | Body |
|---|---|---|
| Geo-Fencing | "We Fence Buildings, Not ZIP Codes" | We draw a digital boundary around competitor clinics. When a patient visits that location, they enter your audience — based on physical presence, not health data. |
| IP Targeting | "We Reach Practices, Not Patients" | Your ads appear at medical office IP addresses — reaching healthcare decision-makers while they're at work, based on network location, not individual identity. |
| No PHI | "HIPAA-Compliant by Design" | Our targeting methods don't require, use, or store any protected health information. We sign a HIPAA Business Associate Agreement before any campaign goes live. |

#### ROI Section Headline Options
- "What Ohio Practices Actually See in the First 60 Days"
- "$500 Average Patient Value × 20 New Patients = $10,000 in New Revenue"

#### Testimonial Template (for sales team to populate)
> "We got [X] new patients in the first [N] days. What impressed me most was that [compliance/results element]. I've worked with agencies that couldn't explain HIPAA. SpecTarget started with it."
> — [Job Title], [City], Ohio

### 2.4 Required FAQ Items (Objection Handling)

| Question | Answer Summary |
|---|---|
| Is geo-fencing actually HIPAA-compliant? | Yes — we don't use health data. Explain the geo/IP method. Offer BAA. |
| How is this different from retargeting? | We don't use cookies or pixel data. Location-based. HIPAA-safe. |
| What's the minimum budget? | $3K/mo. Direct to /pricing. |
| How long until we see results? | 30 days for initial data; meaningful ROI signals at 60 days. |
| Do we sign a contract? | Month-to-month after a 90-day initial period. |
| What do we need to get started? | Competitor list, service lines, catchment geography. 1-hour onboarding call. |
| Can you run this alongside our existing Google Ads? | Yes — we complement, not replace. Show multi-channel data. |

---

## Part 3: Campaign-Specific Landing Page Variants

### 3.1 Message Match Requirement

Every paid traffic source should land on a page whose hero headline matches or closely echoes the ad that drove the click. Message mismatch is the single largest source of landing page conversion loss.

| Campaign | Ad Headline | Landing Page Headline |
|---|---|---|
| Campaign A (Google Search — HIPAA-intent) | "HIPAA-Compliant Geo-Fencing" | "HIPAA-Compliant Geo-Fencing for Ohio Medical Practices" |
| Campaign A (Google Search — ROI variant) | "20 New Patients/Month" | "20 New Patients Per Month. Zero Compliance Exposure." |
| Campaign C (Geo-Fence Display) | "[Practice Name] — [X] Miles From You" | "New Patients Are Closer Than You Think." |
| Campaign E (IP Targeting — ABM) | "HIPAA-Compliant Programmatic. Finally." | "The Agency That Gets Healthcare." |
| Campaign F (Meta — Awareness) | "The 3 Things Other Agencies Can't Do" | "What Makes SpecTarget Different for Healthcare." |
| Campaign G (Meta — Retargeting) | "We Handle the HIPAA Part" | "Still Have Questions About Compliance?" |

### 3.2 Variant Architecture

**Minimum viable variant set at launch (Phase 1):**
- `/healthcare` — primary page (all traffic default)
- `/healthcare/hipaa-compliant` — compliance-led headline (Campaign A control)
- `/healthcare/new-patients` — ROI-led headline (Campaign A variant, Test A-1)

**Expand post-launch (Phase 2, after first test data):**
- `/healthcare/geo-fencing` — geo-fence creative alignment (Campaigns C/D)
- `/healthcare/abm` — IP targeting / practice decision-maker version (Campaign E)
- `/healthcare/audit` — direct offer page (for bottom-funnel retargeting, Campaign G)

### 3.3 Channel-Specific Page Adjustments

| Channel | Page Adjustment |
|---|---|
| Google Search (bottom funnel) | Form visible above fold; reduce brand storytelling; shorten page |
| Programmatic Display (mid funnel) | Longer social proof section; "How It Works" expanded; softer CTA ("See How It Works") |
| Meta Awareness (top funnel) | Video embed (if available); longer page OK; educational tone |
| Meta Retargeting (bottom funnel) | Objection removal copy in hero; FAQ section expanded; "Still Have Questions?" framing |
| ABM / IP Targeting | B2B tone; decision-maker language; ROI calculator prominent |

---

## Part 4: Form Design Specification

### 4.1 HIPAA-Compliant Form Requirements

The lead form collects only:
- **First name** (required)
- **Practice name** (required)
- **Phone number** (required — enables call tracking coordination)
- **Email address** (required)
- **Optional: Service lines of interest** (text select, not health condition — e.g., "Primary Care, Urgent Care, Dermatology")

**Fields explicitly prohibited:**
- Any health condition information
- Patient volume or patient demographics
- Current marketing spend (collect in discovery call, not form)
- NPI or HIPAA-sensitive identifiers

### 4.2 Form Trust Elements

Every form must include:
1. Privacy reassurance: "Your information is never shared or used in ad targeting."
2. Response commitment: "We respond within 48 hours, typically same business day."
3. No-obligation statement: "No contract required to start."
4. Data handling note: "This form is HIPAA-compliant and handled by our BAA-covered systems."

### 4.3 Form Performance Optimization

| Element | Recommendation |
|---|---|
| Field count | 4 required fields maximum for primary form; 5 with service line optional |
| Button copy | "Get Free Practice Audit" > "Submit" > "Contact Us" (test order) |
| Button color | High contrast; test primary brand color vs. action orange/green |
| Form placement | Above fold (hero, desktop); sticky bottom sheet (mobile) |
| Form repeat | Repeat identical form at bottom of page for scrollers |
| Error states | Inline validation; do not clear form on submission error |
| Confirmation | Redirect to `/thank-you` with next-step instructions; fires GA4 conversion event |

### 4.4 Mobile Form Considerations

HC-1 practice administrators are frequently on mobile (managing practices, traveling between locations). Mobile form requirements:
- Sticky CTA button that expands to form on tap (avoids blocking content on scroll)
- Large touch targets (44px minimum)
- Input field labels above fields (not placeholder text only — reduces completion friction)
- Phone number field triggers numeric keyboard
- Autofill support for name/email

---

## Part 5: Technical Conversion Infrastructure

### 5.1 Tracking Setup (Required Before Launch)

| Tag/Pixel | Purpose | Implementation |
|---|---|---|
| **GA4** | Primary conversion tracking; form submit, call click, page engagement | GTM trigger on form submit event; `/thank-you` page view as conversion |
| **Google Ads Conversion** | CPL measurement for Campaign A/B optimization | Linked to GA4 conversion; required for Smart Bidding (Maximize Conversions) |
| **Meta Pixel** | CPL measurement for Campaigns F/G; retargeting audience build | Standard pixel + Conversions API (server-side) for iOS signal recovery |
| **Call Tracking Number** | Track calls from each channel separately | CallRail (confirmed) — HIPAA-compliant plan; DNI numbers per UTM source; native integrations with Google Ads, Meta, GA4 |
| **IQM View-Through** | Post-view conversion attribution for programmatic | IQM conversion tag on `/thank-you` page |

### 5.2 UTM Parameter Handling

Landing pages must preserve UTM parameters through the conversion funnel:
- Capture `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` in hidden form fields
- Pass to CRM/lead notification email for offline attribution
- GA4 captures automatically via session attribution; hidden field capture enables CRM-level source tracking

**UTM-to-page routing table:**

| UTM Source + Medium | Landing Page |
|---|---|
| `google / cpc` + HIPAA campaign | `/healthcare/hipaa-compliant` |
| `google / cpc` + ROI variant | `/healthcare/new-patients` |
| `meta / paid-social` | `/healthcare` (default) |
| `meta / retargeting` | `/healthcare/audit` |
| `iqm / display` | `/healthcare` (default) |
| No UTM / organic | `/healthcare` (default) |

### 5.3 Conversion Event Definitions (GA4)

| Event Name | Trigger | Value | Type |
|---|---|---|---|
| `lead_form_submit` | Form submit button click + `/thank-you` page load | $200 | Primary |
| `phone_call_click` | Click on tracked phone number | $150 | Primary |
| `cta_hero_click` | Click on primary hero CTA button | $20 | Micro |
| `cta_repeat_click` | Click on bottom-page repeat form | $15 | Micro |
| `compliance_section_scroll` | User scrolls to compliance proof section | $5 | Micro |
| `faq_expansion` | User expands FAQ item | $3 | Micro |
| `pricing_page_visit` | Pageview of `/pricing` | $10 | Micro |

**GA4 audience segments to build from events:**
- "Visited /healthcare — no lead" → Campaign G retargeting pool
- "Visited /pricing" → pricing-intent retargeting segment (Test G-2 pool)
- "Compliance section engagement" → HIPAA-aware warm audience

### 5.4 Page Speed Requirements

Landing page load speed directly impacts Quality Score (Google Ads) and conversion rate:

| Metric | Target | Alert Threshold |
|---|---|---|
| LCP (Largest Contentful Paint) | <2.5 seconds | >4.0 seconds |
| CLS (Cumulative Layout Shift) | <0.1 | >0.25 |
| FID / INP | <200ms | >500ms |
| Mobile PageSpeed Score | >80 | <60 |
| Time to First Byte (TTFB) | <600ms | >1.5 seconds |

Performance directly affects Google Ads Quality Score which affects CPL. A 1-point Quality Score improvement on competitive healthcare keywords reduces CPC by 10–20%.

---

## Part 6: `/pricing` Page Specification

### 6.1 Purpose

The `/pricing` page serves two functions:
1. Pre-qualifies leads (filters for $3K+ monthly budget commitment)
2. Feeds the Meta retargeting Test G-2 audience (pricing visitors = late-stage buyers)

### 6.2 Pricing Page Structure

**Tiers to display (from campaign structure):**

| Tier | Budget | Label |
|---|---|---|
| Scenario A | $3,000/mo | Practice Pilot |
| Scenario B | $6,000/mo | Growth Phase |
| Scenario C | $10,000/mo | Full Stack |

**Each tier should display:**
- Budget amount
- Channels included (Google Search, Programmatic, Meta, CTV)
- Expected lead volume range (from KPI table in campaign structure)
- 30-day target CPL
- CTA: "Start with [Tier Name]"

**Page additions that increase conversion:**
- "Most popular" callout on Scenario B
- ROI math inline: "$6K spend → 8–20 leads → at $500/patient = $4K–$10K/month in new patient revenue"
- FAQ on contract terms (month-to-month after 90-day period)
- CTA that pre-fills form with selected tier

---

## Part 7: ROI Calculator (Optional — Phased Implementation)

### 7.1 Calculator Specification

A simple ROI calculator significantly increases engagement and lead quality for HC-1 buyers who require ROI proof before converting.

**Inputs:**
- Monthly ad budget (slider: $3K–$15K)
- Average patient value ($) (default: $500; editable)
- Target service line (dropdown: Primary Care, Urgent Care, Dermatology, Ortho, Cardiology)

**Outputs:**
- Estimated new patients per month (range)
- Estimated new patient revenue per month (range)
- Implied ROAS
- Payback period (months to ROI-positive)

**Calculator CTA:** "Want these numbers for your practice? Get a free audit."

**Tracking:** Calculator interaction fires `roi_calculator_engaged` micro-conversion in GA4. Users who complete the calculator and do not convert are the highest-quality retargeting segment.

### 7.2 Phased Implementation

- **Phase 1 (launch):** Static ROI callout section ("Average Ohio practice sees 20 patients/mo at $3K spend")
- **Phase 2 (30 days post-launch):** Interactive calculator embedded in results section
- **Phase 3 (60 days):** Personalized calculator with service-line-specific benchmarks from live campaign data

---

## Part 8: CRO Testing Roadmap (Landing Page Layer)

### 8.1 Test Coordination with Campaign A/B Tests

Landing page tests must be coordinated with the A/B test framework ([docs/optimization/ab-test-framework-hc1-v1.md](ab-test-framework-hc1-v1.md)) to avoid confounding variables. Do not run a landing page headline test simultaneously with a campaign headline test (Test A-1).

**Test sequencing:**

| Week | Campaign Test | Landing Page Test | Status |
|---|---|---|---|
| Weeks 1–6 | Test A-1 (Campaign headline: Compliance vs. ROI) | Hold landing page constant | Wait for campaign winner |
| Weeks 7–9 | Test A-2 (CTA framing) | Test LP-1: Hero headline (align with A-1 winner) | Coordinate with @Test |
| Weeks 10–12 | Campaign tests paused between waves | Test LP-2: Form CTA button copy | Independent test |
| Weeks 13+ | Wave 2 campaign tests | Test LP-3: Social proof placement | Coordinate |

### 8.2 Landing Page Test Queue

| Priority | Test ID | Variable | Control | Variant | Primary Metric |
|---|---|---|---|---|---|
| 1 | LP-1 | Hero headline: Compliance-first vs. ROI-first | "Reach New Patients Without Touching Their Data" | "20 New Patients Per Month. Zero Compliance Exposure." | CVR (form submit rate) |
| 2 | LP-2 | CTA button copy | "Get Free Practice Audit" | "See How It Works" | CVR |
| 3 | LP-3 | Social proof placement | After compliance section | Immediately below hero (social proof bar at top) | CVR |
| 4 | LP-4 | Form fields | 4-field (name, practice, phone, email) | 3-field (practice, phone, email) | Form completion rate |
| 5 | LP-5 | Pricing page: ROI math display | Budget tiers only | Budget tiers + inline ROI math | CVR from /pricing |

### 8.3 Testing Infrastructure Requirements

- Landing page variants hosted at separate URLs or via URL parameter routing (not JavaScript A/B that delays render)
- Google Optimize or equivalent (Webflow A/B, VWO, or GTM-based) for variant routing
- Minimum test duration: 14 days (same as campaign A/B tests)
- Statistical significance threshold: 95% confidence, 20% relative CVR improvement
- Results fed to Test agent and Optix per existing A/B test framework protocol

---

## Part 9: SpecTarget Service Pages CRO (Secondary)

### 9.1 Homepage

The homepage serves brand awareness and agency credibility. Primary conversion action is navigation to `/healthcare`, `/political`, or `/local-business`. Optimize for:
- Clear vertical navigation (3 verticals, not an exhaustive services list)
- Moat statement above fold: "Ohio's only agency with HIPAA-compliant programmatic + IQM political DSP access."
- Case study/results teaser with links to vertical pages
- No lead form on homepage — reduce friction by directing to vertical-specific pages

### 9.2 Vertical Template (Healthcare / Political / Local Business)

Each vertical page follows the same template as `/healthcare`, adapted for:
- Political: IQM moat + voter file matching + Ohio specificity (FEC compliance emphasis)
- Local Business: geo-fencing competitor conquest framing + Columbus-local language + simple ROI math

Vertical pages share the same CRO principles (compliance first, ROI proof, social proof, objection handling) but use persona-specific language and compliance signals.

---

## Part 10: Implementation Priority and Launch Checklist

### 10.1 Minimum Viable Launch (Week 1 — Unblocks CPL Measurement)

This minimum set is required before any campaign can measure CPL:

- [ ] `/healthcare` page live with 4-field HIPAA-compliant form
- [ ] GA4 form submit conversion event firing on `/thank-you` page
- [ ] Call tracking numbers deployed (one per channel: Google, Meta, Programmatic)
- [ ] Meta Pixel + Conversions API installed
- [ ] Google Ads conversion tag linked
- [ ] UTM parameters captured in form hidden fields
- [ ] Page speed score >70 (mobile)
- [ ] HubSpot Forms configured (HIPAA BAA confirmed via HubSpot Enterprise — same BAA covers CRM + Forms)
- [ ] All 7 compliance checklist items from A/B test framework confirmed

### 10.2 Phase 2 Additions (Week 3–4)

- [ ] Campaign-specific variant pages (`/healthcare/hipaa-compliant`, `/healthcare/new-patients`)
- [ ] `/pricing` page live
- [ ] GA4 micro-conversion events (scroll depth, FAQ, CTA clicks)
- [ ] Retargeting audience segments built in GA4 + Meta
- [ ] Page speed optimized to >80 (mobile)

### 10.3 Phase 3 Additions (Month 2)

- [ ] ROI calculator (static version first)
- [ ] A/B test LP-1 launched (coordinate with Test agent)
- [ ] Case study / testimonial section populated
- [ ] `/healthcare/abm` variant page (for Campaign E IP targeting)
- [ ] CRM lead source tracking via UTM → hidden form fields → CRM sync confirmed

---

## Dependencies and Handoffs

| Dependency | Owner | Impact |
|---|---|---|
| Form platform | ✅ Resolved — HubSpot Forms | HubSpot Enterprise HIPAA BAA covers Forms + CRM; native lead routing to pipeline. No second vendor needed. |
| Call tracking platform | ✅ Resolved — CallRail | HIPAA-compliant plan confirmed; native integrations with Google Ads, Meta, GA4; DNI per channel. |
| Copy agent deliverables | @Copy | CRO framework defines structure; copy agent refines conversion copy per section |
| Creative assets (hero imagery, testimonials) | @Canvas | Blocks visual section implementation; stock HIPAA-safe imagery acceptable at launch |
| Campaign activation | @Addy | CPL data flows once both campaigns AND landing pages are live simultaneously |
| A/B test coordination | @Test | LP tests must be sequenced against campaign tests to avoid confounds |
| Analytics implementation | @Atlas | GA4 conversion events, UTM handling, and call tracking integration |
| CRM integration | @Link / @Spec | Pipeline contribution tracking requires CRM platform decision (HubSpot confirmed) |

---

## Revision History

| Date | Author | Notes |
|---|---|---|
| 2026-03-26 | Sage (SEO / Organic Growth Agent) | Initial version — Phase 5 deliverable, unblocks HC-1 CPL measurement |
| 2026-03-26 | Sage (SEO / Organic Growth Agent) | Platform decisions confirmed by @Spec: form platform = HubSpot Forms (Enterprise BAA); call tracking = CallRail (HIPAA plan) |

---

_Feeds: Test (A/B test coordination), Addy (campaign launch readiness), Atlas (conversion tracking setup), Copy (section-level copy refinement), Canvas (visual asset specs), Optix (landing page performance signals)_
_Next revision trigger: First live campaign data → update benchmarks with actuals_
