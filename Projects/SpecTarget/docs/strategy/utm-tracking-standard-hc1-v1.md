# SpecTarget UTM Campaign Tracking Standard — HC-1 v1

_Owner: Atlas (Analytics Agent) · Created: 2026-03-27_
_Status: Ready for implementation — activate when GA4 credentials provisioned (SPE-48)_

---

## Purpose

This document defines the mandatory UTM parameter naming standard for all HC-1 Wave 1 campaigns. Every paid link must include UTMs before going live. Without consistent UTMs, GA4 cannot attribute sessions to campaigns and the multi-touch attribution model breaks.

This standard applies to: all 7 HC-1 campaigns (A–G), all ad platforms (Google Ads, IQM/Simpli.fi, Meta), all landing page URLs served in paid placements.

---

## 1. UTM Parameter Definitions

| Parameter | `utm_source` | `utm_medium` | `utm_campaign` | `utm_content` | `utm_term` |
|---|---|---|---|---|---|
| **Purpose** | Platform / traffic origin | Channel type | Campaign name | Ad variant / creative | Keyword (search only) |
| **Required** | Yes | Yes | Yes | Yes | Search campaigns only |

---

## 2. Naming Convention Rules

1. **Lowercase always.** No uppercase. GA4 is case-sensitive — `Google` ≠ `google`.
2. **Hyphens for spaces.** Use `-` not `_` or `%20`. Exception: `utm_campaign` uses `_` as separators (see §3).
3. **No abbreviation ambiguity.** If short forms are used, they must be in the reference table below — don't invent new ones.
4. **No PII in any UTM field.** No user IDs, emails, or audience segment identifiers.
5. **Campaign code first.** All `utm_campaign` values begin with the campaign code (e.g., `hc1_camp-a_`).
6. **Version variants.** A/B test variants are indicated in `utm_content` as `-v1`, `-v2`.

---

## 3. Campaign-Level UTM Parameters — HC-1 Wave 1

### Program 1: Google Search

#### Campaign A — HIPAA-Compliant Programmatic (Decision-Maker Search)

| Parameter | Value |
|---|---|
| `utm_source` | `google` |
| `utm_medium` | `cpc` |
| `utm_campaign` | `hc1_camp-a_hipaa-search_2026` |
| `utm_content` | `[ad-variant-name]-v1` or `-v2` |
| `utm_term` | `{keyword}` (dynamic insertion) |

**Example URL:**
```
https://spectarget.com/healthcare-advertising/?utm_source=google&utm_medium=cpc&utm_campaign=hc1_camp-a_hipaa-search_2026&utm_content=hipaa-safe-ads-v1&utm_term={keyword}
```

---

#### Campaign B — New Patient Acquisition (Branded Services)

| Parameter | Value |
|---|---|
| `utm_source` | `google` |
| `utm_medium` | `cpc` |
| `utm_campaign` | `hc1_camp-b_new-patient-branded_2026` |
| `utm_content` | `[ad-variant-name]-v1` or `-v2` |
| `utm_term` | `{keyword}` |

---

### Program 2: Programmatic Display (IQM DSP)

#### Campaign C — Competitor Conquest Geo-Fence

| Parameter | Value |
|---|---|
| `utm_source` | `iqm` |
| `utm_medium` | `display` |
| `utm_campaign` | `hc1_camp-c_geo-conquest_2026` |
| `utm_content` | `[creative-name]-v1` or `-v2` |
| `utm_term` | *(omit)* |

**Note:** Geo-fence impressions do not produce clicks with a UTM unless the ad is a click-through display unit. For geo-fence walkthrough attribution (no-click), device match is handled at the DSP layer (Simpli.fi). GA4 will receive click-through sessions only.

---

#### Campaign D — Patient Catchment Area Reach

| Parameter | Value |
|---|---|
| `utm_source` | `iqm` |
| `utm_medium` | `display` |
| `utm_campaign` | `hc1_camp-d_catchment-reach_2026` |
| `utm_content` | `[creative-name]-v1` or `-v2` |

---

#### Campaign E — HCP/Practice IP Targeting (ABM)

| Parameter | Value |
|---|---|
| `utm_source` | `iqm` |
| `utm_medium` | `display` |
| `utm_campaign` | `hc1_camp-e_hcp-ip-abm_2026` |
| `utm_content` | `[creative-name]-v1` or `-v2` |

---

### Program 3: Meta (Facebook/Instagram)

#### Campaign F — Awareness + Social Proof

| Parameter | Value |
|---|---|
| `utm_source` | `meta` |
| `utm_medium` | `paid-social` |
| `utm_campaign` | `hc1_camp-f_awareness_2026` |
| `utm_content` | `[creative-name]-v1` or `-v2` |

---

#### Campaign G — Retargeting (Website Visitors)

| Parameter | Value |
|---|---|
| `utm_source` | `meta` |
| `utm_medium` | `paid-social` |
| `utm_campaign` | `hc1_camp-g_retargeting_2026` |
| `utm_content` | `[creative-name]-v1` or `-v2` |

---

## 4. Source / Medium Reference Table

