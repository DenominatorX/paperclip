// School ratings enrichment — GreatSchools API
// Requires GREATSCHOOLS_API_KEY env var

export interface SchoolsResult {
  schoolRatingElementary?: number;
  schoolRatingMiddle?: number;
  schoolRatingHigh?: number;
  schoolDistrict?: string;
  distSchoolElementaryMiles?: number;
  distSchoolMiddleMiles?: number;
  distSchoolHighMiles?: number;
}

interface GreatSchoolsSchool {
  schoolType?: string;
  gradeRange?: string;
  gsRating?: number;
  name?: string;
  districtName?: string;
  distance?: number;
}

export async function fetchSchoolData(
  lat: number,
  lng: number,
): Promise<SchoolsResult> {
  const apiKey = process.env.GREATSCHOOLS_API_KEY;
  if (!apiKey) {
    console.warn('[schools] GREATSCHOOLS_API_KEY not set — skipping');
    return {};
  }

  try {
    const params = new URLSearchParams({
      lat: String(lat),
      lon: String(lng),
      radius: '5',
      limit: '20',
      key: apiKey,
    });

    const res = await fetch(
      `https://api.greatschools.org/schools/nearby?${params}`,
      { signal: AbortSignal.timeout(10_000) },
    );

    if (!res.ok) {
      console.warn(`[schools] GreatSchools HTTP ${res.status}`);
      return {};
    }

    const schools: GreatSchoolsSchool[] = await res.json();
    if (!Array.isArray(schools)) return {};

    const result: SchoolsResult = {};
    let districtName: string | undefined;

    // Find best-rated school of each type
    const elementary = schools.filter((s) => /elem|primary|K-5|K-6/i.test(s.gradeRange ?? s.schoolType ?? ''));
    const middle = schools.filter((s) => /middle|junior|6-8|7-8/i.test(s.gradeRange ?? s.schoolType ?? ''));
    const high = schools.filter((s) => /high|9-12|10-12/i.test(s.gradeRange ?? s.schoolType ?? ''));

    const bestRated = (list: GreatSchoolsSchool[]) =>
      list.sort((a, b) => (b.gsRating ?? 0) - (a.gsRating ?? 0))[0];

    const bestElem = bestRated(elementary);
    const bestMiddle = bestRated(middle);
    const bestHigh = bestRated(high);

    if (bestElem?.gsRating) result.schoolRatingElementary = bestElem.gsRating;
    if (bestElem?.distance) result.distSchoolElementaryMiles = Math.round(bestElem.distance * 100) / 100;
    if (bestMiddle?.gsRating) result.schoolRatingMiddle = bestMiddle.gsRating;
    if (bestMiddle?.distance) result.distSchoolMiddleMiles = Math.round(bestMiddle.distance * 100) / 100;
    if (bestHigh?.gsRating) result.schoolRatingHigh = bestHigh.gsRating;
    if (bestHigh?.distance) result.distSchoolHighMiles = Math.round(bestHigh.distance * 100) / 100;

    districtName = schools.find((s) => s.districtName)?.districtName;
    if (districtName) result.schoolDistrict = districtName;

    return result;
  } catch (err) {
    console.warn('[schools] error:', err);
    return {};
  }
}
