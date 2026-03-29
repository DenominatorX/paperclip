// US Beach Reference Data — used for Haversine distance estimation at ingest time
// This is a seed reference set covering major US coastal beaches.
// For production use, beach distances are cached via the PointOfInterest DB model.

export interface Beach {
  name: string;
  region: string;
  lat: number;
  lng: number;
}

export const BEACHES: Beach[] = [
  // ── Atlantic Northeast ───────────────────────────────────────────────────
  { name: 'Hampton Beach',              region: 'Atlantic Northeast', lat: 42.9012, lng: -70.8147 },
  { name: 'Revere Beach',               region: 'Atlantic Northeast', lat: 42.4082, lng: -70.9928 },
  { name: 'Crane Beach',                region: 'Atlantic Northeast', lat: 42.6826, lng: -70.7747 },
  { name: 'Old Orchard Beach',          region: 'Atlantic Northeast', lat: 43.5173, lng: -70.3752 },
  { name: 'Nantasket Beach',            region: 'Atlantic Northeast', lat: 42.2529, lng: -70.8753 },
  { name: 'Jones Beach',                region: 'Atlantic Northeast', lat: 40.5979, lng: -73.5349 },
  { name: 'Robert Moses State Park',    region: 'Atlantic Northeast', lat: 40.6262, lng: -73.2607 },
  { name: 'Sandy Hook Beach',           region: 'Atlantic Northeast', lat: 40.4593, lng: -73.9877 },
  { name: 'Cape May Beach',             region: 'Atlantic Northeast', lat: 38.9301, lng: -74.9260 },
  { name: 'Rehoboth Beach',             region: 'Atlantic Northeast', lat: 38.7151, lng: -75.0752 },
  { name: 'Ocean City MD Beach',        region: 'Atlantic Northeast', lat: 38.3365, lng: -75.0849 },
  { name: 'Virginia Beach',             region: 'Atlantic Northeast', lat: 36.8529, lng: -75.9780 },
  { name: 'Assateague Beach',           region: 'Atlantic Northeast', lat: 38.0552, lng: -75.2457 },

  // ── Atlantic Southeast ────────────────────────────────────────────────────
  { name: 'Wrightsville Beach',         region: 'Atlantic Southeast', lat: 34.2098, lng: -77.7966 },
  { name: 'Carolina Beach',             region: 'Atlantic Southeast', lat: 34.0393, lng: -77.8985 },
  { name: 'Myrtle Beach',               region: 'Atlantic Southeast', lat: 33.6891, lng: -78.8867 },
  { name: 'Hilton Head Beach',          region: 'Atlantic Southeast', lat: 32.1541, lng: -80.7820 },
  { name: 'Tybee Island Beach',         region: 'Atlantic Southeast', lat: 31.9985, lng: -80.8446 },
  { name: 'Jekyll Island Beach',        region: 'Atlantic Southeast', lat: 31.0529, lng: -81.4237 },

  // ── Florida Atlantic ──────────────────────────────────────────────────────
  { name: 'Amelia Island Beach',        region: 'Florida Atlantic',   lat: 30.6721, lng: -81.4610 },
  { name: 'Jacksonville Beach',         region: 'Florida Atlantic',   lat: 30.2869, lng: -81.3932 },
  { name: 'St. Augustine Beach',        region: 'Florida Atlantic',   lat: 29.8555, lng: -81.2673 },
  { name: 'Daytona Beach',              region: 'Florida Atlantic',   lat: 29.2108, lng: -81.0228 },
  { name: 'New Smyrna Beach',           region: 'Florida Atlantic',   lat: 29.0258, lng: -80.9270 },
  { name: 'Cocoa Beach',                region: 'Florida Atlantic',   lat: 28.3203, lng: -80.6076 },
  { name: 'Vero Beach',                 region: 'Florida Atlantic',   lat: 27.6386, lng: -80.3973 },
  { name: 'Fort Lauderdale Beach',      region: 'Florida Atlantic',   lat: 26.1224, lng: -80.1101 },
  { name: 'South Beach (Miami)',        region: 'Florida Atlantic',   lat: 25.7825, lng: -80.1300 },

  // ── Florida Gulf ──────────────────────────────────────────────────────────
  { name: 'Pensacola Beach',            region: 'Florida Gulf',       lat: 30.3335, lng: -87.1530 },
  { name: 'Destin Beach',               region: 'Florida Gulf',       lat: 30.3935, lng: -86.4958 },
  { name: 'Panama City Beach',          region: 'Florida Gulf',       lat: 30.1766, lng: -85.8055 },
  { name: 'Clearwater Beach',           region: 'Florida Gulf',       lat: 27.9789, lng: -82.8290 },
  { name: 'St. Pete Beach',             region: 'Florida Gulf',       lat: 27.7252, lng: -82.7414 },
  { name: 'Siesta Key Beach',           region: 'Florida Gulf',       lat: 27.2650, lng: -82.5507 },
  { name: 'Naples Beach',               region: 'Florida Gulf',       lat: 26.1420, lng: -81.7948 },
  { name: 'Fort Myers Beach',           region: 'Florida Gulf',       lat: 26.4522, lng: -81.9464 },
  { name: 'Marco Island Beach',         region: 'Florida Gulf',       lat: 25.9412, lng: -81.7180 },

  // ── Gulf Coast ────────────────────────────────────────────────────────────
  { name: 'Gulf Shores Beach',          region: 'Gulf Coast',         lat: 30.2460, lng: -87.7008 },
  { name: 'Orange Beach',               region: 'Gulf Coast',         lat: 30.2952, lng: -87.5751 },
  { name: 'Biloxi Beach',               region: 'Gulf Coast',         lat: 30.3960, lng: -88.8853 },
  { name: 'Galveston Beach',            region: 'Gulf Coast',         lat: 29.2988, lng: -94.7977 },
  { name: 'South Padre Island',         region: 'Gulf Coast',         lat: 26.1101, lng: -97.1681 },
  { name: 'Corpus Christi Beach',       region: 'Gulf Coast',         lat: 27.8006, lng: -97.3964 },

  // ── Pacific Northwest ─────────────────────────────────────────────────────
  { name: 'Cannon Beach',               region: 'Pacific Northwest',  lat: 45.8918, lng: -123.9615 },
  { name: 'Lincoln City Beach',         region: 'Pacific Northwest',  lat: 44.9585, lng: -124.0088 },
  { name: 'Seaside Beach OR',           region: 'Pacific Northwest',  lat: 45.9929, lng: -123.9226 },
  { name: 'Long Beach WA',              region: 'Pacific Northwest',  lat: 46.3534, lng: -124.0541 },
  { name: 'Ocean Shores Beach',         region: 'Pacific Northwest',  lat: 46.9765, lng: -124.1560 },

  // ── California ────────────────────────────────────────────────────────────
  { name: 'Santa Monica Beach',         region: 'California',         lat: 34.0195, lng: -118.4912 },
  { name: 'Venice Beach',               region: 'California',         lat: 33.9850, lng: -118.4695 },
  { name: 'Malibu Beach',               region: 'California',         lat: 34.0259, lng: -118.7798 },
  { name: 'Manhattan Beach',            region: 'California',         lat: 33.8847, lng: -118.4109 },
  { name: 'Huntington Beach',           region: 'California',         lat: 33.6595, lng: -117.9988 },
  { name: 'Newport Beach',              region: 'California',         lat: 33.6189, lng: -117.9298 },
  { name: 'Laguna Beach',               region: 'California',         lat: 33.5427, lng: -117.7854 },
  { name: 'San Diego Mission Beach',    region: 'California',         lat: 32.7687, lng: -117.2520 },
  { name: 'Pacific Beach San Diego',    region: 'California',         lat: 32.7941, lng: -117.2527 },
  { name: 'La Jolla Shores',            region: 'California',         lat: 32.8576, lng: -117.2564 },
  { name: 'Santa Cruz Beach',           region: 'California',         lat: 36.9741, lng: -122.0308 },
  { name: 'Carmel Beach',               region: 'California',         lat: 36.5503, lng: -121.9233 },
  { name: 'Pismo Beach',                region: 'California',         lat: 35.1428, lng: -120.6413 },
  { name: 'Santa Barbara Beach',        region: 'California',         lat: 34.4208, lng: -119.6982 },

  // ── Hawaii ────────────────────────────────────────────────────────────────
  { name: 'Waikiki Beach',              region: 'Hawaii',             lat: 21.2793, lng: -157.8294 },
  { name: 'Lanikai Beach',              region: 'Hawaii',             lat: 21.3924, lng: -157.7155 },
  { name: 'Kaanapali Beach Maui',       region: 'Hawaii',             lat: 20.9257, lng: -156.6931 },
  { name: 'Wailea Beach Maui',          region: 'Hawaii',             lat: 20.6856, lng: -156.4427 },
  { name: 'Poipu Beach Kauai',          region: 'Hawaii',             lat: 21.8727, lng: -159.4718 },
  { name: 'Hapuna Beach Big Island',    region: 'Hawaii',             lat: 19.9979, lng: -155.8262 },
];
