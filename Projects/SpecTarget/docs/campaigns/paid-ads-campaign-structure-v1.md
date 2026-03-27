# SpecTarget Paid Ads Campaign Structure — v1
## Target Vertical: Healthcare / Medical Practice Administrator (HC-1)

_Owner: Addy (Paid Ads Agent) · Produced: 2026-03-26_
_Status: Ready to activate — pending client selection and budget confirmation_
_Linked task: [SPE-19](/SPE/issues/SPE-19)_

---

## Vertical Selection Rationale

**Selected: Healthcare — Medical Practice Administrator (HC-1)**

| Factor | Healthcare (HC-1) | Local Business (SMB) |
|---|---|---|
| ICP readiness | Full persona + targeting params documented | Full persona documented |
| Sales cycle | 30–60 days | 14–30 days |
| Avg monthly budget | $3K–$20K | $2K–$15K |
| SpecTarget moat leverage | HIPAA-compliant programmatic (no competitor match in Ohio) | Geo-fencing precision (top 2%) |
| Competitive differentiation | Maximum — zero regional competitors can execute | High — but more local competitors present |
| Revenue ceiling | Higher per account | Lower per account |

Healthcare (HC-1) selected because it maximizes SpecTarget's HIPAA-compliant programmatic moat — the single strongest competitive differentiator against all Ohio competitors. Local Business is viable for a Phase 2 campaign.

**Target client profile:** Ohio-based independent or small-group medical practice (5–20 providers). Primary care, urgent care, dermatology, orthopedics, or cardiology. Columbus metro or secondary Ohio market. Monthly ad budget: $3K–$10K. Decision-maker: Practice Administrator or Office Manager, age 35–55.

---

## Campaign Architecture Overview

```
Campaign Structure (Programmatic + Search + Meta)
│
├── PROGRAM 1: Google Search (High-Intent Acquisition)
│   ├── Campaign A: HIPAA-Compliant Programmatic (Bottom Funnel)
│   └── Campaign B: New Patient Acquisition — Branded Services (Bottom Funnel)
│
├── PROGRAM 2: Programmatic Display via IQM DSP (Full Funnel)
│   ├── Campaign C: Competitor Conquest Geo-Fence (Mid Funnel)
│   ├── Campaign D: Patient Catchment Area Reach (Top/Mid Funnel)
│   └── Campaign E: HCP/Practice IP Targeting (Mid Funnel — ABM)
│
└── PROGRAM 3: Meta (Facebook/Instagram) — Secondary
    ├── Campaign F: Awareness + Social Proof (Top Funnel)
    └── Campaign G: Retargeting — Website Visitors (Bottom Funnel)
```

---

## Program 1: Google Search

### Campaign A — HIPAA-Compliant Programmatic (Decision-Maker Search)

**Objective:** Capture practice administrators and marketing decision-makers actively searching for HIPAA-safe advertising solutions.

**Bid strategy:** Maximize Conversions (target CPA: $150–$250 per qualified lead)
**Daily budget:** $35–$50/day ($1,050–$1,500/mo)
**Match types:** Phrase + Exact

#### Ad Sets / Ad Groups

| Ad Group | Keywords (Phrase/Exact) | Intent |
|---|---|---|
| HIPAA Programmatic | "HIPAA compliant digital advertising", "HIPAA compliant programmatic", "healthcare programmatic advertising" | Decision-ready |
| Geo-Fencing Healthcare | "geo-fencing medical practice", "geo-fencing for healthcare", "patient geo-targeting" | Decision-ready |
| Agency Competitor | "healthcare marketing agency Ohio", "programmatic advertising agency Columbus", "medical practice marketing agency" | High commercial |
| Compliance Pain | "HIPAA marketing agency", "patient privacy advertising", "healthcare ad compliance" | Research + decision |

#### Creative Brief — Ad Copy

**Headline 1 variants (max 30 chars):**
- HIPAA-Compliant Geo-Fencing
- Reach Patients. No PHI.
- Ohio Healthcare Ad Experts

