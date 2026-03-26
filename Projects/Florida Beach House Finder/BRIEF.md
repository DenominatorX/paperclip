# Florida Beach House Finder — Project Brief

**Product:** EchoHome (AAPIMP Product Lane)
**Version:** 1.0 | March 2026
**BRD Source:** `/Users/DX-1/Downloads/Florida-Beach-House-Finder-BRD-v1.0.docx`

## Purpose
AI-powered real estate aggregation app to help the owner's sister find a sandy beach home in Florida. Designed for a former IRS Executive — high-level, elegant, and frictionless.

## Stack
- **Framework:** Next.js 14 (App Router, TypeScript)
- **DB:** SQLite + Prisma ORM
- **Styling:** Tailwind CSS (3 elegant themes)
- **Hosting:** Cloudflare (user preference; BRD references Vercel/BigMac as alt)
- **APIs:** RapidAPI (Zillow + Realtor.com), Redfin Stingray, Anthropic Claude fallback

## Key Requirements
- 3+ bed, 2+ bath single-family homes under $400K, near sandy Florida beaches
- NO condos, marinas, bayfront-only, mobile homes, or vacant lots
- 8 Florida coastal regions + "All Florida" drill-down
- Mobile-first (bottom-sheet filters/detail), tablet, and desktop layouts
- 3 elegant/crisp professional themes suited for a high-level female executive
- Working deep links to Zillow, Redfin, Realtor.com for every listing
- Daily auto-refresh + manual refresh button
- Stats bar: total found, avg price, lowest price, pool count
- Pool badge (blue) and Pool-Ready badge (gold)

## Build Phases
1. **Schema** — Prisma schema + beach database (100+ FL sandy beaches with GPS)
2. **Scrapers** — Zillow (RapidAPI), Redfin (Stingray), Realtor (RapidAPI), Claude fallback
3. **API Routes** — GET /api/listings, POST /api/refresh, cron endpoint
4. **Frontend** — All UI components: cards, filters, detail panel, stats bar, themes
5. **Integration** — End-to-end: search → scrape → display → link
6. **Polish** — Error states, loading skeletons, graceful degradation

## Environment Variables Needed
```
RAPIDAPI_KEY=<RapidAPI key for Zillow + Realtor.com>
ANTHROPIC_API_KEY=<Anthropic API key>
DATABASE_URL=file:./dev.db
CRON_SECRET=<secret for cron endpoint>
NEXT_PUBLIC_APP_URL=<public URL>
```

## Notes for Board
- Hosting: User wants **Cloudflare** (not Vercel). Clarify if Cloudflare Pages + Workers or self-hosted.
- DenominatorX.com dashboard integration: Need configuration details from board when ready.
- API keys (RAPIDAPI_KEY, ANTHROPIC_API_KEY) need to be provided by the user.
