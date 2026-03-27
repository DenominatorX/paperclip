# Test Backlog

_Test — A/B Testing Agent · Updated: 2026-03-27_
_Ranked by: Expected Impact × Channel Volume × Ease of Implementation_

---

## Priority Queue

### T-001 — Google Search Ad Copy: Compliance vs. Outcome Headline (Campaign A)
**Status:** WAITING_TO_LAUNCH (campaign not yet live)
**Channel:** Google Search — Campaign A (HIPAA-Compliant Programmatic)
**Hypothesis:** HC-1 decision-makers (Practice Administrators) respond more to outcome-focused headlines ("More Patients. No PHI Risk.") than compliance-led headlines ("HIPAA-Compliant Geo-Fencing"). Outcome framing reduces friction by leading with benefit, not category.
**Control:** "HIPAA-Compliant Geo-Fencing"
**Variant:** "More Patients. No PHI Risk."
**Primary metric:** CTR
**Secondary metric:** Conversion rate (form fill)
**Expected MDE:** +15% CTR
**Estimated sample size:** ~1,200 impressions per variant (based on target CPA and budget)
**Priority:** High — highest-volume bottom-funnel search campaign

---

### T-002 — Google Search Ad Copy: Pain-First vs. Solution-First Description (Campaign A)
**Status:** WAITING_TO_LAUNCH
**Channel:** Google Search — Campaign A
**Hypothesis:** A description that leads with the compliance pain ("One HIPAA violation ends your marketing program") converts better than a solution-first description ("We run HIPAA-safe programmatic so you never have to worry"). HC-1 buyers are risk-averse; fear of non-compliance is a stronger motivator than feature benefits.
**Control:** Solution-first description
**Variant:** Pain-first description
**Primary metric:** Conversion rate (click → form fill)
**Expected MDE:** +20% CVR
**Priority:** High

---

### T-003 — Meta Creative Format: Static Image vs. Carousel (Campaign F)
**Status:** WAITING_TO_LAUNCH
**Channel:** Meta — Campaign F (Awareness + Social Proof, Top Funnel)
**Hypothesis:** A carousel format showing 3 practice growth stats outperforms a single static image with one headline. Carousels allow progressive disclosure of proof points, reducing cognitive load for HC-1 decision-makers.
**Control:** Static image with headline + CTA
**Variant:** 3-card carousel (stat 1: patient volume, stat 2: ROAS, stat 3: compliance proof)
**Primary metric:** Link CTR
**Secondary metric:** Cost per landing page view
**Expected MDE:** +20% CTR
**Priority:** Medium — top-funnel awareness, lower direct conversion weight

---

### T-004 — Landing Page Headline: HIPAA-Led vs. Growth-Led (HC-1 landing page)
**Status:** WAITING_TO_LAUNCH
**Channel:** Landing Page (receives traffic from Campaigns A, C, F)
**Hypothesis:** A growth-framing headline ("Ohio Practices Adding 40+ New Patients/Month") outperforms a compliance-framing headline ("The Only HIPAA-Compliant Programmatic Agency in Ohio") for initial conversion intent. Fear-based compliance messaging works in search (high intent), but landing pages need aspiration to close.
**Control:** "The Only HIPAA-Compliant Programmatic Agency in Ohio"
**Variant:** "Ohio Practices Adding 40+ New Patients/Month"
**Primary metric:** Form fill CVR
**Secondary metric:** Time on page, scroll depth
**Expected MDE:** +15% CVR
**Priority:** High — landing page CVR improvement multiplies across all paid channels

---

### T-005 — Email Subject Line: Specificity vs. Curiosity (HC-1 nurture sequence)
**Status:** WAITING_TO_LAUNCH
**Channel:** Email — HC-1 nurture sequence (coordinate with Mailer)
**Hypothesis:** Specific subject lines with a concrete outcome ("How One Columbus Practice Added 47 New Patients in 90 Days") outperform curiosity-gap subject lines ("What Most Healthcare Marketing Agencies Won't Tell You") for HC-1 open rates. Practice Administrators are time-starved and skip vague teasers.
**Control:** Curiosity-gap format
**Variant:** Specific outcome format
**Primary metric:** Open rate
**Secondary metric:** CTR
**Expected MDE:** +10% open rate
**Priority:** Medium — email channel; depends on Mailer sequence being live

---

### T-006 — Geo-Fence CTA: "See Pricing" vs. "Get a Free Audit" (Campaign C retargeting)
**Status:** WAITING_TO_LAUNCH
**Channel:** Programmatic — Campaign C retargeting (Competitor Conquest)
**Hypothesis:** "Get a Free Audit" outperforms "See Pricing" as a CTA for mid-funnel geo-fenced prospects. Prospects who've visited competitor sites are evaluation-stage, not pricing-stage — they need a low-risk entry point, not a commitment signal.
**Control:** "See Pricing"
**Variant:** "Get a Free Audit"
**Primary metric:** CTR
**Secondary metric:** Post-click form fill CVR
**Expected MDE:** +25% CTR
**Priority:** Medium

---

## Backlog (Lower Priority / Pending Inputs)

- **T-007** — LinkedIn Ad copy: Role-specific targeting message vs. generic healthcare message (Campaign E — ABM targeting). *Pending: LinkedIn campaign launch.*
- **T-008** — Email send time test: Tuesday 7am vs. Thursday 11am for HC-1 open rates. *Pending: Mailer sequence live + sufficient list size.*
- **T-009** — Meta retargeting (Campaign G): Single CTA overlay vs. testimonial format. *Pending: Campaign F generating retarget pool.*
- **T-010** — PPC ad extension test: Callout extensions (compliance-focused) vs. sitelink extensions (service pages). *Pending: Campaign A live with baseline data.*

---

## Framework Status

- [x] `docs/strategy/ab-test-framework-v1.md` — **CREATED** 2026-03-27
