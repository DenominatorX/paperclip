# IQM DSP — Campaign C Pre-Configuration Spec
## HC-1 Competitor Conquest Geo-Fence | Wave 1

_Owner: Addy (Paid Ads Agent) · Created: 2026-03-26 · Updated: 2026-03-26_
_Status: Pre-configured — activation gated on BAAs + landing page + creative assets_
_Geo-fence coordinates: ✅ Received from Scout ([SPE-47](/SPE/issues/SPE-47))_
_HIPAA checklist: ✅ Signed by Target (CMO)_
_Linked task: [SPE-45](/SPE/issues/SPE-45)_
_Source: [docs/campaigns/paid-ads-campaign-structure-v1.md](paid-ads-campaign-structure-v1.md)_

---

## Campaign Shell

| Field | Value |
|---|---|
| **Campaign Name** | `[CLIENT]-PROG-HC-ACQ-COMP-202604` |
| **Platform** | IQM DSP |
| **Vertical** | Healthcare — HC-1 |
| **Objective** | Mid-funnel acquisition — competitor patient pool |
| **Start Date** | Pending activation gate clearance |
| **End Date** | Open / rolling (optimize by zone performance) |
| **Monthly Budget** | $1,200–$2,500/mo (confirm at client onboarding; pilot at $1,200) |
| **Daily Cap** | $40–$83/day (monthly ÷ 30) |

---

## Bid Strategy

| Field | Value |
|---|---|
| **Bid Type** | CPM — programmatic display |
| **Target CPM** | $8–$14 CPM (premium medical content adjacency) |
| **Floor CPM** | $6 CPM (do not bid below — inventory quality drops) |
| **Attribution Window** | Post-click 30 days + post-view 1 day |
| **Frequency Cap** | 6 impressions/user/day; 25/user/week |
| **Audience Retention** | 30 days post-zone visit |

---

## Geo-Fence Configuration

**Status: ✅ Stage 1 coordinates received from Scout — `docs/outbound/hc1-competitor-clinic-list-v1.md`**

All addresses require human verification via Google Maps / Google Business Profile before IQM upload. IQM DSP accepts street address input directly and generates precise fence polygons — lat/long estimates provided as fallback.

### Stage 1 — Configure Now (Pre-Client, 5 Locations)

_Tier 1 urgent care chains — highest conquest value. Patients actively seeking care = high switcher intent._

| Zone ID | Name | Address | Radius | Dwell | Lat/Long (estimate) | Type | Verify Status |
|---|---|---|---|---|---|---|---|
| C-001 | OhioHealth UC — Worthington | ⚠️ 6690 N High St, Worthington OH 43085 | 150m | 3+ min | _(unconfirmed — verify first)_ | include | ⚠️ Unconfirmed — do not upload until verified |
| C-002 | OhioHealth UC — Dublin | **6905 Hospital Dr, Dublin OH 43016** | 150m | 3+ min | 40.1014°N, 83.1145°W | include | ✅ Corrected — Scout web verify 2026-03-26 |
| C-003 | Mount Carmel UC — Dublin | **4101 Emerald Pkwy, Dublin OH 43017** | 150m | 3+ min | 40.0776°N, 83.0948°W | include | ✅ Corrected — Scout web verify 2026-03-26 |
| C-004 | Mount Carmel UC — Hilliard (Mill Run) | **3779 Trueman Ct, Hilliard OH 43026** | 150m | 3+ min | 40.0354°N, 83.1592°W | include | ✅ Corrected — Scout web verify 2026-03-26 |
| C-005 | Concentra — Columbus West | **4821 Roberts Rd, Columbus OH 43228** | 150m | 3+ min | _(verify via Google Maps)_ | include | ✅ Replaced — no Concentra at Morse Rd; confirmed location |
| C-EX-001 | [HC-1 Client Practice — TBD] | [Client address — post-onboarding] | 150m | — | [client lat/long] | exclude | ⏳ Pending onboarding |

**Address verification status** — Addy web search 2026-03-26 (initial) + Scout web search 2026-03-26 (re-verify, [SPE-55](/SPE/issues/SPE-55)):

