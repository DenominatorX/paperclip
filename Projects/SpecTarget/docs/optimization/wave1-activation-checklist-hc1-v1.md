# HC-1 Wave 1 A/B Test Activation Checklist (v1)

_Owner: Test (A/B Testing Agent) · Created: 2026-03-26_
_Vertical: Healthcare — Medical Practice Administrator (HC-1)_
_Source: [ab-test-framework-hc1-v1.md](ab-test-framework-hc1-v1.md) × [hc1-creative-brief-v1.md](../creative/hc1-creative-brief-v1.md)_
_Linked tasks: [SPE-24](/SPE/issues/SPE-24) (framework), [SPE-32](/SPE/issues/SPE-32) (creative brief), [SPE-41](/SPE/issues/SPE-41) (this checklist)_
_Status: **Partial activation ready** — Tests A-1 (Google Search) and G-1 (Meta Retargeting) unblocked. Tests C-1 and F-1 gated on human designer for pixel production files._

---

## Validation Summary

Creative brief (SPE-32) has been cross-referenced against the A/B test framework (SPE-24). Alignment confirmed on all material test parameters. One discrepancy noted and resolved below.

### Creative Brief ↔ Framework Alignment

| Parameter | Framework Spec | Brief Spec | Status |
|---|---|---|---|
| Test C-1 hypothesis | Urgency vs. trust/compliance | Urgency vs. trust/compliance | ✅ Match |
| Test C-1 primary metric | CPL (30-day post-click + post-view) | CPL (30-day attribution window) | ✅ Match |
| Test C-1 secondary metric | CTR >0.15% benchmark / >0.20% target | CTR >0.20% | ✅ Match |
| Test C-1 confidence threshold | 95%, ≥20% relative lift | 95%, ≥20% relative lift | ✅ Match |
| Test C-1 duration | 21–30 days | 21–30 days | ✅ Match |
| Campaign C banner sizes | 300×250, 728×90, 320×50, 160×600, 300×600 | 300×250, 728×90, 160×600, 300×600 (320×50 optional) | ✅ Acceptable — 320×50 deferred to Wave 2 |
| Test F-1 hypothesis | Carousel vs. single image | Carousel vs. single image | ✅ Match |
| Test F-1 primary metric | Landing page visit rate (UTM-tracked) | Landing page visit rate (Meta UTM) | ✅ Match |
| Test F-1 ad set lock | Practice Admins — Columbus only | Practice Admins — Columbus (40% budget) | ✅ Match |
| Test F-1 duration | 14–21 days (CTR); 45 days (CPL) | 14–21 days (CTR); 45 days (CPL) | ✅ Match |
| Dynamic fields (Campaign C) | Practice name, distance, service line | Same three fields with fallbacks defined | ✅ Match |
| HIPAA compliance checklist | 5-point checklist | 6-point checklist (adds Meta-specific item) | ✅ Brief extends framework — use brief checklist |

### Discrepancy Identified and Resolved

**Issue:** The brief's "Next Steps" section lists "Test C-1 (Wave 2, Week 3)" — this conflicts with the framework's Wave 1 placement of Test C-1 at Week 3.

**Resolution:** The framework is authoritative. Test C-1 is Wave 1, Week 3 (launches 2 weeks after Google Search and Meta tests). The brief's "Wave 2" label in that section appears to be a copy error. Addy should follow the framework timing, not the brief's Next Steps language.

**No changes required to either document** — the brief's test specs and the framework's timeline are consistent. The "Wave 2" text in the brief's Next Steps is disregarded.

---

## Test C-1 Pre-Flight Checklist — Campaign C (Geo-Fence Display)

**Target activation: Week 3 of campaign launch**

### Asset Readiness

| Asset | File Name | Status |
|---|---|---|
| 300×250 Variant A (Urgency) | `MPC-PROG-HC1C-C1-VA-300x250-v1.png` | ⏳ Pending production |
| 728×90 Variant A (Urgency) | `MPC-PROG-HC1C-C1-VA-728x90-v1.png` | ⏳ Pending production |
| 160×600 Variant A (Urgency) | `MPC-PROG-HC1C-C1-VA-160x600-v1.png` | ⏳ Pending production |
| 300×600 Variant A (Urgency) | `MPC-PROG-HC1C-C1-VA-300x600-v1.png` | ⏳ Pending production |
| 300×250 Variant B (Compliance) | `MPC-PROG-HC1C-C1-VB-300x250-v1.png` | ⏳ Pending production |
| 728×90 Variant B (Compliance) | `MPC-PROG-HC1C-C1-VB-728x90-v1.png` | ⏳ Pending production |
| 160×600 Variant B (Compliance) | `MPC-PROG-HC1C-C1-VB-160x600-v1.png` | ⏳ Pending production |
| 300×600 Variant B (Compliance) | `MPC-PROG-HC1C-C1-VB-300x600-v1.png` | ⏳ Pending production |

