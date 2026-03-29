export const runtime = 'edge';
// POST /api/search
// Trigger a fresh scrape for a given location. Returns scrapeRunId for polling.

import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/prisma';
import { runAllScrapers } from '@/lib/scrapers';
import type { SearchParams } from '@/lib/scrapers';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const city  = typeof body.city  === 'string' ? body.city.trim()  : undefined;
  const state = typeof body.state === 'string' ? body.state.trim() : undefined;
  const zip   = typeof body.zip   === 'string' ? body.zip.trim()   : undefined;
  const radius = typeof body.radius === 'number' ? body.radius : 25;
  const label = typeof body.label === 'string' ? body.label.trim()
    : (city && state ? `${city}, ${state}` : zip ?? 'Search');

  if (!city && !zip) {
    return NextResponse.json({ error: 'Provide city+state or zip' }, { status: 400 });
  }

  // Save location to DB — find existing or create
  let location = await getPrisma().searchLocation.findFirst({ where: { label } });
  if (!location) {
    location = await getPrisma().searchLocation.create({
      data: { city, state, zip, radiusMiles: radius, label },
    });
  }

  // Create a tracking run record immediately
  const scrapeRun = await getPrisma().scrapeRun.create({
    data: { source: 'search', status: 'running' },
  });

  const params: SearchParams = { city, state, zip, radiusMiles: radius, label };

  // Fire-and-forget scrape — updates scrapeRun on completion
  runAllScrapers(params)
    .then(async (result) => {
      await getPrisma().scrapeRun.update({
        where: { id: scrapeRun.id },
        data: {
          status: 'done',
          found: result.totals.created + result.totals.updated + result.totals.skipped,
          saved: result.totals.created + result.totals.updated,
          finishedAt: new Date(),
        },
      });
    })
    .catch(async (err) => {
      await getPrisma().scrapeRun.update({
        where: { id: scrapeRun.id },
        data: { status: 'error', error: String(err), finishedAt: new Date() },
      });
    });

  return NextResponse.json({
    ok: true,
    scrapeRunId: scrapeRun.id,
    locationId: location.id,
    label,
    message: `Scraping ${label} in background. Poll GET /api/listings?region=${encodeURIComponent(label)} for results.`,
  });
}
