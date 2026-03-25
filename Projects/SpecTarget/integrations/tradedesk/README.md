# The Trade Desk Integration

**Platform:** The Trade Desk (TTD)
**Status:** Placeholder — pending Phase 3 implementation
**Owner:** Speccy (Founding Engineer) + Ads Agent

## Overview

The Trade Desk provides programmatic display, video, and CTV inventory at scale. Complements SpecTarget's IQM (political) and Simpli.fi (geo-fencing) capabilities with broad reach.

## Authentication

TTD uses a combination of API key + partner ID:

```
TTD_API_KEY=<your-api-key>
TTD_PARTNER_ID=<your-partner-id>
TTD_BASE_URL=https://api.thetradedesk.com/v3
```

## Key Endpoints

> Placeholder — confirm with TTD API documentation.

| Endpoint | Purpose |
|----------|---------|
| `POST /adgroup` | Create ad group with targeting |
| `GET /adgroup/{id}` | Get ad group details |
| `POST /campaign` | Create campaign |
| `GET /myreports/reportschedule` | Schedule performance report |
| `POST /data/provider/segment` | Upload first-party audience segment |

## Unified ID 2.0 (UID2)

TTD's UID2 framework enables cookieless targeting using hashed email/phone. Key considerations:
- Requires user consent under CCPA/GDPR
- UID2 tokens have TTL — refresh logic needed
- Healthcare campaigns: HIPAA constraints apply to email-based audience matching

## Campaign Flow

```
1. Define targeting strategy (audience segments, geo, contextual, UID2)
2. POST /campaign — create campaign
3. POST /adgroup — attach ad groups with targeting params
4. Upload creatives via TTD creative library
5. Monitor delivery and pull reports
6. Feed performance data → Analytics agent
```

## Integration Checklist (Phase 3)

- [ ] Confirm API version and auth pattern with TTD partner team
- [ ] Implement `TradeDeskClient` in `packages/agent-utils/src/clients/tradedesk.ts`
- [ ] Build campaign/adgroup creation workflow in Ads agent
- [ ] Implement UID2 audience upload flow
- [ ] Wire reporting data → Analytics agent
