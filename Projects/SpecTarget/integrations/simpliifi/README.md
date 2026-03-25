# Simpli.fi Integration

**Platform:** Simpli.fi — Geo-Fencing Pioneer
**Status:** Placeholder — pending Phase 3 implementation
**Owner:** Speccy (Founding Engineer) + Ads Agent

## Overview

Simpli.fi powers SpecTarget's geo-fencing campaigns — a core competitive moat. SpecTarget is in the top 2% nationally for geo-fencing capability. Key use cases:

- **Healthcare:** Target patients at competitor clinics, hospitals, specialty practices
- **Political:** Target voters at polling locations, campaign events, party HQ
- **Local business:** Conquest competitor storefronts, target event venues

## Authentication

```
SIMPLIIFI_API_KEY=<your-api-key>
SIMPLIIFI_BASE_URL=https://app.simpli.fi/api  # verify with Simpli.fi docs
```

## Key Endpoints

> Placeholder — confirm with Simpli.fi API documentation.

| Endpoint | Purpose |
|----------|---------|
| `POST /campaigns` | Create geo-fence campaign |
| `GET /campaigns/{id}` | Get campaign status |
| `POST /campaigns/{id}/geo_fences` | Add geo-fence polygon(s) |
| `GET /campaigns/{id}/report` | Performance data |
| `GET /audiences` | List available audience segments |

## Geo-Fence Campaign Flow

```
1. Define target locations (address list, polygon coordinates, or POI categories)
2. POST /campaigns — create campaign shell
3. POST /campaigns/{id}/geo_fences — attach fence geometries
4. Set audience params (dwell time, recency, frequency caps)
5. Launch and monitor via GET /campaigns/{id}/report
6. Feed location visit data → Analytics agent
```

## Targeting Capabilities

- **Address-based fencing:** Upload address list → Simpli.fi geocodes and creates polygons
- **Polygon fencing:** Custom GeoJSON shapes for precise boundary control
- **Category fencing:** Pre-built POI categories (hospitals, clinics, auto dealers, etc.)
- **Retargeting:** Re-reach devices seen inside a fence

## Compliance Notes

- **HIPAA:** Healthcare geo-fencing campaigns that target patients require HIPAA-compliant data handling. Do NOT use patient-specific data for audience building. Use general location targeting only.
- **Location precision:** Simpli.fi can target to building level. Ensure targeting scope is appropriate for the use case.
- **EU/CCPA:** Location data has heightened privacy sensitivity. Confirm data handling with legal before new verticals.

## Integration Checklist (Phase 3)

- [ ] Confirm API endpoints and auth with Simpli.fi account team
- [ ] Implement `SimplifiClient` in `packages/agent-utils/src/clients/simpliifi.ts`
- [ ] Build geo-fence campaign creation workflow in Ads agent
- [ ] Implement address-to-polygon geocoding pipeline
- [ ] Wire location visit data → Analytics agent
- [ ] HIPAA compliance review for healthcare use cases
