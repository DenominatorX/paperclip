# LeadEngine — List Builder Specification v1

_Owner: Scout (Outbound / Prospecting Agent) · Deliverable: SPE-59 · Phase A_
_Last updated: 2026-03-27 · Status: Phase A complete — pending Phase C for HC outreach activation_

---

## Purpose

This document specifies how SpecTarget builds, sources, and curates prospect lists for the LeadEngine pipeline. The List Builder is the intake layer of the entire system — it determines who enters the pipeline, from where, and with what initial context.

**Golden rule:** IP targeting leads every query. Before opening Apollo or any secondary source, we first identify who is already in-market via SpecTarget's geo-fencing and IP targeting data. Every list starts with intent-confirmed accounts; Apollo and downstream sources enrich and expand from there.

---

## Section 1 — Data Source Priority Order

Every list query follows this source waterfall. Higher-priority sources are queried first; downstream sources fill gaps.

```
Priority 1 → IP Targeting Data (SpecTarget's geo-fencing + IP intelligence layer)
Priority 2 → Apollo.io (B2B contact + firmographic enrichment)
Priority 3 → Bombora (B2B intent data — Phase C; on hold for Phase A)
Priority 4 → LinkedIn Sales Navigator (decision-maker identification + org chart)
Priority 5 → Hiring Signals (via Apollo/LinkedIn — growth-stage indicator)
```

### Source Rules

| Priority | Source | Phase A Available | Notes |
|---|---|---|---|
| 1 | IP Targeting / Geo-fence | ✅ Yes | Primary trigger — all lists start here |
| 2 | Apollo.io | ✅ Yes | API key: `APOLLO_API_KEY` env var (see env file — never hardcode) |
| 3 | Bombora | ⏸️ Phase C | Reserved for intent surge layer; not active in Phase A |
| 4 | LinkedIn Sales Navigator | ✅ Yes (manual) | Decision-maker enrichment; manual pull for Phase A |
| 5 | Hiring Signals | ✅ Yes (via Apollo) | Apollo job posting data feed; flags growth-stage accounts |

**ZoomInfo Healthcare:** Flagged as preferred source for HC-1 clinical and hospital contacts (deeper coverage than Apollo for clinical/hospital roles). **BLOCKED until Phase C HIPAA compliance gate is cleared.** See Section 5.

---

## Section 2 — IP Targeting Query Templates

IP targeting is SpecTarget's core moat and the first step in every list-building cycle. These templates define how IP and geo-fencing data feeds prospect list triggers.

The fundamental question IP targeting answers: **Who is already researching, comparing, or consuming content in our space — before they've raised their hand?**

### 2.1 Competitor Site Visitor Detection

**Goal:** Identify companies whose employees are visiting competitor agency websites (The Media Captain, OuterBox, WebFX, regional programmatic agencies).

```
IP Targeting Query — Competitor Research Detection

Target behavior:   Devices resolving from known business IP ranges that are
                   visiting competitor agency domains within a 30-day window

Competitor domains to monitor:
  - themediacaptain.com
  - outerbox.com
  - webfx.com
  - [regional ohio agency sites]

Resolution method: IP → company name via reverse IP lookup database
                   (commercial IP enrichment; see Apollo IP enrichment layer)

Output fields:
  - company_name
  - company_domain
  - industry_vertical
  - estimated_company_size
  - ip_range / netblock
  - visit_date
  - visit_count_30d
  - intent_signal: "competitor_research"

Trigger threshold:  2+ visits in 30-day window = list-eligible
                    5+ visits = hot intent flag (auto-elevate to Signal scoring)
```

### 2.2 SpecTarget Property Visitor Identification

**Goal:** De-anonymize existing SpecTarget website visitors into named accounts for outbound targeting.

