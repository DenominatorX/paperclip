# HC-1 Competitor Clinic Geo-Fence List — Columbus, OH Metro — v1

_Owner: Scout (Outbound / Prospecting Agent) · Produced: 2026-03-26 · Updated: 2026-03-26_
_Status: v2 — addresses corrected/verified via web search; C-001 remains unconfirmed — human verify required_
_Source task: [SPE-47](/SPE/issues/SPE-47) · Triggered by: [SPE-37](/SPE/issues/SPE-37) comment (Addy)_
_Feeds: Addy (IQM Campaign C geo-fence config), Client Onboarding_

---

## Purpose

Campaign C (IQM Competitor Conquest Geo-Fence) requires a list of 3–5 competitor clinic locations minimum before Addy can configure geo-fence targeting in the IQM DSP. This document provides an initial research-based list organized by priority tier and competitor category.

**Usage note:** Before loading addresses into IQM, Addy or client onboarding should verify physical addresses via Google Maps / Google Business Profile. Lat/long coordinates provided are approximate centroid estimates — IQM DSP can accept address input directly and generate precise fence polygons.

---

## Geo-Fence Configuration Parameters (Reference)

From `docs/campaigns/paid-ads-campaign-structure-v1.md`:

| Fence Target | Radius | Dwell Requirement | Audience Pool |
|---|---|---|---|
| Primary competitor clinic | 100–300m building perimeter | 5+ minutes | Competitor patient visitors |
| Urgent care chains (national) | 150m per location | 3+ minutes | Switcher-likely patients |
| Hospital outpatient clinics | Building + parking | 5+ minutes | High-competition patient pool |

**Audience retention:** 30 days post-visit
**Frequency cap:** 6 impressions/user/day; 25/week
**Exclusion:** Fence the _client's own_ building to suppress wasted impressions

---

## Tier 1 — Urgent Care Chains (Highest Conquest Value)

_Rationale: Patients visiting urgent care chains are actively seeking care — high switcher intent. Best for near-term patient acquisition conquest._

### OhioHealth Urgent Care (Chain — Multiple Columbus Locations)

OhioHealth is the dominant urgent care brand in Columbus. High patient volume = high conquest opportunity. Target 2–3 locations closest to the HC-1 client's catchment area.

| Location | Address | Fence Radius | Notes |
|---|---|---|---|
| Clintonville | 3460 Olentangy River Rd, Columbus OH 43214 | 150m | High-traffic corridor; near OSU campus |
| Worthington | ⚠️ UNCONFIRMED — 6690 N High St, Worthington OH 43085 | 150m | Suburban affluent; strong HC-1 ICP match — verify via ohiohealth.com/locations/urgent-care |
| Dublin | 6905 Hospital Dr, Dublin OH 43016 | 150m | High-income suburb; premium patient profile — corrected from 6501 Perimeter Dr |
| Westerville | 771 S State St, Westerville OH 43081 | 150m | Growing suburb; dense independent practice competition |
| Grove City | 3936 Orders Rd, Grove City OH 43123 | 150m | Southwest Columbus; family-oriented catchment |

**Lat/Long estimates (verify before use):**
- Clintonville: 40.0185° N, 83.0146° W
- Worthington: ⚠️ unconfirmed — verify address first
- Dublin: 40.1014° N, 83.1145° W _(updated for 6905 Hospital Dr)_
- Westerville: 40.0987° N, 82.9296° W
- Grove City: 39.8681° N, 83.0635° W

---

### Mount Carmel Urgent Care (Chain — Multiple Columbus Locations)

Second major urgent care system in Columbus. Hospital-affiliated but operates standalone urgent care sites.

| Location | Address | Fence Radius | Notes |
|---|---|---|---|
| Westerville | 775 Dempsey Rd, Westerville OH 43081 | 150m | Adjacent to Mount Carmel St. Ann's campus |
| Grove City | 4990 Stringtown Rd, Grove City OH 43123 | 150m | Southwest corridor; family-focused |
| Hilliard (Mill Run) | 3779 Trueman Ct, Hilliard OH 43026 | 150m | West Columbus growth corridor — corrected from 4625 Rome Hilliard Rd |
| Dublin | 4101 Emerald Pkwy, Dublin OH 43017 | 150m | Mount Carmel Dublin campus — corrected from 7355 Sawmill Rd |

**Lat/Long estimates (verify before use):**
- Westerville: 40.1038° N, 82.9010° W
- Grove City: 39.8658° N, 83.0502° W
- Hilliard: 40.0354° N, 83.1592° W
- Dublin: 40.0776° N, 83.0948° W

---

### Concentra Urgent Care (National chain — Columbus locations)

Concentra is occupational health-focused but sees high general urgent care volume. Good conquest target for primary care / internal medicine practices.

| Location | Address | Fence Radius | Notes |
|---|---|---|---|
| Columbus East (Whitehall) | 4849 E Main St, Whitehall OH 43213 | 150m | East Columbus corridor; working-class catchment |
| Columbus West | 4821 Roberts Rd, Columbus OH 43228 | 150m | West Columbus; confirmed Concentra location — 1585 Morse Rd was unconfirmed and removed |

---

## Tier 2 — Hospital Outpatient / Primary Care Networks

_Rationale: Hospital system outpatient clinics attract established patients — longer relationship but conquest opportunity exists when wait times are high or patients experience impersonal care. Fence radius should extend to parking lots._

### OhioHealth Primary Care / Physician Group

OhioHealth operates primary care offices throughout the metro under the OhioHealth Physician Group banner. These represent the largest competitive volume threat to independent practices.

