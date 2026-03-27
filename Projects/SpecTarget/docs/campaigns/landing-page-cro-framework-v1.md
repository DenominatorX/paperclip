# SpecTarget Landing Page CRO Framework — v1

_Author: Page (Landing Page Optimization Agent) · Created: 2026-03-26_
_Owner: Target (CMO) · Status: v1 — deliver to Canvas and Copy for execution_

---

## Purpose

This document is the conversion rate optimization foundation for SpecTarget landing pages. It defines the structural principles, proof patterns, form strategy, mobile considerations, and A/B test roadmap that all SpecTarget pages should follow — with specific application to the `/healthcare` page, which is the first page to be built and the dependency for A/B testing Wave 1.

**Feeds:** Canvas (visual execution), Copy (section-level copy fill), Addy (conversion tracking, UTM alignment), Analytics (CRO measurement).

---

## Part 1 — SpecTarget CRO Framework

### 1.1 Above-the-Fold Structure

The above-the-fold zone (viewport on load, no scroll) is the highest-value real estate on any landing page. Every element in this zone must do one of three things: **establish credibility**, **communicate the primary offer**, or **trigger a conversion action**.

#### Headline Formula

**Structure:** `[Compliance proof or differentiator] + [Outcome claim] + [Audience signal]`

The headline must answer the visitor's first question: *"Is this for me, and can I trust it?"*

| Element | Rule | Example |
|---|---|---|
| **Primary H1** | Lead with compliance or capability — never with company name. Max 10 words. | `"HIPAA-Compliant Programmatic for Ohio Healthcare"` |
| **Subheading** | Expand the H1 with one precision tactic + one outcome + one constraint removed. Max 25 words. | `"Reach new patients and referring physicians without touching patient data. Geo-fencing. IP targeting. CTV. Compliant by design."` |
| **No secondary headlines competing for attention** | Only one H1 per above-fold zone. Do not add a second value prop headline below the first. | — |

**Formula variant for direct-response ad traffic:**
When the visitor arrives from a paid ad, the H1 must match the ad headline's core promise (message match). Deviation from the ad message creates friction and tanks Quality Score and CVR simultaneously.

---

#### CTA Placement

| Rule | Rationale |
|---|---|
| Single primary CTA above the fold | Multiple CTAs split attention and reduce click-through. One job above the fold. |
| CTA button copy = outcome, not action | "Schedule a Free Campaign Audit" outperforms "Contact Us" — the visitor gets something. |
| CTA above the fold AND repeated at bottom of each major section | Healthcare buyers scroll to validate — meet them at each decision checkpoint. |
| Secondary CTA below the primary (never competing) | "See Healthcare Case Studies" sits below the primary button, styled as a text link or ghost button — lower commitment, captures non-ready visitors. |
| No CTA in the navigation bar | Nav CTAs bleed conversion intent; place the single header CTA in the hero only. |

**CTA copy hierarchy (do not deviate):**

1. Primary: `"Schedule a Free Campaign Audit"`
2. Secondary: `"See Healthcare Case Studies"` or `"Download Capabilities One-Pager"`
3. Never use: "Learn More," "Contact Us," "Submit"

---

#### Trust Signal Placement

Trust signals immediately below or adjacent to the CTA reduce anxiety at the moment of conversion. For healthcare buyers, compliance proof is the #1 anxiety reducer — it must appear in the above-fold zone.

**Trust bar formula:** 4 badges, 1 row, below the CTA button.

| Badge | Signal Type | Healthcare Application |
|---|---|---|
| `HIPAA Compliant` | Compliance | Primary trust anchor for HC-1 and HC-2 |
| `Top 2% Geo-Fencing Nationally` | Capability proof | Differentiator from generic agencies |
| `20+ Years Precision Targeting` | Experience | Authority signal for skeptical hospital VPs |
| `Ohio-Native` | Local specificity | Replaces "national agency" anxiety with local credibility |

**Micro-copy below CTA button:** 1 sentence, no obligation language.
> `"No retainer required for the first audit. We'll show you what's possible before you commit."`

---

### 1.2 Proof Block Patterns

Proof blocks are the conversion engine below the fold. Healthcare buyers do not convert on headlines — they convert when they've verified capability, compliance, and comparability.

#### Case Study Block Structure

**Template:**
```
[Org type, anonymized if needed] + [Specific geography] + [Campaign type]
→ [Specific tactic deployed, with precision detail]
→ [Specific outcome metric, numerical]
→ [Revenue translation]
```

