# Meta Business Manager — Campaign F Pre-Configuration Spec
## HC-1 Practice Admin Prospecting | Wave 1

_Owner: Addy (Paid Ads Agent) · Created: 2026-03-26_
_Status: Pre-configured — activation gated on client Meta BM access grant + HIPAA sign-off_
_Linked task: [SPE-45](/SPE/issues/SPE-45)_
_Source: [docs/campaigns/paid-ads-campaign-structure-v1.md](paid-ads-campaign-structure-v1.md)_

---

## Campaign Shell

| Field | Value |
|---|---|
| **Campaign Name** | `[CLIENT]-META-HC-AWARE-PA-202604` |
| **Platform** | Meta Business Manager (Facebook + Instagram) |
| **Objective** | Lead Generation (top-of-funnel awareness → lead capture) |
| **Vertical** | Healthcare — HC-1 |
| **Status** | Draft — pending client BM access grant |
| **Start Date** | Pending activation gate clearance |
| **End Date** | Open / rolling |
| **Monthly Budget** | $400–$800/mo (campaign-level; split per ad sets below) |
| **Budget Type** | Campaign Budget Optimization (CBO) — Meta distributes across ad sets |
| **Bid Strategy** | Lowest cost (CPM target: $6–$10) |
| **Special Ad Category** | None — this campaign targets practice administrators (B2B), not healthcare conditions |

**Meta BM Access Status: BLOCKED — awaiting client Meta Business Manager access grant**

When access is granted, create campaign in client's Business Manager (not SpecTarget's) to ensure pixel ownership and billing remain with the client.

---

## Ad Set Architecture

Three ad sets per campaign structure, targeting distinct segments of the HC-1 practice administrator persona.

---

### Ad Set F-1: Practice Admins — Columbus (Primary)

| Field | Value |
|---|---|
| **Ad Set Name** | `F1-PA-Columbus-[CLIENT]` |
| **Budget Allocation** | 40% of campaign budget |
| **Placement** | Facebook Feed, Instagram Feed, Facebook Audience Network |
| **Objective** | Reach / Awareness → Link Clicks to /healthcare |
| **Bid Strategy** | Lowest cost CPM |

#### Targeting Configuration

