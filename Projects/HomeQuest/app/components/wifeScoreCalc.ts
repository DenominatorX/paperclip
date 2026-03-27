/**
 * Client-side Wife Score computation — mirrors the server logic in /api/score/[listingId]/route.ts.
 * Used to show scores inline on ListingCard without an extra API round-trip.
 */

import type { Listing } from './types';

function scoreBeachProximity(distMiles: number): number {
  if (distMiles <= 0.25) return 100;
  if (distMiles <= 0.5)  return 90;
  if (distMiles <= 1.0)  return 80;
  if (distMiles <= 2.0)  return 65;
  if (distMiles <= 3.0)  return 50;
  if (distMiles <= 5.0)  return 35;
  if (distMiles <= 10.0) return 20;
  return 5;
}

function scoreSchool(rating: number | null): number {
  if (rating == null) return 50;
  return Math.round((rating / 10) * 100);
}

function scoreCrime(crimeIndex: number | null): number {
  if (crimeIndex == null) return 50;
  return Math.max(0, 100 - crimeIndex);
}

function scoreHoa(sentimentScore: number | null, monthlyFee: number | null): number {
  let score = 50;
  if (sentimentScore != null) score = Math.round((sentimentScore / 10) * 100);
  if (monthlyFee != null) {
    if (monthlyFee === 0)       score = Math.min(100, score + 10);
    else if (monthlyFee < 100)  score = Math.min(100, score + 5);
    else if (monthlyFee > 500)  score = Math.max(0, score - 20);
    else if (monthlyFee > 300)  score = Math.max(0, score - 10);
  }
  return Math.round(score);
}

function scoreWalkability(walkScore: number | null): number {
  if (walkScore == null) return 40;
  return walkScore;
}

function scoreFinancialValue(pricePerSqft: number | null, appreciationRate: number | null): number {
  let score = 50;
  if (pricePerSqft != null) {
    if (pricePerSqft < 100)       score += 25;
    else if (pricePerSqft < 150)  score += 15;
    else if (pricePerSqft < 200)  score += 5;
    else if (pricePerSqft > 400)  score -= 20;
    else if (pricePerSqft > 300)  score -= 10;
  }
  if (appreciationRate != null) {
    if (appreciationRate > 0.05)      score += 15;
    else if (appreciationRate > 0.02) score += 5;
    else if (appreciationRate < 0)    score -= 10;
  }
  return Math.min(100, Math.max(0, score));
}

function scoreFloodRisk(femaZone: string | null): number {
  if (femaZone == null) return 60;
  const zone = femaZone.toUpperCase();
  if (zone === 'X' || zone === 'C' || zone === 'B') return 95;
  if (zone.startsWith('A') || zone.startsWith('V')) return 20;
  return 60;
}

function scoreMisc(aqi: number | null, elevFt: number | null): number {
  let score = 70;
  if (aqi != null) {
    if (aqi <= 50)       score += 20;
    else if (aqi <= 100) score += 5;
    else                 score -= 20;
  }
  if (elevFt != null && elevFt >= 10) score += 5;
  return Math.min(100, Math.max(0, score));
}

const WEIGHTS = {
  beachProximity: 0.25,
  schoolRating:   0.15,
  crimeIndex:     0.15,
  hoaSentiment:   0.10,
  walkability:    0.10,
  financialValue: 0.10,
  floodRisk:      0.10,
  misc:           0.05,
};

export function computeWifeScore(l: Listing): number {
  const scores = {
    beachProximity: scoreBeachProximity(l.beachDistanceMiles ?? 999),
    schoolRating:   scoreSchool(l.schoolRatingElementary),
    crimeIndex:     scoreCrime(l.crimeIndexOverall),
    hoaSentiment:   scoreHoa(l.hoaSentimentScore, l.hoaMonthlyFee),
    walkability:    scoreWalkability(l.walkScore),
    financialValue: scoreFinancialValue(l.pricePerSqft, l.appreciationRate5yr),
    floodRisk:      scoreFloodRisk(l.femaFloodZone),
    misc:           scoreMisc(l.aqiAvg, l.elevationFt),
  };
  return Math.round(
    Object.entries(scores).reduce(
      (sum, [key, s]) => sum + s * WEIGHTS[key as keyof typeof WEIGHTS],
      0,
    ),
  );
}

export function scoreColor(score: number): string {
  if (score >= 75) return '#16a34a';
  if (score >= 50) return '#d97706';
  return '#dc2626';
}

export function scoreLabel(score: number): string {
  if (score >= 75) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 50) return 'Fair';
  return 'Poor';
}
