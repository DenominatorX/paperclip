export const runtime = 'edge';
// GET  /api/saved-searches — list all saved search configs
// POST /api/saved-searches — save a new search config

import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const searches = await getPrisma().savedSearch.findMany({
    orderBy: { updatedAt: 'desc' },
  });

  return NextResponse.json({ searches });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const name     = typeof body.name    === 'string' ? body.name.trim()    : undefined;
  const filters  = body.filters != null ? JSON.stringify(body.filters)     : undefined;
  const location = typeof body.location === 'string' ? body.location.trim() : undefined;

  if (!name) return NextResponse.json({ error: 'name is required' }, { status: 400 });
  if (!filters) return NextResponse.json({ error: 'filters is required' }, { status: 400 });

  const search = await getPrisma().savedSearch.create({
    data: { name, filters, location },
  });

  return NextResponse.json({ ok: true, search }, { status: 201 });
}
