export const runtime = 'edge';
// GET /api/score/:listingId
// Compute and return AI "Wife Score" (1–100): weighted composite of key criteria.
//
// Default weights:
//   Beach proximity 25%, School rating 15%, Crime 15%,
//   HOA sentiment 10%, Walkability 10%, Financial value 10%,
//   Flood risk 10%, Misc (AQI, elevation) 5%

import { NextRequest, NextResponse } from 'next/server';
import { getPrisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

interface ScoreBreakdown {
  beachProximity:    { score: number; weight: number; raw: string | null };
  schoolRating:      { score: number; weight: number; raw: number | null };
  crimeIndex:        { score: number; weight: number; raw: number | null };
  hoaSentiment:      { score: number; weight: number; raw: number | null };
  walkability:       { score: number; weight: number; raw: number | null };
  financialValue:    { score: number; weight: number; raw: number | null };
  floodRisk:         { score: number; weight: number; raw: string | null };
  misc:              { score: number; weight: number; raw: string };
}

function scoreBeachProximity(distMiles: number): number {
  if (distMiles <= 0.25)  return 100;
  if (distMiles <= 0.5)   return 90;
  if (distMiles <= 1.0)   return 80;
  if (distMiles <= 2.0)   return 65;
  if (distMiles <= 3.0)   return 50;
  if (distMiles <= 5.0)   return 35;
  if (distMiles <= 10.0)  return 20;
  return 5;
}

function scoreSchool(rating: number | null): number {
  // GreatSchools 1–10 scale
  if (rating == null) return 50; // unknown — neutral
  return Math.round((rating / 10) * 100);
}

function scoreCrime(crimeIndex: number | null): number {
  // crimeIndex 0–100 (lower is safer) → invert for score
  if (crimeIndex == null) return 50; // unknown — neutral
  return Math.max(0, 100 - crimeIndex);
}

function scoreHoa(sentimentScore: number | null, monthlyFee: number | null): number {
  let score = 50;
  if (sentimentScore != null) score = Math.round((sentimentScore / 10) * 100);
  // Penalize high HOA fees
  if (monthlyFee != null) {
    if (monthlyFee === 0)       score = Math.min(100, score + 10);
    else if (monthlyFee < 100)  score = Math.min(100, score + 5);
    else if (monthlyFee > 500)  score = Math.max(0, score - 20);
    else if (monthlyFee > 300)  score = Math.max(0, score - 10);
  }
  return Math.round(score);
}

function scoreWalkability(walkScore: number | null): number {
  if (walkScore == null) return 40; // slight negative for unknown
  return walkScore;
}

function scoreFinancialValue(pricePerSqft: number | null, appreciationRate: number | null): number {
  let score = 50;
  if (pricePerSqft != null) {
    // Lower price/sqft is better value
    if (pricePerSqft < 100)       score += 25;
    else if (pricePerSqft < 150)  score += 15;
    else if (pricePerSqft < 200)  score += 5;
    else if (pricePerSqft > 400)  score -= 20;
    else if (pricePerSqft > 300)  score -= 10;
  }
  if (appreciationRate != null) {
    // Higher appreciation is better
    if (appreciationRate > 0.05)      score += 15;
    else if (appreciationRate > 0.02) score += 5;
    else if (appreciationRate < 0)    score -= 10;
  }
  return Math.min(100, Math.max(0, score));
}

function scoreFloodRisk(femaZone: string | null, floodRequired: boolean | null): number {
  if (femaZone == null) return 60; // unknown — slightly cautious
  const zone = femaZone.toUpperCase();
  if (zone === 'X' || zone === 'C' || zone === 'B') return 95; // minimal risk
  if (zone.startsWith('A') || zone.startsWith('V')) return 20; // high risk
  return 60;
}

function scoreMisc(aqi: number | null, elevFt: number | null): number {
  let score = 70;
  if (aqi != null) {
    // AQI: good = 0–50, moderate = 51–100, unhealthy = 101+
    if (aqi <= 50)       score += 20;
    else if (aqi <= 100) score += 5;
    else                 score -= 20;
  }
  if (elevFt != null && elevFt >= 10) {
    score += 5; // above sea level is a plus for flood resilience
  }
  return Math.min(100, Math.max(0, score));
}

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

  const weights = {
    beachProximity: 0.25,
    schoolRating:   0.15,
    crimeIndex:     0.15,
    hoaSentiment:   0.10,
    walkability:    0.10,
    financialValue: 0.10,
    floodRisk:      0.10,
    misc:           0.05,
  };

  const breakdown: ScoreBreakdown = {
    beachProximity: {
      score: scoreBeachProximity(listing.beachDistanceMiles),
      weight: weights.beachProximity,
      raw: listing.beachProximity,
    },
    schoolRating: {
      score: scoreSchool(listing.schoolRatingElementary),
      weight: weights.schoolRating,
      raw: listing.schoolRatingElementary,
    },
    crimeIndex: {
      score: scoreCrime(listing.crimeIndexOverall),
      weight: weights.crimeIndex,
      raw: listing.crimeIndexOverall,
    },
    hoaSentiment: {
      score: scoreHoa(listing.hoaSentimentScore, listing.hoaMonthlyFee),
      weight: weights.hoaSentiment,
      raw: listing.hoaSentimentScore,
    },
    walkability: {
      score: scoreWalkability(listing.walkScore),
      weight: weights.walkability,
      raw: listing.walkScore,
    },
    financialValue: {
      score: scoreFinancialValue(listing.pricePerSqft, listing.appreciationRate5yr),
      weight: weights.financialValue,
      raw: listing.pricePerSqft,
    },
    floodRisk: {
      score: scoreFloodRisk(listing.femaFloodZone, listing.floodInsuranceRequired),
      weight: weights.floodRisk,
      raw: listing.femaFloodZone,
    },
    misc: {
      score: scoreMisc(listing.aqiAvg, listing.elevationFt),
      weight: weights.misc,
      raw: `aqi=${listing.aqiAvg ?? 'N/A'}, elev=${listing.elevationFt ?? 'N/A'}ft`,
    },
  };

  const wifeScore = Math.round(
    Object.values(breakdown).reduce((sum, cat) => sum + cat.score * cat.weight, 0),
  );

  // Persist score to DB
  await db.listing.update({
    where: { id: listingId },
    data: {},
  });

  return NextResponse.json({
    listingId,
    address: `${listing.address}, ${listing.city}, ${listing.state}`,
    price: listing.price,
    wifeScore,
    breakdown,
    weights,
  });
}
