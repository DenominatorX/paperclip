// Normalizer — converts raw scraper output into NormalizedListing
// and persists to SQLite via Prisma (upsert on source+sourceId)

import { prisma } from '@/lib/prisma';
import { haversineDistanceMiles, isPoolReady, detectPool, isExcluded } from '@/lib/distance';
import { BEACHES } from '@/data/beaches';
import type { NormalizedListing } from './types';

/** Find nearest beach and distance for any lat/lng — works globally (just returns big distances far from FL) */
function computeBeachProximity(lat: number, lng: number): {
  nearestBeach: string;
  beachDistanceMiles: number;
  beachProximity: string;
} {
  let nearest = BEACHES[0];
  let minDist = Infinity;

  for (const beach of BEACHES) {
    const dist = haversineDistanceMiles(lat, lng, beach.lat, beach.lng);
    if (dist < minDist) {
      minDist = dist;
      nearest = beach;
    }
  }

  const distanceMiles = Math.round(minDist * 100) / 100;
  let beachProximity = 'far';
  if (distanceMiles <= 0.5) beachProximity = 'walkable';
  else if (distanceMiles <= 1.0) beachProximity = 'close';
  else if (distanceMiles <= 3.0) beachProximity = 'nearby';

  return { nearestBeach: nearest.name, beachDistanceMiles: distanceMiles, beachProximity };
}

export interface SaveResult {
  created: number;
  updated: number;
  skipped: number;
}

/**
 * Persist a batch of normalized listings to the DB.
 * @param listing - normalized listing data
 * @param regionLabel - human-readable region label (e.g. "Austin, TX") for the DB region field
 */
export async function saveListing(
  listing: NormalizedListing,
  regionLabel = 'All',
): Promise<'created' | 'updated' | 'skipped'> {
  const desc = `${listing.description ?? ''} ${listing.propertyType ?? ''}`;

  if (isExcluded(listing.propertyType ?? '', listing.description ?? '')) {
    return 'skipped';
  }

  const propType = (listing.propertyType ?? '').toLowerCase();
  if (propType) {
    if (propType.includes('condo') || propType.includes('townhouse') || propType.includes('land') || propType.includes('mobile')) {
      return 'skipped';
    }
  }

  let nearestBeach = 'Unknown';
  let beachDistanceMiles = 999;
  let beachProximity = 'far';

  if (listing.lat && listing.lng) {
    const result = computeBeachProximity(listing.lat, listing.lng);
    nearestBeach = result.nearestBeach;
    beachDistanceMiles = result.beachDistanceMiles;
    beachProximity = result.beachProximity;
  }

  const hasPool = detectPool(desc);
  const poolReady = isPoolReady(listing.lotSizeSqft);

  const data = {
    source: listing.source,
    sourceId: String(listing.sourceId),
    sourceUrl: listing.sourceUrl,
    address: listing.address,
    city: listing.city,
    state: listing.state || '',
    zip: listing.zip,
    region: regionLabel,
    price: listing.price,
    beds: listing.beds,
    baths: listing.baths,
    sqft: listing.sqft ?? null,
    lotSizeSqft: listing.lotSizeSqft ?? null,
    hasPool,
    poolReady,
    hasParking: listing.hasParking ?? false,
    yearBuilt: listing.yearBuilt ?? null,
    nearestBeach,
    beachDistanceMiles,
    beachProximity,
    lat: listing.lat ?? null,
    lng: listing.lng ?? null,
    images: JSON.stringify(listing.images ?? []),
    description: listing.description ?? null,
    listedAt: listing.listedAt ?? null,
    isActive: true,
  };

  const existing = await prisma.listing.findUnique({
    where: { source_sourceId: { source: listing.source, sourceId: String(listing.sourceId) } },
    select: { id: true },
  });

  if (existing) {
    await prisma.listing.update({ where: { id: existing.id }, data: { ...data, scrapedAt: new Date() } });
    return 'updated';
  }

  await prisma.listing.create({ data });
  return 'created';
}

export async function saveListings(
  listings: NormalizedListing[],
  regionLabel = 'All',
): Promise<SaveResult> {
  const result: SaveResult = { created: 0, updated: 0, skipped: 0 };
  for (const l of listings) {
    const r = await saveListing(l, regionLabel);
    result[r]++;
  }
  return result;
}