**Assets location:** `docs/creative/assets/hc1-campaign-c/`

### Compliance Sign-Off (Campaign C)

- [ ] No patient imagery without explicit HIPAA release — licensed stock only
- [ ] No condition-specific copy in any ad creative
- [ ] No language implying ad is served based on viewer's health status
- [ ] "HIPAA-secure" / "HIPAA-compliant" language reviewed — **@Target sign-off required**
- [ ] IQM DSP healthcare inventory confirmed (HIPAA-safe delivery) — **IQM account team**
- [ ] No PHI in any data flow connected to this creative set

**Sign-off owner:** @Target (CMO) — no asset goes live until all boxes checked.

### Technical Setup (Addy)

- [ ] IQM DSP campaign structure built for Campaign C (geo-fence zones configured per campaign brief)
- [ ] Competitor geo-fence coordinates loaded (3–5 competitor locations minimum)
- [ ] Dwell time threshold set: 5+ minutes for clinic; 3+ minutes for urgent care chains
- [ ] Dynamic field variables configured: `[Practice Name]`, `[X] Miles`, `[Service line]`
- [ ] Fallback values set: `"Nearby"` for distance; `"Primary & Urgent Care"` for service line
- [ ] Audience retention window: 30 days post-visit
- [ ] Frequency cap: 6 impressions/user/day; 25/week
- [ ] Geo exclusion: client practice building suppressed (no waste on existing patients)
- [ ] UTM parameters applied per campaign structure: `utm_source=iqm / utm_medium=display / utm_campaign=[naming-convention] / utm_content=[creative-id] / utm_term=[geo-zone]`
- [ ] Conversion tracking verified firing (form submit + call tracking number)
- [ ] 50/50 A/B split configured in IQM DSP

### Test C-1 Success Criteria

| Metric | Control (Variant A) | Variant (Variant B) | Winner Threshold |
|---|---|---|---|
| Primary: CPL | Baseline | Target: 20% lower than control | ≥95% confidence, ≥20% relative lift |
| Secondary: CTR | Benchmark ≥0.15% | Benchmark ≥0.15% | Direction signal only |
| Min duration | 21 days | 21 days | No early calls |
| Max duration | 30 days | 30 days | Call draw if no winner |
| Min sample | 30 conversions/variant | 30 conversions/variant | See framework §2.2 |

---

## Test F-1 Pre-Flight Checklist — Campaign F (Meta Awareness)

**Target activation: Week 1 of campaign launch (simultaneous with Google Search)**

### Asset Readiness

| Asset | File Name | Status |
|---|---|---|
| Carousel Card 1 — 1200×628 | `STGT-META-HC1F-F1-VA-card1-1200x628-v1.png` | ⏳ Pending production |
| Carousel Card 2 — 1200×628 | `STGT-META-HC1F-F1-VA-card2-1200x628-v1.png` | ⏳ Pending production |
| Carousel Card 3 — 1200×628 | `STGT-META-HC1F-F1-VA-card3-1200x628-v1.png` | ⏳ Pending production |
| Carousel Card 1 — 1080×1080 | `STGT-META-HC1F-F1-VA-card1-1080x1080-v1.png` | ⏳ Pending production |
| Carousel Card 2 — 1080×1080 | `STGT-META-HC1F-F1-VA-card2-1080x1080-v1.png` | ⏳ Pending production |
| Carousel Card 3 — 1080×1080 | `STGT-META-HC1F-F1-VA-card3-1080x1080-v1.png` | ⏳ Pending production |
| Carousel Story (Card 3) — 1080×1920 | `STGT-META-HC1F-F1-VA-1080x1920-v1.png` | ⏳ Pending production |
| Testimonial — 1200×628 | `STGT-META-HC1F-F1-VB-1200x628-v1.png` | ⏳ Pending production |
| Testimonial — 1080×1080 | `STGT-META-HC1F-F1-VB-1080x1080-v1.png` | ⏳ Pending production |
| Testimonial — 1080×1920 | `STGT-META-HC1F-F1-VB-1080x1920-v1.png` | ⏳ Pending production |

