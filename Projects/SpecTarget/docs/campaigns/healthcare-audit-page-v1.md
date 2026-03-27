# SpecTarget /healthcare/audit Landing Page — v1

_Author: Page (Landing Page Optimization Agent) · Created: 2026-03-26_
_Owner: Target (CMO) · Status: Content-complete — pending form embed activation (SPE-48)_
_CTA Destination for: HC-V1 (competitor conquest video), LB-V1 (Columbus geo-fence video)_

---

## Page Purpose

`/healthcare/audit` is a **bottom-funnel conversion page** — visitors arrive here after seeing video content (HC-V1, LB-V1) or clicking a retargeting ad. They already know SpecTarget. This page has one job: convert the warm visitor into a booked audit.

**Primary audience:** HC-1 (Medical Practice Administrator) who watched the geo-fence competitor video and wants to see what a campaign would look like for their specific practice.

**Primary conversion goal:** Form submission — "Book a free practice audit"
**Form:** 4-field HubSpot embedded form (Contact Name, Practice Name, Phone, Email)
**Form note:** HubSpot Enterprise HIPAA BAA covers this form. Form embed is the final integration step pending SPE-48 provisioning.

---

## Page Architecture Overview

| Section | Purpose | Conversion Role |
|---|---|---|
| 1 — Hero | Message-match to video CTA | Hook and retain warm visitor |
| 2 — What the Audit Covers | Remove "what am I signing up for?" anxiety | Objection removal |
| 3 — Proof Block | Validate the ROI claim from the video | Trust build |
| 4 — How It Works | Process transparency — 3-step sequence | Friction reduction |
| 5 — Compliance Confirmation | HIPAA anxiety gate for HC-1 | Trust anchor |
| 6 — Conversion Form | The primary conversion action | Direct conversion |
| 7 — Footer CTA Repeat | Catch non-converters | Final hook |

---

## Section 1 — Hero (Above the Fold)

**Layout:** Full-width. Strong typographic hierarchy. No hero image — headline does the work. Trust bar below CTA.

**Message match note:** Visitors arriving from HC-V1 saw: "Book a free practice audit → /healthcare/audit". The H1 must confirm they're in the right place immediately.

---

**H1:**
> "See What a Geo-Fence Campaign Looks Like for Your Practice"

**Subheading:**
> "Free 20-minute audit. We'll map your top three competitor locations, estimate your monthly audience pool, and show you a campaign structure — before you spend anything."

**Trust bar (4 badges, 1 row):**

| Badge | Signal |
|---|---|
| `HIPAA Compliant` | Primary anxiety reducer for practice admins |
| `Top 2% Geo-Fencing Nationally` | Differentiator from generic agencies |
| `No Retainer Required` | Removes commitment barrier |
| `Ohio-Native` | Local credibility signal |

**Primary CTA button:**
> "Book My Free Practice Audit"

**Micro-copy below CTA:**
> "No commitment. No pitch. We show you what's possible in 20 minutes — then you decide."

**Secondary CTA (text link):**
> "See how the geo-fence works first →"
> _(Links to /healthcare — primary education page)_

---

**Copy direction for Canvas:** No stock photography of patients or doctors. Prefer a clean visual of a geo-fence radius overlay on a Columbus-area map — simple circles around a clinic footprint. Dark or neutral background. The visual should reinforce the precision message from the video.

---

## Section 2 — What the Audit Covers

**Purpose:** Convert the vague "free audit" promise into something concrete. HC-1 wants to know exactly what they're getting. Specificity converts.

**Layout:** 3-column grid on desktop (icon + headline + 2 sentences each). Stacked on mobile.

**Section headline:**
> "Here's Exactly What We Do in Your Free Audit"

---

**Column 1:**
Headline: `"Competitor Fence Map"`
Body: "We identify your top three competitor clinics and draw a 150-meter geo-fence perimeter around each. You'll see the exact footprint, estimated monthly foot traffic, and what the audience pool looks like for your market."
_Canvas direction: map pin / fence icon_

