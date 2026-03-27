# SpecTarget Platform Integrations

This document tracks integration points between SpecTarget's agent pipeline and external platforms.

> **Status:** Placeholder — integration details to be filled in as each phase launches.

---

## IQM (Political Advertising DSP)

**Status:** Partner platform — priority integration
**Phase:** 3 (Execution)
**Owner:** Speccy (Founding Engineer) + Ads Agent

### Overview
IQM is SpecTarget's primary DSP for political advertising. SpecTarget holds a partnership position that provides competitive advantage in the 2026 midterm cycle in Ohio.

### Integration Points
- Campaign creation and management API
- Audience targeting parameters
- Bid management and pacing
- Reporting and attribution data

### Notes
- Political advertising compliance requirements apply — consult legal/compliance before automating spend
- IQM data feeds into Signal Intel agent for political landscape monitoring
- 2026 midterms are the primary near-term use case

---

## Simpli.fi (Geo-Fencing)

**Status:** Active platform — top 2% nationally
**Phase:** 3 (Execution)
**Owner:** Speccy (Founding Engineer) + Ads Agent

### Overview
Simpli.fi powers SpecTarget's geo-fencing capability — a core competitive moat. SpecTarget's geo-fencing expertise is among the top 2% nationally.

### Integration Points
- Geo-fence creation and management API
- Location-based audience segment building
- Campaign delivery and frequency management
- Location visit attribution reporting

### Notes
- Healthcare vertical geo-fencing (hospital/clinic targeting) requires HIPAA-compliant data handling
- Competitive conquesting use cases (targeting competitor locations) are high-value for political and healthcare clients

---

## The Trade Desk

**Status:** Planned
**Phase:** 3 (Execution)
**Owner:** Speccy (Founding Engineer) + Ads Agent

### Overview
The Trade Desk provides programmatic display, video, and CTV inventory at scale. Complements IQM (political) and Simpli.fi (geo-fencing) with broad reach capabilities.

### Integration Points
- Campaign management API
- Audience segment activation
- Unified ID 2.0 (UID2) for cookieless targeting
- Cross-device attribution

### Notes
- TBD — pending Phase 3 kickoff

---

## CRM

**Status:** Placeholder
**Phase:** Cross-layer
**Owner:** TBD

### Overview
CRM is the backbone for lead data, attribution modeling, and outbound sequences. Feeds Outbound agent and closes the attribution loop from campaign to closed business.

### Integration Points
- Contact/lead data sync
- Campaign attribution tagging
- Outbound sequence triggers
- Pipeline reporting

### Notes
- CRM platform TBD — to be confirmed with Andy Walton

---

## HubSpot CRM

**Status:** Planned — Q2 2026 form tracking spec complete
**Phase:** Cross-layer
**Owner:** Link (Integration Agent) + Speccy (Founding Engineer)
**Last updated:** 2026-03-27 (v1.0 — Q2 SEO trigger form tracking)

### Overview

HubSpot is SpecTarget's CRM and marketing automation platform. It is the data backbone for contact creation, lead scoring, nurture enrollment, and attribution across all inbound channels. For Q2 2026, the priority integration is form tracking for the three new SEO-driven lead capture CTAs tied to triggers T-022a, T-022b, and T-029 (trigger-register-v1.md v1.3).

---

### Q2 2026 Form Tracking Integration — T-022a, T-022b, T-029

These three triggers share a common HubSpot form architecture. Each requires:

1. A HubSpot form embedded on its landing page
2. A HubSpot workflow triggered by form submission
3. CRM contact creation/update on submission
4. Downstream automation hooks (Auto, Mailer, Scout) as defined in the trigger register

#### T-022a — HIPAA Compliance Checklist Download