**Example (healthcare):**
> Columbus-area urgent care chain. 3 competitor locations geo-fenced within 1-mile radius. 60-day campaign.
> Result: 47 trackable new patient calls. At $500 average patient visit value: **$23,500 in attributable revenue** from one geo-fence layer.

**Rules for case study blocks:**
- Always include a numerical outcome — never "significant improvement" or "strong results"
- Always include Ohio geography (Columbus, Franklin County, regional Ohio health system)
- Always include the compliance proof inline: "HIPAA-compliant campaign — no patient data used"
- Maximum 3 case study blocks per page — more than 3 reduces scannability

---

#### Certification and Compliance Proof Block

This block must appear **before** the capability sections on healthcare pages. Healthcare buyers filter out non-compliant vendors first — if they don't see compliance proof early, they bounce before reading capabilities.

**Block structure:**
1. Header: `"Compliant by Design — Not by Policy"`
2. 3-column grid of proof points:
   - `HIPAA-Safe Targeting Methodology` — 1 sentence explanation: "We use geo-fencing and IP targeting. No behavioral retargeting. No PHI touch."
   - `Cleared by Hospital Legal Teams` — 1 sentence: "Our targeting approach has passed legal review at Ohio hospital systems."
   - `HIPAA + IQM Certified` — certifications displayed as visual badges with explanatory text
3. Secondary CTA here: `"Download Our Compliance Overview"` (gated asset — captures email for nurture)

---

#### Client Logo Row

**Placement:** Immediately below the trust bar (above fold), OR directly below the hero section.

**Rules:**
- 4–6 logos maximum; more creates visual noise
- Anonymize where clients require it (replace logo with "Regional Ohio Health System" text badge)
- If insufficient named logos exist at launch, use industry association badges: MGMA, OHA, HIMSS instead
- Never display logos without permission

---

### 1.3 Form Optimization

The form is the final conversion gate. Every unnecessary field is a dropout point.

#### Field Reduction Protocol

**Form platform: HubSpot Forms (embedded) — confirmed by @Spec.**
HubSpot Enterprise HIPAA BAA covers both CRM and Forms — no second vendor, no additional BAA required. Use HubSpot embedded form on `/healthcare` and `/healthcare/audit` pages.

**Required fields for healthcare audit request form (4 fields — CEO-confirmed):**
1. Contact Name
2. Practice Name
3. Phone
4. Email

**Fields explicitly removed:**
- ~~First Name / Last Name separately~~ — consolidated to Contact Name (reduces field count)
- ~~Job Title~~ — captured post-conversion via enrichment (Apollo, ZoomInfo)
- ~~Company Size~~ — irrelevant friction for a free audit offer
- ~~Budget Range~~ — premature qualification kills top-of-funnel conversion
- ~~Phone as optional~~ — Phone is required (enables CallRail call tracking, HIPAA-compliant plan confirmed)

**Total fields: 4 required. No optional fields at launch.**

A/B test goal after Wave 1 data: test removing Phone from required to 3-field form, measure lead quality delta.

---

#### Micro-Copy Rules

Micro-copy is the small text surrounding and within form fields. It directly impacts conversion by reducing friction and setting expectations.

| Element | Rule | Example |
|---|---|---|
| **Form headline** | Restate the benefit of completing the form | `"Get Your Free Healthcare Campaign Audit"` |
| **Form subheading** | Set expectations + remove commitment anxiety | `"We'll review your current targeting approach and show you what's being missed. 20 minutes. No pitch."` |
| **Field labels** | Use outcome language, not data labels | `"Work Email"` (not just "Email") |
| **Placeholder text** | Match field label; never use as a substitute for the label | `"your@hospital.org"` |
| **Submit button copy** | Match the form headline offer | `"Get My Free Audit"` (never "Submit") |
| **Below-button trust line** | Address the #1 objection to form completion | `"We do not share your information. No spam. Unsubscribe anytime."` |
| **Error messages** | Specific, not generic | `"Please enter a work email (personal email addresses can't be used for audit scheduling)"` |

---

#### Conversion Friction Audit — Known Issues to Fix

