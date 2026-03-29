export const runtime = 'edge';
// GET /api/photo?propertyId=XXXXXX
// Fetches first photo URL from Redfin's aboveTheFold API and caches in DB

import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const propertyId = req.nextUrl.searchParams.get('propertyId');
  if (!propertyId || !/^\d+$/.test(propertyId)) {
    return NextResponse.json({ error: 'invalid propertyId' }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://www.redfin.com/stingray/api/home/details/aboveTheFold?propertyId=${propertyId}&accessLevel=3`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          'Referer': 'https://www.redfin.com/',
        },
        cache: 'no-store',
        signal: AbortSignal.timeout(8_000),
      }
    );

    if (!res.ok) return NextResponse.json({ url: null }, { status: 200 });

    const text = await res.text();
    const clean = text.replace(/^\{\}&&/, '');
    const json = JSON.parse(clean);
    const photos: { photoUrls?: { nonFullScreenPhotoUrlCompressed?: string; fullScreenPhotoUrl?: string } }[] =
      json?.payload?.mediaBrowserInfo?.photos ?? [];

    const photoUrl = photos[0]?.photoUrls?.nonFullScreenPhotoUrlCompressed
      ?? photos[0]?.photoUrls?.fullScreenPhotoUrl
      ?? null;

    // Cache into the listing row if we have a sourceUrl match
    if (photoUrl) {
      const sourceUrl = `https://www.redfin.com`;
      // Find listing by propertyId in sourceUrl
      const listing = await getPrisma().listing.findFirst({
        where: { sourceUrl: { contains: `/home/${propertyId}` } },
        select: { id: true, images: true },
      });
      if (listing) {
        const existing: string[] = (() => { try { return JSON.parse(listing.images); } catch { return []; } })();
        if (existing.length === 0) {
          const allUrls = photos
            .map(p => p.photoUrls?.nonFullScreenPhotoUrlCompressed ?? p.photoUrls?.fullScreenPhotoUrl)
            .filter(Boolean) as string[];
          await getPrisma().listing.update({
            where: { id: listing.id },
            data: { images: JSON.stringify(allUrls.slice(0, 10)) },
          });
        }
      }
    }

    return NextResponse.json({ url: photoUrl });
  } catch {
    return NextResponse.json({ url: null }, { status: 200 });
  }
}