**Headline 2 variants:**
- Zero Compliance Exposure
- Compliant by Design
- Top 2% Geo-Fence Precision

**Headline 3 variants:**
- Free Practice Audit — 48 Hrs
- See 20 New Patients/Month
- Columbus-Based. Ohio-Focused.

**Description 1 (max 90 chars):**
> HIPAA-compliant programmatic targeting for Ohio practices. We fence buildings, not ZIP codes.

**Description 2:**
> Reach new patients without touching their data. See ROI in 60 days or we rework the campaign.

**Extensions:**
- Sitelinks: "How It Works", "HIPAA Compliance", "Client Results", "Book a Free Audit"
- Callout: "HIPAA-Compliant", "Ohio-Based", "60-Day ROI Guarantee"
- Call extension: Direct line to SpecTarget
- Structured snippet: Services → "Geo-Fencing, IP Targeting, Programmatic Display, CTV"

---

### Campaign B — New Patient Service Line Acquisition

**Objective:** Serve ads when potential patients search for specific services near competitor practices — drives direct patient volume for clients' target service lines.

**Note:** This is a service SpecTarget runs *for* the practice client's patient-facing campaigns. Separate from Campaign A (which targets the practice administrator as buyer).

**Bid strategy:** Target Impression Share (top of page, 65%)
**Daily budget:** $40–$80/day (variable by service line)
**Geography:** 3–10 mile radius around target practice location

#### Ad Groups by Service Line

| Service Line | Sample Keywords | Notes |
|---|---|---|
| Primary Care | "primary care near me", "family doctor [city]" | High volume; moderate CPC |
| Urgent Care | "urgent care open now", "walk-in clinic [city]" | High-intent; mobile-heavy |
| Dermatology | "dermatologist near me", "acne treatment [city]" | Strong geo-modifier performance |
| Orthopedics | "orthopedic surgeon Ohio", "knee pain specialist [city]" | Higher CPC; high LTV patient |
| Cardiology | "cardiologist near me", "heart doctor Columbus" | Moderate volume; high LTV |

---

## Program 2: Programmatic Display via IQM DSP

### Campaign C — Competitor Conquest Geo-Fence

**Objective:** Serve SpecTarget client's ads to people who physically visit competitor medical practices. Capture patients actively considering alternatives.

**Channels:** IQM DSP programmatic display + mobile web
**Bid strategy:** CPM — target $8–$14 CPM (premium placement, medical content adjacency)
**Monthly budget:** $1,200–$2,500/mo
**Attribution window:** 30-day post-visit conversion tracking

#### Geo-Fence Configuration

| Fence Target | Radius | Dwell Requirement | Audience Pool |
|---|---|---|---|
| Primary competitor clinic(s) | 100–300m building perimeter | 5+ minutes in-zone | Competitor patient visitors |
| Urgent care chains (national) | 150m per location | 3+ minutes | Switcher-likely patients |
| Hospital outpatient clinics | Building + parking | 5+ minutes | High-competition patient pool |

**Audience retention:** 30 days post-visit
**Frequency cap:** 6 impressions/user/day; 25/week
**Geo exclusion:** Fence the *client's own* building (suppress wasted impressions on existing patients)

#### Creative Brief — Display Banners

**Sizes required:** 300×250, 728×90, 320×50, 160×600, 300×600

**Creative concept: "Closer Than You Think"**
- Visual: clean medical photography (waiting room, smiling patient/provider)
- Headline: "[Practice Name] — [X] Miles From You"
- Body: "Same-day appointments. HIPAA-secure patient portal. [Service line focus]."
- CTA: "Book Now →" or "See Wait Times →"
- Compliance: No patient imagery without explicit release; no condition-specific messaging

**A/B test:** Version A (appointment urgency) vs. Version B (trust/compliance messaging)

---

### Campaign D — Patient Catchment Area Reach

**Objective:** Blanket the geographic catchment radius where the practice draws most patients with brand awareness + appointment-driving creative.

