// Distance calculations using Open-Elevation + OSM Overpass API (Haversine fallback)
// No API key required for Overpass; optional GOOGLE_MAPS_API_KEY for Distance Matrix

import { haversineDistanceMiles } from '@/lib/distance';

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

function closestDistMiles(lat: number, lng: number, elements: OsmElement[]): number | undefined {
  if (elements.length === 0) return undefined;
  let minDist = Infinity;
  for (const el of elements) {
    const elLat = el.lat ?? el.center?.lat;
    const elLng = el.lon ?? el.center?.lon;
    if (elLat == null || elLng == null) continue;
    const d = haversineDistanceMiles(lat, lng, elLat, elLng);
    if (d < minDist) minDist = d;
  }
  return minDist === Infinity ? undefined : Math.round(minDist * 100) / 100;
}

export async function fetchDistances(lat: number, lng: number): Promise<DistanceResult> {
  const result: DistanceResult = {};

  // Run queries in parallel to reduce latency
  const [hospitals, groceries, airports, schools, restaurants] = await Promise.all([
    queryOverpass(lat, lng, 'node["amenity"="hospital"](around:$RADIUS,$LAT,$LNG);way["amenity"="hospital"](around:$RADIUS,$LAT,$LNG);', 15000),
    queryOverpass(lat, lng, 'node["shop"~"supermarket|grocery"](around:$RADIUS,$LAT,$LNG);way["shop"~"supermarket|grocery"](around:$RADIUS,$LAT,$LNG);', 5000),
    queryOverpass(lat, lng, 'node["aeroway"="aerodrome"](around:$RADIUS,$LAT,$LNG);way["aeroway"="aerodrome"](around:$RADIUS,$LAT,$LNG);', 50000),
    queryOverpass(lat, lng, 'node["amenity"="school"](around:$RADIUS,$LAT,$LNG);way["amenity"="school"](around:$RADIUS,$LAT,$LNG);', 8000),
    queryOverpass(lat, lng, 'node["amenity"="restaurant"](around:1609,$LAT,$LNG);', 1609),
  ]);

  result.distHospitalMiles = closestDistMiles(lat, lng, hospitals);
  result.distGroceryMiles = closestDistMiles(lat, lng, groceries);
  result.distAirportMiles = closestDistMiles(lat, lng, airports);

  // Schools — try to differentiate by education level tag
  const elementary = schools.filter((s) =>
    /primary|elementary/i.test(s.tags?.['isced:level'] ?? s.tags?.['name'] ?? ''),
  );
  const middle = schools.filter((s) =>
    /middle|junior/i.test(s.tags?.['isced:level'] ?? s.tags?.['name'] ?? ''),
  );
  const high = schools.filter((s) =>
    /high|secondary/i.test(s.tags?.['isced:level'] ?? s.tags?.['name'] ?? ''),
  );

  result.distSchoolElementaryMiles = closestDistMiles(lat, lng, elementary.length ? elementary : schools);
  result.distSchoolMiddleMiles = closestDistMiles(lat, lng, middle.length ? middle : schools);
  result.distSchoolHighMiles = closestDistMiles(lat, lng, high.length ? high : schools);
  result.restaurantCountWithin1Mile = restaurants.length;

  return result;
}
