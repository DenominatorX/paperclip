// Distance calculations using OSM Overpass API with PointOfInterest DB cache
// No API key required for Overpass; optional GOOGLE_MAPS_API_KEY for Distance Matrix
//
// Cache strategy: before querying Overpass, check the PointOfInterest table for
// matching POIs within a bounding box. If cache is warm (≥1 result), use it.
// After a cache-miss query, persist found POIs so subsequent listings benefit.

import { haversineDistanceMiles } from '@/lib/distance';
import { getPrisma } from '@/lib/prisma';

export interface DistanceResult {
  distBeachMiles?: number;
  distHospitalMiles?: number;
  distGroceryMiles?: number;
  distAirportMiles?: number;
  distSchoolElementaryMiles?: number;
  distSchoolMiddleMiles?: number;
  distSchoolHighMiles?: number;
  restaurantCountWithin1Mile?: number;
}

interface OsmElement {
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface CachedPoi {
  lat: number;
  lng: number;
  name: string;
  metadata?: string | null;
}

// ── POI cache helpers ─────────────────────────────────────────────────────────

/** Bounding-box delta (~50 miles) for cache lookup */
const CACHE_BOX_DEG = 0.75;

/** Read POIs of a given type near a point from the DB */
async function getCachedPois(type: string, lat: number, lng: number): Promise<CachedPoi[]> {
  return getPrisma().pointOfInterest.findMany({
    where: {
      type,
      lat: { gte: lat - CACHE_BOX_DEG, lte: lat + CACHE_BOX_DEG },
      lng: { gte: lng - CACHE_BOX_DEG, lte: lng + CACHE_BOX_DEG },
    },
    select: { lat: true, lng: true, name: true, metadata: true },
  });
}

/** Upsert a POI into the cache (name + type = natural key) */
async function cachePois(type: string, elements: OsmElement[]): Promise<void> {
  for (const el of elements) {
    const elLat = el.lat ?? el.center?.lat;
    const elLng = el.lon ?? el.center?.lon;
    if (elLat == null || elLng == null) continue;
    const name = el.tags?.name ?? el.tags?.['amenity'] ?? el.tags?.['shop'] ?? type;
    try {
      await getPrisma().pointOfInterest.upsert({
        where: { id: `osm-${type}-${Math.round(elLat * 1000)}-${Math.round(elLng * 1000)}` },
        create: {
          id: `osm-${type}-${Math.round(elLat * 1000)}-${Math.round(elLng * 1000)}`,
          name,
          type,
          lat: elLat,
          lng: elLng,
        },
        update: { name, lat: elLat, lng: elLng },
      });
    } catch {
      // ignore individual cache write failures
    }
  }
}

// ── Overpass query ────────────────────────────────────────────────────────────

/** Query Overpass API for POIs near a lat/lng */
async function queryOverpass(
  lat: number,
  lng: number,
  osmQuery: string,
  radiusMeters = 5000,
): Promise<OsmElement[]> {
  const query = `[out:json][timeout:15];(${osmQuery.replace(/\$LAT/g, String(lat)).replace(/\$LNG/g, String(lng)).replace(/\$RADIUS/g, String(radiusMeters))});out center 20;`;

  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(20_000),
    });

    if (!res.ok) return [];
    const data = await res.json();
    return (data?.elements ?? []) as OsmElement[];
  } catch {
    return [];
  }
}

// ── Distance helpers ──────────────────────────────────────────────────────────

function closestDistMiles(lat: number, lng: number, points: { lat: number; lng: number }[]): number | undefined {
  if (points.length === 0) return undefined;
  let minDist = Infinity;
  for (const p of points) {
    const d = haversineDistanceMiles(lat, lng, p.lat, p.lng);
    if (d < minDist) minDist = d;
  }
  return minDist === Infinity ? undefined : Math.round(minDist * 100) / 100;
}

