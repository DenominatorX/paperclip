export const runtime = 'edge';
// GET  /api/locations — list saved SearchLocations
// POST /api/locations — save a new SearchLocation

import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const locations = await getPrisma().searchLocation.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { scrapeRuns: true } },
    },
  });

  return NextResponse.json({ locations });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const city        = typeof body.city   === 'string' ? body.city.trim()   : undefined;
  const state       = typeof body.state  === 'string' ? body.state.trim()  : undefined;
  const zip         = typeof body.zip    === 'string' ? body.zip.trim()    : undefined;
  const radiusMiles = typeof body.radius === 'number' ? body.radius : 25;
  const label       = typeof body.label  === 'string' ? body.label.trim()
    : city && state ? `${city}, ${state}` : zip ?? undefined;

  if (!city && !zip) {
    return NextResponse.json({ error: 'Provide city+state or zip' }, { status: 400 });
  }
  if (!label) {
    return NextResponse.json({ error: 'Could not derive a label — provide label, city+state, or zip' }, { status: 400 });
  }

  // Upsert by label so duplicate saves are idempotent
  const existing = await getPrisma().searchLocation.findFirst({ where: { label } });
  if (existing) {
    const updated = await getPrisma().searchLocation.update({
      where: { id: existing.id },
      data: { city, state, zip, radiusMiles },
    });
    return NextResponse.json({ ok: true, created: false, location: updated });
  }

  const location = await getPrisma().searchLocation.create({
    data: { label, city, state, zip, radiusMiles },
  });

  return NextResponse.json({ ok: true, created: true, location }, { status: 201 });
}