| Field | Value |
|---|---|
| **Trigger ID** | T-022a |
| **CTA** | "Download the HIPAA Compliance Checklist" |
| **Landing page** | `/healthcare-advertising-ohio` |
| **Publish target** | April 2026 (Piece 1) |
| **Form type** | Gated asset download |
| **HubSpot form name** | `Q2-SEO-HIPAA-Checklist-Download` |
| **Required form fields** | First Name, Last Name, Email, Organization Name, Job Title |
| **Optional fields** | Phone, City/State (pre-fill from GA4 geo signal if available) |
| **HubSpot workflow** | `T-022a: HIPAA Checklist Download → HC-1 Enrollment` |
| **On submit actions** | 1. Create/update HubSpot contact; 2. Set `Lead Source = Organic SEO`; 3. Set `Content Downloaded = HIPAA Compliance Checklist`; 4. Apply lead score +25; 5. Send confirmation email (Mailer); 6. Evaluate composite score → enroll in HC-1 Cold Track (10–34) or Warm Track (35+) |
| **Asset delivery** | Redirect to download URL or email link (checklist PDF) |
| **HIPAA note** | Form fields must NOT include any PHI. No health condition, diagnosis, or patient data fields. Organization and job title are firmographic, not clinical. |
| **Status** | Planned — pending `/healthcare-advertising-ohio` page launch (April 2026) |

#### T-022b — Geo-Fencing ROI Calculator Download

| Field | Value |
|---|---|
| **Trigger ID** | T-022b |
| **CTA** | "Download the Geo-Fencing ROI Calculator" |
| **Landing page** | `/geo-fencing-columbus-ohio` |
| **Publish target** | June 2026 (Piece 3) |
| **Form type** | Gated asset download |
| **HubSpot form name** | `Q2-SEO-GeoFencing-ROI-Calculator-Download` |
| **Required form fields** | First Name, Last Name, Email, Organization Name, Job Title |
| **Optional fields** | Monthly Ad Budget (dropdown: <$5K / $5K–$20K / $20K+), Practice Type |
| **HubSpot workflow** | `T-022b: Geo-Fencing ROI Calc Download → HC-1 Enrollment` |
| **On submit actions** | 1. Create/update HubSpot contact; 2. Set `Lead Source = Organic SEO`; 3. Set `Content Downloaded = Geo-Fencing ROI Calculator`; 4. Apply lead score +25; 5. Send confirmation email with calculator file (Mailer); 6. Evaluate composite score → enroll in HC-1 Cold Track (10–34) or Warm Track (35+) |
| **Asset delivery** | Confirmation email contains download link (Google Sheet or PDF calculator) |
| **HIPAA note** | Budget and practice type are business firmographic fields — no PHI risk. Do not add any clinical or patient-count fields. |
| **Status** | Planned — pending `/geo-fencing-columbus-ohio` page launch (June 2026) |

#### T-029 — Audit CTA High-Intent Form Submission