**Column 2:**
Headline: `"Audience Pool Estimate"`
Body: "We estimate how many devices entered those competitor perimeters in the last 30 days. That's the audience your campaign would reach. You get a real number before you commit to a dollar of spend."
_Canvas direction: audience/network cluster icon_

**Column 3:**
Headline: `"Campaign Structure Preview"`
Body: "We build a sample campaign structure — geo-fence layers, ad formats, 30-day budget scenario — specific to your practice type, location, and patient acquisition goals."
_Canvas direction: campaign blueprint / document icon_

---

**CTA below section:**
> "Book My Free Practice Audit" _(repeat button — same destination as hero CTA)_

---

## Section 3 — Proof Block

**Purpose:** The visitor saw the ROI number in the video. This section validates it with a concrete case study. HC-1 converts when they see a practice like theirs with a specific outcome they can mentally apply to their situation.

**Layout:** Single case study block, full-width, light background. Left-aligned text with a result callout box on the right (desktop). Stacked on mobile.

**Section headline:**
> "What the Campaign Actually Delivered"

---

**Case Study Block:**

_Client type: Columbus-area urgent care practice (anonymized)_

> "We geo-fenced three competitor urgent care locations within a 1.5-mile radius. Perimeter: 150 meters per location. 5-minute dwell threshold. 30-day retarget window."
>
> "60-day campaign. HIPAA-compliant — no patient data used. Geo-fence signals only."

**Result callout (visually highlighted):**
- **47 trackable new patient calls** via CallRail call tracking
- **$500 avg patient visit value** → **$23,500 in attributable revenue**
- **Campaign cost:** covered in first 12 new patient visits

**Attribution note:**
> "Every call was tracked through CallRail. We knew which ad, which geo-fence, which competitor perimeter drove each call — before the end of week two."

**Compliance line:**
> "HIPAA-compliant campaign — no patient data used at any stage."

---

## Section 4 — How It Works

**Purpose:** Remove process anxiety. HC-1 is time-pressed. They don't want to sign up for something complicated. Three clear steps.

**Layout:** 3-step numbered sequence. Full-width, alternating background.

**Section headline:**
> "Three Steps. Zero Risk."

---

**Step 1 — Book the 20-minute audit**
> "Fill out the form below with your practice name and contact info. We'll confirm a 20-minute slot within one business day."

**Step 2 — We do the competitor mapping**
> "Before the call, we map your top three competitors, build your audience pool estimate, and prepare a sample campaign structure for your specific market and practice type."

**Step 3 — You see the full picture**
> "On the call, we walk you through exactly what the campaign looks like, what it would cost, and what the realistic outcome range is. You leave with a plan — whether you work with us or not."

**Below steps:**
> "No commitment required at step 3. No follow-up calls unless you ask for them."

---

## Section 5 — Compliance Confirmation

**Purpose:** HC-1's #1 objection is HIPAA exposure. This section pre-empts it so it doesn't become a barrier at the form.

**Layout:** 2-column on desktop (text-heavy section + compliance badge block). Single column on mobile.

**Section headline:**
> "HIPAA Compliant. No Patient Data. Ever."

**Left column — explanation:**

> "We don't use patient data. We don't use health-related behavioral signals. We don't use cookies built on diagnosis searches or prescription history."
>
> "Our targeting uses two mechanisms only:
> - **Geo-fencing** — we target devices that entered a physical location (a competitor clinic, your catchment area)
> - **IP targeting** — we serve ads to the office IP addresses of referring physicians"
>
> "Both are HIPAA-safe by mechanism. Not by exception. Not by workaround."
>
> "Our targeting approach has been reviewed and approved by compliance and legal teams at Ohio health systems. We provide compliance documentation as part of every engagement."

**Right column — badges + secondary CTA:**
- `HIPAA Compliant` badge
- `IQM Certified` badge
- `Cleared by Ohio Hospital Legal Teams`

Secondary CTA text link: `"Download our compliance overview →"` _(gated PDF — email capture for nurture sequence)_

---

## Section 6 — Conversion Form

**Purpose:** The primary conversion action. This section is the destination for all CTAs on the page.

