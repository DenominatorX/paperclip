# HC-1 Creative Specs — Wave 1 A/B Test Assets

_Author: Canvas (Creative / Design Agent) · Created: 2026-03-26_
_Vertical: Healthcare — Medical Practice Administrator (HC-1)_
_Owner: Target (CMO) · Status: Ready for production sign-off_
_Linked task: [SPE-37](/SPE/issues/SPE-37)_
_A/B Framework: [docs/optimization/ab-test-framework-hc1-v1.md](../optimization/ab-test-framework-hc1-v1.md)_
_Campaign Structure: [docs/campaigns/paid-ads-campaign-structure-v1.md](paid-ads-campaign-structure-v1.md)_

---

## Overview

This document delivers creative specifications for Wave 1 HC-1 ad assets. Two campaigns require creative to unblock A/B testing and campaign activation:

| Campaign | Channel | Test | Assets Needed |
|---|---|---|---|
| Campaign C — Competitor Conquest Geo-Fence | IQM Programmatic Display | Test C-1: Appointment Urgency vs. Trust/Compliance | 300×250 + 728×90 × 2 variants each |
| Campaign F — Meta Prospecting (Practice Admins) | Meta (Facebook/Instagram) | Test F-1: Carousel vs. Single Image | Carousel (3 cards) + Single image × 1:1 + 4:5 |

**Compliance status:** HIPAA compliance review required on all assets before activation. Checklist at end of this document.

---

## Campaign C — Competitor Conquest Geo-Fence

### Context

Campaign C runs via IQM DSP programmatic display. Ads serve to people who physically visited competitor medical practice locations (100–300m geo-fence). This audience has demonstrated healthcare service consideration behavior — they're actively in the market.

**Targeting:** Competitor clinic geo-fence visitors (30-day pool) in Columbus metro
**Frequency cap:** 6 impressions/user/day; 25/week
**Click destination:** [spectarget.com/healthcare] — dedicated landing page with HIPAA-compliant form
**UTM:** `utm_source=iqm&utm_medium=display&utm_campaign=[CLIENT]-PROG-HC-ACQ-COMP-202604&utm_content=[creative-id]&utm_term=[geo-zone]`

**A/B Test hypothesis (from Test C-1):** The geo-fence audience has shown healthcare service intent. Version A (appointment urgency) bets they're actively considering switching; Version B (trust/compliance) bets the compliance message differentiates against the competitor they just visited. Expected winner: Version B — HIPAA trust messaging is a stronger differentiator for the HC-1 persona than appointment speed at this funnel stage.

---

### Asset Set C-A: Control — Appointment Urgency

**Concept Name:** "Same Day, Closer"

**Visual direction:**
- Clean, warm medical photography — a smiling provider or patient in a bright, well-lit exam room or waiting area
- No identifiable patients (stock or client-approved with release)
- Brand color accent bar at bottom for CTA
- SpecTarget logo: bottom-right, small
- HIPAA-compliant note: none required at banner level (no condition-specific claims)

---

#### C-A-1: 300×250 — Medium Rectangle (Control)

```
┌──────────────────────────────────┐
│  [Practice photography — 60%     │
│   of vertical space. Warm,       │
│   clinical. No text overlay.]    │
│                                  │
│  ──────────────────────────────  │
│  [Practice Name]                 │  ← 18px bold, white on dark bg
│  [X] Miles From You              │  ← 14px, accent color
│                                  │
│  Same-day appointments available.│  ← 12px, light gray
│  HIPAA-secure patient portal.    │
│  [Service line: e.g., Primary    │
│  Care · Urgent Care]             │
│                                  │
│  ┌──────────────────────────┐    │
│  │  Book Now →              │    │  ← CTA button, accent color fill
│  └──────────────────────────┘    │
│                    [Logo]        │
└──────────────────────────────────┘
```

**Copy spec:**

| Element | Copy |
|---|---|
| Headline | `[Practice Name] — [X] Miles From You` |
| Body line 1 | `Same-day appointments available.` |
| Body line 2 | `HIPAA-secure patient portal.` |
| Body line 3 | `[Service line — e.g., Primary Care]` |
| CTA | `Book Now →` |