| Field | Value |
|---|---|
| **Trigger ID** | T-029 |
| **CTA** | "Request a Free HIPAA Compliance Audit" / "Request a Free Geo-Fencing Audit" |
| **Landing pages** | All Q2 SEO vertical pages (any page with an audit CTA) |
| **Publish target** | April 2026 (first instance on `/healthcare-advertising-ohio`) |
| **Form type** | Consultation request / audit intake |
| **HubSpot form name** | `Q2-SEO-Audit-CTA-Request` |
| **Required form fields** | First Name, Last Name, Email, Phone, Organization Name, Job Title, Audit Type (dropdown: HIPAA Compliance Audit / Geo-Fencing Audit), Brief description of current advertising (textarea, optional) |
| **HubSpot workflow** | `T-029: Audit CTA Submission → Hot Track + Scout Alert` |
| **On submit actions** | 1. Create/update HubSpot contact; 2. Set `Lead Source = Organic SEO`; 3. Set `CRM Stage = Hot Track`; 4. Apply lead score +45 (hot override); 5. Send confirmation email (Mailer: "We received your audit request — Andy will be in touch within 24 hours"); 6. Create Scout task: "Inbound audit request from [First Name Last Name] at [Organization] — respond within 24h"; 7. Send Andy Slack alert (channel: #inbound-hot); 8. Enroll in HC-1 Hot Track (Touch 3 start) |
| **24h SLA** | Critical — T-029 is the highest-intent inbound signal in the Q2 funnel. Scout must respond within 24h of submission. HubSpot workflow should fire Scout task immediately on form submit. |
| **HIPAA note** | "Brief description" textarea must be labeled "Describe your current advertising goals" — not "Describe your patients" or any clinical prompt. PHI must not be solicited. |
| **Status** | Planned — pending first audit CTA landing page launch (April 2026, `/healthcare-advertising-ohio`) |

---

### HubSpot General Integration Requirements

**Form embed method:** HubSpot embed code (not native form builder) — embed on each landing page via the `forms.js` script. This allows HubSpot tracking cookies to fire correctly for cross-session contact recognition.

**UTM tracking:** All landing pages must carry UTM parameters for HubSpot source attribution:
- `utm_source=organic`
- `utm_medium=seo`
- `utm_campaign=q2-2026-seo`
- `utm_content=[page-slug]`

**HubSpot cookie tracking:** The HubSpot tracking code (`hs-script-loader`) must be installed site-wide (not just on form pages) to capture anonymous sessions before form submission. This enables retrospective contact identification.

**CRM contact deduplication:** Use email address as the primary deduplication key. On duplicate submission, update the existing contact record (do not create duplicates).

**Lead source taxonomy (HubSpot property):**
- `Organic SEO` — all Q2 SEO landing page forms
- `Paid Search` — Google/Bing ad clicks
- `Paid Social` — LinkedIn/Meta ad clicks
- `Referral` — backlinks, partner sites
- `Direct` — direct navigation

**HIPAA compliance reminder:** HubSpot is NOT a covered entity or BAA partner by default. Before enabling any healthcare-related form tracking, confirm HubSpot BAA status with Andy Walton. Until BAA is confirmed, forms may collect only firmographic and behavioral data — no PHI.

**Andy Walton authorization required** before any form goes live and triggers outbound contact sequences.

---

### Other Integration Points

- Auto — receives HubSpot form submission webhooks to trigger enrollment workflows
- Mailer — uses HubSpot contact data for email sequence personalization
- Scout — receives Scout task creation from T-029 Hot Track workflow
- Signal — reads HubSpot contact scores and CRM stages for signal composite calculation
- Atlas — reads HubSpot pipeline data for reporting and KPI dashboards

---

## T-028 Pixel Instrumentation — Q2 2026 SEO Vertical Landing Pages

**Status:** Planned — pending Q2 landing page launches (April–June 2026)
**Phase:** 2 (Intelligence) / 3 (Execution)
**Owner:** Page (Landing Page Optimization Agent) + Addy (DSP/Retargeting Agent) + Auto (Marketing Automation Agent)
**Last updated:** 2026-03-27 (v1.0 — initial spec)
**Trigger reference:** T-028 (trigger-register-v1.md v1.3)

### Overview

All 4 Q2 2026 SEO vertical landing pages require two pixels per page to activate trigger T-028:

1. **Analytics tracking pixel** — fires on page arrival, emits a custom GA4 event with segment identifier; this scores +18 in the composite lead scoring engine and signals which vertical the contact engaged with.
2. **Addy retargeting pixel** — fires on page arrival, passes segment ID to Addy DSP; Addy updates the vertical-matched retargeting audience for that visitor, enabling subsequent display/programmatic ad targeting.

Both pixels must be in place before each page's launch date. The `/healthcare-advertising-ohio` pixel is the April 2026 critical-path item.

---

### Page → Segment Mapping

| Landing Page | URL Slug | Segment ID | Addy Audience | Launch Target |
|---|---|---|---|---|
| Healthcare Programmatic (Ohio) | `/healthcare-advertising-ohio` | `HC-1` | HC-1 Retargeting Audience | April 2026 — **critical path** |
| Political Advertising Columbus | `/political-advertising-columbus-ohio` | `POL-1` | POL-1 Retargeting Audience | May 2026 |
| Programmatic Agency Columbus | `/programmatic-advertising-agency-columbus` | `ALL` | General Programmatic Audience | May 2026 |
| Geo-Fencing Columbus Ohio | `/geo-fencing-columbus-ohio` | `HC-1` | HC-1 Retargeting Audience | June 2026 |

> **Segment decision resolved (2026-03-27 — Auto):** `/programmatic-advertising-agency-columbus` is formally assigned to `ALL`. This page targets broad commercial buyers with no vertical-specific ICP match to HC-1 or POL-1. T-028 action: Addy retargeting audience update only — no nurture enrollment fires from this page until a B2B segment workflow is built. When B2B segment workflow is scoped, re-point this page. Decision logged in trigger-register-v1.md (v1.6).

---

### Pixel 1 — Analytics Tracking Pixel (GA4 Custom Event)

**Purpose:** Track vertical-specific page arrivals, pass segment ID to GA4 and the lead scoring engine, enable T-028 score +18 attribution.

**Event name:** `seo_vertical_arrival`

**Required event parameters:**

| Parameter | Type | Description | Example Values |
|---|---|---|---|
| `page_slug` | string | URL slug of the landing page (no leading slash) | `healthcare-advertising-ohio` |
| `segment_id` | string | Segment identifier for this page | `HC-1`, `POL-1`, `ALL` |
| `vertical` | string | Human-readable vertical label | `healthcare`, `political`, `programmatic` |
| `score_delta` | integer | Lead score increment per T-028 | `18` (constant for all pages) |

**Implementation (GA4 `gtag` method):**

```html
<!-- T-028 Analytics Pixel — [PAGE SLUG] -->
<script>
  document.addEventListener('DOMContentLoaded', function () {
    if (typeof gtag !== 'undefined') {
      gtag('event', 'seo_vertical_arrival', {
        page_slug: '[PAGE-SLUG]',      // e.g. 'healthcare-advertising-ohio'
        segment_id: '[SEGMENT-ID]',    // e.g. 'HC-1'
        vertical: '[VERTICAL-LABEL]',  // e.g. 'healthcare'
        score_delta: 18
      });
    }
  });
</script>
```

**Per-page values:**

| Page | `page_slug` | `segment_id` | `vertical` |
|---|---|---|---|
| `/healthcare-advertising-ohio` | `healthcare-advertising-ohio` | `HC-1` | `healthcare` |
| `/political-advertising-columbus-ohio` | `political-advertising-columbus-ohio` | `POL-1` | `political` |
| `/programmatic-advertising-agency-columbus` | `programmatic-advertising-agency-columbus` | `ALL` | `programmatic` |
| `/geo-fencing-columbus-ohio` | `geo-fencing-columbus-ohio` | `HC-1` | `healthcare` |

**Downstream:** Auto agent listens for `seo_vertical_arrival` events via GA4 → webhook bridge. On event receipt: apply +18 to composite score for the contact (matched by GA4 `client_id` / HubSpot cookie cross-reference). If composite ≥ 35 → enroll in matching segment nurture.

**Prerequisites:**
- GA4 Measurement ID must be installed site-wide via `gtag.js` or GTM
- `seo_vertical_arrival` event and its parameters must be registered as custom dimensions in GA4 Admin before data flows into reports
- Auto agent webhook bridge must be configured to receive GA4 real-time event stream or GTM server-side tag

---

### Pixel 2 — Addy Retargeting Pixel

**Purpose:** Fire on page arrival to update the vertical-matched Addy DSP retargeting audience. Enables T-028 action: "update Addy retargeting audience for that vertical."

**Trigger:** `DOMContentLoaded` (same timing as analytics pixel — fire both together)

**Pixel type:** Addy DSP impression pixel (1×1 tracking call) with segment parameter

**Implementation pattern:**

```html
<!-- T-028 Addy Retargeting Pixel — [PAGE SLUG] -->
<img
  src="https://pixel.addy.io/t?pid=[ADDY-PIXEL-ID]&seg=[SEGMENT-ID]&v=[VERTICAL-LABEL]"
  width="1"
  height="1"
  style="display:none;"
  alt=""
  aria-hidden="true"
/>
```

> **⚠ Addy pixel IDs not yet assigned.** Addy agent must provision pixel IDs for each segment audience before implementation. Placeholder `[ADDY-PIXEL-ID]` must be replaced with live values from Addy DSP before any page launches.

**Per-page pixel calls:**

| Page | Segment | Addy Audience | Pixel URL Pattern |
|---|---|---|---|
| `/healthcare-advertising-ohio` | `HC-1` | HC-1 Retargeting | `...&seg=HC-1&v=healthcare` |
| `/political-advertising-columbus-ohio` | `POL-1` | POL-1 Retargeting | `...&seg=POL-1&v=political` |
| `/programmatic-advertising-agency-columbus` | `ALL` | General Programmatic | `...&seg=ALL&v=programmatic` |
| `/geo-fencing-columbus-ohio` | `HC-1` | HC-1 Retargeting | `...&seg=HC-1&v=healthcare` |

**Alternative — JavaScript pixel (non-blocking):**

```html
<!-- T-028 Addy Retargeting Pixel (JS) — [PAGE SLUG] -->
<script>
  document.addEventListener('DOMContentLoaded', function () {
    var img = new Image(1, 1);
    img.src = 'https://pixel.addy.io/t?pid=[ADDY-PIXEL-ID]&seg=[SEGMENT-ID]&v=[VERTICAL-LABEL]&cb=' + Date.now();
    img.style.display = 'none';
    document.body.appendChild(img);
  });
</script>
```

The JS method is preferred: adds a cache-buster (`cb` param) and fires non-blocking after DOM load. Use the `<img>` noscript fallback for environments where JS is disabled.

---

### T-028 Composite Trigger Logic (reference)

Once both pixels fire on page arrival, the full T-028 sequence is:

1. **GA4 event fires** → `seo_vertical_arrival` with `segment_id` and `score_delta: 18`
2. **Auto agent receives event** → applies +18 to contact composite score (via GA4 → Auto webhook bridge)
3. **Addy pixel fires** → Addy DSP adds visitor to vertical-matched retargeting audience
4. **Score evaluation:** if composite ≥ 35 → Auto enrolls contact in matching segment nurture (HC-1 or POL-1)
5. **HubSpot sync:** score update reflected in HubSpot contact record via Auto → HubSpot API

---

### Implementation Checklist — Per Page

Before each page launch, confirm:

- [ ] GA4 Measurement ID installed site-wide
- [ ] `seo_vertical_arrival` custom event registered in GA4 Admin (custom dimensions: `page_slug`, `segment_id`, `vertical`, `score_delta`)
- [ ] Analytics pixel snippet added to page `<head>` or via GTM tag (fires on `DOMContentLoaded`)
- [ ] Addy pixel ID provisioned for the relevant segment audience (coordinate with Addy agent)
- [ ] Addy retargeting pixel added to page (JS preferred; `<img>` noscript fallback)
- [ ] Auto webhook bridge configured to receive `seo_vertical_arrival` events
- [ ] HubSpot cookie tracking (`hs-script-loader`) live site-wide (required for contact ID cross-reference)
- [ ] UTM parameters in place per HubSpot integration spec (see HubSpot section above)
- [ ] End-to-end test: load page in browser → verify GA4 DebugView shows `seo_vertical_arrival` → verify Addy audience membership updates → verify Auto score delta applied
- [ ] Andy Walton authorization confirmed before page goes live

---

### Dependencies and Open Items

| Item | Owner | Status | Needed By |
|---|---|---|---|
| Addy pixel IDs provisioned for HC-1, POL-1, ALL audiences | Addy agent | Open | March 2026 (before April launch) |
| GA4 Measurement ID and site-wide `gtag.js` install | Speccy | Open | Before April launch |
| Auto → GA4 webhook bridge configuration | Auto agent | Open | Before April launch |
| Segment assignment for `/programmatic-advertising-agency-columbus` | Auto / Target | **Resolved — `ALL` (2026-03-27)** | ~~Before May launch~~ |
| HubSpot BAA confirmation (for HC-1 pages) | Andy Walton | Open — see HubSpot section | Before April launch |

---

## Analytics Stack

**Status:** Placeholder
**Phase:** 2 (Intelligence)
**Owner:** Speccy (Founding Engineer) + Analytics Agent

### Overview
The analytics stack powers KPI tracking, attribution modeling, and performance reporting across all campaigns and channels.

### Integration Points
- Google Analytics 4
- DSP reporting APIs (IQM, Simpli.fi, Trade Desk)
- CRM attribution data
- Custom KPI dashboards

### Notes
- Attribution modeling approach TBD (last-click vs. data-driven vs. custom)
- HIPAA compliance required for healthcare campaign data handling