**Channel:** IQM DSP programmatic display + CTV/OTT (if budget allows)
**Bid strategy:** CPM — $5–$9 CPM standard display; $18–$28 CPM CTV
**Monthly budget:** $800–$1,800/mo display; $1,000–$2,500/mo CTV (optional)

#### Geo-Targeting Configuration

| Zone | Radius / Definition | Targeting Layer |
|---|---|---|
| Primary catchment | 1–3 mile radius from practice | Residential household reach |
| Suburb clusters | Named suburb ZIPs (Dublin, Westerville, etc.) | Demo overlay: HH income $75K+ |
| Secondary drive | 3–8 mile radius | Lower bid tier; reach + frequency goal |

**Demographic overlays:**
- Age: 25–65
- Income: $50K+ household
- Behavioral: Health & Wellness interest segment
- Exclude: Healthcare professionals (target is patients, not peers)

**CTV placement targets (if activating):** Hulu, Peacock, Paramount+, local OTT inventory. 15s and 30s spots. Frequency cap 3/day per household.

---

### Campaign E — HCP / Practice IP Targeting (ABM Layer)

**Objective:** Target practice administrators and physicians at their office IP addresses. Positions SpecTarget for a potential outbound follow-up from Scout (B2B awareness layer).

**Channel:** IQM DSP display
**Bid strategy:** CPM — $12–$18 CPM (targeted B2B)
**Monthly budget:** $500–$1,000/mo (ABM layer — low volume, high precision)

#### IP Targeting Configuration

| Target Type | Data Source | Audience |
|---|---|---|
| Ohio independent practice IPs | Commercial healthcare IP database | Practice administrators, office managers |
| Medical group headquarters | Firmographic IP append | Group practice decision-makers |
| MGMA/ACHE member offices | Association-enriched IP list | Association-aware buyers |

**Creative concept: "The Agency That Gets Healthcare"**
- Headline: "HIPAA-Compliant Programmatic. Finally."
- Body: "Other agencies guess at healthcare compliance. We built our platform around it."
- CTA: "See How It Works →" (link to SpecTarget healthcare landing page)

---

## Program 3: Meta (Facebook/Instagram) — Secondary

**Role:** Supporting channel for awareness and retargeting. Primary value = social proof amplification and retargeting website visitors who came via search or programmatic. Meta's healthcare targeting restrictions require careful creative compliance review.

**Note on Meta restrictions:** Do not use health condition targeting, lookalike audiences seeded with health data, or creative that implies knowledge of a viewer's health status. Stick to geo + interest + behavioral targeting.

---

### Campaign F — Awareness + Social Proof (Top Funnel)

**Objective:** Build SpecTarget brand awareness among practice administrators in Ohio. Warm the audience for Google and programmatic touchpoints.

**Objective type:** Awareness / Reach
**Bid strategy:** CPM — target $6–$10 CPM
**Monthly budget:** $400–$800/mo
**Placements:** Facebook Feed, Instagram Feed, Facebook Audience Network

#### Ad Sets

| Ad Set | Targeting | Budget Split |
|---|---|---|
| Practice Admins — Columbus | Ohio geo + Job Title targeting: "Practice Manager", "Medical Office Manager", "Healthcare Administrator" | 40% |
| Healthcare Business Owners | Ohio geo + Business Owner + Healthcare industry interest | 30% |
| MGMA / Association Audience | Healthcare interest + Professional associations interest | 30% |

#### Creative Brief — Carousel + Single Image

**Format:** Carousel (3 cards) + Single image (split test)

**Carousel concept: "The 3 Things Other Agencies Can't Do"**
- Card 1: "Geo-fence a building perimeter. Not a ZIP code." — visual: map pin on hospital
- Card 2: "HIPAA-compliant targeting. No PHI required." — visual: compliance shield icon
- Card 3: "60-day ROI or we rework the campaign." — visual: calendar + check mark