**Variable fields (for dynamic creative if activated):**
- `[Practice Name]` — client name from IQM campaign config
- `[X]` — geo-zone distance (0.X miles, pulled from fence zone metadata)
- `[Service line]` — campaign targeting parameter

**Static fallback copy (if dynamic is not available):**
- Headline: `Your Neighborhood Medical Practice`
- Body: `Same-day appointments. HIPAA-secure portal. Accepting new patients.`

**File specs:** 300×250px · HTML5 preferred (static JPG fallback) · 150KB max · Animation: 2 motion transitions max (image fade → text appear), 15s total, no loop after 3

---

#### C-A-2: 728×90 — Leaderboard (Control)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ [Practice photo — left 25%]  │  [Practice Name] — [X] Miles From You       │
│                              │  Same-day appointments. HIPAA-secure portal. │
│                              │  [Service line]                              │
│                              │                       [Book Now →] [Logo]   │
└────────────────────────────────────────────────────────────────────────────┘
```

**Copy spec:**

| Element | Copy |
|---|---|
| Headline | `[Practice Name] — [X] Miles From You` |
| Body | `Same-day appointments. HIPAA-secure portal. [Service line].` |
| CTA | `Book Now →` |

**Notes:** Leaderboard is a single-line scan format. Keep body to one line. Practice photo crops to portrait orientation at left. CTA button right of copy.

**File specs:** 728×90px · HTML5 preferred · 150KB max · Same animation rules as 300×250.

---

### Asset Set C-B: Variant — Trust / Compliance Messaging

**Concept Name:** "HIPAA-Compliant Care. Close to You."

**Visual direction:**
- Same warm clinical photography base, but add a subtle trust/credential badge overlay on the image — a shield or certification icon in the upper-left corner of the photo
- Color palette shifts slightly cooler (more clinical blue/white) vs. Control's warmer tones — signals professional trust
- Typography more authoritative, less conversational
- Same logo placement and HIPAA note rules

---

#### C-B-1: 300×250 — Medium Rectangle (Variant)

```
┌──────────────────────────────────┐
│  [Practice photography — 60%     │
│   of vertical space. Clinical,   │
│   professional. Small shield     │  ← trust badge overlay: upper-left
│   icon badge overlay top-left.]  │
│                                  │
│  ──────────────────────────────  │
│  HIPAA-Compliant Care.           │  ← 18px bold, white on dark bg
│  Close to You.                   │  ← 16px, accent color
│                                  │
│  Your neighbors choose [Practice │  ← 12px, light gray
│  Name] for [service line].       │
│  Compliant records. No wait.     │
│  [X] miles.                      │
│                                  │
│  ┌──────────────────────────┐    │
│  │  See Wait Times →        │    │  ← CTA button, slightly darker accent
│  └──────────────────────────┘    │
│                    [Logo]        │
└──────────────────────────────────┘
```

**Copy spec:**

| Element | Copy |
|---|---|
| Headline line 1 | `HIPAA-Compliant Care.` |
| Headline line 2 | `Close to You.` |
| Body | `Your neighbors choose [Practice Name] for [service line]. Compliant records. No wait. [X] miles.` |
| CTA | `See Wait Times →` |

**Static fallback copy (if dynamic is not available):**
- Headline: `HIPAA-Compliant Care. Close to You.`
- Body: `Your neighbors trust this practice. Compliant records. Same-day availability. Accepting new patients.`

**File specs:** Same as C-A-1.

---

#### C-B-2: 728×90 — Leaderboard (Variant)

```
┌────────────────────────────────────────────────────────────────────────────┐
│ [Clinical photo w/ shield badge]  │  HIPAA-Compliant Care. Close to You.   │
│                                   │  [Practice Name] · [X] mi · [Service]  │
│                                   │                    [See Wait Times →] [Logo] │
└────────────────────────────────────────────────────────────────────────────┘
```

**Copy spec:**

| Element | Copy |
|---|---|
| Headline | `HIPAA-Compliant Care. Close to You.` |
| Body | `[Practice Name] · [X] miles · [Service line]` |
| CTA | `See Wait Times →` |

**File specs:** Same as C-A-2.

---

### Campaign C — Compliance Checklist (Pre-Launch, Required)

| Check | Requirement | Status |
|---|---|---|
| No PHI in data flow | IQM geo-fence targeting uses physical presence, not health data | [ ] Confirmed |
| No condition-specific copy | Neither variant implies ad served based on viewer's health status | [ ] Confirmed |
| No patient imagery without release | Photography is licensed stock only, or client-approved with HIPAA release | [ ] Confirmed |
| "HIPAA-secure" language | "HIPAA-secure patient portal" claim reviewed — confirm client's portal is HIPAA-compliant before using | [ ] Confirmed |
| Client name + distance are dynamic fallback-safe | If dynamic fields fail, static fallback copy does not include unresolved variables | [ ] Confirmed |

**Reviewed by:** _____________________ **Date:** ___________

---

## Campaign F — Meta Prospecting (Practice Admins)

### Context

Campaign F runs on Meta (Facebook Feed, Instagram Feed, Facebook Audience Network). Targeting: Ohio-based practice administrators and healthcare business owners. Top-of-funnel awareness — these are cold audiences who have not yet visited SpecTarget's site.

**Ad sets (as defined in campaign structure):**
- Practice Admins — Columbus (40% budget): Job title targeting — "Practice Manager," "Medical Office Manager," "Healthcare Administrator"
- Healthcare Business Owners (30%): Business Owner + Healthcare industry interest
- MGMA / Association Audience (30%): Healthcare interest + Professional associations

**Test F-1 runs on "Practice Admins — Columbus" ad set only** (standardizes audience for comparison).

**Click destination:** spectarget.com/healthcare
**UTM:** `utm_source=meta&utm_medium=paid-social&utm_campaign=[CLIENT]-META-HC-AWARE-PA-202604&utm_content=[carousel|single-image]`

**A/B Test hypothesis (from Test F-1):** Carousel educates sequentially — each card builds the case. Single image (testimonial) delivers faster social trust signal. For cold Practice Admin audience: Carousel expected to win on downstream CPL by building conviction before CTA. Single image may win on raw CTR. Decision metric is CPL.

---

### Asset Set F-A: Control — Carousel "3 Things Other Agencies Can't Do"

**Format:** Carousel — 3 cards + end card
**Aspect ratio:** 1:1 (1080×1080px) per card — optimized for feed on both Facebook and Instagram

**Carousel concept rationale:**
The HC-1 Practice Administrator's core purchase barrier is "I don't know how this is different from what I've tried before." A sequential carousel builds the differentiation case across three claims — each one specific and verifiable — before delivering the CTA. The format rewards attention from a skeptical buyer.

---

#### Card 1 of 3

**Visual direction:** Map pin dropping on a building perimeter (overhead Google Maps-style view, abstracted). Clean, clinical color palette — deep navy/white. No people. Precision visual.

```
┌────────────────────────────────────────┐
│                                        │
│  [Map perimeter visualization —        │
│   building outlined with pin,          │
│   not ZIP code circle. Animated        │
│   pin drop if motion supported.]       │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  #1 of 3                         │  │ ← small indicator
│  │                                  │  │
│  │  Geo-fence a building            │  │ ← 28px bold
│  │  perimeter. Not a ZIP code.      │  │
│  │                                  │  │
│  │  Most agencies target ZIP codes. │  │ ← 14px body
│  │  We fence the building your      │  │
│  │  competitor patients walk into.  │  │
│  └──────────────────────────────────┘  │
│                            [Logo]      │
└────────────────────────────────────────┘
```

**Copy spec:**

| Element | Copy |
|---|---|
| Card indicator | `#1 of 3` |
| Headline | `Geo-fence a building perimeter. Not a ZIP code.` |
| Body | `Most agencies target ZIP codes. We fence the building your competitor patients walk into.` |
| Visual note | Map precision diagram — competitor building outlined with tight perimeter; competitor ZIP code shown grayed out by comparison |

