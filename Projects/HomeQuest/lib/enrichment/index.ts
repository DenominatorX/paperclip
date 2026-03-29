// Enrichment pipeline orchestrator
// Runs all enrichment modules for a listing and returns merged field updates.
// Missing API keys result in those fields being skipped (null in DB).
// After all modules run, enrichedAt is set and any failed module keys are
// recorded in enrichmentErrors (JSON array).

import { fetchWalkScore } from './walkScore';
import { fetchDistances } from './distances';
import { fetchFemaFlood } from './fema';
import { fetchAirQuality } from './airQuality';
import { fetchCrimeData } from './crime';
import { fetchSchoolData } from './schools';
import { parseHoaFromDescription } from './hoa';
import { computeFinancials } from './financial';
import { fetchElevation } from './elevation';
import type { Prisma } from '@prisma/client';

export interface ListingEnrichmentInput {
  id: string;
  lat?: number;
  lng?: number;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  sqft?: number;
  description?: string | null;
}

/** Run all enrichment modules and return a Prisma update payload */
export async function enrichListing(
  listing: ListingEnrichmentInput,
): Promise<Prisma.ListingUpdateInput> {
  const updates: Prisma.ListingUpdateInput = {};
  const errors: string[] = [];

  // Financial enrichment (no lat/lng required)
  try {
    const financial = await computeFinancials(listing.price, listing.sqft, listing.state);
    if (financial.pricePerSqft != null) updates.pricePerSqft = financial.pricePerSqft;
    if (financial.propertyTaxAnnual != null) updates.propertyTaxAnnual = financial.propertyTaxAnnual;
    if (financial.propertyTaxRate != null) updates.propertyTaxRate = financial.propertyTaxRate;
    if (financial.estMonthlyPayment != null) updates.estMonthlyPayment = financial.estMonthlyPayment;
  } catch (err) {
    console.warn(`[enrichment] financial failed for ${listing.id}:`, err);
    errors.push('financial');
  }

  // HOA extraction from description (no lat/lng required)
  if (listing.description) {
    try {
      const hoa = parseHoaFromDescription(listing.description);
      if (hoa.hoaMonthlyFee != null) updates.hoaMonthlyFee = hoa.hoaMonthlyFee;
      if (hoa.cddFee != null) updates.cddFee = hoa.cddFee;
      if (hoa.isGated != null) updates.isGated = hoa.isGated;
      if (hoa.isAgeRestricted != null) updates.isAgeRestricted = hoa.isAgeRestricted;
      if (hoa.hoaAllowsRentals != null) updates.hoaAllowsRentals = hoa.hoaAllowsRentals;
      if (hoa.hoaAllowsPets != null) updates.hoaAllowsPets = hoa.hoaAllowsPets;
    } catch (err) {
      console.warn(`[enrichment] HOA parse failed for ${listing.id}:`, err);
      errors.push('hoa');
    }
  }

  // GPS-dependent enrichment
  if (listing.lat != null && listing.lng != null) {
    const { lat, lng } = listing;

    // Run all GPS-based enrichments concurrently
    const [walkScoreResult, distances, fema, airQuality, crime, schools, elevation] =
      await Promise.allSettled([
        fetchWalkScore(lat, lng, `${listing.address}, ${listing.city}, ${listing.state} ${listing.zip}`),
        fetchDistances(lat, lng),
        fetchFemaFlood(lat, lng),
        fetchAirQuality(lat, lng),
        fetchCrimeData(lat, lng),
        fetchSchoolData(lat, lng),
        fetchElevation(lat, lng),
      ]);

    if (walkScoreResult.status === 'fulfilled') {
      const w = walkScoreResult.value;
      if (w.walkScore != null) updates.walkScore = w.walkScore;
      if (w.bikeScore != null) updates.bikeScore = w.bikeScore;
    } else {
      errors.push('walkScore');
    }

    if (distances.status === 'fulfilled') {
      const d = distances.value;
      if (d.distBeachMiles != null) updates.distBeachMiles = d.distBeachMiles;
      if (d.distHospitalMiles != null) updates.distHospitalMiles = d.distHospitalMiles;
      if (d.distGroceryMiles != null) updates.distGroceryMiles = d.distGroceryMiles;
      if (d.distAirportMiles != null) updates.distAirportMiles = d.distAirportMiles;
      if (d.distSchoolElementaryMiles != null) updates.distSchoolElementaryMiles = d.distSchoolElementaryMiles;
      if (d.distSchoolMiddleMiles != null) updates.distSchoolMiddleMiles = d.distSchoolMiddleMiles;
      if (d.distSchoolHighMiles != null) updates.distSchoolHighMiles = d.distSchoolHighMiles;
      if (d.restaurantCountWithin1Mile != null) updates.restaurantCountWithin1Mile = d.restaurantCountWithin1Mile;
    } else {
      errors.push('distances');
    }

    if (fema.status === 'fulfilled') {
      const f = fema.value;
      if (f.femaFloodZone != null) updates.femaFloodZone = f.femaFloodZone;
      if (f.floodInsuranceRequired != null) updates.floodInsuranceRequired = f.floodInsuranceRequired;
    } else {
      errors.push('fema');
    }

    if (airQuality.status === 'fulfilled') {
      const a = airQuality.value;
      if (a.aqiAvg != null) updates.aqiAvg = a.aqiAvg;
    } else {
      errors.push('airQuality');
    }

    if (crime.status === 'fulfilled') {
      const c = crime.value;
      if (c.crimeIndexOverall != null) updates.crimeIndexOverall = c.crimeIndexOverall;
      if (c.violentCrimeRate != null) updates.violentCrimeRate = c.violentCrimeRate;
      if (c.propertyCrimeRate != null) updates.propertyCrimeRate = c.propertyCrimeRate;
    } else {
      errors.push('crime');
    }

    if (schools.status === 'fulfilled') {
      const s = schools.value;
      if (s.schoolRatingElementary != null) updates.schoolRatingElementary = s.schoolRatingElementary;
      if (s.schoolRatingMiddle != null) updates.schoolRatingMiddle = s.schoolRatingMiddle;
      if (s.schoolRatingHigh != null) updates.schoolRatingHigh = s.schoolRatingHigh;
      if (s.schoolDistrict != null) updates.schoolDistrict = s.schoolDistrict;
      // Only override distance from schools module if not already set by OSM distances
      if (s.distSchoolElementaryMiles != null && updates.distSchoolElementaryMiles == null)
        updates.distSchoolElementaryMiles = s.distSchoolElementaryMiles;
      if (s.distSchoolMiddleMiles != null && updates.distSchoolMiddleMiles == null)
        updates.distSchoolMiddleMiles = s.distSchoolMiddleMiles;
      if (s.distSchoolHighMiles != null && updates.distSchoolHighMiles == null)
        updates.distSchoolHighMiles = s.distSchoolHighMiles;
    } else {
      errors.push('schools');
    }

    if (elevation.status === 'fulfilled') {
      const e = elevation.value;
      if (e.elevationFt != null) updates.elevationFt = e.elevationFt;
    } else {
      errors.push('elevation');
    }
  }

  // Always stamp enrichedAt; record any partial errors
  updates.enrichedAt = new Date();
  updates.enrichmentErrors = errors.length > 0 ? JSON.stringify(errors) : null;

  return updates;
}