| Friction Point | Impact | Fix |
|---|---|---|
| Generic "Contact Us" form | Medium | Replace with audit-specific form with outcome framing |
| Form above the fold competing with hero CTA | High | Hero CTA scrolls to the form — one CTA, one destination |
| No social proof adjacent to form | High | Add 1 case study excerpt and 1 trust badge immediately left of or above the form |
| Long load time on form section | Medium | Lazy-load form only after scroll threshold (reduce initial page weight) |
| No confirmation message specificity | Low | "We'll be in touch within 1 business day to schedule your 20-minute audit" — not "Thank you for submitting" |

---

### 1.4 Mobile-First Considerations for Healthcare Buyers

Healthcare buyers accessing SpecTarget from LinkedIn ads or Google Ads will land on mobile ~55–65% of the time. The page must be designed mobile-first and then scaled up to desktop — not the reverse.

#### LinkedIn Click-Through Context

Healthcare professionals clicking from LinkedIn on mobile are in a research mindset, not a buying mindset. The mobile experience must:

1. **Load above the fold in under 2 seconds** — LinkedIn's in-app browser is slow; page weight must be under 1.5MB
2. **Show the H1 and trust bar with no scroll** — if the trust bar is below the fold on mobile, it will not be seen by most visitors
3. **CTA button: minimum 48px tap target** — 44px is the iOS standard; 48px reduces mis-tap drops
4. **Single-column layout below fold** — never 2-column proof blocks on mobile; stack vertically
5. **Form fields: 100% width on mobile** — side-by-side fields on mobile cause keyboard-dismissal friction

#### Google Ads Click-Through Context

Search traffic arrives with higher intent than LinkedIn. Mobile Google Ads visitors are often searching "HIPAA compliant programmatic" on mobile and have already done partial research. For this traffic:

1. **Message match is critical** — the H1 must echo the ad headline word-for-word if possible
2. **Phone number click-to-call in the header** — search intent visitors are often ready to call; give them the option without scrolling
3. **Page speed target: Largest Contentful Paint ≤ 2.5s** — Google penalizes landing pages with poor Core Web Vitals in Quality Score

#### Healthcare Buyer Mobile Behavior Notes

- HC-1 (Practice Administrator): Often researches on mobile during work hours, completes form on desktop later. Mobile page must support a "email this page to myself" behavior — ensure page has a clean URL and no session-gated content
- HC-2 (Hospital VP): May view LinkedIn ads on mobile, but will likely convert on desktop — mobile experience must be enough to hold them until they're back at their desk (save for later, email to self options)
- HC-3 (Pharma Brand Manager): Data-fluent; will want to read the full methodology. Mobile must support long-scroll reading without pop-up interruptions

---

### 1.5 A/B Test Priority Queue

A/B testing should be run sequentially, not concurrently, to maintain statistical validity. Tests are ordered by estimated conversion impact.

| Priority | Test | Hypothesis | Primary Metric | Minimum Runtime |
|---|---|---|---|---|
| **1** | H1 copy: compliance-lead vs. outcome-lead | "HIPAA-Compliant Programmatic for Ohio Healthcare" vs. "Reach New Patients. No PHI. No Risk." | CTR to form | 2 weeks / 500 visitors per variant |
| **2** | CTA copy: "Schedule Free Audit" vs. "Get Campaign Pricing" | Audit framing lowers commitment bar; pricing framing attracts higher-intent buyers | Form completion rate | 2 weeks / 500 visitors per variant |
| **3** | Trust bar placement: below H1 vs. below CTA button | Trust signals adjacent to the CTA reduce friction at conversion moment | Form completion rate | 2 weeks / 500 visitors per variant |
| **4** | Form field count: 5 fields vs. 4 fields (remove phone) | Fewer fields increases form completion rate without degrading lead quality | Form completion rate + lead quality score | 3 weeks (longer for quality measurement) |
| **5** | Social proof position: above fold logo row vs. case study block before form | Higher-commitment proof (case study) near form may out-convert logos | Form completion rate | 2 weeks / 500 visitors per variant |
| **6** | Secondary CTA: "See Case Studies" vs. "Download Compliance Overview" | Compliance download captures HIPAA-anxious researchers who won't book an audit yet | Secondary CTA click rate + downstream conversion | 3 weeks |

**Testing rules:**
- Never run more than one A/B test per page at a time
- Minimum 95% statistical confidence before calling a winner
- Document each test result in `docs/optimization/` with date, variant, result, and action taken
- All tests require a UTM-tagged URL structure for attribution (coordinate with Addy)

---

## Part 2 — /healthcare Page Structure

### 2.1 Page Architecture Overview

