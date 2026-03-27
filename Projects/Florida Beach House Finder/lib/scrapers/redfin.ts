// Redfin scraper — Stingray internal API (no key required, public endpoints)
// BRD Section 5.2 — Rate limit: 100 calls/day; strip {}&&& prefix from responses

import type { NormalizedListing, RedfinRawListing } from './types';

const BASE_URL = 'https://www.redfin.com/stingray';

const FL_REGION_CODES = [
  // region_id from Redfin city URLs (/city/{id}/FL/CityName)
  // region_type=6 is required in the gis-csv API for these IDs to resolve correctly
  { regionId: '14479', name: 'Pensacola, FL' },
  { regionId: '4501',  name: 'Destin, FL' },
  { regionId: '14163', name: 'Panama City Beach, FL' },
  { regionId: '35692', name: 'Jacksonville Beach, FL' },
  { regionId: '16053', name: 'St. Augustine, FL' },
  { regionId: '4302',  name: 'Daytona Beach, FL' },
  { regionId: '3436',  name: 'Cocoa Beach, FL' },
  { regionId: '11204', name: 'Melbourne Beach, FL' },
  { regionId: '18840', name: 'Vero Beach, FL' },
  { regionId: '17631', name: 'Stuart, FL' },
  { regionId: '6173',  name: 'Fort Lauderdale, FL' },
  { regionId: '11467', name: 'Miami Beach, FL' },
  { regionId: '12171', name: 'Naples, FL' },
  { regionId: '6212',  name: 'Fort Myers Beach, FL' },
  { regionId: '16463', name: 'Sarasota, FL' },
  { regionId: '3344',  name: 'Clearwater, FL' },
  { regionId: '16133', name: 'St. Pete Beach, FL' },
  { regionId: '9311',  name: 'Key West, FL' },
];

/** Strip the {}&&& JSONP prefix Redfin prepends to all API responses */
function stripStingrayPrefix(text: string): string {
  return text.replace(/^\{\}&&& ?/, '').trim();
}

/** Parse CSV-style rows from Redfin's download endpoint */
function parseCsvRows(csv: string): RedfinRawListing[] {
  const lines = csv.split('\n').filter(Boolean);
  if (lines.length < 2) return [];

  const rawHeaders = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
  // Normalize long/ambiguous header names to stable keys
  const headers = rawHeaders.map((h) => {
    if (h.startsWith('URL ') || h === 'URL') return 'URL';
    if (h === 'STATE OR PROVINCE') return 'STATE';
    if (h === 'ZIP OR POSTAL CODE') return 'ZIP';
    if (h === 'SQUARE FEET') return 'SQFT';
    if (h === 'LOT SIZE') return 'LOT_SIZE';
    if (h === 'YEAR BUILT') return 'YEAR_BUILT';
    if (h === 'PROPERTY TYPE') return 'PROPERTY_TYPE';
    if (h === 'MLS#') return 'MLS_ID';
    if (h === 'DAYS ON MARKET') return 'DOM';
    if (h === 'LIST DATE') return 'LIST_DATE';
    if (h === 'SOLD DATE') return 'SOLD_DATE';
    return h;
  });
  return lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ''])) as RedfinRawListing;
  });
}

function safeNum(val: string | undefined): number | undefined {
  if (!val || val === '') return undefined;
  const n = parseFloat(val.replace(/[^0-9.\-]/g, ''));
  return isNaN(n) ? undefined : n;
}

function normalizeRedfin(raw: RedfinRawListing): NormalizedListing | null {
  const mlsId = raw['MLS_ID'] ?? raw['MLS#'] ?? '';
  if (!mlsId) return null;

  const price = safeNum(raw.PRICE);
  if (!price || price > 800000) return null;

  const beds = safeNum(raw.BEDS) ?? 0;
  const baths = safeNum(raw.BATHS) ?? 0;
  if (beds < 3 || baths < 2) return null;

  const city = raw.CITY ?? '';
  const state = raw.STATE ?? '';
  // Only keep Florida listings
  if (!city || (state && state !== 'FL')) return null;

  const propType = raw['PROPERTY_TYPE'] ?? raw['PROPERTY TYPE'] ?? '';
  // Only single-family homes
  if (propType && !/single.family|house|residential/i.test(propType)) return null;

  const lat = safeNum(raw.LATITUDE);
  const lng = safeNum(raw.LONGITUDE);

  const sourceUrl = raw.URL ?? '';

  return {
    source: 'redfin',
    sourceId: mlsId,
    sourceUrl: sourceUrl || `https://www.redfin.com`,
    address: raw.ADDRESS ?? '',
    city,
    state: state || 'FL',
    zip: raw['ZIP'] ?? raw['ZIP OR POSTAL CODE'] ?? '',
    price,
    beds,
    baths,
    sqft: safeNum(raw['SQFT'] ?? raw['SQUARE FEET']),
    lotSizeSqft: safeNum(raw['LOT_SIZE'] ?? raw['LOT SIZE']),
    lat,
    lng,
    images: [],
    propertyType: propType,
    yearBuilt: safeNum(raw['YEAR_BUILT'] ?? raw['YEAR BUILT']),
    listedAt: undefined,
  };
}

async function fetchRegionListings(regionId: string): Promise<NormalizedListing[]> {
  // Redfin download endpoint — returns CSV
  const params = new URLSearchParams({
    al: '1',
    has_deal: 'false',
    has_include_nearby_homes: 'true',
    market: 'miami', // ignored but required
    max_price: '800000',
    min_beds: '3',
    min_baths: '2',
    num_homes: '100',
    ord: 'days-on-redfin-asc',
    page_number: '1',
    property_type: 'house',
    region_id: regionId,
    region_type: '6',
    sf: '1,2,3,5,6,7',
    start: '0',
    status: '9',
    uipt: '1',
    v: '8',
  });

  try {
    const res = await fetch(`${BASE_URL}/api/gis-csv?${params}`, {
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        'Referer': 'https://www.redfin.com/',
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      console.error(`[redfin] region ${regionId}: HTTP ${res.status}`);
      return [];
    }

    const text = await res.text();
    const clean = stripStingrayPrefix(text);

    // Sometimes returns JSON with a download key
    if (clean.startsWith('{')) {
      const json = JSON.parse(clean);
      if (json?.payload?.url) {
        const csvRes = await fetch(json.payload.url, { signal: AbortSignal.timeout(15_000) });
        const csv = await csvRes.text();
        return parseCsvRows(csv).map(normalizeRedfin).filter(Boolean) as NormalizedListing[];
      }
      return [];
    }

    return parseCsvRows(clean).map(normalizeRedfin).filter(Boolean) as NormalizedListing[];
  } catch (err) {
    console.error(`[redfin] region ${regionId} error:`, err);
    return [];
  }
}

export async function scrapeRedfin(
  maxRegions = 100,
): Promise<NormalizedListing[]> {
  const results: NormalizedListing[] = [];
  const regions = FL_REGION_CODES.slice(0, maxRegions);

  for (const region of regions) {
    const listings = await fetchRegionListings(region.regionId);
    results.push(...listings);
    await new Promise((r) => setTimeout(r, 300));
  }

  return results;
}
