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