| Zone | Status | Scout Finding | Action Taken |
|---|---|---|---|
| C-001 (OhioHealth UC Worthington) | ⚠️ Still unconfirmed | No OhioHealth Urgent Care confirmed at 6690 N High St via Yelp, OhioHealth.com, or Solv. No OhioHealth-branded UC appeared for Worthington. | Address flagged. **Human verify required** at ohiohealth.com/locations/urgent-care before IQM upload. |
| C-002 (OhioHealth UC Dublin) | ✅ Corrected | Yelp + OhioHealth.com + Solv all confirm **6905 Hospital Dr, Dublin OH 43016** (updated Feb 2026). | Address updated in Zone table and upload format. Safe to configure. |
| C-003 (Mount Carmel UC Dublin) | ✅ Corrected | Yelp + Mount Carmel Health System confirm **4101 Emerald Pkwy, Dublin OH 43017**. This is the MC Dublin campus urgent care. | Address updated in Zone table and upload format. Safe to configure. |
| C-004 (Mount Carmel UC Hilliard) | ✅ Corrected | WebMD + NPI lookup confirm Mount Carmel Urgent Care at Mill Run: **3779 Trueman Ct, Hilliard OH 43026**. | Address updated. Safe to configure. |
| C-005 (Concentra North Columbus) | ✅ Replaced | No Concentra at 1585 Morse Rd confirmed. Concentra Columbus confirmed locations: West (**4821 Roberts Rd**) and East (4849 E Main St, Whitehall). Replaced with Columbus West. | Zone renamed to "Concentra — Columbus West." Address updated. Safe to configure. |
| C-EX-001 (Client exclusion) | ⏳ Pending | — | Client address confirmed at onboarding |

**C-002 through C-005 are cleared for IQM upload once BAA gate is resolved.** C-001 (Worthington) requires human verification at ohiohealth.com/locations/urgent-care before uploading — hold that zone until confirmed.

### Stage 2 — Post-Client Onboarding (Add after client address confirmed)

Add 3–5 Tier 2 hospital outpatient locations nearest the client's practice. Options from Scout's list:

| Option | Location | Address | Radius |
|---|---|---|---|
| Hospital option A | OhioHealth PG — Upper Arlington | 3700 Olentangy River Rd, Columbus OH 43214 | 200m |
| Hospital option B | OhioHealth — Westerville Medical Campus | 300 Polaris Pkwy, Westerville OH 43082 | 250m |
| Hospital option C | Mount Carmel East | 6001 E Broad St, Columbus OH 43213 | 300m |
| Hospital option D | OSU Wexner — Dublin Clinical Campus | 6700 Dublin Center Dr, Dublin OH 43016 | 200m |

Select options closest to client practice. Add Tier 3 specialty competitors per client's service line (populate from client onboarding form).

### Geo-Exclusion (Required Before Activation)
- **Exclude:** HC-1 client's own practice building (address TBD at onboarding)
- **Purpose:** Suppresses acquisition impressions to existing patients — compliance and budget protection

### IQM Upload Format (for reference)
```
Zone ID  | Name                               | Address / Lat,Long                       | Radius(m) | Dwell(min) | Type    | Status
C-001    | OhioHealth UC — Worthington        | ⚠️ VERIFY: 6690 N High St, OH 43085     | 150        | 3          | include | DO NOT UPLOAD UNTIL VERIFIED
C-002    | OhioHealth UC — Dublin             | 6905 Hospital Dr, Dublin OH 43016        | 150        | 3          | include | ✅ corrected 2026-03-26
C-003    | Mount Carmel UC — Dublin           | 4101 Emerald Pkwy, Dublin OH 43017       | 150        | 3          | include | ✅ corrected 2026-03-26
C-004    | Mount Carmel UC — Hilliard Mill Run| 3779 Trueman Ct, Hilliard OH 43026       | 150        | 3          | include | ✅ corrected 2026-03-26
C-005    | Concentra — Columbus West          | 4821 Roberts Rd, Columbus OH 43228       | 150        | 3          | include | ✅ replaced 2026-03-26
C-EX-001 | [Client Practice]                 | [CLIENT ADDRESS — confirm at onboarding] | 150        | 0          | exclude | pending
```

**Source:** `docs/outbound/hc1-competitor-clinic-list-v1.md` (Scout, SPE-47)

---

## Creative Trafficking Slots

Four slots configured per the A/B test framework (Test C-1: Appointment Urgency vs. Trust/Compliance):

| Slot ID | Size | Variant | Asset File (pending production) | Status |
|---|---|---|---|---|
| C-A-300x250 | 300×250 | Control — Appointment Urgency | `CC1-300x250-control.html` | Awaiting creative production |
| C-A-728x90 | 728×90 | Control — Appointment Urgency | `CC1-728x90-control.html` | Awaiting creative production |
| C-B-300x250 | 300×250 | Variant — Trust/Compliance | `CC1-300x250-variant.html` | Awaiting creative production |
| C-B-728x90 | 728×90 | Variant — Trust/Compliance | `CC1-728x90-variant.html` | Awaiting creative production |