function osmToPoints(elements: OsmElement[]): { lat: number; lng: number }[] {
  return elements
    .map((el) => ({ lat: el.lat ?? el.center?.lat, lng: el.lon ?? el.center?.lon }))
    .filter((p): p is { lat: number; lng: number } => p.lat != null && p.lng != null);
}

/** Fetch (with cache) POIs of a type. Returns {lat,lng} array. */
async function fetchPois(
  type: string,
  lat: number,
  lng: number,
  osmQuery: string,
  radiusMeters: number,
): Promise<{ lat: number; lng: number; tags?: Record<string, string> }[]> {
  const cached = await getCachedPois(type, lat, lng);
  if (cached.length > 0) {
    return cached.map((c) => ({ lat: c.lat, lng: c.lng }));
  }

  // Cache miss — query Overpass
  const elements = await queryOverpass(lat, lng, osmQuery, radiusMeters);
  if (elements.length > 0) {
    await cachePois(type, elements);
  }
  return osmToPoints(elements);
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function fetchDistances(lat: number, lng: number): Promise<DistanceResult> {
  const result: DistanceResult = {};

  const [hospitals, groceries, airports, schools, restaurants, beaches] = await Promise.all([
    fetchPois(
      'hospital',
      lat, lng,
      'node["amenity"="hospital"](around:$RADIUS,$LAT,$LNG);way["amenity"="hospital"](around:$RADIUS,$LAT,$LNG);',
      15000,
    ),
    fetchPois(
      'grocery',
      lat, lng,
      'node["shop"~"supermarket|grocery"](around:$RADIUS,$LAT,$LNG);way["shop"~"supermarket|grocery"](around:$RADIUS,$LAT,$LNG);',
      5000,
    ),
    fetchPois(
      'airport',
      lat, lng,
      'node["aeroway"="aerodrome"](around:$RADIUS,$LAT,$LNG);way["aeroway"="aerodrome"](around:$RADIUS,$LAT,$LNG);',
      50000,
    ),
    fetchPois(
      'school',
      lat, lng,
      'node["amenity"="school"](around:$RADIUS,$LAT,$LNG);way["amenity"="school"](around:$RADIUS,$LAT,$LNG);',
      8000,
    ),
    // Restaurants within 1 mile — always live query (too volatile to cache well)
    queryOverpass(lat, lng, 'node["amenity"="restaurant"](around:1609,$LAT,$LNG);', 1609),
    // Beach — OSM natural=beach within 30 miles for any US location
    fetchPois(
      'beach',
      lat, lng,
      'node["natural"="beach"](around:$RADIUS,$LAT,$LNG);way["natural"="beach"](around:$RADIUS,$LAT,$LNG);',
      50000,
    ),
  ]);

  result.distHospitalMiles = closestDistMiles(lat, lng, hospitals);
  result.distGroceryMiles = closestDistMiles(lat, lng, groceries);
  result.distAirportMiles = closestDistMiles(lat, lng, airports);
  result.restaurantCountWithin1Mile = restaurants.length;

  // Nearest beach from OSM
  result.distBeachMiles = closestDistMiles(lat, lng, beaches);

  // Schools — differentiate by level tags
  const elementary = schools.filter((s) => {
    const tags = (s as { tags?: Record<string, string> }).tags ?? {};
    return /primary|elementary/i.test(tags['isced:level'] ?? tags['name'] ?? '');
  });
  const middle = schools.filter((s) => {
    const tags = (s as { tags?: Record<string, string> }).tags ?? {};
    return /middle|junior/i.test(tags['isced:level'] ?? tags['name'] ?? '');
  });
  const high = schools.filter((s) => {
    const tags = (s as { tags?: Record<string, string> }).tags ?? {};
    return /high|secondary/i.test(tags['isced:level'] ?? tags['name'] ?? '');
  });

  result.distSchoolElementaryMiles = closestDistMiles(lat, lng, elementary.length ? elementary : schools);
  result.distSchoolMiddleMiles = closestDistMiles(lat, lng, middle.length ? middle : schools);
  result.distSchoolHighMiles = closestDistMiles(lat, lng, high.length ? high : schools);

  return result;
}