The `/healthcare` page is the primary conversion destination for all healthcare-vertical traffic: Google Ads (HIPAA programmatic search terms), LinkedIn Sponsored Content (HC-1, HC-2, HC-3 targeting), and cold email click-through.

**Primary conversion goal:** Form submission ("Schedule a Free Campaign Audit")
**Secondary conversion goal:** Asset download ("Download Compliance Overview" — gated, email capture)
**Tertiary conversion goal:** Page scroll depth ≥ 60% (engagement signal for retargeting qualification)

---

### 2.2 Section-by-Section Page Outline

#### Section 1 — Hero (Above the Fold)

**Purpose:** Establish relevance and compliance credibility within 3 seconds. Trigger the primary CTA click.

**Layout:** Full-width, single column. Dark or neutral background with strong typographic hierarchy.

| Element | Content Direction | ICP Targeting Notes |
|---|---|---|
| **H1** | `"HIPAA-Compliant Programmatic for Ohio Healthcare"` | Healthcare + Ohio specificity immediately filters non-ICP visitors |
| **Subheading** | `"Reach new patients and referring physicians without touching patient data. Geo-fencing. IP targeting. CTV. Compliant by design."` | Three capability signals + compliance reassurance in one sentence |
| **Trust bar** | 4 badges: `HIPAA Compliant` · `Top 2% Geo-Fencing` · `20+ Years Targeting` · `Ohio-Native` | HC-1 anxiety: HIPAA; HC-2 anxiety: compliance + credentials; HC-3 need: precision + methodology |
| **Primary CTA** | `"Schedule a Free Campaign Audit"` — prominent button | Single action; outcome framed |
| **Secondary CTA** | `"See Healthcare Results →"` — text link below button | Lower-commitment path for research-stage visitors |
| **Micro-copy** | `"No retainer required for the first audit."` — below button | Removes commitment barrier for HC-1 (budget-cautious) |

**Copy direction for Canvas/Copy:** Hero background should suggest precision and clinical credibility — no generic stock photos of doctors. Abstract targeting/data visualization preferred. Ohio geography visual element (Columbus skyline, Ohio map overlay) optional but reinforces local specificity.

---

#### Section 2 — Compliance Proof Block

**Purpose:** Address the #1 objection before it forms. Healthcare buyers will not scroll past this section if they aren't convinced SpecTarget is compliant.

**Layout:** 3-column grid on desktop, stacked on mobile. Light background to contrast with hero.

| Column | Headline | Body Copy Direction |
|---|---|---|
| **Col 1** | `"No PHI. Ever."` | Explain geo-fencing and IP targeting as PHI-free mechanisms. 2–3 sentences. Canvas: icon of a fence or location pin |
| **Col 2** | `"Cleared by Hospital Legal"` | "Our targeting methodology has been reviewed and approved by legal and compliance teams at Ohio health systems." Canvas: checkmark or shield icon |
| **Col 3** | `"HIPAA + IQM Certified"` | Display certification badges. Brief explanation of what IQM certification means for healthcare programmatic. Canvas: certification badge design |

**CTA at base of section:** `"Download Our Compliance Overview"` (gated PDF — email capture for nurture sequence)

**ICP-specific copy notes:**
- HC-1 (Practice Admin): Fears being the person who approved a non-compliant vendor. This section is for them. Use peer reference language: "Ohio practice administrators have trusted this approach."
- HC-2 (Hospital VP): Their legal/compliance team will ask about this. Give them what they need to take back internally.
- HC-3 (Pharma Brand Manager): Needs MLR/DDMAC assurance. Include a line about ad compliance methodology for regulated pharma messaging.

---

#### Section 3 — The Problem (Pain Statement)

**Purpose:** Create alignment with the visitor's actual pain before presenting the solution. "We understand your problem" is a conversion accelerator.

**Layout:** Full-width, high-contrast background (dark). Text-heavy section — this is a reading section, not a skimming section.

**Headline direction:** `"Most Programmatic Agencies Can't Work in Healthcare. Here's Why That's Your Problem."`

**Body copy direction (3 paragraphs, Copy to write):**
1. **Para 1 — The compliance problem:** Standard programmatic uses behavioral targeting built on data that creates PHI exposure. Most agencies either don't know this or can't fix it. Healthcare organizations have been burned — audits, vendor drops mid-campaign, liability exposure.
2. **Para 2 — The targeting gap:** Without behavioral retargeting, most agencies have no playbook. They run broad geo or keyword targeting that wastes budget on irrelevant audiences. Healthcare organizations need precision: patient catchment areas, competitor clinics, HCP offices.
3. **Para 3 — The Ohio gap:** National agencies don't know Ohio markets. They don't know which health systems compete in which service lines, which suburban corridors are high-patient-volume, or which conferences HCPs attend. Precision requires local knowledge.

