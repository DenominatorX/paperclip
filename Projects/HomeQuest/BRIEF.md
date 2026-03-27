# HomeQuest — Project Brief

**Product:** HomeQuest (Advanced Home Search)
**Version:** 1.0 | March 2026
**Forked from:** Florida Beach House Finder (EchoHome)

## Purpose
AI-powered real estate aggregation app for searching homes anywhere in the US with 75+ advanced criteria unavailable on standard listing sites. Built for the owner's wife — elegant, intelligent, and deeply filterable.

## Stack
- **Framework:** Next.js 14 (App Router, TypeScript)
- **DB:** SQLite + Prisma ORM
- **Styling:** Tailwind CSS (3 elegant themes)
- **Hosting:** Cloudflare (Pages + Workers preferred)
- **APIs:** RapidAPI (Zillow + Realtor.com), Redfin Stingray, Anthropic Claude fallback

## Key Requirements
- Search any US city, state, or zip — not FL-specific
- 3+ bed, 2+ bath single-family homes at configurable price ranges
- 75+ advanced search criteria (see Prisma schema for full list)
- Mobile-first (bottom-sheet filters/detail), tablet, and desktop layouts
- 3 elegant themes
- Working deep links to Zillow, Redfin, Realtor.com for every listing
- Daily auto-refresh + manual refresh button
- Stats bar: total found, avg price, lowest price, pool count
- Pool badge and Pool-Ready badge

## Advanced Criteria Categories (75+ fields)
1. **HOA & Community** — monthly fees, sentiment score, rental/pet/RV allowances, CDD fee, gated, age-restricted
2. **Advanced Financials** — price/sqft, property taxes, appreciation rate, rental income potential, days on market, price reductions, est. monthly payment, est. insurance
3. **Safety & Hazard** — FEMA flood zone, flood insurance cost, hurricane zone, storm surge risk, wildfire risk, crime index (overall, violent, property)
4. **Environment & Livability** — elevation, AQI, noise level, tree canopy %, Walk Score, Bike Score, natural light rating, west-facing backyard
5. **Utilities & Infrastructure** — internet tier, cell signal, power outage hours/yr, water source, sewer/septic, solar potential
6. **Property Features** — pool type, garage capacity, driveway type, EV charger, solar panels, smart home, basement, backyard privacy score
7. **Distance** (17 proximity fields) — beach, schools (elem/middle/high), hospital, urgent care, pharmacy, grocery, Target, gym, airport, highway, golf course, tennis/pickleball, farmers market, HOA office, restaurant count within 1 mile
8. **Schools** — elementary/middle/high ratings (0-10), school district name

## Data Model
See `prisma/schema.prisma` for full field definitions.

Key models:
- `Listing` — property listing with all 75+ advanced fields
- `ScrapeRun` — scrape job audit log
- `SearchLocation` — user-saved search locations (city, state, zip, radius, label)

## Build Phases
1. **Schema** ✅ — Prisma schema with 75+ fields, SearchLocation model, dev.db created
2. **Scrapers** — Zillow (RapidAPI), Redfin (Stingray), Realtor (RapidAPI), Claude fallback
3. **API Routes** — GET /api/listings (with advanced filters), POST /api/refresh, cron endpoint
4. **Frontend** — Advanced FilterPanel, listing cards with new fields, detail panel, location search
5. **Integration** — End-to-end: location search → scrape → display → link
6. **Polish** — Error states, loading skeletons, graceful degradation

## Environment Variables Needed
```
# Core (required)
RAPIDAPI_KEY=<RapidAPI key for Zillow + Realtor.com>
ANTHROPIC_API_KEY=<Anthropic API key>
DATABASE_URL=file:./prisma/dev.db
CRON_SECRET=<secret for cron endpoint>
NEXT_PUBLIC_APP_URL=<public URL>

# Enrichment APIs (optional — fields left null if key absent)
WALKSCORE_API_KEY=<Walk Score API key — api.walkscore.com>
AIRNOW_API_KEY=<AirNow API key — airnowapi.org (free)>
GREATSCHOOLS_API_KEY=<GreatSchools API key — greatschools.org>
FRED_API_KEY=<FRED API key — fred.stlouisfed.org (free, optional — falls back to hardcoded 7% rate)>
```

### Enrichment API Notes
- **Walk Score** (`WALKSCORE_API_KEY`): Free tier at api.walkscore.com — populates `walkScore`, `bikeScore`
- **AirNow** (`AIRNOW_API_KEY`): Free at airnowapi.org — populates `aqiAvg`
- **GreatSchools** (`GREATSCHOOLS_API_KEY`): Requires account at greatschools.org — populates school ratings and distances
- **FRED** (`FRED_API_KEY`): Free at fred.stlouisfed.org — used for current 30yr mortgage rate in payment estimates
- **FEMA flood zones**: No key required — uses public NFHL WFS endpoint
- **Distances** (hospital, grocery, airport, schools): No key required — uses OpenStreetMap Overpass API (Haversine)
- **Crime** (CrimeGrade.org): No key required — uses public endpoint
- **Elevation**: No key required — uses open-elevation.com

## Notes
- Hosting: Cloudflare preferred
- API keys (RAPIDAPI_KEY, ANTHROPIC_API_KEY) need to be provided by the user
- Location search will replace the FL region pill bar in Phase 4