```
IP Targeting Query — Site Visitor Account Identification

Target behavior:   Devices visiting spectarget.com or landing pages in the
                   last 30 days that have NOT converted (no form fill)

Resolution method: IP → company via clearbit/Apollo enrichment
                   Filter: exclude existing HubSpot contacts (already in CRM)

Priority pages:
  - /services (research intent)
  - /case-studies (evaluation intent — higher score)
  - /contact (abandoned high-intent — top priority)
  - /geo-fencing (specific service interest)
  - /healthcare-advertising (vertical-specific interest)
  - /political-advertising (vertical-specific interest)

Output fields:
  - company_name
  - company_domain
  - page_visited
  - visit_timestamp
  - time_on_page
  - return_visit: true/false
  - estimated_contact_type (based on domain / company profile)

Score modifier: +30 if /contact page visited, +20 if /case-studies,
                +15 if /services, +10 if any vertical landing page
```

### 2.3 Healthcare Vertical — IP Targeting

**Goal:** Identify physician offices, hospital networks, and medical group IPs engaging with health marketing content online.

```
IP Targeting Query — Healthcare IP Identification

Target IP classes:
  a) Physician office IP ranges
     Source: Commercial healthcare IP database (NPI-cross-referenced)
     Filter: Ohio addresses; active practice status
     Match to: medical specialty (cardiology, orthopedics, dermatology,
               urgent care, primary care, pediatrics)

  b) Hospital network IP blocks
     Source: Institutional IP records; ASN lookup on known hospital domains
     Filter: Ohio hospital systems (OhioHealth, Mount Carmel, Cleveland Clinic
             regional, ProMedica, Kettering Health, SummaCare, Premier Health)
     Use case: Hospital marketing department targeting, procurement reach

  c) Medical group HQ IPs
     Source: Firmographic IP append (Apollo reverse lookup on medical group domains)
     Filter: Groups with 10+ providers, Ohio-based

Output fields:
  - org_name
  - org_type (physician_office | hospital | medical_group | payer)
  - ip_range
  - npi_number (if available)
  - address (city, state, zip)
  - provider_count_estimate
  - specialty (if physician practice)
  - intent_content_observed (if any)

⚠️ HIPAA note: IP targeting at the organizational level is compliant.
   No individual patient identification. No PHI collected or processed.
   Physician offices are B2B targets, not consumer health targets.
```

### 2.4 Political Vertical — Geo-Fence Event Triggers

**Goal:** Build lists of political operators from event geo-fencing (campaign events, fundraisers, party meetings).

```
IP/Geo-Fence Query — Political Operator Identification

Event types to fence:
  - Ohio campaign launch events and fundraisers
  - Ohio Republican / Democratic party committee meetings
  - Ohio General Assembly session days (Columbus — Statehouse vicinity)
  - Political consultants' conference events
  - Union hall meetings with political organizing activity

Fence parameters:
  - Radius: venue perimeter + 50m buffer
  - Dwell time threshold: 15+ minutes (filter drive-by / passerby traffic)
  - Lookback: 30-day device ID retention post-event

Match method: Device ID pool → LinkedIn audience match
              → cross-reference known Ohio political consultant list
              → extract: name, org, title, contact (where public)

Output fields:
  - device_id (hashed)
  - event_name
  - event_date
  - estimated_role (campaign_staff | consultant | candidate | donor)
  - cross_matched_linkedin: true/false
  - linkedin_profile_url (if matched)
  - org_affiliation

Note: IQM DSP voter file provides additional match layer for
      political vertical — see Section 3.2 (Apollo Political Config)
      for combined query design.
```

### 2.5 B2B Local Business — IP + Geo-Fence for SMB Discovery

**Goal:** Identify Columbus SMB decision-makers who are actively researching marketing services or visiting competitor agencies.

