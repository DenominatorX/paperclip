// Realtor.com scraper — RapidAPI realtor16.p.rapidapi.com
// BRD Section 5.3 — Rate limit: 20 calls/day

import type { NormalizedListing, RealtorRawListing, SearchParams } from './types';

const RAPIDAPI_HOST = 'realtor16.p.rapidapi.com';
const BASE_URL = `https://${RAPIDAPI_HOST}`;

function normalizeRealtor(raw: RealtorRawListing, params: SearchParams): NormalizedListing | null {
  const id = raw.property_id ?? raw.listing_id ?? '';
  if (!id) return null;

  const price = raw.list_price ?? 0;
  const maxPrice = params.maxPrice ?? 800000;
  if (!price || price > maxPrice) return null;

  const minBeds = params.minBeds ?? 3;
  const minBaths = params.minBaths ?? 2;

  const desc = raw.description;
  const beds = desc?.beds ?? 0;
  const bathsFull = desc?.baths_full ?? 0;
  const bathsHalf = desc?.baths_half ?? 0;
  const baths = bathsFull + bathsHalf * 0.5;
  if (beds < minBeds || baths < minBaths) return null;

  const loc = raw.location?.address;
  if (!loc?.city) return null;

  const propType = (desc?.type ?? '').toLowerCase();
  if (propType && (propType.includes('condo') || propType.includes('land') || propType.includes('mobile'))) return null;

  const permalink = raw.permalink;
  const sourceUrl = permalink
    ? `https://www.realtor.com/realestateandhomes-detail/${permalink}`
    : 'https://www.realtor.com';

  const images: string[] = [];
  if (raw.primary_photo?.href) images.push(raw.primary_photo.href);
  if (raw.photos) images.push(...raw.photos.map((p) => p.href ?? '').filter(Boolean));

  return {
    source: 'realtor',
    sourceId: String(id),
    sourceUrl,
    address: loc.line ?? '',
    city: loc.city,
    state: loc.state_code ?? (params.state ?? ''),
    zip: loc.postal_code ?? '',
    price,
    beds,
    baths,
    sqft: desc?.sqft,
    lotSizeSqft: desc?.lot_sqft,
    lat: loc.coordinate?.lat,
    lng: loc.coordinate?.lon,
    images,
    description: desc?.text,
    propertyType: desc?.type,
    yearBuilt: desc?.year_built,
    listedAt: raw.list_date ? new Date(raw.list_date) : undefined,
  };
}

export async function scrapeRealtor(
  apiKey: string,
  params: SearchParams,
): Promise<NormalizedListing[]> {
  const city = params.city ?? '';
  const state = params.state ?? '';

  if (!city) {
    console.warn('[realtor] no city provided — skipping');
    return [];
  }

  const maxPrice = params.maxPrice ?? 800000;
  const minBeds = params.minBeds ?? 3;
  const minBaths = params.minBaths ?? 2;

  const results: NormalizedListing[] = [];

  try {
    const searchParams = new URLSearchParams({
      city,
      state_code: state,
      limit: '50',
      offset: '0',
      status: 'for_sale',
      type: 'single_family',
      price_max: String(maxPrice),
      beds_min: String(minBeds),
      baths_min: String(minBaths),
      sort: 'newest',
    });

    const res = await fetch(`${BASE_URL}/properties/list?${searchParams}`, {
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': RAPIDAPI_HOST,
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      console.error(`[realtor] ${city}: HTTP ${res.status}`);
      return [];
    }

    const data = await res.json();
    const listings: RealtorRawListing[] = data?.data?.results ?? data?.results ?? [];

    for (const raw of listings) {
      const normalized = normalizeRealtor(raw, params);
      if (normalized) results.push(normalized);
    }
  } catch (err) {
    console.error(`[realtor] ${city} error:`, err);
  }

  return results;
}