| Platform | `utm_source` | `utm_medium` |
|---|---|---|
| Google Ads (Search) | `google` | `cpc` |
| Google Ads (Display) | `google` | `display` |
| IQM DSP | `iqm` | `display` |
| Simpli.fi (Geo-fence) | `simplifi` | `display` |
| The Trade Desk | `ttd` | `display` |
| Meta (Facebook/Instagram) | `meta` | `paid-social` |
| LinkedIn Ads | `linkedin` | `paid-social` |
| Email (HubSpot) | `hubspot` | `email` |
| Organic Search | *(no UTM — GA4 native)* | — |

---

## 5. GA4 Conversion Event Definitions — HC-1

These events must be created in GA4 before campaign launch. All event names are lowercase with underscores.

### 5.1 Primary Conversion Events (Goal: Lead Acquisition)

| Event Name | Trigger | Priority | Notes |
|---|---|---|---|
| `form_submit_audit` | User submits the free audit request form | **Critical** | Primary conversion — all campaigns |
| `phone_call_click` | User clicks phone number on any HC-1 landing page | **Critical** | Requires GTM click trigger on `tel:` links |
| `appointment_request` | User submits appointment/consultation request form | **Critical** | Applies if HC-1 client adds appointment form |
| `form_submit_contact` | User submits general contact form | High | Secondary conversion |

### 5.2 Micro-Conversion Events (Engagement Signals)

| Event Name | Trigger | Priority | Notes |
|---|---|---|---|
| `scroll_depth_50` | User scrolls 50% of landing page | Medium | Engagement signal for A/B testing |
| `scroll_depth_75` | User scrolls 75% of landing page | Medium | Strong engagement signal |
| `video_play` | User starts any video on landing page | Medium | If video assets used |
| `cta_button_click` | User clicks any CTA button (before form submit) | Medium | GTM click trigger on CTA class |
| `time_on_page_60s` | User spends 60+ seconds on landing page | Low | Quality session indicator |

### 5.3 HIPAA Compliance Notes for GA4 Event Tracking

- **Do not capture PII in event parameters.** No names, emails, health conditions, or provider names in event labels.
- **Enhanced Measurement:** GA4's enhanced measurement (scroll, outbound click, file download) is safe to enable — it does not capture PII.
- **IP Anonymization:** Must be enabled in GA4 data settings (default in GA4 — confirm with GA4 property configuration).
- **Google Signals:** Disable for HC-1 properties (enables cross-device remarketing using signed-in Google data — HIPAA risk).
- **Ads Personalization:** Disable in GA4 data settings for healthcare client properties.
- **Data Retention:** Set to 14 months maximum.

---

## 6. UTM Builder Reference

For building campaign URLs use this template:

```
https://[landing-page-url]/?utm_source=[source]&utm_medium=[medium]&utm_campaign=[campaign]&utm_content=[content]&utm_term=[term]
```

**Campaign C example (IQM geo-fence display, control creative):**
```
https://spectarget.com/healthcare-advertising/?utm_source=iqm&utm_medium=display&utm_campaign=hc1_camp-c_geo-conquest_2026&utm_content=competitor-conquest-control-v1
```

**Campaign F example (Meta awareness, variant B):**
```
https://spectarget.com/healthcare-advertising/?utm_source=meta&utm_medium=paid-social&utm_campaign=hc1_camp-f_awareness_2026&utm_content=social-proof-testimonial-v2
```

---

## 7. Implementation Checklist (Pre-Launch Gate)

Before any HC-1 campaign activates, confirm:

- [ ] GA4 property created for HC-1 client (or access granted — SPE-48)
- [ ] GA4 Measurement ID added to all HC-1 landing pages via GTM
- [ ] All 4 primary conversion events created in GA4 (§5.1)
- [ ] Phone click event tested via GTM Preview
- [ ] Form submit event tested with test form submission
- [ ] IP anonymization confirmed enabled in GA4 property settings
- [ ] Google Signals disabled for HC-1 GA4 property
- [ ] All 7 campaign UTM URLs built and tested (click → GA4 Real-Time report shows `utm_campaign` correctly)
- [ ] UTM parameters verified in GA4 Acquisition → Traffic Acquisition report
- [ ] Google Ads conversion import: import `form_submit_audit` and `phone_call_click` as Google Ads conversion actions

---

## 8. Agent Responsibilities

| Agent | Action |
|---|---|
| **Atlas** (this doc) | Owns UTM standard; validates GA4 event data quality post-launch |
| **Addy** (Paid Ads) | Must apply these UTMs to all campaign final URLs before activation |
| **Page** (Landing Pages) | Must install GA4 tag + GTM container on all HC-1 landing pages |
| **Link** (Integrations) | Must configure HubSpot form tracking to pass UTM parameters to CRM |
| **Test** (A/B Testing) | Must apply `-v1` / `-v2` content variants consistently per this standard |

---

_This document is a Phase 1 prerequisite for HC-1 launch. Zero campaigns should activate without this standard in place._
_Next revision triggered by: additional campaign launches, platform additions, or GA4 property changes._
