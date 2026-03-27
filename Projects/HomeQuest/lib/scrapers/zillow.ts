// Zillow scraper — RapidAPI zillow-com1.p.rapidapi.com
// BRD Section 5.1 — Rate limit: 20 calls/day

import type { NormalizedListing, ZillowRawListing, SearchParams } from './types';

const RAPIDAPI_HOST = 'zillow-com1.p.rapidapi.com';
const BASE_URL = `https://${RAPIDAPI_HOST}`;

function parsePrice(raw: ZillowRawListing): number {
  return (
    raw.price ??
    raw.listPrice ??
    raw.priceForHDP ??
    raw.unformattedPrice ??
    0
  );
}

function parseLotSqft(raw: ZillowRawListing): number | undefined {
  if (!raw.lotAreaValue) return undefined;
  const val = Number(raw.lotAreaValue);
  if (isNaN(val)) return undefined;
  const unit = (raw.lotAreaUnit ?? '').toLowerCase();
  if (unit === 'acres' || unit === 'acre') return Math.round(val * 43560);
  return Math.round(val);
}

function parseImages(raw: ZillowRawListing): string[] {
  if (raw.photos?.length) return raw.photos.map((p) => p.url).filter(Boolean);
  if (raw.imgSrc) return [raw.imgSrc];
  return [];
}

function buildDetailUrl(raw: ZillowRawListing): string {
  if (raw.detailUrl) {
    return raw.detailUrl.startsWith('http')
      ? raw.detailUrl
      : `https://www.zillow.com${raw.detailUrl}`;
  }
  const zpid = raw.zpid ?? raw.id;
  return zpid ? `https://www.zillow.com/homedetails/${zpid}_zpid/` : 'https://www.zillow.com';
}

function normalizeZillow(raw: ZillowRawListing, params: SearchParams): NormalizedListing | null {
  const zpid = String(raw.zpid ?? raw.id ?? '');
  if (!zpid || zpid === 'undefined') return null;

  const price = parsePrice(raw);
  if (!price || price <= 0) return null;

  const maxPrice = params.maxPrice ?? 800000;
  const minBeds = params.minBeds ?? 3;
  const minBaths = params.minBaths ?? 2;

  if (price > maxPrice) return null;

  const beds = Number(raw.bedrooms ?? 0);
  const baths = Number(raw.bathrooms ?? 0);
  if (beds < minBeds || baths < minBaths) return null;

  const addr = raw.address;
  if (!addr?.city) return null;

  return {
    source: 'zillow',
    sourceId: zpid,
    sourceUrl: buildDetailUrl(raw),
    address: addr.streetAddress ?? '',
    city: addr.city,
    state: addr.state ?? (params.state ?? ''),
    zip: addr.zipcode ?? '',
    price,
    beds,
    baths,
    sqft: raw.livingArea ? Math.round(Number(raw.livingArea)) : undefined,
    lotSizeSqft: parseLotSqft(raw),
    lat: raw.latitude ? Number(raw.latitude) : undefined,
    lng: raw.longitude ? Number(raw.longitude) : undefined,
    images: parseImages(raw),
    description: raw.description,
    propertyType: raw.homeType,
    yearBuilt: raw.yearBuilt,
    listedAt: raw.listingDateTimeOnZillow
      ? new Date(raw.listingDateTimeOnZillow)
      : undefined,
  };
}

function buildLocationQuery(params: SearchParams): string {
  if (params.zip) return params.zip;
  if (params.city && params.state) return `${params.city}, ${params.state}`;
  if (params.city) return params.city;
  return '';
}

export async function scrapeZillow(
  apiKey: string,
  params: SearchParams,
): Promise<NormalizedListing[]> {
  const location = buildLocationQuery(params);
  if (!location) {
    console.warn('[zillow] no location provided — skipping');
    return [];
  }

  const maxPrice = params.maxPrice ?? 800000;
  const minBeds = params.minBeds ?? 3;
  const minBaths = params.minBaths ?? 2;

  const results: NormalizedListing[] = [];

  try {
    const searchParams = new URLSearchParams({
      location,
      status_type: 'ForSale',
      home_type: 'Houses',
      maxPrice: String(maxPrice),
      bedsMin: String(minBeds),
      bathsMin: String(minBaths),
      sort: 'Newest',
    });

    const res = await fetch(`${BASE_URL}/propertyExtendedSearch?${searchParams}`, {
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': RAPIDAPI_HOST,
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      console.error(`[zillow] ${location}: HTTP ${res.status}`);
      return [];
    }

    const data = await res.json();
    const listings: ZillowRawListing[] = data?.props ?? data?.listings ?? [];

    for (const raw of listings) {
      const normalized = normalizeZillow(raw, params);
      if (normalized) results.push(normalized);
    }
  } catch (err) {
    console.error(`[zillow] ${location} error:`, err);
  }

  return results;
}
