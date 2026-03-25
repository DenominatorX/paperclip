# Analytics Stack Integration

**Status:** Placeholder — pending Phase 2 implementation
**Owner:** Speccy (Founding Engineer) + Analytics Agent

## Overview

The analytics stack is the data backbone for all campaign measurement, attribution, and optimization. It aggregates data from all DSPs, the website, and CRM into a unified view.

## Components

### Google Analytics 4 (GA4)

Primary website analytics and conversion tracking.

```
GA4_MEASUREMENT_ID=G-XXXXXXXXXX
GA4_API_SECRET=<measurement-protocol-secret>
GA4_PROPERTY_ID=<property-id>
```

**Key uses:**
- Conversion event tracking (form fills, calls, appointments)
- Audience building for remarketing
- Goal funnel analysis

### DSP Reporting APIs

Each DSP exposes a reporting API. The Analytics agent aggregates these into a unified performance view.

| DSP | Reporting Mechanism | Frequency |
|-----|---------------------|-----------|
| IQM | REST reporting endpoint | Daily pull |
| Simpli.fi | REST reporting endpoint | Daily pull |
| The Trade Desk | Report schedule API | Daily pull |

### Attribution Model

**Current plan:** Data-driven attribution via GA4 + DSP view-through data.

```
Conversion path:
  Impression (DSP) → Click/View → Site visit (GA4) → Conversion event (GA4)
  ↓
  Attribution model weights touchpoints → Attributed conversions per DSP
  ↓
  Analytics agent synthesizes → Client report
```

**Notes:**
- Cross-device attribution relies on GA4 user ID matching + DSP device graphs
- View-through attribution window: 7 days (standard for display; confirm with client)
- Political campaigns: track voter file match rate as proxy conversion metric

### KPI Dashboard Structure

| KPI | Source | Owner |
|-----|--------|-------|
| Impressions | DSP APIs | Analytics agent |
| Clicks / CTR | DSP APIs | Analytics agent |
| Conversions | GA4 | Analytics agent |
| Cost per conversion | DSP + GA4 | Analytics agent |
| ROAS | DSP + CRM | Analytics agent |
| Geo reach | Simpli.fi | Analytics agent |
| Audience match rate | DSP segments | Analytics agent |

## Integration Checklist (Phase 2)

- [ ] Confirm GA4 property IDs with Andy Walton's team
- [ ] Implement `GA4Client` in `packages/agent-utils/src/clients/ga4.ts`
- [ ] Build DSP report aggregation pipeline in Analytics agent
- [ ] Design unified KPI schema (common field names across DSPs)
- [ ] Implement daily report pull + storage
- [ ] Build client-facing report template with Analytics + Client Reporting agents