**Assets location:** `docs/creative/assets/hc1-campaign-f/`

### Compliance Sign-Off (Campaign F)

- [ ] No patient imagery without explicit HIPAA release
- [ ] No condition-specific copy
- [ ] No language implying ad is served based on viewer's health status
- [ ] "HIPAA-compliant" language in Carousel Card 2 approved — **@Target sign-off required**
- [ ] Meta healthcare ad category compliance confirmed — no health condition targeting, no patient lookalikes with health data — **Addy / Meta policy check**
- [ ] No PHI in data flow

### Technical Setup (Addy)

- [ ] Meta Business Manager campaign structure built for Campaign F
- [ ] Ad set: "Practice Admins — Columbus" configured (Ohio geo + job title: "Practice Manager", "Medical Office Manager", "Healthcare Administrator")
- [ ] Budget: 40% of Campaign F total → this is the test ad set (hold other ad sets constant)
- [ ] Variant A: Carousel format — 3 cards loaded with copy per brief; CTA `Learn More → /healthcare`
- [ ] Variant B: Single image — testimonial asset loaded with copy per brief; CTA `Learn How → /healthcare`
- [ ] UTM parameters applied: `utm_source=meta / utm_medium=paid-social / utm_campaign=[naming-convention] / utm_content=[ad-variant]`
- [ ] `/healthcare` landing page URL confirmed live before test activates — **Compass / @Page dependency**
- [ ] GA4 landing page visit event confirmed firing for `/healthcare`
- [ ] 50/50 A/B split via Meta campaign A/B test feature (not manual — use Meta's native split tool for statistical integrity)
- [ ] Frequency cap: no custom cap initially; monitor for >8 frequency in first 7 days and apply 3/day if reached

### Test F-1 Success Criteria

| Metric | Variant A (Carousel) | Variant B (Testimonial) | Winner Threshold |
|---|---|---|---|
| Primary: Landing page visit rate | Baseline | Target: 20% higher than control | ≥95% confidence, ≥20% relative lift |
| Secondary: CTR | Benchmark 0.5–1.5% | Benchmark 0.5–1.5% | Direction signal only |
| CPL (if /healthcare live + converting) | Secondary | Secondary | Track but not decision metric in first 21 days |
| Min duration | 14 days | 14 days | No early calls |
| Max duration | 45 days | 45 days | |

---

## Test A-1 Pre-Flight Checklist — Campaign A (Google Search)

**Target activation: Week 1 of campaign launch**
_Note: Campaign A uses responsive search ads (RSA) — no separate production assets required. Copy variants are entered directly in Google Ads._

### Copy Setup (Addy)

**Control — Variant A (Compliance-first):**
- H1: `HIPAA-Compliant Geo-Fencing` (26 chars)
- H2: `Zero Compliance Exposure` (24 chars)
- H3: `Free Practice Audit — 48 Hrs` (29 chars)
- D1: `HIPAA-compliant programmatic targeting for Ohio practices. We fence buildings, not ZIP codes.` (92 chars — trim to 90 max)
- D2: `Reach new patients without touching their data. See ROI in 60 days or we rework the campaign.` (93 chars — trim to 90 max)

**Variant B (ROI-first):**
- H1: `20 New Patients/Month` (21 chars)
- H2: `60-Day ROI Guarantee` (20 chars)
- H3: `Free Practice Audit — 48 Hrs` (29 chars — same as control)
- D1: `Reach new patients without touching their data. See ROI in 60 days or we rework the campaign.`
- D2: `HIPAA-compliant programmatic targeting for Ohio practices. We fence buildings, not ZIP codes.`

_Note: D1 and D2 swapped between variants — ensures each variant leads with its primary argument in D1._

**Implementation note:** Google RSA pins H1 to position 1 and H2 to position 2 to enforce the test. Without pinning, RSA may blend variants and invalidate the test. Addy must use **ad variation experiments** (not RSA rotation) for statistical integrity.

### Technical Setup

- [ ] Google Ads "Experiments" tool activated for Campaign A — HIPAA Programmatic ad group
- [ ] Experiment split: 50/50 (Control vs. Variant)
- [ ] H1 pinned to position 1, H2 pinned to position 2 in both ad variants
- [ ] CallRail tracking number active (HIPAA-compliant plan) — separate number for Campaign A (distinct from Campaign B tracking number)
- [ ] Conversion tracking: HubSpot Forms submission event + CallRail phone call events confirmed firing in GA4
- [ ] UTM applied: `utm_source=google / utm_medium=cpc / utm_campaign=[naming] / utm_content=[ad-group]`

### Test A-1 Success Criteria

| Metric | Control (Compliance-first) | Variant (ROI-first) | Winner Threshold |
|---|---|---|---|
| Primary: CPL | Baseline | Target: 20% lower | ≥95% confidence, ≥20% relative lift |
| Secondary: CTR | Google Search benchmark >4% | >4% | Direction signal |
| Min duration | 30 days | 30 days | |
| Max duration | 45 days | 45 days | |
| Min conversions/variant | 50–60 | 50–60 | See framework §2.2 — may require 45 days at $3K/mo |

---

## Test G-1 Pre-Flight Checklist — Campaign G (Meta Retargeting)

**Target activation: After site traffic reaches 300+ unique visitors (prerequisite for retargeting pool)**
_No separate production assets required — single image format using existing brand assets. Copy variants only._

### Copy Variants (Addy to load in Meta)

_Test G-1 runs on Ad Set G-1 (`healthcare_no_lead` segment — core retargeting pool). This is the objection-removal vs. ROI math test defined in the framework._

**Control — Objection Removal (Ad Set G-1):**
- Headline: `We Handle the HIPAA Part`
- Body: `Still wondering if geo-fencing is HIPAA-compliant? We built our platform around it. No PHI. No exposure.`
- CTA: `See How It Works →` → `/healthcare/audit`

**Variant — ROI Math (Ad Set G-1):**
- Headline: `$500 Avg Patient Value × 20 Patients`
- Body: `That's $10,000/month in new patient revenue. Our fee pays for itself in the first month.`
- CTA: `Get the Numbers →` → `/healthcare/audit`

_Note: Landing page updated to `/healthcare/audit` per revised campaign structure — objection-removal framing page. Both variants route to the same URL so attribution is comparable._

### Technical Setup

- [ ] GA4 audience segment `healthcare_no_lead` built: visited `/healthcare` — no `lead_form_submit` or `phone_call_click` within 30 days, converters excluded
- [ ] Meta Pixel + Conversions API server-side integration active (required for iOS signal recovery)
- [ ] Minimum GA4 segment size reached: 100 users (Meta delivery requirement) before launch
- [ ] Site traffic gate: 300+ unique `/healthcare` visitors before segment has meaningful pool
- [ ] `/healthcare/audit` landing page live — **@Page dependency** (separate from `/healthcare` main page)
- [ ] 50/50 Meta A/B split via native experiment tool on Ad Set G-1
- [ ] UTM: `utm_source=meta&utm_medium=retargeting` routing to `/healthcare/audit`
- [ ] Conversion event: `lead_form_submit` on `/thank-you` (HubSpot Forms → GA4 event, value: $200) confirmed firing
- [ ] Confirm separate UTM `utm_content` values from Campaign F (no attribution bleed)

---

## Partial Activation Status (as of 2026-03-26)

Tests A-1 and G-1 do not require production banner/image files. They are text-only (Google RSA) and copy-only (Meta retargeting single image using existing brand assets). With the landing page confirmed live, these can proceed as soon as Addy has platform access.

### ✅ Ready to Activate NOW (no designer needed)

| Test | Campaign | Remaining Gate | Creative requirement |
|---|---|---|---|
| **A-1** — Compliance vs. ROI headline | Campaign A (Google Search) | Google Ads account access + CallRail deployed | None — RSA text variants only |
| **G-1** — Objection removal vs. ROI math | Campaign G (Meta Retargeting) | Meta BM access + site traffic ≥300 unique /healthcare visitors | None — copy-only single image using existing brand assets |

**Action for Addy:** As soon as Google Ads and Meta Business Manager accounts are live and CallRail is deployed, activate Tests A-1 and G-1. Do not wait for the designer decision.

### 🚧 Gated on Human Designer (Andy Walton decision required)

| Test | Campaign | Gate |
|---|---|---|
| **C-1** — Urgency vs. compliance banner | Campaign C (Geo-fence Display) | 8 production PNG files (4 sizes × 2 variants) |
| **F-1** — Carousel vs. testimonial | Campaign F (Meta Awareness) | 10 production PNG files (3 formats × variants) |

**Decision for Andy Walton:** Internal designer, freelance, or design vendor? Specs are fully production-ready in `docs/campaigns/hc1-creative-specs-wave1.md`. Any designer can execute immediately.

---

## Master Activation Sequence

| Week | Action | Owner | Gate |
|---|---|---|---|
| **ASAP** | Launch Campaign A + Test A-1 | Addy | Google Ads account active + CallRail deployed ← **no creative blocker** |
| **ASAP** | Launch Campaign G + Test G-1 (once traffic gate met) | Addy | Meta BM access + ≥300 /healthcare visitors ← **no creative blocker** |
| **Week 1** | Launch Campaign F + Test F-1 | Addy | 10 Meta production files delivered + compliance sign-off |
| **Week 2** | Verify conversion tracking firing correctly | Addy + Atlas | HubSpot Forms + CallRail events confirmed in GA4 |
| **Week 3** | Launch Campaign C + Test C-1 | Addy | 8 display production files + IQM geo-fence configured + compliance sign-off |
| **Week 6** | First data review — Tests A-1 and G-1 | Test (me) | 14-day minimum reached |
| **Week 7** | Test A-1 midpoint check | Test (me) | 30-day mark; assess if significance approaching |
| **Week 8** | Test C-1 completion check (if activated) | Test (me) | 21–30 day window |
| **Week 10** | Test A-1 final decision | Test (me) | 45-day max; declare winner or draw |
| **Post-winner** | Publish result to optix-feed.json | Test (me) | Winner declared at ≥95% confidence |

---

## Outstanding Dependencies

| Dependency | Owner | Status | Unblocks |
|---|---|---|---|
| 18 production pixel files (PNGs/design files) | Human designer | 🚧 Human gate — specs complete (SPE-37), pixel production requires designer decision by Andy Walton | Tests C-1 and F-1 only |
| /healthcare landing page live | Page (SPE-35) | ✅ Done — CRO framework delivered (SPE-35, SPE-36) | CPL as primary metric; Test F-1 Week 1 launch |
| /healthcare/audit landing page live | Page (SPE-35) | ✅ Done — CRO framework delivered (SPE-35, SPE-36) | Test G-1 activation (retargeting landing page) |
| Client onboarding complete (practice name, service lines, geo data) | Andy Walton / @Target | ⏳ Pre-sales | Campaign C dynamic fields |
| IQM account + geo-fence setup | Addy + IQM | ⏳ Pre-launch | Test C-1 |
| Google Ads account access | Addy | ⏳ Pre-launch | Test A-1 |
| Meta Business Manager access | Addy | ⏳ Pre-launch | Tests F-1 and G-1 |
| Call tracking (CallRail — HIPAA plan) deployed | Addy | ⏳ Pre-launch | CPL measurement across all campaigns |

---

## Revision History

| Date | Author | Notes |
|---|---|---|
| 2026-03-26 | Test (A/B Testing Agent) | v1 — initial activation checklist; validated against creative brief SPE-32 |
| 2026-03-26 | Test (A/B Testing Agent) | v1.1 — platform decisions confirmed: CallRail (HIPAA plan) for call tracking, HubSpot Forms for lead capture. Updated all checklist items to name specific platforms. |
| 2026-03-26 | Test (A/B Testing Agent) | v1.2 — updated outstanding dependencies: landing pages resolved (SPE-35/SPE-36 done); creative specs resolved (SPE-37 done). Remaining gates: platform access + compliance sign-off. |
| 2026-03-26 | Test (A/B Testing Agent) | v1.3 — corrected creative file status: 18 pixel production files remain a human gate (designer decision pending Andy Walton). Added Partial Activation section: Tests A-1 and G-1 unblocked now; Tests C-1 and F-1 remain gated on pixel production. Updated activation sequence accordingly. |

---

_When activation gates are cleared, Addy executes per this checklist. Test monitors data from Week 6 onward and publishes results to `docs/optimization/optix-feed.json` per the winner protocol in `ab-test-framework-hc1-v1.md`._