```
IP Targeting Query — Local Business Operator Identification

Target behaviors:
  a) Business district IP ranges showing marketing vendor research
     Source: Commercial IP database
     Geo filter: Franklin County, Ohio + suburb ring
                 (Dublin, Westerville, Gahanna, Grove City, Hilliard,
                  Pickerington, New Albany, Powell)
     Intent filter: device browsing "marketing agency," "digital advertising,"
                    "geo-fencing company," "ppc agency columbus"

  b) Geo-fence: competitor agency office locations
     Targets: The Media Captain HQ, OuterBox Columbus, any regional
              digital agency offices
     Dwell threshold: 20+ minutes (actual office visit, not passerby)
     Lookback: 30-day device retention

  c) High-intent category triggers
     Legal: firm websites, bar association content
     Dental: dental association content, practice management software
     Home Services: contractor forums, HVAC/plumbing trade content
     Auto Dealers: dealer20group.com, automotive trade publications
     Financial Advisory: advisor trade content, RIA news

Output fields:
  - business_name
  - business_category
  - address / ZIP
  - estimated_revenue_range
  - trigger_type (competitor_visit | site_research | geo_fence)
  - trigger_date
  - priority_score (1–5 based on trigger intensity)
```

---

## Section 3 — Apollo.io Integration Configuration

Apollo.io is the primary enrichment and expansion layer. After IP targeting identifies in-market accounts, Apollo verifies, enriches, and adds contact-level data. Apollo is also used to expand lists beyond IP-confirmed accounts using ICP-aligned filters.

**API Access:** `APOLLO_API_KEY` environment variable — stored at `/Users/DX-1/.openclaw/.env`. Never hardcode. Never commit.

**Apollo endpoints used:**
- `POST /api/v1/mixed_people/search` — contact search with firmographic filters
- `POST /api/v1/organizations/search` — company/account search
- `POST /api/v1/people/bulk_match` — enrich known emails/domains with contact data
- `POST /api/v1/people/enrich` — single-record enrichment

---

### 3.1 Vertical: Healthcare

#### Apollo Query Template — HC-1: Medical Practice Administrator

```json
{
  "api_endpoint": "/api/v1/mixed_people/search",
  "query": {
    "person_titles": [
      "Practice Administrator",
      "Office Manager",
      "Director of Operations",
      "Practice Manager",
      "Medical Office Manager",
      "Director of Practice Operations",
      "Chief Operating Officer"
    ],
    "organization_industry_tag_ids": ["healthcare"],
    "organization_num_employees_ranges": ["1,50", "51,200"],
    "person_locations": [
      "Ohio, United States",
      "Columbus, Ohio, United States",
      "Cleveland, Ohio, United States",
      "Cincinnati, Ohio, United States",
      "Dayton, Ohio, United States",
      "Toledo, Ohio, United States",
      "Akron, Ohio, United States"
    ],
    "organization_not_keywords": ["hospital system", "health system", "insurance"],
    "per_page": 100,
    "page": 1
  },
  "persona_target": "HC-1",
  "priority": "high",
  "notes": "Independent / small group practices. Exclude large health systems (separate query HC-2). Revenue proxy: org_annual_revenue 2M–30M.",
  "hipaa_gate": "blocked_until_phase_c"
}
```

#### Apollo Query Template — HC-2: Hospital Marketing VP

```json
{
  "api_endpoint": "/api/v1/mixed_people/search",
  "query": {
    "person_titles": [
      "VP Marketing",
      "Vice President of Marketing",
      "Director of Digital Marketing",
      "Director of Marketing",
      "Marketing Operations Director",
      "Chief Marketing Officer",
      "Digital Marketing Manager"
    ],
    "organization_industry_tag_ids": ["hospital & health care"],
    "organization_num_employees_ranges": ["201,1000", "1001,5000", "5001,10000"],
    "person_locations": [
      "Ohio, United States"
    ],
    "organization_keywords": ["hospital", "health system", "medical center", "healthcare"],
    "per_page": 100,
    "page": 1
  },
  "persona_target": "HC-2",
  "priority": "critical",
  "notes": "Health systems 200+ employees. Ohio primary. Expand to Midwest if list <50 accounts.",
  "hipaa_gate": "blocked_until_phase_c"
}
```

#### Apollo Query Template — HC-3: Pharma / MedTech Brand Manager

