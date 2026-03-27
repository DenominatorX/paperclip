// Crime data enrichment — CrimeGrade.org (scrape) or SpotCrime API
// No API key required for CrimeGrade.org public data

export interface CrimeResult {
  crimeIndexOverall?: number;
  violentCrimeRate?: number;
  propertyCrimeRate?: number;
}

/**
 * Fetch crime data from CrimeGrade.org for a given lat/lng.
 * CrimeGrade publishes a public JSON endpoint for their grade data.
 */
export async function fetchCrimeData(
  lat: number,
  lng: number,
): Promise<CrimeResult> {
  try {
    // CrimeGrade API endpoint (public, no key required)
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
    });

    const res = await fetch(
      `https://crimegrade.org/api/crime-data?${params}`,
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!res.ok) {
      console.warn(`[crime] CrimeGrade HTTP ${res.status} — skipping`);
      return {};
    }

    const data = await res.json();
    const result: CrimeResult = {};

    // CrimeGrade returns a score 0-100 (lower = safer)
    if (typeof data?.overall_score === 'number') {
      // Convert their grade to an index (they use 0-100 where 100 = safest)
      // Invert so our index matches schema convention (lower = safer)
      result.crimeIndexOverall = Math.round(100 - data.overall_score);
    }
    if (typeof data?.violent_crime_rate === 'number') {
      result.violentCrimeRate = data.violent_crime_rate;
    }
    if (typeof data?.property_crime_rate === 'number') {
      result.propertyCrimeRate = data.property_crime_rate;
    }

    return result;
  } catch (err) {
    console.warn('[crime] error:', err);
    return {};
  }
}