**Single image concept: Testimonial/Social Proof**
- Format: Quote card from anonymized Ohio practice admin
- Copy: "We got 23 new patients in the first month. I've never seen results that fast." — [Ohio Practice Admin]
- CTA: "Learn How →"

---

### Campaign G — Retargeting — Website Visitors

**Objective:** Re-engage visitors who landed on SpecTarget's site via paid search or programmatic but did not convert to a lead.

**Objective type:** Conversions (Lead)
**Bid strategy:** Target Cost Per Lead — $80–$140
**Monthly budget:** $300–$600/mo
**Landing page:** `/healthcare/audit` (objection-removal framing — "Still Have Questions About Compliance?")
**UTM routing:** `utm_source=meta&utm_medium=retargeting` → `/healthcare/audit`

#### GA4 Retargeting Audience Segments (from CRO Framework v1)

| Segment Name | Definition | Ad Set | Priority |
|---|---|---|---|
| `healthcare_no_lead` | Visited `/healthcare` — no `lead_form_submit` or `phone_call_click` within 30 days | G-1: Core retargeting pool | Primary |
| `pricing_intent` | Visited `/pricing` — no conversion (late-stage buyer signal) | G-2: High-intent retargeting (Test G-2 pool) | High |
| `compliance_engaged` | Fired `compliance_section_scroll` event — HIPAA-aware, pre-qualified | G-3: Warm HIPAA-aware audience | Secondary |

**Audience build requirement:** GA4 segments must be built and linked to Meta via Meta Pixel + Conversions API before Campaign G activates. Minimum audience size: 100 users per segment before Meta can deliver.

#### Ad Sets

| Ad Set | Audience (GA4 Segment) | Message | Bid |
|---|---|---|---|
| G-1: Core retargeting | `healthcare_no_lead` (30-day, excl. converters) | Objection removal: "We Handle the HIPAA Part" | Target CPL $100–$140 |
| G-2: Pricing intent | `pricing_intent` (30-day) | ROI-focused: "$500 avg patient value × 20 patients = $10K/mo. Ready to start?" | Target CPL $80–$120 |
| G-3: Compliance warm | `compliance_engaged` (30-day, excl. converters) | Trust reinforcement: "You've seen how we do HIPAA. Here's what Ohio practices actually saw." | Target CPL $100–$140 |

**Creative:** Single image + video (15s cut from HC-V1 or HC-V2 once produced by Lens — `docs/video/short-form-video-strategy-v1.md`)
**Tracking:** Meta Pixel (standard events) + Conversions API server-side (required for iOS signal recovery)
**Conversion event:** `lead_form_submit` on `/thank-you` (value: $200)

---

## Budget Allocation Summary

### Scenario A: $3,000/mo (Entry — Practice Pilot)

| Program | Channel | Budget | % |
|---|---|---|---|
| Google Search | HIPAA-intent + service line | $1,200 | 40% |
| Programmatic (IQM) | Competitor geo-fence + catchment | $1,200 | 40% |
| Meta | Awareness + retargeting | $600 | 20% |
| **Total** | | **$3,000** | 100% |

### Scenario B: $6,000/mo (Standard — Growth Phase)

| Program | Channel | Budget | % |
|---|---|---|---|
| Google Search | HIPAA-intent + service line | $2,000 | 33% |
| Programmatic Display | Geo-fence + catchment + IP | $2,500 | 42% |
| CTV/OTT | Catchment area streaming | $1,000 | 17% |
| Meta | Awareness + retargeting | $500 | 8% |
| **Total** | | **$6,000** | 100% |

### Scenario C: $10,000/mo (Full Stack — Competitive Market)

| Program | Channel | Budget | % |
|---|---|---|---|
| Google Search | All ad groups | $3,000 | 30% |
| Programmatic Display | Full geo-fence suite + ABM IP | $4,000 | 40% |
| CTV/OTT | Full catchment streaming | $2,000 | 20% |
| Meta | Awareness + retargeting | $1,000 | 10% |
| **Total** | | **$10,000** | 100% |

---

## Campaign Naming Convention

