export const runtime = 'edge';
// POST /api/refresh — manual refresh trigger (board-accessible)
// Runs all scrapers and returns a summary

import { NextRequest, NextResponse } from 'next/server';
import { runAllScrapers } from '@/lib/scrapers';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    // Accept optional location params in body; fall back to saved locations
    let params: Record<string, unknown> = {};
    try {
      const body = await req.json();
      params = (body ?? {}) as Record<string, unknown>;
    } catch { /* no body */ }

    const { getPrisma } = await import('@/lib/prisma');
    const db = getPrisma();

    if (!params.city && !params.zip) {
      // Re-scrape all saved search locations
      const locations = await db.searchLocation.findMany({ take: 10 });
      if (locations.length > 0) {
        const results = await Promise.all(
          locations.map((l) => runAllScrapers({ city: l.city ?? undefined, state: l.state ?? undefined, zip: l.zip ?? undefined, radiusMiles: l.radiusMiles, label: l.label })),
        );
        return NextResponse.json({ ok: true, results });
      }
    }

    const result = await runAllScrapers(params as Parameters<typeof runAllScrapers>[0]);
    return NextResponse.json({ ok: true, result });
  } catch (err) {
    console.error('[refresh] error:', err);
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