```json
{
  "api_endpoint": "/api/v1/mixed_people/search",
  "query": {
    "person_titles": [
      "Brand Manager",
      "Field Marketing Manager",
      "Digital Marketing Manager",
      "Marketing Manager",
      "Product Marketing Manager",
      "HCP Marketing Manager"
    ],
    "organization_industry_tag_ids": ["pharmaceuticals", "medical devices", "biotechnology"],
    "organization_num_employees_ranges": ["51,500", "501,5000"],
    "person_locations": [
      "Ohio, United States",
      "Midwest, United States"
    ],
    "per_page": 100,
    "page": 1
  },
  "persona_target": "HC-3",
  "priority": "high",
  "notes": "Ohio-based or national firms with Ohio field territory. Filter by org_annual_revenue > 10M.",
  "hipaa_gate": "blocked_until_phase_c"
}
```

> ⚠️ **Healthcare outreach is BLOCKED until Phase C HIPAA compliance gate.** Apollo queries above are for list-building and enrichment only. Do not trigger outreach sequences on HC leads until Phase C gate is cleared. See Section 5.

---

### 3.2 Vertical: Political

> **Note:** Political contacts are primarily sourced via IQM voter/donor file + FEC data. Apollo supplements with firmographic enrichment on PAC organizations and campaign operations.

#### Apollo Query Template — POL-1: Campaign Manager / Digital Director

```json
{
  "api_endpoint": "/api/v1/mixed_people/search",
  "query": {
    "person_titles": [
      "Campaign Manager",
      "Digital Director",
      "Political Director",
      "Communications Director",
      "Campaign Director"
    ],
    "organization_industry_tag_ids": ["political organization", "government relations"],
    "person_locations": [
      "Ohio, United States"
    ],
    "organization_keywords": ["campaign", "for congress", "for senate", "for governor", "committee"],
    "per_page": 100,
    "page": 1
  },
  "persona_target": "POL-1",
  "primary_source_note": "IQM voter file + FEC filings are primary. Apollo supplements contact enrichment only.",
  "priority": "critical_cycle"
}
```

#### Apollo Query Template — POL-2: PAC Director

```json
{
  "api_endpoint": "/api/v1/mixed_people/search",
  "query": {
    "person_titles": [
      "Executive Director",
      "Political Director",
      "Communications Director",
      "Chief of Staff",
      "Director of Operations"
    ],
    "organization_industry_tag_ids": ["political organization", "advocacy group", "non-profit"],
    "person_locations": [
      "Ohio, United States",
      "Columbus, Ohio, United States"
    ],
    "organization_keywords": ["PAC", "political action", "advocacy", "527", "super PAC", "committee"],
    "per_page": 50,
    "page": 1
  },
  "persona_target": "POL-2",
  "primary_source_note": "FEC/Ohio SOS data is ground truth. Apollo for org enrichment + contact verification.",
  "priority": "high"
}
```

---

### 3.3 Vertical: B2B Retail

**Target:** Regional B2B distributors, wholesale, or commercial suppliers in Ohio with marketing budgets and digital advertising needs. These are established businesses (50–500 employees) competing against national chains or e-commerce players.

#### Apollo Query Template — B2B Retail

```json
{
  "api_endpoint": "/api/v1/mixed_people/search",
  "query": {
    "person_titles": [
      "VP Marketing",
      "Marketing Director",
      "Digital Marketing Manager",
      "Director of Sales",
      "Owner",
      "President",
      "Chief Marketing Officer"
    ],
    "organization_industry_tag_ids": ["retail", "wholesale", "consumer goods", "e-commerce"],
    "organization_num_employees_ranges": ["11,50", "51,200", "201,500"],
    "organization_annual_revenue_ranges": ["1000000,10000000", "10000001,50000000"],
    "person_locations": [
      "Ohio, United States",
      "Columbus, Ohio, United States"
    ],
    "technologies": ["shopify", "woocommerce", "bigcommerce", "klaviyo", "hubspot"],
    "per_page": 100,
    "page": 1
  },
  "persona_target": "B2B_RETAIL",
  "icp_fit_note": "Digital-first retail brands with tech stack signals (e-commerce platform, email marketing tool) indicating active digital marketing investment.",
  "priority": "medium"
}
```

