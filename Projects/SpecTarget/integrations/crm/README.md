# CRM Integration

**Status:** Placeholder — CRM platform TBD with Andy Walton
**Owner:** Speccy (Founding Engineer) + Outbound Agent

## Overview

CRM is the backbone for lead data, attribution, and outbound sequences. It closes the loop from ad impression to closed business.

## Platform TBD

CRM platform to be confirmed with Andy Walton. Common options:
- **HubSpot** — strong marketing automation, native GA4 integration
- **Salesforce** — enterprise-grade, more complex
- **Pipedrive** — lightweight, good for agencies

Update this doc once platform is confirmed.

## Required Capabilities

Regardless of platform, the CRM integration must support:

1. **Lead capture** — form fills, call tracking, chat → CRM contact creation
2. **Campaign attribution tagging** — UTM params → lead source fields
3. **Outbound sequences** — email + LinkedIn sequences triggered by Outbound agent
4. **Pipeline tracking** — deal stages for reporting ROAS to Andy Walton
5. **Audience sync** — export contact lists to DSPs for audience matching

## Integration Points

| Agent | CRM Interaction |
|-------|----------------|
| Outbound agent | Reads contact lists, writes sequence status, logs touches |
| Analytics agent | Reads closed/won deals for ROAS attribution |
| ICP/Persona agent | Reads CRM contact data for persona refinement |
| Client Reporting agent | Reads pipeline data for client reports |

## Integration Checklist (Phase 3)

- [ ] Confirm CRM platform with Andy Walton
- [ ] Implement CRM client stub in `packages/agent-utils/src/clients/crm.ts`
- [ ] Build lead capture → CRM webhook
- [ ] Implement UTM attribution tagging
- [ ] Build CRM → Analytics agent data pipeline for ROAS
- [ ] Build outbound sequence trigger interface
