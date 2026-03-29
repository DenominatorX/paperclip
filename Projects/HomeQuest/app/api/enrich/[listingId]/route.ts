export const runtime = 'edge';
// GET /api/enrich/:listingId
// On-demand enrichment for a single listing — re-runs enrichment pipeline and returns updated record.

import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/prisma';
import { enrichListing } from '@/lib/enrichment';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: NextRequest,
  { params }: { params: { listingId: string } },
) {
  const { listingId } = params;

  const db = getPrisma();
  const listing = await db.listing.findUnique({ where: { id: listingId } });
  if (!listing) {
    return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
  }

  const updates = await enrichListing({
    id: listing.id,
    lat: listing.lat ?? undefined,
    lng: listing.lng ?? undefined,
    address: listing.address,
    city: listing.city,
    state: listing.state,
    zip: listing.zip,
    price: listing.price,
    sqft: listing.sqft ?? undefined,
    description: listing.description,
  });

  const updated = await db.listing.update({
    where: { id: listingId },
    data: updates,
  });

  return NextResponse.json({
    ok: true,
    enriched: Object.keys(updates).length,
    listing: { ...updated, images: parseImages(updated.images) },
  });
}

function parseImages(raw: string): string[] {
  try { return JSON.parse(raw); } catch { return []; }
}