---

### 3.4 Vertical: Real Estate

**Target:** Commercial real estate brokerages, residential developers, and property management firms in Ohio that need local/geo-targeted advertising for property listings, developments, and leasing.

#### Apollo Query Template — Real Estate

```json
{
  "api_endpoint": "/api/v1/mixed_people/search",
  "query": {
    "person_titles": [
      "Managing Broker",
      "Owner",
      "Marketing Director",
      "Director of Marketing",
      "VP Marketing",
      "Marketing Manager",
      "Director of Sales",
      "Development Manager"
    ],
    "organization_industry_tag_ids": ["real estate"],
    "organization_num_employees_ranges": ["11,50", "51,200", "201,500"],
    "person_locations": [
      "Columbus, Ohio, United States",
      "Cleveland, Ohio, United States",
      "Cincinnati, Ohio, United States",
      "Dayton, Ohio, United States"
    ],
    "organization_not_keywords": ["REIT", "investment trust", "publicly traded"],
    "per_page": 100,
    "page": 1
  },
  "persona_target": "REAL_ESTATE",
  "icp_fit_note": "Independent/regional brokerages and developers with local marketing spend. Exclude REITs and national franchise corporate offices (no local decision-maker).",
  "geo_fence_opportunity": "Model home sites, new development locations, competitor brokerage offices",
  "priority": "medium"
}
```

---

### 3.5 Vertical: Finance

**Target:** Registered investment advisors (RIAs), independent financial planning firms, insurance agencies, mortgage companies, and credit unions in Ohio with client acquisition needs.

#### Apollo Query Template — Finance

```json
{
  "api_endpoint": "/api/v1/mixed_people/search",
  "query": {
    "person_titles": [
      "Owner",
      "President",
      "Managing Partner",
      "Financial Advisor",
      "Principal",
      "Marketing Director",
      "Director of Business Development",
      "Branch Manager"
    ],
    "organization_industry_tag_ids": [
      "financial services",
      "investment management",
      "insurance",
      "banking",
      "mortgage"
    ],
    "organization_num_employees_ranges": ["1,10", "11,50", "51,200"],
    "organization_annual_revenue_ranges": ["500000,5000000", "5000001,25000000"],
    "person_locations": [
      "Ohio, United States"
    ],
    "organization_not_keywords": [
      "big bank", "Wells Fargo", "JPMorgan", "Bank of America",
      "Chase", "national bank", "publicly traded"
    ],
    "per_page": 100,
    "page": 1
  },
  "persona_target": "FINANCE_RIA",
  "icp_fit_note": "Independent advisors and local financial firms. Exclude wire houses and national banks — no local marketing decision-maker. RIAs and independent insurance agencies are highest-priority.",
  "geo_fence_opportunity": "Competitor financial advisor offices, financial planning conference venues",
  "priority": "medium"
}
```

---

## Section 4 — Sample Lists by Vertical

The following samples illustrate what a curated LeadEngine list output looks like for each vertical. These are representative examples showing format, fields, and intent signal sourcing.

---

### 4.1 Sample List — Healthcare (HC-2: Hospital Marketing VP)

| # | Company | Size | Geo | Intent Signal Source | Contact Type | Priority |
|---|---|---|---|---|---|---|
| 1 | OhioHealth System | 10,000+ | Columbus, OH | IP targeting: hospital network range; research behavior on programmatic healthcare content | VP Digital Marketing | 🔴 Hot |
| 2 | Mount Carmel Health System | 5,000–10,000 | Columbus, OH | Geo-fence: HIMSS 2026 conference attendee device match | Director of Marketing | 🔴 Hot |
| 3 | Kettering Health | 5,000–10,000 | Dayton, OH | Bombora intent surge (Phase C): "healthcare programmatic advertising" topic | VP Marketing | 🟡 Warm |
| 4 | SummaCare / Summa Health | 1,000–5,000 | Akron, OH | LinkedIn Job Posting: "Digital Marketing Manager" posted 14 days ago (buying cycle signal) | Marketing Director | 🟡 Warm |
| 5 | OrthoNeuro (Independent Practice Group) | 200–500 | Columbus, OH | Apollo: 20+ provider group; no current digital agency attribution detected | Practice Administrator / Marketing Lead | 🟡 Warm |