| Parameter | Setting |
|---|---|
| **Geography** | Ohio (state-level); narrow to Columbus metro if volume is sufficient |
| **Age** | 28–60 |
| **Gender** | All |
| **Job Title Targeting** | "Practice Manager", "Medical Office Manager", "Healthcare Administrator", "Office Administrator - Medical", "Practice Administrator" |
| **Language** | English |
| **Exclusions** | Exclude: existing SpecTarget leads (Custom Audience — upload after first month's leads are collected) |

**Note:** Job title targeting on Meta pulls from self-reported Facebook profile data — completeness varies. This ad set is the control for Test F-2 (audience test) vs. interest-based Healthcare Business Owners ad set.

#### A/B Test Assignment (Test F-1)
**This ad set is the test environment for Test F-1 (Carousel vs. Single Image).**
- Control creative: Carousel F-A ("3 Things Other Agencies Can't Do")
- Variant creative: Single Image F-B (Testimonial / Social Proof)
- Split: 50/50 even rotation within this ad set

---

### Ad Set F-2: Healthcare Business Owners

| Field | Value |
|---|---|
| **Ad Set Name** | `F2-HCBizOwners-[CLIENT]` |
| **Budget Allocation** | 30% of campaign budget |
| **Placement** | Facebook Feed, Instagram Feed |
| **Objective** | Reach / Awareness → Link Clicks to /healthcare |

#### Targeting Configuration

| Parameter | Setting |
|---|---|
| **Geography** | Ohio (state-level) |
| **Age** | 30–60 |
| **Gender** | All |
| **Interest Targeting** | Business Owner + Healthcare industry interest (combined) |
| **Detailed Targeting** | Include: "Healthcare Administration", "Medical Practice Management", "Small Business Administration" interest segments |
| **Language** | English |
| **Exclusions** | Exclude: existing SpecTarget leads (same exclusion audience as F-1) |

**Note:** Broader audience than F-1. May include decision-makers who don't maintain job titles on Facebook. Expected: higher reach, potentially lower precision. Serves awareness role at 30% budget allocation.

#### Creative Assignment
Run Carousel F-A (winning creative from Test F-1 once determined; use Carousel as default until F-1 winner is declared).

---

### Ad Set F-3: MGMA / Association Audience

| Field | Value |
|---|---|
| **Ad Set Name** | `F3-MGMA-Assoc-[CLIENT]` |
| **Budget Allocation** | 30% of campaign budget |
| **Placement** | Facebook Feed, Instagram Feed |
| **Objective** | Reach / Awareness → Link Clicks to /healthcare |

#### Targeting Configuration

| Parameter | Setting |
|---|---|
| **Geography** | Ohio (state-level) |
| **Age** | 28–65 |
| **Gender** | All |
| **Interest Targeting** | Healthcare + Professional associations (MGMA equivalent interests: "Medical Group Management", "Healthcare Management", "ACHE" equivalent) |
| **Behavioral** | Healthcare industry professional behaviors available on Meta |
| **Language** | English |
| **Exclusions** | Exclude: existing SpecTarget leads |

**Note:** MGMA does not have a direct Meta interest segment — this ad set uses proxy interests: association-adjacent healthcare management segments. Monitor frequency carefully (these audiences can be small in Ohio). If reach is under 10,000 unique per month, merge with F-2 and re-allocate budget.

#### Creative Assignment
Run Carousel F-A as default (same as F-2 until Test F-1 results are in).

---

## Budget Pacing Configuration

Per A/B test framework: do not run simultaneous tests on the same ad set. Test F-1 runs on Ad Set F-1 only.

| Ad Set | Monthly Budget (at $600/mo campaign) | Daily Cap |
|---|---|---|
| F-1: Practice Admins — Columbus | $240/mo (40%) | $8/day |
| F-2: Healthcare Business Owners | $180/mo (30%) | $6/day |
| F-3: MGMA Association | $180/mo (30%) | $6/day |

**Pacing rule:** Use Campaign Budget Optimization (CBO) — allow Meta to redistribute within the 40/30/30 soft split. If one ad set consistently underdelivers (CPM > $15 or reach < 5,000/mo), manually cap it and reallocate to the performing ad set.

---

## Custom Audience Scaffolding

Build these audiences in Meta BM immediately upon access grant (before campaign activation — audiences need time to populate):

### Audience 1: SpecTarget Leads — Exclusion Pool
| Field | Value |
|---|---|
| **Name** | `ST-HC1-Leads-Excl` |
| **Source** | Customer list upload (email + phone from CRM) |
| **Purpose** | Exclude from prospecting campaigns — avoid wasting budget on existing leads |
| **Update cadence** | Monthly re-upload as new leads come in |

### Audience 2: Website Visitors — Healthcare Page (for Campaign G Retargeting)
| Field | Value |
|---|---|
| **Name** | `ST-HC1-WebVisitors-30d` |
| **Source** | Meta Pixel — website custom audience |
| **URL Rule** | Contains `/healthcare` |
| **Retention** | 30 days |
| **Minimum Size** | 100 users required before Meta can serve retargeting (Campaign G launch threshold) |
| **Purpose** | Feed Campaign G retargeting — do NOT use in Campaign F prospecting |

### Audience 3: Pricing Page Visitors (for Campaign G, Segment G-2)
| Field | Value |
|---|---|
| **Name** | `ST-HC1-PricingVisitors-30d` |
| **Source** | Meta Pixel — website custom audience |
| **URL Rule** | Contains `/pricing` |
| **Retention** | 30 days |
| **Purpose** | Feed Campaign G Ad Set G-2 — high-intent retargeting |

### Audience 4: Compliance Section Engagers (for Campaign G, Segment G-3)
| Field | Value |
|---|---|
| **Name** | `ST-HC1-ComplianceEngaged-30d` |
| **Source** | Meta Pixel — custom event `compliance_section_scroll` |
| **Retention** | 30 days |
| **Purpose** | Feed Campaign G Ad Set G-3 — HIPAA-aware warm audience |

**Note:** Audiences 2, 3, 4 require Meta Pixel to be installed and firing on spectarget.com/healthcare. Pixel installation must be completed before site launch. Confirm Pixel ID with Analytics agent (Atlas) and verify events are firing correctly via Meta Events Manager before campaign activation.

---

## UTM Parameter Configuration

Apply to all ads in all three ad sets.

| Parameter | Ad Set F-1 | Ad Set F-2 | Ad Set F-3 |
|---|---|---|---|
| `utm_source` | `meta` | `meta` | `meta` |
| `utm_medium` | `paid-social` | `paid-social` | `paid-social` |
| `utm_campaign` | `[CLIENT]-META-HC-AWARE-PA-202604` | `[CLIENT]-META-HC-AWARE-PA-202604` | `[CLIENT]-META-HC-AWARE-PA-202604` |
| `utm_content` | `carousel` or `single-image` (per creative variant) | `carousel` | `carousel` |
| `utm_term` | `practice-admins-columbus` | `hc-biz-owners` | `mgma-assoc` |

**Full URL example (Ad Set F-1, Carousel variant):**
```
https://spectarget.com/healthcare?utm_source=meta&utm_medium=paid-social&utm_campaign=[CLIENT]-META-HC-AWARE-PA-202604&utm_content=carousel&utm_term=practice-admins-columbus
```

---

## Pixel & Conversion Event Configuration

| Event | Type | Value | Trigger |
|---|---|---|---|
| `lead_form_submit` | Primary conversion | $200 | Form submission on /healthcare |
| `phone_call_click` | Primary conversion | $150 | Click on tracked phone number |
| `ViewContent` | Standard | — | Page view on /healthcare |
| `InitiateCheckout` | Proxy | $10 | Pricing page visit |

**Conversion API (CAPI) requirement:** Meta Pixel alone is insufficient for iOS signal recovery post-ATT. Deploy server-side Conversions API for `lead_form_submit` event. Required before Campaign G retargeting activates. Coordinate with Atlas (Analytics) and tech team for server-side event setup.

---

## Call Tracking Assignment

| Channel | Tracking Number | Pool | Routing |
|---|---|---|---|
| Meta (Campaign F) | [ASSIGN — CallRail pool] | Channel-level | Attribution to campaign + ad set level |
| Meta (Campaign G) | [ASSIGN — CallRail pool] | Channel-level | Attribution to retargeting + audience segment |

**Setup:** Deploy unique tracking numbers per channel on landing page. Meta call tracking number must be distinct from IQM display and Google Search numbers for clean attribution.

---

## Attribution Settings

| Field | Value |
|---|---|
| **Attribution Window** | 7-day click / 1-day view (Meta default) |
| **Upgrade to 7/7** | If client's audience is iOS-heavy (check analytics post-launch) |
| **Reporting** | Meta Ads Manager + GA4 UTM cross-reference |

---

## Activation Gate Checklist

Do NOT activate any Campaign F ad sets until ALL items are cleared:

- [ ] Client Meta Business Manager access granted
- [ ] Pixel installed and verified on spectarget.com/healthcare (Events Manager — test events firing)
- [ ] Conversions API configured for `lead_form_submit` (server-side)
- [ ] All three custom audiences built (`ST-HC1-Leads-Excl`, `ST-HC1-WebVisitors-30d`, `ST-HC1-PricingVisitors-30d`, `ST-HC1-ComplianceEngaged-30d`)
- [ ] Creative assets in `docs/creative/hc1-wave1/` — Carousel (4 cards × 2 sizes) + Single Image (2 sizes)
- [ ] HIPAA compliance checklist signed — @Target (see `docs/campaigns/hipaa-compliance-checklist-hc1-v1.md`)
- [ ] Landing page `spectarget.com/healthcare` confirmed live with HIPAA-compliant form
- [ ] UTM parameters verified routing to GA4 correctly
- [ ] Call tracking numbers assigned and confirmed live on landing page
- [ ] Test F-1 ad set (F-1 Practice Admins) confirmed on 50/50 even rotation

---

_Produced by Addy (Paid Ads Agent) for [SPE-45](/SPE/issues/SPE-45)_
_Feeds: Analytics (pixel + attribution), Test (A/B test F-1 + F-2 execution), Optix (performance data), Creative (asset delivery)_
