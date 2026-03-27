// Redfin scraper — Stingray internal API (no key required, public endpoints)
// BRD Section 5.2 — Rate limit: 100 calls/day; strip {}&&& prefix from responses
// Uses JSON /api/gis endpoint (not CSV) to obtain photo URLs inline

import type { NormalizedListing, SearchParams } from './types';

const BASE_URL = 'https://www.redfin.com/stingray';

/** Strip the {}&&& or {}&&  prefix Redfin prepends to all stingray API responses */
function stripPrefix(text: string): string {
  return text.replace(/^\{\}&&& ?/, '').replace(/^\{\}&& ?/, '').trim();
}

/**
 * Look up a Redfin region ID for any city/state/zip using the autocomplete endpoint.
 * Returns the first matching region_id and region_type.
 */
async function resolveRegion(
  query: string,
): Promise<{ regionId: string; regionType: string } | null> {
  try {
    const params = new URLSearchParams({ location: query, v: '2', al: '1' });
    const res = await fetch(`${BASE_URL}/do/location-autocomplete?${params}`, {
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Referer': 'https://www.redfin.com/',
      },
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) return null;

    const text = await res.text();
    const clean = stripPrefix(text);
    const json = JSON.parse(clean);

    // Payload is an array of sections; find city/zip/neighborhood matches
    const sections: unknown[] = json?.payload?.sections ?? [];
    for (const section of sections) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rows: unknown[] = (section as any)?.rows ?? [];
      for (const row of rows) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const r = row as any;
        const id = r?.id?.tableId ?? r?.id?.regionId;
        const type = r?.id?.type ?? r?.type;
        if (id && type) {
          return { regionId: String(id), regionType: String(type) };
        }
      }
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Build a Redfin CDN photo URL from the data available in the gis JSON response.
 */
function buildPhotoUrl(
  dataSourceId: number,
  mlsId: string,
  photosValue: string,
): string | null {
  if (!dataSourceId || !mlsId || !photosValue) return null;
  const firstRange = photosValue.split(',')[0];
  const colonIdx = firstRange.lastIndexOf(':');
  if (colonIdx === -1) return null;
  const firstPhotoIdx = firstRange.slice(colonIdx + 1);
  const lastThree = mlsId.slice(-3);
  return `https://ssl.cdn-redfin.com/photo/${dataSourceId}/mbphotov3/${lastThree}/genMid.${mlsId}_${firstPhotoIdx}.jpg`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeGisHome(h: any, params: SearchParams): NormalizedListing | null {
  const mlsId: string = h.mlsId?.value ?? '';
  if (!mlsId) return null;

  const price: number = h.price?.value ?? 0;
  const maxPrice = params.maxPrice ?? 800000;
  if (!price || price > maxPrice) return null;

  const minBeds = params.minBeds ?? 3;
  const minBaths = params.minBaths ?? 2;

  const beds: number = h.beds ?? 0;
  const baths: number = h.baths ?? 0;
  if (beds < minBeds || baths < minBaths) return null;

  const city: string = h.city ?? '';
  const state: string = h.state ?? (params.state ?? '');
  if (!city) return null;

  const uiTypeNum = Number(h.uiPropertyType ?? 0);
  if (uiTypeNum === 2 || uiTypeNum === 4 || uiTypeNum === 5 || uiTypeNum === 6) return null;

  const lat: number | undefined = h.latLong?.value?.latitude;
  const lng: number | undefined = h.latLong?.value?.longitude;

  const propertyUrl = h.url
    ? (h.url.startsWith('http') ? h.url : `https://www.redfin.com${h.url}`)
    : 'https://www.redfin.com';

  const photoUrl = buildPhotoUrl(h.dataSourceId, mlsId, h.photos?.value ?? '');
  const images: string[] = photoUrl ? [photoUrl] : [];

  return {
    source: 'redfin',
    sourceId: mlsId,
    sourceUrl: propertyUrl,
    address: [h.streetLine?.value, h.unitNumber?.value ?? (typeof h.unitNumber === 'string' ? h.unitNumber : null)].filter(Boolean).join(' ') || '',
    city,
    state,
    zip: String(h.zip?.value ?? h.zip ?? h.postalCode?.value ?? h.postalCode ?? ''),
    price,
    beds,
    baths,
    sqft: h.sqFt?.value ?? undefined,
    lotSizeSqft: h.lotSize?.value ?? undefined,
    lat,
    lng,
    images,
    propertyType: h.uiPropertyType != null ? String(h.uiPropertyType) : (h.propertyType ?? undefined),
    yearBuilt: h.yearBuilt?.value ?? (typeof h.yearBuilt === 'number' ? h.yearBuilt : undefined),
    listedAt: undefined,
  };
}

async function fetchRegionListings(
  regionId: string,
  regionType: string,
  params: SearchParams,
): Promise<NormalizedListing[]> {
  const maxPrice = params.maxPrice ?? 800000;
  const minBeds = params.minBeds ?? 3;
  const minBaths = params.minBaths ?? 2;

  const queryParams = new URLSearchParams({
    al: '1',
    has_deal: 'false',
    max_price: String(maxPrice),
    min_beds: String(minBeds),
    min_baths: String(minBaths),
    num_homes: '100',
    ord: 'days-on-redfin-asc',
    property_type: 'house',
    region_id: regionId,
    region_type: regionType,
    sf: '1,2,3,5,6,7',
    status: '9',
    uipt: '1',
    v: '8',
  });

  try {
    const res = await fetch(`${BASE_URL}/api/gis?${queryParams}`, {
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Referer': 'https://www.redfin.com/',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      console.error(`[redfin] region ${regionId}: HTTP ${res.status}`);
      return [];
    }

    const text = await res.text();
    const clean = stripPrefix(text);
    const json = JSON.parse(clean);
    const homes: unknown[] = json?.payload?.homes ?? [];

    return homes
      .map((h) => normalizeGisHome(h, params))
      .filter(Boolean) as NormalizedListing[];
  } catch (err) {
    console.error(`[redfin] region ${regionId} error:`, err);
    return [];
  }
}

export async function scrapeRedfin(
  params: SearchParams,
): Promise<NormalizedListing[]> {
  // Build query string from params
  const query = params.zip
    ? params.zip
    : params.city && params.state
      ? `${params.city}, ${params.state}`
      : params.city ?? '';

  if (!query) {
    console.warn('[redfin] no location provided — skipping');
    return [];
  }

  console.log(`[redfin] resolving region for: ${query}`);
  const region = await resolveRegion(query);

  if (!region) {
    console.error(`[redfin] could not resolve region for: ${query}`);
    return [];
  }

  console.log(`[redfin] resolved region ${region.regionId} (type ${region.regionType})`);
  const listings = await fetchRegionListings(region.regionId, region.regionType, params);
  return listings;
}