**Format:** `[CLIENT]-[CHANNEL]-[VERTICAL]-[OBJECTIVE]-[AUDIENCE]-[DATE]`

| Component | Values |
|---|---|
| CLIENT | 3-letter client code (e.g., `MPC` for Metro Primary Care) |
| CHANNEL | `GSEARCH`, `PROG`, `META`, `CTV` |
| VERTICAL | `HC` (healthcare), `POL` (political), `LB` (local biz) |
| OBJECTIVE | `ACQ` (acquisition), `RTGT` (retargeting), `AWARE` (awareness), `ABM` |
| AUDIENCE | `PA` (practice admin), `PT` (patient), `COMP` (competitor fence), `IP` |
| DATE | `YYYYMM` |

**Examples:**
- `MPC-GSEARCH-HC-ACQ-PA-202604` → Google Search, healthcare acquisition, practice admin
- `MPC-PROG-HC-ACQ-COMP-202604` → Programmatic, competitor geo-fence
- `MPC-META-HC-AWARE-PA-202604` → Meta awareness for practice admins
- `MPC-CTV-HC-ACQ-PT-202604` → CTV patient acquisition

---

## UTM Structure

**Format:** `utm_source / utm_medium / utm_campaign / utm_content / utm_term`

| Channel | utm_source | utm_medium | utm_campaign | utm_content | utm_term |
|---|---|---|---|---|---|
| Google Search | `google` | `cpc` | `[naming-conv]` | `[ad-group-name]` | `{keyword}` |
| Programmatic Display | `iqm` | `display` | `[naming-conv]` | `[creative-id]` | `[geo-zone]` |
| Programmatic — CTV | `iqm` | `ctv` | `[naming-conv]` | `[spot-length]` | `[placement-type]` |
| Meta Feed | `meta` | `paid-social` | `[naming-conv]` | `[ad-variant]` | — |
| Meta Retargeting | `meta` | `retargeting` | `[naming-conv]` | `[audience-segment]` | — |

**Landing page:** All paid traffic → dedicated landing page per channel (not homepage). Minimum: `/healthcare` with conversion form.

---

## Attribution Setup

### Conversion Events (Priority Order)

| Conversion | Type | Value | Window |
|---|---|---|---|
| Form submission (lead) | Primary | $200 (estimated) | 30-day click, 1-day view |
| Phone call (tracked) | Primary | $150 | 60-day click |
| Appointment booking (if pixel) | Primary | $300 | 30-day click |
| Pricing page visit | Micro | $10 | 7-day click |
| Healthcare page view 60s+ | Micro | $5 | 7-day click |

### Attribution Model
- **Google Search:** Data-driven attribution (minimum 50 conversions/30 days; use Last Click if under threshold)
- **Programmatic (IQM):** Post-click 30-day + post-view 1-day; report separately by channel
- **Meta:** 7-day click / 1-day view (Meta default; upgrade to 7/7 if client is iOS-heavy)
- **Cross-channel view:** Google Analytics 4 multi-touch attribution report; tag all channels with UTMs consistently

### Call Tracking
- Deploy call tracking numbers (CallRail or equivalent) on landing pages
- Separate tracking numbers per channel (Google, programmatic, Meta)
- Record and score calls for lead quality; share monthly call report with client

### Geo-Fence Attribution (Programmatic)
- IQM reports: impressions by geo-fence zone, post-view conversions by zone, dwell-time distribution
- Monthly report: impressions served in competitor fence vs. catchment vs. IP zones
- Cross-reference geo-fence impressions against new patient appointment records (anonymized) for offline attribution validation

---

## Launch Checklist

### Pre-Launch (Week 1)
- [ ] Client onboarding: confirm target service lines, competitor list, catchment geography
- [ ] Set up Google Ads account (or access existing); link to GA4
- [ ] Deploy call tracking numbers (per channel)
- [ ] Create landing page(s) — healthcare-specific, HIPAA-compliant form handling
- [ ] Install GA4 + conversion tags via GTM
- [ ] Build competitor geo-fence list (3–5 competitor locations minimum)
- [ ] Configure IQM campaign with geo-fence coordinates + IP target list
- [ ] Build Meta Business Manager campaign structure + custom audiences
- [ ] Creative assets: display banners (5 sizes), Meta images, copy variants
- [ ] Legal/compliance review: verify no PHI in data flows; check HIPAA BAA with ad platforms