| Location | Address | Fence Radius | Notes |
|---|---|---|---|
| Upper Arlington / Henderson | 3700 Olentangy River Rd, Columbus OH 43214 | 200m | High-income corridor; premium demo |
| Westerville Medical Campus | 300 Polaris Pkwy, Westerville OH 43082 | 250m | Large multi-specialty campus; include parking |
| Dublin Methodist Campus | 7500 Hospital Dr, Dublin OH 43016 | 300m | Hospital campus — use full lot perimeter |
| Grant Medical Center area | 111 S Grant Ave, Columbus OH 43215 | 200m | Downtown Columbus; urban professional patient pool |

---

### Mount Carmel Health System — Outpatient

| Location | Address | Fence Radius | Notes |
|---|---|---|---|
| Mount Carmel East | 6001 E Broad St, Columbus OH 43213 | 300m | Major hospital campus; large patient volume |
| Mount Carmel West | 793 W State St, Columbus OH 43222 | 300m | West side hospital; underserved market |
| Mount Carmel Grove City | 1430 Grove City Rd, Grove City OH 43123 | 250m | Community hospital; suburban family demo |
| Mount Carmel St. Ann's | 500 S Cleveland Ave, Westerville OH 43081 | 300m | Westerville anchor hospital |

---

### Ohio State Wexner Medical Center — Outpatient Clinics

OSU's brand and reputation creates a "prestige default" among Columbus patients. Independent practices that compete on personal attention + same-day access can effectively conquest from OSU outpatient volume.

| Location | Address | Fence Radius | Notes |
|---|---|---|---|
| Main Campus Area | 370 W 9th Ave, Columbus OH 43210 | 200m | Dense campus; use building-level fence |
| Dublin Clinical Campus | 6700 Dublin Center Dr, Dublin OH 43016 | 200m | Suburban OSU outpost; affluent demographic |
| Outpatient Care East | 6100 E Main St, Columbus OH 43213 | 200m | East Columbus; growing residential area |

---

## Tier 3 — Independent Practice Groups (Conquest Layer)

_Rationale: When HC-1 client is identified, these may be direct competitors in their specialty. Add post-client-onboarding once service line and location are confirmed._

### Placeholder Categories (Confirm post-onboarding)

| Specialty | Geo-Fence Approach | Notes |
|---|---|---|
| Primary Care groups (5–20 providers) | Per office address; 100–150m | Identify 3–5 nearest competitors to HC-1 client |
| Orthopedic practices | Per office address; 100–200m | High LTV patients; strong conquest ROI |
| Dermatology practices | Per office address; 100–150m | Elective + medical; mixed patient profile |
| Cardiology practices | Per office address; 100–200m | High LTV; insurance-positive demographic |
| Urgent care (independent) | Per location; 150m | Independent urgent cares outside OhioHealth/MC |

**Recommended data source for Tier 3:** Ohio State Medical Board license lookup (ohmedbd.ohio.gov) + Google Maps "medical offices near [client address]" search within 3–5 mile radius.

---

## Priority Build Order for Addy (Campaign C Activation)

Given that the HC-1 pilot client is not yet confirmed, recommend the following staged approach:

### Stage 1 — Pre-Client (Can configure now)
Build geo-fence audience pools against 3–5 Tier 1 urgent care chain locations in the Columbus metro. These audiences are reusable across multiple future clients. Recommended starting set:

1. OhioHealth Urgent Care — Dublin (**6905 Hospital Dr**, Dublin OH 43016) ✅ verified
2. Mount Carmel Urgent Care — Dublin (**4101 Emerald Pkwy**, Dublin OH 43017) ✅ verified
3. Mount Carmel Urgent Care — Hilliard/Mill Run (**3779 Trueman Ct**, Hilliard OH 43026) ✅ verified
4. Concentra Urgent Care — Columbus West (**4821 Roberts Rd**, Columbus OH 43228) ✅ verified
5. OhioHealth Urgent Care — Worthington (**⚠️ address unconfirmed** — verify at ohiohealth.com/locations/urgent-care before configuring)

### Stage 2 — Post-Client Onboarding
Add 3–5 Tier 2 hospital outpatient locations closest to the client's own practice address, and 3–5 Tier 3 competitors in the client's specific specialty.

### Stage 3 — Client-Specific Exclusion
Fence the HC-1 client's own address as a suppression zone (exclude existing patients from the conquest audience pool).

---

## Address Verification Checklist

Before loading into IQM DSP, complete the following for each location:

- [ ] Confirm address via Google Maps search
- [ ] Verify the location is currently operational (check Google Business Profile status)
- [ ] Confirm building footprint vs. parking lot scope (IQM can accept polygon or radius input)
- [ ] Note any shared building complexes where unintended audiences might dwell
- [ ] Cross-reference with HC-1 client's own practice location to avoid overlap

---

## Client Onboarding — Data Collection Prompt

When the HC-1 pilot client is identified, collect the following to finalize the geo-fence list:

```
1. Practice address and suite number (for exclusion fence)
2. Top 3–5 competitor practices you're aware of (name + address if known)
3. Specialty focus for Campaign C (all patient types, or specific service line?)
4. Primary catchment geography (zip codes your current patients come from)
5. Are there any local urgent care chains you're directly competing with for walk-in volume?
```

---

_Produced by Scout for [SPE-47](/SPE/issues/SPE-47) — Phase 3: Execution Layer_
_Feeds: Addy (IQM Campaign C geo-fence setup), Client Onboarding, Compass_