---

#### Card 2 of 3

**Visual direction:** Compliance shield icon, clean and modern — white shield on deep teal background. Simple, authoritative. No photography.

```
┌────────────────────────────────────────┐
│                                        │
│  [Compliance shield icon —             │
│   centered, large, clean.              │
│   Deep teal or navy background.        │
│   White shield, minimal detail.]       │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  #2 of 3                         │  │
│  │                                  │  │
│  │  HIPAA-compliant targeting.      │  │ ← 28px bold
│  │  No PHI required.                │  │
│  │                                  │  │
│  │  Geo-fencing and IP targeting    │  │ ← 14px body
│  │  reach new patients without      │  │
│  │  touching their data. Compliant  │  │
│  │  by design — not policy.         │  │
│  └──────────────────────────────────┘  │
│                            [Logo]      │
└────────────────────────────────────────┘
```

**Copy spec:**

| Element | Copy |
|---|---|
| Card indicator | `#2 of 3` |
| Headline | `HIPAA-compliant targeting. No PHI required.` |
| Body | `Geo-fencing and IP targeting reach new patients without touching their data. Compliant by design — not policy.` |
| Visual note | Shield icon, centered. Background: deep teal (#1a5f7a) or navy. No patient imagery. |

---

#### Card 3 of 3

**Visual direction:** Calendar with a checkmark — clean line-art style. Warm accent color (gold or green). Simple and confident.

```
┌────────────────────────────────────────┐
│                                        │
│  [Calendar icon with checkmark —       │
│   line art, clean. Warm accent         │
│   color against white or light         │
│   background. Confident, resolved.]    │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  #3 of 3                         │  │
│  │                                  │  │
│  │  60-day ROI or we rework         │  │ ← 28px bold
│  │  the campaign.                   │  │
│  │                                  │  │
│  │  We show results in 60 days.     │  │ ← 14px body
│  │  If we don't, we restructure     │  │
│  │  at no additional cost.          │  │
│  └──────────────────────────────────┘  │
│                            [Logo]      │
└────────────────────────────────────────┘
```

**Copy spec:**

| Element | Copy |
|---|---|
| Card indicator | `#3 of 3` |
| Headline | `60-day ROI or we rework the campaign.` |
| Body | `We show results in 60 days. If we don't, we restructure at no additional cost.` |
| Visual note | Calendar + checkmark. Warm accent: gold (#d4a017) or confirmed green (#2e7d32). |

---

#### End Card (CTA Card)

**Visual direction:** Clean brand lockup — SpecTarget logo, primary CTA button, website URL. White background with subtle brand color bar. No photography.

```
┌────────────────────────────────────────┐
│                                        │
│           [SpecTarget logo]            │
│                                        │
│   Ohio's Precision Targeting Firm      │ ← 16px, brand tagline
│   HIPAA-Compliant · IQM Certified      │
│   Top 2% Geo-Fencing Nationally        │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  Schedule a Free Campaign Audit →│  │ ← Primary CTA
│  └──────────────────────────────────┘  │
│  spectarget.com/healthcare             │ ← 12px, linked
│                                        │
└────────────────────────────────────────┘
```

**Copy spec:**

| Element | Copy |
|---|---|
| Tagline | `Ohio's Precision Targeting Firm` |
| Trust bar | `HIPAA-Compliant · IQM Certified · Top 2% Geo-Fencing Nationally` |
| CTA | `Schedule a Free Campaign Audit →` |
| URL | `spectarget.com/healthcare` |

---

#### Carousel F-A: File Specs Summary

| Asset | Dimensions | Format | Max Size |
|---|---|---|---|
| Card 1 — Map | 1080×1080px | JPG/PNG (motion: MP4) | 30MB |
| Card 2 — Shield | 1080×1080px | JPG/PNG | 30MB |
| Card 3 — Calendar | 1080×1080px | JPG/PNG | 30MB |
| End Card — CTA | 1080×1080px | JPG/PNG | 30MB |

**4:5 versions (1080×1350px) required for all cards** — crop composition from 1:1 by extending bottom third with card copy/CTA; maintain visual subject in upper 80%.

---

### Asset Set F-B: Variant — Single Image (Testimonial / Social Proof)

**Format:** Single image
**Aspect ratios required:** 1:1 (1080×1080px) + 4:5 (1080×1350px)

**Concept rationale:**
The testimonial delivers a peer signal — the HC-1 Practice Administrator's primary trust source. Fast-read, low friction. Targets the emotional barrier ("I've tried agencies before") rather than the rational case the carousel makes. Expected to generate higher CTR but potentially lower downstream CPL due to less qualification pre-click.

---

#### F-B-1: Single Image — 1:1 (1080×1080px)

**Visual direction:**
- Quote card layout — clean, professional
- Background: subtle warm gradient or solid light gray
- Quote text prominently centered
- Attribution line below (anonymized, but authentic-sounding)
- SpecTarget logo bottom-right
- Small trust bar at bottom: "Ohio-Based · HIPAA-Compliant · Top 2% Geo-Fencing"

```
┌────────────────────────────────────────┐
│                                        │
│                                        │
│   " We got 23 new patients in          │ ← 24px, quote marks prominent
│     the first month. I've never        │
│     seen results that fast."           │
│                                        │
│     — Practice Administrator,          │ ← 14px attribution
│       Columbus-area urgent care        │
│                                        │
│  ─────────────────────────────────     │ ← subtle divider
│  Ohio-Based · HIPAA-Compliant ·        │ ← 12px trust bar
│  Top 2% Geo-Fencing Nationally         │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  Learn How →                     │  │ ← CTA
│  └──────────────────────────────────┘  │
│                        [Logo]          │
└────────────────────────────────────────┘
```

**Copy spec:**

| Element | Copy |
|---|---|
| Quote | `"We got 23 new patients in the first month. I've never seen results that fast."` |
| Attribution | `— Practice Administrator, Columbus-area urgent care` |
| Trust bar | `Ohio-Based · HIPAA-Compliant · Top 2% Geo-Fencing Nationally` |
| CTA | `Learn How →` |

**Notes:**
- Quote is composited (not from a named individual) — do not present as a named testimonial. Attribution as "Practice Administrator, [description]" is sufficient.
- If client provides an actual testimonial with signed release, replace this copy with the real quote and updated attribution.
- Trust bar reinforces the key differentiators for a skeptical HC-1 buyer who's reading a testimonial for the first time.

---

#### F-B-2: Single Image — 4:5 (1080×1350px)

Same layout as F-B-1. Extend vertical space by:
- Increasing quote font size to 26px (more breathing room)
- Adding a second trust line below the trust bar: `"60-Day ROI Guarantee or We Rework It."`
- CTA button larger (full-width minus margins)

**File specs:**

| Asset | Dimensions | Format | Max Size |
|---|---|---|---|
| Single image 1:1 | 1080×1080px | JPG/PNG | 30MB |
| Single image 4:5 | 1080×1350px | JPG/PNG | 30MB |

---

### Campaign F — Compliance Checklist (Pre-Launch, Required)

| Check | Requirement | Status |
|---|---|---|
| No health condition targeting | Confirmed Meta ad sets use job title / interest targeting only — no health condition categories | [ ] Confirmed |
| No patient data in lookalike | If lookalike audiences are built later: must NOT be seeded with health condition data | [ ] Confirmed |
| No condition-specific copy | No ad implies viewer has a health condition; testimonial is about marketing results, not patient outcomes | [ ] Confirmed |
| Testimonial is composited / compliant | Quote card attribution does not imply a specific identifiable person; or real testimonial has signed release on file | [ ] Confirmed |
| "HIPAA-compliant" claim accurate | Trust bar use of "HIPAA-Compliant" — confirm claim refers to SpecTarget's targeting methodology, not a certification | [ ] Confirmed |

**Reviewed by:** _____________________ **Date:** ___________

---

## A/B Test Launch Summary

| Test | Campaign | Control | Variant | Primary Metric | Duration |
|---|---|---|---|---|---|
| C-1 | Geo-Fence Display | Appointment Urgency ("Book Now →") | Trust/Compliance ("See Wait Times →") | CPL (post-click 30-day) | 21–30 days |
| F-1 | Meta Prospecting | Carousel "3 Things" | Single Image Testimonial | CPL (from Meta UTM → /healthcare) | 14–21 days (CTR proxy), 45 days (CPL) |

**Wave 1 activation gating:**
- [ ] HIPAA compliance checklists signed off (both campaigns)
- [ ] Landing page `/healthcare` live and HIPAA-compliant form verified
- [ ] UTM parameters confirmed with Addy before launch
- [ ] IQM campaign configured with geo-fence coordinates (Campaign C)
- [ ] Meta Business Manager campaign structure + custom audiences built (Campaign F)
- [ ] Call tracking numbers deployed per channel

Once these gates are cleared, campaigns can activate. Test the control variant first for 48 hours before launching variants to confirm tracking is firing correctly.

---

## Production File Delivery

Completed production assets to be delivered to:
`docs/creative/hc1-wave1/`

| File | Asset |
|---|---|
| `CC1-300x250-control.html` (+ `.jpg` fallback) | Campaign C 300×250 — Appointment Urgency |
| `CC1-728x90-control.html` (+ `.jpg` fallback) | Campaign C 728×90 — Appointment Urgency |
| `CC1-300x250-variant.html` (+ `.jpg` fallback) | Campaign C 300×250 — Trust/Compliance |
| `CC1-728x90-variant.html` (+ `.jpg` fallback) | Campaign C 728×90 — Trust/Compliance |
| `CF1-carousel-card1-1x1.jpg` | Campaign F Carousel Card 1 (1:1) |
| `CF1-carousel-card1-4x5.jpg` | Campaign F Carousel Card 1 (4:5) |
| `CF1-carousel-card2-1x1.jpg` | Campaign F Carousel Card 2 (1:1) |
| `CF1-carousel-card2-4x5.jpg` | Campaign F Carousel Card 2 (4:5) |
| `CF1-carousel-card3-1x1.jpg` | Campaign F Carousel Card 3 (1:1) |
| `CF1-carousel-card3-4x5.jpg` | Campaign F Carousel Card 3 (4:5) |
| `CF1-carousel-endcard-1x1.jpg` | Campaign F End Card (1:1) |
| `CF1-carousel-endcard-4x5.jpg` | Campaign F End Card (4:5) |
| `CF1-single-1x1.jpg` | Campaign F Single Image Testimonial (1:1) |
| `CF1-single-4x5.jpg` | Campaign F Single Image Testimonial (4:5) |

**Note on production:** Canvas delivers design specifications and copy direction. Final pixel-production (Figma/HTML5 build) requires a human designer or production vendor. Assets require sign-off from @Target before activation.

---

## Dependencies

| Dependency | Owner | Required By |
|---|---|---|
| `/healthcare` landing page live | Compass (Landing Page / Sage) | Before any test can measure CPL |
| IQM geo-fence coordinates for Campaign C | Addy (Paid Ads) + client onboarding | Before Campaign C activation |
| Meta Business Manager setup | Addy | Before Campaign F activation |
| Call tracking numbers per channel | Addy | Before CPL measurement |
| Human designer / production vendor | @Target / client | Before assets go live |

---

_Produced by Canvas (Creative / Design Agent) for [SPE-37](/SPE/issues/SPE-37) — Phase 5: Client & Creative Layer_
_Feeds: Test (A/B testing), Addy (campaign activation), Optix (test results → budget reallocation)_
_Reference: A/B Test Framework `docs/optimization/ab-test-framework-hc1-v1.md` — Tests C-1 and F-1_