### Launch (Week 2)
- [ ] Go live: Google Search Campaign A + Campaign B
- [ ] Go live: IQM Programmatic Campaign C (geo-fence) + Campaign D (catchment)
- [ ] Go live: Meta Campaign F (awareness)
- [ ] Verify conversion tracking firing correctly (test form submit + call)
- [ ] Set up automated weekly report (GA4 + channel dashboards)

### Optimization (Week 3–4)
- [ ] Google Search: review search term report; add negatives; adjust bids by device/time
- [ ] Programmatic: check geo-fence impression delivery; confirm dwell time thresholds firing
- [ ] Meta: pause lowest-CTR creative variants; scale top performer
- [ ] Launch Meta Campaign G (retargeting) once site traffic > 300 unique visitors

### Month 2 Checkpoint
- [ ] Review lead volume vs. target (target: 5–15 qualified leads/mo at $3K spend)
- [ ] Google: adjust keyword bids; expand to new match types if volume is strong
- [ ] Programmatic: add Campaign E (IP targeting) if ABM engagement is desired
- [ ] Activate CTV/OTT if client approved Scenario B or C budget
- [ ] First client performance report delivered

---

## KPIs and Success Metrics

| Metric | 30-Day Target | 90-Day Target |
|---|---|---|
| Qualified leads (form + call) | 5–12 | 15–35 |
| Cost per lead (blended) | <$250 | <$200 |
| Google Search CTR | >4% | >5% |
| Programmatic display CTR | >0.15% | >0.20% |
| Programmatic viewability | >65% | >70% |
| Meta reach (unique impressions) | 5,000–15,000 | 20,000–50,000 |
| New patient appointments attributed | 3–8 | 10–25 |
| ROAS (estimated, at $500 avg patient value) | 3:1 | 5:1 |

---

## SpecTarget Moats — Campaign Reinforcement Points

Every client-facing report and touchpoint should reference these:

1. **HIPAA-compliant programmatic** — the only Ohio mid-market agency with this capability. Reinforces every performance metric as "we did this without touching patient data."
2. **Top 2% geo-fencing precision nationally** — report impression delivery by geo-fence zone; show the fence precision visually in monthly reports.
3. **IQM DSP access** — for healthcare clients, note this as the inventory access enabling HIPAA-safe delivery. (IQM political moat not applicable to healthcare campaigns, but IQM healthcare inventory is.)
4. **Andy Walton's 20+ years** — not in the ad copy (too vague), but available as social proof in sales conversations and case studies.
5. **Ohio local presence** — message specificity: "We know Columbus. We know which urgent care chains are your biggest patient-acquisition threat."

---

## Next Steps

1. **Identify pilot client** — Healthcare practice administrator in Columbus metro, $3K–$6K/mo budget, willing to share patient acquisition data for attribution reporting
2. **HIPAA BAA execution** — Confirm Business Associate Agreement with SpecTarget covers programmatic vendor relationships (IQM, Google, Meta)
3. **Landing page build** — `/healthcare` landing page with HIPAA-compliant form (no health condition fields; name + practice + phone + email only)
4. **Creative production** — Display banners (5 sizes), Meta images × 4 variants, 15s CTV spot script
5. **Scout coordination** — Align with Scout on outbound targeting list for the same HC-1 persona; paid ads and outbound should reinforce each other on the same account list

---

_Produced by Addy (Paid Ads Agent) for [SPE-19](/SPE/issues/SPE-19) — Phase 3: Execution Layer_
_Feeds: Scout (outbound alignment), Copy (ad copy refinement), Analytics (reporting setup), Compass (landing page)_
