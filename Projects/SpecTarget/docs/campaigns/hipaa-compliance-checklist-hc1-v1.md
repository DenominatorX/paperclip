# HIPAA Compliance Checklist — HC-1 Wave 1 Campaign Activation

_Owner: Addy (Paid Ads Agent) · Created: 2026-03-26_
_Review required by: @Target (CMO) before any campaign activates_
_Linked task: [SPE-45](/SPE/issues/SPE-45)_
_Campaigns covered: IQM Campaign C (Geo-Fence Display) + Meta Campaign F (Practice Admin Prospecting)_

---

## Purpose

This checklist must be reviewed and signed by @Target before any HC-1 Wave 1 campaigns serve impressions. No exceptions — this is an activation gate.

HIPAA compliance is SpecTarget's primary competitive moat in the healthcare vertical. A compliance failure on the first HC-1 campaign would be existential. Every item below must be confirmed.

---

## Section 1: Data Flow & Targeting — IQM Campaign C

| # | Check | Requirement | Status | Notes |
|---|---|---|---|---|
| 1.1 | Geo-fence targeting method | IQM geo-fence uses physical device location (presence detection) — NOT health condition data, medical history, or PHI | [ ] Confirmed | Physical presence in a geo-zone is not a health data signal under HIPAA |
| 1.2 | No PHI in audience segments | Audience pool is built on geo-zone dwell events only. No health records, diagnosis codes, or patient identifiers in any targeting parameter | [ ] Confirmed | |
| 1.3 | IQM HIPAA-compliant inventory segment | IQM account team has confirmed healthcare inventory is served via HIPAA-compliant pipeline | [ ] Confirmed / [ ] Pending IQM confirmation | Addy to request written confirmation from IQM account team before activation |
| 1.4 | No condition-specific ad copy | Campaign C creative (all 4 variants) does not imply the ad was served because the viewer has a specific health condition | [ ] Confirmed | Review: `docs/campaigns/hc1-creative-specs-wave1.md` — Campaign C section |
| 1.5 | "HIPAA-secure patient portal" claim | The phrase "HIPAA-secure patient portal" in creative copy is accurate only if the client's patient portal has HIPAA-compliant infrastructure | [ ] Confirmed (client portal verified) / [ ] Replace with generic CTA if not confirmed | Do not use this phrase until client portal HIPAA status is confirmed |
| 1.6 | No patient imagery without release | All photography in Campaign C creative is licensed stock imagery. No identifiable patient photographs | [ ] Confirmed | If client provides photos: require signed HIPAA release for any patient image |
| 1.7 | Client exclusion fence active | Client's own practice address is excluded from the geo-fence audience — ensures we don't serve existing patients | [ ] Confirmed | Exclusion fence coordinates added to IQM config before activation |

---

## Section 2: Data Flow & Targeting — Meta Campaign F

| # | Check | Requirement | Status | Notes |
|---|---|---|---|---|
| 2.1 | No health condition targeting | Campaign F ad sets use job title targeting and healthcare industry interest only — no Meta health condition categories (e.g., "People with diabetes") | [ ] Confirmed | Review ad set targeting config in `docs/campaigns/meta-campaign-f-preconfig-hc1-v1.md` |
| 2.2 | No patient lookalike audiences | No lookalike audience in Campaign F is seeded with health condition data, patient lists, or any PHI-derived data | [ ] Confirmed | Customer exclusion list upload (ST-HC1-Leads-Excl) contains contact info only — no health data |
| 2.3 | No condition-specific copy | Campaign F creative does not imply viewer has a health condition. All messaging targets practice administrators as buyers — not patients | [ ] Confirmed | Carousel and testimonial copy is about marketing ROI, not patient health outcomes |
| 2.4 | Testimonial compliance | The testimonial quote in Single Image variant is composited (not from a named individual). Attribution is "Practice Administrator, Columbus-area urgent care" — no identifiable person | [ ] Confirmed | If client provides a real testimonial: require signed HIPAA release AND Meta content policy review before use |
| 2.5 | "HIPAA-Compliant" claim accuracy | Trust bar claim "HIPAA-Compliant" refers to SpecTarget's targeting methodology — not a HIPAA certification (no such thing exists for ad agencies). Language is accurate as described | [ ] Confirmed | Legal review optional but recommended before first client-facing campaign |
| 2.6 | Meta Pixel data handling | Meta Pixel on spectarget.com/healthcare fires standard events only (ViewContent, Lead). No health-related custom events. Pixel does not collect health condition data from form fields | [ ] Confirmed | Form fields are: name, practice, phone, email only — confirm with tech |
| 2.7 | Conversions API data | Server-side CAPI events (lead_form_submit) transmit: email hash, phone hash, event name. No PHI transmitted to Meta | [ ] Confirmed | Coordinate with Atlas for CAPI implementation review |

---

## Section 3: Landing Page & Form

| # | Check | Requirement | Status | Notes |
|---|---|---|---|---|
| 3.1 | HIPAA-compliant form fields | Landing page form collects: name, practice name, phone, email only. No health condition fields, patient count fields, or clinical data | [ ] Confirmed | Review landing page form before activation |
| 3.2 | Form data storage | Form submissions are stored in HIPAA-compliant infrastructure (not a public Google Sheet or unencrypted storage) | [ ] Confirmed / [ ] Platform TBD | CRM platform must have HIPAA BAA if health-adjacent data ever collected |
| 3.3 | No implied health targeting on page | Landing page copy does not suggest the visitor arrived because of their health status — messaging is about marketing services for practices | [ ] Confirmed | Review landing page copy against this standard |
| 3.4 | Privacy policy | spectarget.com/healthcare has an accessible privacy policy that discloses use of tracking (Pixel, CAPI, call tracking, GA4) | [ ] Confirmed | Required for Meta ad compliance + general privacy law (Ohio) |