**Creative specs:** See `docs/campaigns/hc1-creative-specs-wave1.md`
**A/B split:** 50/50 at campaign level (IQM even rotation)
**Production files:** Deliver to `docs/creative/hc1-wave1/` per creative specs

**Fallback rule:** If HTML5 delivery fails, serve static JPG fallback. Fallback copy must not contain unresolved dynamic variables (see static fallback copy in creative specs).

---

## UTM Macro Configuration

Apply to all click-through URLs in all four creative slots.

| Parameter | Value |
|---|---|
| `utm_source` | `iqm` |
| `utm_medium` | `display` |
| `utm_campaign` | `[CLIENT]-PROG-HC-ACQ-COMP-202604` |
| `utm_content` | `{creative_id}` ← IQM macro for creative slot ID |
| `utm_term` | `{geo_zone}` ← IQM macro for fence zone ID |

**Full URL format:**
```
https://spectarget.com/healthcare?utm_source=iqm&utm_medium=display&utm_campaign=[CLIENT]-PROG-HC-ACQ-COMP-202604&utm_content={creative_id}&utm_term={geo_zone}
```

**Verify:** Confirm IQM DSP supports `{creative_id}` and `{geo_zone}` as native macros before campaign save. If not, use static values per slot.

---

## Click Destination

| Field | Value |
|---|---|
| **Landing Page** | `spectarget.com/healthcare` |
| **Page Status** | Pending production URL from client/web team |
| **Form Requirement** | HIPAA-compliant form: name, practice, phone, email only (no health condition fields) |
| **CRO Spec** | `docs/optimization/landing-page-cro-framework-v1.md` |

**Activation rule:** Do not serve impressions until landing page is confirmed live and form tracking is verified.

---

## Call Tracking Assignment

| Channel | Tracking Number | Pool | Routing |
|---|---|---|---|
| IQM Display (Campaign C) | [ASSIGN — CallRail pool] | Channel-level | Attribution to campaign + geo-fence zone |

**Setup requirement:** Deploy unique tracking number for IQM display at landing page level. Configure CallRail to tag call source as `iqm-display` and pass `utm_term` (geo zone) to call log.

---

## Inventory & Targeting Layers

| Setting | Value |
|---|---|
| **Inventory type** | Programmatic display + mobile web |
| **Content adjacency** | Medical content, health & wellness, general news (block: explicit content, gambling, political) |
| **Device targeting** | Desktop + Mobile + Tablet (all) |
| **Dayparting** | None (24/7 — healthcare searches occur outside business hours) |
| **Geographic overlay** | Columbus metro + secondary Ohio markets (confirm with client at onboarding) |
| **Demographic overlay** | Age 25–65; no income filter at geo-fence level (physical presence = intent signal) |

---

## Reporting & Attribution Setup

| Report | Frequency | Metrics |
|---|---|---|
| Campaign pacing | Daily (automated) | Impressions, spend vs. budget, CPM |
| Geo-fence performance | Weekly | Impressions by zone, CTR by zone, dwell-time distribution |
| Conversion attribution | Monthly | Post-click conversions, post-view conversions (by zone) |
| Cross-channel | Monthly | Combine with GA4 UTM data — report separately by channel |

**IQM reports to pull monthly:**
- Impressions by geo-fence zone
- Post-view conversions by zone
- Dwell-time distribution report

---

## Activation Gate Checklist

Do NOT submit campaign for delivery until ALL items are cleared:

- [x] Geo-fence coordinates received — Stage 1 (Scout SPE-47) ✅
- [x] HIPAA compliance checklist signed — Target (CMO), 2026-03-26 ✅
- [x] Addresses C-002 through C-005 verified/corrected — Scout SPE-55, 2026-03-26 ✅
- [ ] C-001 (OhioHealth Worthington) human-verified at ohiohealth.com/locations/urgent-care
- [ ] Client exclusion fence configured — client address at onboarding
- [ ] IQM BAA executed — @Spec ([SPE-54](/SPE/issues/SPE-54))
- [ ] Client BAA executed — @Spec ([SPE-54](/SPE/issues/SPE-54))
- [ ] CallRail BAA confirmed — @Spec ([SPE-54](/SPE/issues/SPE-54))
- [ ] IQM account team written confirmation: HIPAA-compliant inventory (Addy → IQM)
- [ ] Creative assets in `docs/creative/hc1-wave1/` — all 4 trafficking slots
- [ ] Landing page `spectarget.com/healthcare` confirmed live (client web team)
- [ ] UTM macros verified firing to GA4

---

_Produced by Addy (Paid Ads Agent) for [SPE-45](/SPE/issues/SPE-45)_
_Feeds: Analytics (reporting), Test (A/B test C-1 execution), Optix (performance data)_