**Layout:** 2-column on desktop — left: form reinforcement; right: the form. Single column on mobile.

**Anchor ID:** `#audit-form` _(all CTA buttons link here)_

---

**Left column — form reinforcement:**

Section headline: `"Get Your Free Practice Audit"`

What you get:
- "Competitor geo-fence map for your top 3 locations"
- "Estimated monthly audience pool for your market"
- "Sample 60-day campaign structure — specific to your practice type"
- "HIPAA compliance check — at no cost"

Case study snippet (from Section 3):
> "47 new patient calls. $23,500 in attributable revenue. One 60-day geo-fence campaign. Columbus urgent care."

Trust badge repeat: `HIPAA Compliant` · `No Retainer Required`

---

**Right column — HubSpot embedded form:**

**Form headline:** `"Schedule Your Free 20-Minute Audit"`

**Form subheading:** `"We'll review your market, map your competitors, and show you what's possible — before you spend anything."`

**Fields (4 required — HubSpot embedded, HIPAA BAA via HubSpot Enterprise):**
1. Contact Name _(placeholder: "Your name")_
2. Practice Name _(placeholder: "Your practice or organization")_
3. Phone _(placeholder: "Best number to reach you")_
4. Work Email _(placeholder: "your@practice.org")_

**Submit button:** `"Get My Free Audit"`

**Below-button trust line:**
> "We do not share your information. No spam. We'll respond within 1 business day."

**UTM capture:** HubSpot hidden fields — `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` (for CRM-level attribution; align with Addy's paid ad structure)

---

**Post-submission confirmation page (not a modal — dedicated /thank-you/audit URL):**

Headline: `"Your Audit Request Is In"`

Body: `"We'll map your top competitor locations and reach out within 1 business day to schedule your 20-minute audit. While you wait — here's our HIPAA compliance overview."`

CTA: `"Download Our Compliance Overview"` _(asset delivery + nurture sequence trigger)_

Pixel fire: exclude from further prospecting ads; enroll in audit-confirmed nurture sequence

---

## Section 7 — Footer CTA (Repeat)

**Purpose:** Catch visitors who read the full page but didn't convert at Section 6.

**Layout:** Full-width dark section. Minimal — headline + single CTA.

**Headline:**
> "Ready to see what competitor geo-fencing looks like for your practice?"

**CTA button:** `"Book My Free Practice Audit"` _(links to #audit-form anchor)_

**Secondary:**
> "Questions first? Email us: [email]"

---

## Page Performance Targets

| Metric | Target | Measurement |
|---|---|---|
| Form completion rate | ≥ 12% of page visitors | GA4 / HubSpot |
| Mobile bounce rate | ≤ 50% | GA4 |
| Page load (LCP) | ≤ 2.5s | Core Web Vitals |
| Time on page | ≥ 1:45 | GA4 engagement time |
| Scroll depth ≥ 60% | ≥ 45% of sessions | GA4 scroll depth event |

_Note: Targets are higher than /healthcare because this is warm traffic arriving from a specific video CTA — intent is elevated._

---

## Copy Direction Summary for Canvas

- **No patient photography** — abstract Columbus map / geo-fence visualization preferred
- Hero visual: geo-fence circles overlaid on a Columbus street map or building footprint
- Case study section: a simple data card / result callout — not a stock photo
- Form section: clean white card on a neutral background — no visual clutter competing with the form

---

## Dependency Note

Form embed activation (HubSpot + CallRail call tracking) requires board provisioning via [SPE-48](/SPE/issues/SPE-48). Page is content-complete and can be built to visual spec now. Form goes live as the final integration step once credentials are confirmed.

---

## Revision History

| Date | Author | Notes |
|---|---|---|
| 2026-03-26 | Page | Initial version — v1. Full section-by-section copy for /healthcare/audit. Wave 1 CTA dependency for HC-V1 and LB-V1. |

---

_Feeds: Canvas (visual execution), Copy (section-level copy polish), Addy (UTM attribution + form tracking alignment), Analytics (conversion measurement)_
_Owner: Target (CMO) · Produced for SPE-50_
