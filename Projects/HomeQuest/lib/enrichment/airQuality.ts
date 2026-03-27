// Air Quality enrichment — AirNow API (airnowapi.org)
// Requires AIRNOW_API_KEY env var

export interface AirQualityResult {
  aqiAvg?: number;
}

export async function fetchAirQuality(
  lat: number,
  lng: number,
): Promise<AirQualityResult> {
  const apiKey = process.env.AIRNOW_API_KEY;
  if (!apiKey) {
    console.warn('[airQuality] AIRNOW_API_KEY not set — skipping');
    return {};
  }

  try {
    const params = new URLSearchParams({
      format: 'application/json',
      latitude: String(lat),
      longitude: String(lng),
      distance: '25',
      API_KEY: apiKey,
    });

    const res = await fetch(
      `https://www.airnowapi.org/aq/observation/latLong/current/?${params}`,
      { signal: AbortSignal.timeout(8_000) },
    );

    if (!res.ok) {
      console.warn(`[airQuality] HTTP ${res.status}`);
      return {};
    }

    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return {};

    // Average AQI across all pollutants returned
    const aqiValues: number[] = data
      .map((obs: { AQI?: number }) => obs?.AQI)
      .filter((v): v is number => typeof v === 'number');

    if (aqiValues.length === 0) return {};

    const avg = aqiValues.reduce((a, b) => a + b, 0) / aqiValues.length;
    return { aqiAvg: Math.round(avg) };
  } catch (err) {
    console.warn('[airQuality] error:', err);
    return {};
  }
}
