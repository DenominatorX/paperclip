// FEMA Flood enrichment — FEMA Flood Map Service Center (NFHL) API
// No API key required

export interface FemaResult {
  femaFloodZone?: string;
  floodInsuranceRequired?: boolean;
}

/** FEMA zone codes that require mandatory flood insurance */
const MANDATORY_FLOOD_INSURANCE_ZONES = new Set(['A', 'AE', 'AH', 'AO', 'AR', 'A99', 'V', 'VE']);

function requiresFloodInsurance(zone: string): boolean {
  // Zone starts with A or V typically requires flood insurance
  const prefix = zone.replace(/\d+$/, '').toUpperCase();
  return MANDATORY_FLOOD_INSURANCE_ZONES.has(zone.toUpperCase()) || prefix === 'A' || prefix === 'V';
}

export async function fetchFemaFlood(lat: number, lng: number): Promise<FemaResult> {
  try {
    // FEMA NFHL WMS/WFS endpoint — identify flood zone by coordinates
    const params = new URLSearchParams({
      SERVICE: 'WFS',
      VERSION: '2.0.0',
      REQUEST: 'GetFeature',
      TYPENAMES: 'NFHL:S_FLD_HAZ_AR',
      COUNT: '1',
      CRS: 'EPSG:4326',
      BBOX: `${lng - 0.001},${lat - 0.001},${lng + 0.001},${lat + 0.001},EPSG:4326`,
      outputFormat: 'application/json',
    });

    const res = await fetch(
      `https://hazards.fema.gov/gis/nfhl/services/public/NFHL/MapServer/WFSServer?${params}`,
      { signal: AbortSignal.timeout(10_000) },
    );

    if (!res.ok) {
      console.warn(`[fema] HTTP ${res.status}`);
      return {};
    }

    const data = await res.json();
    const features = data?.features ?? [];

    if (features.length === 0) return {};

    const zone: string = features[0]?.properties?.FLD_ZONE ?? features[0]?.properties?.ZONE_SUBTY ?? '';
    if (!zone) return {};

    return {
      femaFloodZone: zone,
      floodInsuranceRequired: requiresFloodInsurance(zone),
    };
  } catch (err) {
    console.warn('[fema] error:', err);
    return {};
  }
}
