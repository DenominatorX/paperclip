// Walk Score enrichment — api.walkscore.com
// Requires WALKSCORE_API_KEY env var

export interface WalkScoreResult {
  walkScore?: number;
  bikeScore?: number;
}

export async function fetchWalkScore(
  lat: number,
  lng: number,
  address: string,
): Promise<WalkScoreResult> {
  const apiKey = process.env.WALKSCORE_API_KEY;
  if (!apiKey) {
    console.warn('[walkScore] WALKSCORE_API_KEY not set — skipping');
    return {};
  }

  try {
    const params = new URLSearchParams({
      format: 'JSON',
      address,
      lat: String(lat),
      lon: String(lng),
      wsapikey: apiKey,
      bike: '1',
    });

    const res = await fetch(`https://api.walkscore.com/score?${params}`, {
      signal: AbortSignal.timeout(8_000),
    });

    if (!res.ok) {
      console.warn(`[walkScore] HTTP ${res.status}`);
      return {};
    }

    const data = await res.json();
    const result: WalkScoreResult = {};

    if (typeof data?.walkscore === 'number') result.walkScore = data.walkscore;
    if (typeof data?.bike?.score === 'number') result.bikeScore = data.bike.score;

    return result;
  } catch (err) {
    console.warn('[walkScore] error:', err);
    return {};
  }
}