**No CTA in this section** — this is a trust-building section. Adding a CTA here interrupts the narrative.

---

#### Section 4 — Capability Sections (3-Block Grid)

**Purpose:** Show what SpecTarget actually does for healthcare clients — specific, numbered, mechanistic.

**Layout:** 3-column grid, icon-led, with a "learn more" expand or linked sub-page for each.

| Block | Title | Copy Direction |
|---|---|---|
| **Block 1** | `"Geo-Fencing for Patient Acquisition"` | We fence competitor clinics, catchment area households, and medical conference venues. 100–300m perimeter precision. Patients see your ad within hours of a competitor visit. No PHI. |
| **Block 2** | `"IP Targeting for HCP Reach"` | We target physician offices by their practice IP address — not proxy lookalikes. HCP-enriched database, validated against Ohio state licensing records. Pharma/medtech campaigns reach physicians at their desk. |
| **Block 3** | `"CTV + Programmatic Display"` | TV-quality creative delivered programmatically. Target healthcare professionals and patient demographics by household, service area, or behavioral context — HIPAA-compliant by design. |

**Copy constraints for each block:**
- Headline: ≤ 8 words
- Body: ≤ 40 words
- No "advanced technology" or "cutting-edge platform" language
- Every capability block ends with a patient, HCP, or revenue outcome

---

#### Section 5 — Social Proof (Case Studies)

**Purpose:** The conversion-closest proof layer. Visitors who reach this section are evaluating — not browsing. Case studies close.

**Layout:** Alternating left-right on desktop (text + visual result card). Single column on mobile.

**3 case study blocks required:**

**Case Study 1 — HC-1 (Practice Admin audience):**
- Client type: Ohio independent medical practice (anonymized if needed)
- Tactic: Competitor geo-fencing + catchment area display
- Outcome: [Specific numerical outcome — new patient calls, tracked conversions]
- Compliance note: "HIPAA-compliant campaign — no patient data used."
- Revenue translation: [Calls × avg patient LTV]

**Case Study 2 — HC-2 (Hospital VP audience):**
- Client type: Regional Ohio health system
- Tactic: Service-line CTV + geo-fencing
- Outcome: [Service-line appointment volume or share-of-voice metric]
- Compliance note: "Cleared by health system legal and compliance prior to launch."

**Case Study 3 — HC-3 (Pharma/MedTech audience):**
- Client type: Ohio-territory pharma or medtech (anonymized)
- Tactic: IP targeting for HCP awareness
- Outcome: [CTR, HCP reach volume, prescriber lift if available]
- Compliance note: "MLR-cleared ad delivery. No DDMAC-restricted claims."

**Copy direction per case study block:**
- Format: 3-line structure (tactic → outcome → revenue/business impact)
- Include a pull quote from client if available (even anonymized attribution: "Practice Administrator, Franklin County")
- Never use: "significant improvement," "great results," "strong performance" — always numerical

---

#### Section 6 — ICP Persona Targeting Section

**Purpose:** Speak directly to each buyer type. Healthcare buying committees have multiple stakeholders — this section lets each one self-identify and click into relevant content.

**Layout:** 3-tab or 3-card grid. Each card represents one persona.

| Card | Persona | Headline Direction | CTA Direction |
|---|---|---|---|
| **HC-1** | Medical Practice Administrator | `"Running a practice. Can't afford a compliance mistake."` | `"See What We Do for Practices"` |
| **HC-2** | Hospital / Health System VP | `"Responsible for service-line volume. CFO is watching."` | `"See Health System Capabilities"` |
| **HC-3** | Pharma / MedTech Brand Manager | `"Need HCP reach at scale. MLR process is real."` | `"See HCP Targeting Capabilities"` |

**Copy notes for Canvas/Copy:**
- Each card headline = the persona's core fear, stated plainly (not SpecTarget's pitch — their problem)
- Below the headline: 2-sentence capability statement tailored to that persona
- Visual: abstract representation of their context (practice hallway, hospital network diagram, HCP office) — no stock photography of patients

---

