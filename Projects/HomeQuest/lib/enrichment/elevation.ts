// Elevation enrichment — Open-Elevation API (no key required)

export interface ElevationResult {
  elevationFt?: number;
}

export async function fetchElevation(lat: number, lng: number): Promise<ElevationResult> {
  try {
    const res = await fetch(
      `https://api.open-elevation.com/api/v1/lookup?locations=${lat},${lng}`,
      { signal: AbortSignal.timeout(8_000) },
    );

    if (!res.ok) {
      console.warn(`[elevation] HTTP ${res.status}`);
      return {};
    }

    const data = await res.json();
    const elevMeters: number = data?.results?.[0]?.elevation;

    if (typeof elevMeters !== 'number') return {};

    // Convert meters to feet
    return { elevationFt: Math.round(elevMeters * 3.28084) };
  } catch (err) {
    console.warn('[elevation] error:', err);
    return {};
  }
}