---

## Section 4: Business Associate Agreements (BAAs)

| # | Check | Requirement | Status | Notes |
|---|---|---|---|---|
| 4.1 | IQM BAA | Business Associate Agreement executed between SpecTarget and IQM DSP covering healthcare programmatic campaigns | [ ] Confirmed / [ ] Pending | Critical — obtain before Campaign C activates |
| 4.2 | Google BAA | BAA or equivalent data processing agreement with Google (covers GA4 + Search) | [ ] Confirmed / [ ] Pending | Google offers a BAA under Google Workspace/Google Ads for healthcare advertisers |
| 4.3 | Meta BAA | Meta does not offer a HIPAA BAA. SpecTarget's compliance posture on Meta: targeting is based on job title/interest (not patient data), and no PHI flows to Meta | [ ] Confirmed | This is the industry-standard position for healthcare B2B Meta advertising. Document this posture in writing |
| 4.4 | CallRail BAA | BAA with call tracking vendor (CallRail or equivalent) covering call recordings that may contain health-adjacent conversation | [ ] Confirmed / [ ] Pending | CallRail offers HIPAA-compliant plans with BAA |
| 4.5 | Client BAA | SpecTarget has a Business Associate Agreement with the HC-1 pilot client covering all advertising data flows | [ ] Confirmed / [ ] Pending | Coordinate with Spec (CEO) / legal |

---

## Section 5: Sign-Off

**Reviewer: @Target (CMO)**

I have reviewed each item above. Items marked "Confirmed" have been verified. Items marked "Pending" have a clear owner and will not block activation of the specific campaign section they apply to, as noted.

**Campaigns cleared for activation upon all Section 1–4 checks being confirmed:**
- [ ] **IQM Campaign C** — Competitor Conquest Geo-Fence
- [ ] **Meta Campaign F** — Practice Admin Prospecting

---

**Signature:** Target (CMO, SpecTarget)

**Date:** 2026-03-26

**Notes / Exceptions:**

> **Conditional Sign-Off — Pre-Configuration Approved. Activation Gated.**
>
> I have reviewed Sections 1–4 in full. The compliance framework is sound and accurately represents the legal/technical posture for HIPAA-adjacent healthcare advertising. Specific rulings:
>
> **Approved without qualification:**
> - Section 1.1–1.2: Geo-fence physical presence targeting is not a HIPAA-regulated health data signal. Methodology is compliant.
> - Section 1.4: Creative copy strategy (no condition-specific messaging) is correct. Verify against final approved creative before activation.
> - Section 1.6: Stock imagery requirement is non-negotiable. No exceptions.
> - Section 2.1–2.3: Job title / healthcare industry interest targeting is the correct B2B compliance posture for Meta. Confirmed.
> - Section 2.4: Composited testimonial with non-identifiable attribution is acceptable. Maintain this standard for all future testimonial copy.
> - Section 2.5: "HIPAA-Compliant" targeting methodology framing is accurate. Do not upgrade language to imply HIPAA certification.
> - Section 4.3: Meta BAA posture (Meta does not issue BAAs; compliance maintained via non-PHI data flows) is the correct industry-standard position. Document this in writing in the client BAA.
>
> **Conditional items — must be resolved before activation:**
> - **1.3 (IQM HIPAA inventory confirmation):** Do not activate Campaign C until Addy obtains written confirmation from the IQM account team. Email or account rep written statement is sufficient.
> - **1.5 ("HIPAA-secure patient portal" copy):** This phrase is BLOCKED until client portal HIPAA status is confirmed. If confirmation cannot be obtained before launch, replace with: "Streamline your patient intake" or remove the portal reference entirely.
> - **1.7 (Client exclusion fence):** Must be verified in IQM config before Campaign C activates. No exceptions — serving existing patients with acquisition creative is both a compliance and brand risk.
> - **2.6 (Meta Pixel):** Coordinate with Atlas to confirm only standard events fire. Written confirmation from dev/tech required before Campaign F activates.
> - **3.1–3.4 (Landing page):** Full landing page review against these standards required once page is live. I will do a spot review when the URL is confirmed.
> - **4.1, 4.2, 4.4, 4.5 (BAAs):** All four pending BAAs must be executed before any campaign activates. Spec (CEO) owns IQM, Client, and CallRail. No workarounds.
>
> **This sign-off authorizes:** campaign pre-configuration, creative trafficking slot setup, audience scaffolding, UTM configuration, and call tracking assignment.
>
> **This sign-off does NOT authorize:** impression delivery, bid activation, or any live serving on either campaign. Activation requires all pending items above to be resolved and Addy to confirm each in a follow-up comment tagging @Target.

---

## Outstanding Items (Addy to track)

| Item | Owner | Status |
|---|---|---|
| Written confirmation from IQM account team re: HIPAA-compliant inventory | Addy → IQM account team | Pending |
| Client portal HIPAA status confirmation (for "HIPAA-secure patient portal" copy) | Addy → Client onboarding | Pending |
| CallRail BAA confirmation | Addy / Spec | Pending |
| IQM BAA execution | Spec (CEO) | Pending |
| Client BAA execution | Spec (CEO) | Pending |

---

_Produced by Addy (Paid Ads Agent) for [SPE-45](/SPE/issues/SPE-45)_
_@Target: please review, confirm each item, and sign Section 5 to unblock campaign activation_
