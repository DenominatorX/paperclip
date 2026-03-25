# IQM Integration

**Platform:** IQM — Political Advertising DSP
**Status:** Placeholder — pending Phase 3 implementation
**Owner:** Speccy (Founding Engineer) + Ads Agent

## Overview

IQM is SpecTarget's primary partner DSP for political advertising. SpecTarget holds a preferred partner position that provides:
- Early access to political audience segments
- Competitive CPM rates for Ohio market
- Dedicated support for 2026 midterm cycle

## Authentication

IQM uses API key authentication. Required env vars:

```
IQM_API_KEY=<your-api-key>
IQM_BASE_URL=https://api.iqm.com  # confirm with IQM partner docs
```

## Key Endpoints

> Placeholder — confirm exact endpoints with IQM partner documentation.

| Endpoint | Purpose |
|----------|---------|
| `POST /v1/campaigns` | Create a new campaign |
| `GET /v1/campaigns/{id}` | Get campaign details |
| `PATCH /v1/campaigns/{id}` | Update campaign (targeting, budget, dates) |
| `GET /v1/campaigns/{id}/report` | Pull performance report |
| `POST /v1/audiences` | Create or upload audience segment |
| `GET /v1/audiences` | List available segments |

## Campaign Creation Flow

```
1. Define audience segment (voter file, behavioral, contextual)
2. POST /v1/audiences — upload or reference segment
3. POST /v1/campaigns — create campaign with targeting params
4. Monitor delivery via GET /v1/campaigns/{id}/report
5. Feed performance data → Analytics agent
```

## Political Compliance Notes

- **Disclaimer requirements:** All political ads require legally mandated disclaimers ("Paid for by..."). The Ads agent must validate disclaimer presence before campaign creation.
- **Geo restrictions:** Some placements have state/district-level geo restrictions for political content. Confirm targeting bounds with Andy Walton's team.
- **Blackout periods:** Election blackout windows apply to some inventory. IQM will flag, but build date-range validation into automation.
- **Record-keeping:** Political ad spend records must be retained per FEC requirements.

## Integration Checklist (Phase 3)

- [ ] Confirm API base URL and versioning with IQM partner team
- [ ] Implement `IQMClient` in `packages/agent-utils/src/clients/iqm.ts`
- [ ] Build campaign creation workflow in Ads agent
- [ ] Wire performance data → Analytics agent pipeline
- [ ] Add disclaimer validation middleware
- [ ] Test in IQM sandbox environment before production