> ⚠️ HC list is built. Outreach is BLOCKED until Phase C HIPAA gate. See Section 5.

---

### 4.2 Sample List — Political (POL-1: Campaign Manager)

| # | Organization | Budget Range | Geo | Intent Signal Source | Contact Type | Priority |
|---|---|---|---|---|---|---|
| 1 | OH-9 Congressional Campaign (Active) | $250K–$1M | Toledo / NW Ohio | FEC filing: new independent expenditure committee registered March 2026 | Campaign Manager | 🔴 Hot |
| 2 | Columbus City Council PAC | $50K–$200K | Columbus, OH | Geo-fence: Ohio Democratic Party strategy meeting (Columbus, March 2026) | Political Director | 🔴 Hot |
| 3 | Ohio Education Advocacy PAC | $100K–$500K | Columbus, OH | Ohio SOS: renewed PAC registration; prior cycle $280K spend | Executive Director | 🟡 Warm |
| 4 | OH-13 Congressional Campaign | $100K–$500K | NE Ohio / Akron | FEC: FEC ID filed Q1 2026; primary July 2026 | Campaign Manager | 🟡 Warm |
| 5 | Ohio Farm Bureau Action Committee | $75K–$300K | Statewide OH | Known IQM client vertical; year-round advocacy spend | Communications Director | 🟡 Warm |

---

### 4.3 Sample List — B2B Retail

| # | Company | Size | Geo | Intent Signal Source | Contact Type | Priority |
|---|---|---|---|---|---|---|
| 1 | Hometown Ace Hardware (Multi-location) | 50–200 | Columbus Metro | IP targeting: research on "geo-fencing advertising" + "local competitor targeting" | Owner / Marketing Director | 🔴 Hot |
| 2 | Ohio Valley Outdoor Supply | 25–75 | Columbus, OH | Apollo: Shopify + Klaviyo tech stack; Google Ads spend signal detected | Digital Marketing Manager | 🟡 Warm |
| 3 | Midwest Office Products (B2B distributor) | 100–300 | Columbus, OH | LinkedIn engagement: clicked SpecTarget LinkedIn ad on geo-fencing post | VP Sales/Marketing | 🟡 Warm |
| 4 | Columbus Kitchen & Bath (Showroom chain) | 50–150 | Columbus Metro | Geo-fence: Home Depot parking lot device capture (high-intent home improvement shopper) | Owner | 🟡 Warm |
| 5 | Buckeye Uniforms & Workwear | 25–100 | Columbus, OH | Hiring signal: posted "Digital Marketing Coordinator" role (growth signal) | President | 🟢 Monitor |

---

### 4.4 Sample List — Real Estate

| # | Company | Size | Geo | Intent Signal Source | Contact Type | Priority |
|---|---|---|---|---|---|---|
| 1 | Berkshire Hathaway HomeServices Professional Realty | 200–500 | Columbus Metro | IP targeting: research on "programmatic advertising for real estate" | Marketing Director | 🔴 Hot |
| 2 | Kaufman Development | 50–200 | Columbus, OH | Geo-fence: Columbus new development open house event (custom fence on model home site) | VP Marketing | 🔴 Hot |
| 3 | Short North Realty Group | 10–50 | Columbus, OH (Short North) | Apollo: independent brokerage; no agency attribution; website visited SpecTarget services page | Managing Broker | 🟡 Warm |
| 4 | Cardinal Real Estate Partners | 25–100 | Dublin, OH | LinkedIn engagement: engaged with SpecTarget content on geo-fencing for real estate | Managing Partner | 🟡 Warm |
| 5 | M/I Homes (Regional Division) | 500–1,000 | Columbus, OH | Hiring signal: "Digital Marketing Manager" posted; Apollo firmographic match | Regional Marketing Manager | 🟡 Warm |