#### Section 7 — Conversion Form

**Purpose:** The primary conversion action. Everything on the page has been building to this.

**Layout:** 2-column on desktop — left column: form reinforcement (proof + urgency); right column: the form itself. Single column on mobile.

**Left column (form reinforcement):**
- Section headline: `"Get Your Free Healthcare Campaign Audit"`
- 3 bullet points of what they get:
  - `"Review of your current targeting approach"`
  - `"HIPAA compliance check — at no cost"`
  - `"What competitors in your market are doing"`
- 1 case study snippet (pull from Section 5)
- 1 trust badge row (repeat HIPAA + Top 2% badges)

**Right column (the form — HubSpot embedded):**
- Form headline: `"Schedule Your 20-Minute Audit"`
- Platform: HubSpot Forms (embedded) — HIPAA BAA covered under HubSpot Enterprise agreement
- Fields: Contact Name, Practice Name, Phone, Email (4 required fields — no optional)
- Submit button: `"Get My Free Audit"`
- Below-button trust line: `"We do not share your information. No spam. Response within 1 business day."`
- UTM capture: HubSpot hidden fields capture `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` for CRM-level attribution
- Same HubSpot form embedded on `/healthcare/audit` page (bottom-funnel retargeting destination)

**Post-submission confirmation page (not a modal):**
- Headline: `"Your Audit Request Is In"`
- Body: `"We'll review your organization's current targeting setup and reach out within 1 business day to schedule your 20-minute audit. While you wait — here's our HIPAA compliance overview."`
- Download CTA for the compliance PDF (asset delivery + nurture sequence trigger)
- Retargeting pixel fire: exclude from future prospecting ads; enroll in conversion nurture sequence

---

#### Section 8 — Footer CTA (Repeat)

**Purpose:** Catch visitors who scrolled the full page but didn't convert at Section 7.

**Layout:** Full-width dark section. Minimal — headline + CTA only.

- Headline: `"Ready to See What Compliant Programmatic Looks Like for Your Organization?"`
- CTA: `"Schedule a Free Campaign Audit"` (same link as hero CTA)
- Secondary: `"Have questions first? Email us directly: [email]"`

---

### 2.3 Page Performance Targets

| Metric | Target | Measurement Tool |
|---|---|---|
| Page load (LCP) | ≤ 2.5 seconds | Google PageSpeed Insights / Core Web Vitals |
| Mobile bounce rate | ≤ 55% | GA4 |
| Form completion rate | ≥ 8% of page visitors | GA4 / HubSpot form analytics |
| Scroll depth ≥ 60% | ≥ 40% of sessions | GA4 scroll depth event |
| Secondary CTA click rate | ≥ 3% of page visitors | GA4 event tracking |
| Time on page | ≥ 2:30 | GA4 engagement time |

**Note for Analytics/Addy:** These targets assume warm traffic (paid search, LinkedIn sponsored content). Cold traffic benchmarks should be set lower initially and revised after 30 days of live data.

---

### 2.4 Dependency Note — A/B Testing Wave 1

This page is a direct dependency for A/B Testing Wave 1 (CPL metric). The page must be live and producing conversion data before Wave 1 tests can begin.

**Minimum viable state for Wave 1 dependency to be satisfied:**
- Hero section (Section 1) live with tracking pixels firing
- Form (Section 7) live — **HubSpot Forms (embedded), HIPAA BAA confirmed (HubSpot Enterprise)**
- GA4 conversion event configured and verified
- UTM parameters aligned with Addy's paid ad structure

Wave 1 A/B tests will then run on Sections 1–2 (headline and trust bar variants) per the priority queue in Part 1, Section 1.5.

---

## Revision History

| Date | Author | Notes |
|---|---|---|
| 2026-03-26 | Page | Initial version — v1. Part 1 (CRO Framework) + Part 2 (/healthcare page structure). |
| 2026-03-26 | Page | Form platform confirmed: HubSpot Forms (embedded), HIPAA BAA via HubSpot Enterprise. Form fields updated: Contact Name, Practice Name, Phone, Email (4 required). Applies to `/healthcare` and `/healthcare/audit`. Blocker resolved per @Spec CEO decision. |

---

_Feeds: Canvas (visual execution of Section 2.2), Copy (section-level copy for Sections 1–8), Addy (UTM + conversion tracking alignment), Analytics (CRO measurement and A/B test management)_
_Owner: Target (CMO) · Produced for SPE-35_
