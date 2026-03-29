export const runtime = 'edge';
// GET /api/listings
// Full 75-criteria filtering, pagination, and sort

import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/prisma';
import { isDataFresh, runAllScrapers } from '@/lib/scrapers';
import type { Prisma } from '@prisma/client';

export const dynamic = 'force-dynamic';

const DEFAULT_LIMIT = 24;
const MAX_LIMIT = 100;

function getNum(p: URLSearchParams, key: string): number | undefined {
  const v = p.get(key);
  if (!v) return undefined;
  const n = parseFloat(v);
  return isNaN(n) ? undefined : n;
}

function getBool(p: URLSearchParams, key: string): boolean | undefined {
  const v = p.get(key);
  if (v === 'true') return true;
  if (v === 'false') return false;
  return undefined;
}

function getStr(p: URLSearchParams, key: string): string | undefined {
  return p.get(key) ?? undefined;
}

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;

  // ── Basic filters ──────────────────────────────────────────────────────────
  const region       = getStr(p, 'region');
  const minPrice     = getNum(p, 'minPrice');
  const maxPrice     = getNum(p, 'maxPrice') ?? 800000;
  const minBeds      = getNum(p, 'minBeds') ?? 1;
  const maxBeds      = getNum(p, 'maxBeds');
  const minBaths     = getNum(p, 'minBaths') ?? 1;
  const maxBaths     = getNum(p, 'maxBaths');
  const minSqft      = getNum(p, 'minSqft');
  const maxSqft      = getNum(p, 'maxSqft');
  const minLotSqft   = getNum(p, 'minLotSqft');
  const minYearBuilt = getNum(p, 'minYearBuilt');
  const maxYearBuilt = getNum(p, 'maxYearBuilt');

  // ── Range filters ──────────────────────────────────────────────────────────
  const maxBeachDist       = getNum(p, 'maxBeachDist') ?? getNum(p, 'maxBeachDistance');
  const maxHoaFee          = getNum(p, 'maxHoaFee');
  const minHoaFee          = getNum(p, 'minHoaFee');
  const maxCddFee          = getNum(p, 'maxCddFee');
  const minWalkScore       = getNum(p, 'minWalkScore');
  const maxCrimeIndex      = getNum(p, 'maxCrimeIndex');
  const maxAqi             = getNum(p, 'maxAqi');
  const minElevationFt     = getNum(p, 'minElevationFt');
  const maxPropertyTax     = getNum(p, 'maxPropertyTax');
  const minAppreciation    = getNum(p, 'minAppreciation');
  const minRentalIncome    = getNum(p, 'minRentalIncome');
  const maxDaysOnMarket    = getNum(p, 'maxDaysOnMarket');
  const maxPricePerSqft    = getNum(p, 'maxPricePerSqft');
  const minPricePerSqft    = getNum(p, 'minPricePerSqft');

  // ── Boolean filters ────────────────────────────────────────────────────────
  const hasPool              = getBool(p, 'hasPool');
  const hasParking           = getBool(p, 'hasParking');
  const hasGarage            = getBool(p, 'hasGarage');
  const evCharger            = getBool(p, 'evCharger');
  const solarPanels          = getBool(p, 'solarPanels');
  const floodInsuranceReq    = getBool(p, 'floodInsuranceRequired');
  const cddActive            = getBool(p, 'cddActive');
  const isGated              = getBool(p, 'isGated');
  const isAgeRestricted      = getBool(p, 'isAgeRestricted');
  const hoaAllowsRentals     = getBool(p, 'hoaAllowsRentals');
  const hoaAllowsPets        = getBool(p, 'hoaAllowsPets');
  const hoaAllowsRv          = getBool(p, 'hoaAllowsRv');
  const westFacingBackyard   = getBool(p, 'westFacingBackyard');
  const smartHome            = getBool(p, 'smartHome');
  const hasBasement          = getBool(p, 'hasBasement');

  // ── Enum filters ───────────────────────────────────────────────────────────
  const femaFloodZone  = getStr(p, 'femaFloodZone');
  const wildfireRisk   = getStr(p, 'wildfireRisk');
  const internetTier   = getStr(p, 'internetTier');
  const waterSource    = getStr(p, 'waterSource');
  const sewerOrSeptic  = getStr(p, 'sewerOrSeptic');
  const poolType       = getStr(p, 'poolType');
  const drivewayType   = getStr(p, 'drivewayType');
  const beachProximity = getStr(p, 'beachProximity');

  // ── Pagination & sort ──────────────────────────────────────────────────────
  const sortBy = p.get('sortBy') ?? 'newest';
  const page   = Math.max(1, parseInt(p.get('page') ?? '1', 10));
  const limit  = Math.min(MAX_LIMIT, Math.max(1, parseInt(p.get('limit') ?? String(DEFAULT_LIMIT), 10)));

  // ── Build Prisma where clause ──────────────────────────────────────────────
  const where: Prisma.ListingWhereInput = {
    isActive: true,
    price:    { lte: maxPrice },
    beds:     { gte: minBeds },
    baths:    { gte: minBaths },
  };

  if (region) where.region = region;
  if (minPrice !== undefined) where.price = { ...where.price as object, gte: minPrice };
  if (maxBeds !== undefined) where.beds = { ...where.beds as object, lte: maxBeds };
  if (maxBaths !== undefined) where.baths = { ...where.baths as object, lte: maxBaths };
  if (minSqft !== undefined || maxSqft !== undefined) {
    where.sqft = {};
    if (minSqft !== undefined) where.sqft = { gte: minSqft };
    if (maxSqft !== undefined) where.sqft = { ...where.sqft as object, lte: maxSqft };
  }
  if (minLotSqft !== undefined) where.lotSizeSqft = { gte: minLotSqft };
  if (minYearBuilt !== undefined || maxYearBuilt !== undefined) {
    where.yearBuilt = {};
    if (minYearBuilt !== undefined) where.yearBuilt = { gte: minYearBuilt };
    if (maxYearBuilt !== undefined) where.yearBuilt = { ...where.yearBuilt as object, lte: maxYearBuilt };
  }

  // Range filters
  if (maxBeachDist !== undefined) where.beachDistanceMiles = { lte: maxBeachDist };
  if (minHoaFee !== undefined || maxHoaFee !== undefined) {
    where.hoaMonthlyFee = {};
    if (minHoaFee !== undefined) where.hoaMonthlyFee = { gte: minHoaFee };
    if (maxHoaFee !== undefined) where.hoaMonthlyFee = { ...where.hoaMonthlyFee as object, lte: maxHoaFee };
  }
  if (maxCddFee !== undefined) where.cddFee = { lte: maxCddFee };
  if (minWalkScore !== undefined) where.walkScore = { gte: minWalkScore };
  if (maxCrimeIndex !== undefined) where.crimeIndexOverall = { lte: maxCrimeIndex };
  if (maxAqi !== undefined) where.aqiAvg = { lte: maxAqi };
  if (minElevationFt !== undefined) where.elevationFt = { gte: minElevationFt };
  if (maxPropertyTax !== undefined) where.propertyTaxAnnual = { lte: maxPropertyTax };
  if (minAppreciation !== undefined) where.appreciationRate5yr = { gte: minAppreciation };
  if (minRentalIncome !== undefined) where.rentalIncomePotential = { gte: minRentalIncome };
  if (maxDaysOnMarket !== undefined) where.daysOnMarket = { lte: maxDaysOnMarket };
  if (minPricePerSqft !== undefined || maxPricePerSqft !== undefined) {
    where.pricePerSqft = {};
    if (minPricePerSqft !== undefined) where.pricePerSqft = { gte: minPricePerSqft };
    if (maxPricePerSqft !== undefined) where.pricePerSqft = { ...where.pricePerSqft as object, lte: maxPricePerSqft };
  }

  // Boolean filters
  if (hasPool !== undefined) where.hasPool = hasPool;
  if (hasParking !== undefined) where.hasParking = hasParking;
  if (hasGarage === true) where.garageCapacity = { gte: 1 };
  if (hasGarage === false) where.garageCapacity = { equals: 0 };
  if (evCharger !== undefined) where.evCharger = evCharger;
  if (solarPanels !== undefined) where.solarPanels = solarPanels;
  if (floodInsuranceReq !== undefined) where.floodInsuranceRequired = floodInsuranceReq;
  if (cddActive !== undefined) where.cddActive = cddActive;
  if (isGated !== undefined) where.isGated = isGated;
  if (isAgeRestricted !== undefined) where.isAgeRestricted = isAgeRestricted;
  if (hoaAllowsRentals !== undefined) where.hoaAllowsRentals = hoaAllowsRentals;
  if (hoaAllowsPets !== undefined) where.hoaAllowsPets = hoaAllowsPets;
  if (hoaAllowsRv !== undefined) where.hoaAllowsRv = hoaAllowsRv;
  if (westFacingBackyard !== undefined) where.westFacingBackyard = westFacingBackyard;
  if (smartHome !== undefined) where.smartHome = smartHome;
  if (hasBasement !== undefined) where.hasBasement = hasBasement;

  // Enum filters
  if (femaFloodZone) where.femaFloodZone = femaFloodZone;
  if (wildfireRisk) where.wildfireRisk = wildfireRisk;
  if (internetTier) where.internetTier = internetTier;
  if (waterSource) where.waterSource = waterSource;
  if (sewerOrSeptic) where.sewerOrSeptic = sewerOrSeptic;
  if (poolType) where.poolType = poolType;
  if (drivewayType) where.drivewayType = drivewayType;
  if (beachProximity) where.beachProximity = beachProximity;

  // ── Sort ──────────────────────────────────────────────────────────────────
  const orderBy = buildOrderBy(sortBy);

  // ── Cache strategy: serve from DB, trigger background refresh if stale ────
  const fresh = await isDataFresh();
  if (!fresh) {
    runAllScrapers({}).catch((err) => console.error('[listings] background refresh error:', err));
  }

  // ── Query ─────────────────────────────────────────────────────────────────
  const [total, listings] = await Promise.all([
    getPrisma().listing.count({ where }),
    getPrisma().listing.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats = await getPrisma().listing.aggregate({
    where,
    _count: { id: true },
    _avg: {
      price: true,
      walkScore: true,
      beachDistanceMiles: true,
      hoaMonthlyFee: true,
      crimeIndexOverall: true,
    },
    _min: { price: true },
  });

  // Parse images JSON before returning
  const mapped = listings.map((l) => ({
    ...l,
    images: parseImages(l.images),
  }));

  return NextResponse.json({
    listings: mapped,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
    stats: {
      total: stats._count.id,
      avgPrice: Math.round(stats._avg.price ?? 0),
      lowestPrice: stats._min.price ?? 0,
      avgWalkScore: stats._avg.walkScore ? Math.round(stats._avg.walkScore) : null,
      avgBeachDist: stats._avg.beachDistanceMiles ? Math.round((stats._avg.beachDistanceMiles) * 10) / 10 : null,
      avgHoaFee: stats._avg.hoaMonthlyFee ? Math.round(stats._avg.hoaMonthlyFee) : null,
      avgCrimeIndex: stats._avg.crimeIndexOverall ? Math.round(stats._avg.crimeIndexOverall) : null,
    },
    meta: {
      dataFresh: fresh,
      refreshTriggered: !fresh,
    },
  });
}

function buildOrderBy(sortBy: string): Prisma.ListingOrderByWithRelationInput {
  switch (sortBy) {
    case 'price_asc':          return { price: 'asc' };
    case 'price_desc':         return { price: 'desc' };
    case 'beach_asc':          return { beachDistanceMiles: 'asc' };
    case 'beds_desc':          return { beds: 'desc' };
    case 'walk_score_desc':    return { walkScore: 'desc' };
    case 'crime_asc':          return { crimeIndexOverall: 'asc' };
    case 'price_sqft_asc':     return { pricePerSqft: 'asc' };
    case 'days_on_market_asc': return { daysOnMarket: 'asc' };
    case 'hoa_asc':            return { hoaMonthlyFee: 'asc' };
    case 'newest':
    default:                   return { scrapedAt: 'desc' };
  }
}

function parseImages(raw: string): string[] {
  try { return JSON.parse(raw); } catch { return []; }
}