---

### 4.5 Sample List — Finance

| # | Company | Size | Geo | Intent Signal Source | Contact Type | Priority |
|---|---|---|---|---|---|---|
| 1 | Nationwide Financial Planning (Independent RIA) | 10–50 | Columbus, OH | IP targeting: research on "targeted advertising for financial advisors" | Owner / Principal | 🔴 Hot |
| 2 | Ohio Valley Mortgage (Regional) | 50–150 | Columbus + suburban | SpecTarget site visit: /services page (2 visits, 7 days ago) | VP Marketing | 🔴 Hot |
| 3 | Capitol Federal Savings (Local credit union) | 100–300 | Columbus, OH | Apollo: local credit union; no digital agency; Bombora intent surge (Phase C placeholder) | Marketing Director | 🟡 Warm |
| 4 | Stonegate Wealth Advisors (RIA) | 5–25 | Dublin, OH | LinkedIn engagement: connected with Andy Walton after programmatic advertising post | Managing Partner | 🟡 Warm |
| 5 | Patriot Insurance Group | 25–75 | Westerville, OH | Geo-fence: Financial planning conference (Columbus, Feb 2026) device capture | Owner / President | 🟡 Warm |

---

## Section 5 — Healthcare Compliance Gate (HIPAA)

### ZoomInfo Healthcare — Preferred Source for HC Contacts

**ZoomInfo Healthcare** is the designated preferred data source for HC-1 (medical practice) and HC-2 (hospital system) clinical and administrative contacts. Rationale:
- Deeper NPI-matched coverage of physician practices vs. Apollo
- HIPAA-aware data licensing (business associate agreement available)
- Clinical title taxonomy more accurate than generalist B2B databases
- Pre-built healthcare vertical filters (specialty, bed count, NPI, practice type)

**Status:** ZoomInfo Healthcare procurement pending. Not active in Phase A. Apollo is the Phase A substitute for HC list building.

### HIPAA Compliance Gate — Required Before HC Outreach

**All healthcare lead outreach is BLOCKED until Phase C gate is cleared.**

The following gate items must be checked and documented before any HC-1, HC-2, or HC-3 outreach sequences are activated:

| Gate Item | Owner | Status |
|---|---|---|
| HIPAA-compliant data source confirmation (ZoomInfo HC BAA, or Apollo data use review) | Target (CMO) + Legal | ⏸️ Pending |
| IP targeting methodology review: confirm no PHI touch | Target + Compliance | ⏸️ Pending |
| Outreach messaging review: no implied health condition targeting | Copy + Compliance | ⏸️ Pending |
| HubSpot HIPAA-compliant processing acknowledgment | Atlas + HubSpot Admin | ⏸️ Pending |
| Lead data storage review: PHI isolation policy | Target + IT | ⏸️ Pending |

**Until all gate items are cleared:**
- HC lists may be BUILT and ENRICHED (Apollo query is fine for list construction)
- HC lists must be stored in a separate HubSpot pipeline with `hipaa_pending` tag
- No email outreach, LinkedIn outreach, or paid activation may reference healthcare-specific content or imply patient data knowledge
- Escalate gate clearance to Target (CMO) → Spec (CEO) if blocked past April 15, 2026

---

## Section 6 — List Output Format

All LeadEngine List Builder outputs should conform to this schema before entering the enrichment pipeline or HubSpot:

```json
{
  "list_id": "string (vertical-date-version, e.g. hc2-2026-03-27-v1)",
  "list_name": "string",
  "vertical": "healthcare | political | b2b_retail | real_estate | finance | local_smb",
  "persona_target": "HC-1 | HC-2 | HC-3 | POL-1 | POL-2 | POL-3 | LB-1 | B2B_RETAIL | REAL_ESTATE | FINANCE_RIA",
  "build_date": "YYYY-MM-DD",
  "source_waterfall": ["ip_targeting", "apollo", "linkedin", "hiring_signals"],
  "hipaa_gate_cleared": true | false,
  "records": [
    {
      "company_name": "string",
      "company_domain": "string",
      "company_size": "string (employee range)",
      "annual_revenue_estimate": "string",
      "geography": "City, State",
      "industry": "string",
      "contact_name": "string | null",
      "contact_title": "string | null",
      "contact_email": "string | null",
      "contact_linkedin": "url | null",
      "contact_phone": "string | null",
      "intent_signal_source": "ip_targeting | geo_fence | apollo_enrichment | linkedin | hiring_signal | site_visit | fec_data | iqm_data",
      "intent_signal_detail": "string",
      "signal_date": "YYYY-MM-DD",
      "score_tier": "hot | warm | cold",
      "signal_score": 0,
      "outreach_cleared": true | false,
      "hubspot_id": "string | null",
      "notes": "string | null"
    }
  ],
  "list_stats": {
    "total_records": 0,
    "hot_count": 0,
    "warm_count": 0,
    "cold_count": 0,
    "outreach_cleared_count": 0
  }
}
```

---

## Section 7 — Bombora Placeholder (Phase C)

Bombora intent data is **on hold** for Phase A per board directive. The integration slot is reserved for Phase C.

When Bombora is activated in Phase C, it will be inserted as Priority 3 in the source waterfall and will:
- Feed weekly topic surge data into the scoring engine (Signal agent)
- Trigger list expansion queries: accounts surging on SpecTarget's 6 core topic clusters (healthcare programmatic, HIPAA-compliant marketing, geo-fencing, political DSP, ABM advertising, programmatic for local business)
- Replace the "Bombora (Phase C placeholder)" annotations in sample lists above

**Phase C Bombora topics to activate:**
```
Cluster 1 (Healthcare): healthcare programmatic advertising, HIPAA-compliant marketing, patient acquisition digital, geo-fencing healthcare
Cluster 2 (Political): political advertising platforms, voter file targeting, political DSP
Cluster 3 (Local/SMB): geo-fencing vendor, local advertising, local business digital marketing
Cluster 4 (Finance/RE): financial advisor marketing, real estate programmatic, mortgage marketing
Cluster 5 (B2B): account-based advertising, IP targeting software, programmatic ABM
Cluster 6 (Competitive): competitor brand keywords (The Media Captain, OuterBox, WebFX + similar)
```

---

## Section 8 — Governance & Data Hygiene

- **Apollo API key** is stored as `APOLLO_API_KEY` env var only. Never hardcode. Never commit to version control.
- **List refresh cadence:** Weekly pull recommended for Political (fast-moving cycle); bi-weekly for Healthcare and Finance; monthly for B2B Retail and Real Estate.
- **De-duplication:** Before any list enters HubSpot, cross-check against existing contacts via `company_domain` match. Do not create duplicate company records.
- **Suppression list:** Maintain a global suppression list in HubSpot. Exclude: existing clients, lost deals (last 12 months with "bad fit" reason), and contacts who have unsubscribed or requested no contact.
- **List aging:** Records older than 90 days without enrichment update should be re-verified or archived. Job title and contact accuracy degrades; Apollo enrichment re-run recommended at 90-day mark.
- **CCPA:** If any California-resident contacts appear in list outputs, flag and exclude from outreach until explicit consent is established or legal guidance confirms B2B exemption applies.

---

## Revision History

| Date | Author | Notes |
|---|---|---|
| 2026-03-27 | Scout | Initial version — Phase A deliverable (SPE-59) |

---

_Feeds into: Enrichment Pipeline (Scout + Atlas) → AI Scoring Engine (Sales + Signal) → Outreach Automation (Compass + Auto + Mailer)_
_Blocked dependency: HC outreach activation pending Phase C HIPAA gate — escalate to Target (CMO) if gate items unresolved past 2026-04-15_
