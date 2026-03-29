export type Theme = 'pearl' | 'coastal-noir' | 'sunset';

export interface Listing {
  id: string;
  source: string;
  sourceUrl: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  region: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number | null;
  lotSizeSqft: number | null;
  hasPool: boolean;
  poolReady: boolean;
  hasParking: boolean;
  nearestBeach: string | null;
  beachDistanceMiles: number;
  beachProximity: string | null;
  lat: number | null;
  lng: number | null;
  images: string[];
  description: string | null;
  yearBuilt: number | null;
  listedAt: string | null;
  scrapedAt: string;

  // HOA & Community
  hoaMonthlyFee: number | null;
  hoaSentimentScore: number | null;
  hoaAllowsRentals: boolean | null;
  hoaAllowsPets: boolean | null;
  hoaPetRestrictions: string | null;
  hoaAllowsRv: boolean | null;
  cddFee: number | null;
  cddActive: boolean | null;
  isGated: boolean;
  isAgeRestricted: boolean;

  // Advanced Financials
  pricePerSqft: number | null;
  propertyTaxAnnual: number | null;
  propertyTaxRate: number | null;
  appreciationRate5yr: number | null;
  rentalIncomePotential: number | null;
  daysOnMarket: number | null;
  priceReductions: number | null;
  estMonthlyPayment: number | null;

  // Safety & Hazards
  femaFloodZone: string | null;
  floodInsuranceRequired: boolean | null;
  wildfireRisk: string | null;
  crimeIndexOverall: number | null;
  violentCrimeRate: number | null;
  propertyCrimeRate: number | null;

  // Environment
  elevationFt: number | null;
  aqiAvg: number | null;
  noiseLevelScore: number | null;
  walkScore: number | null;
  bikeScore: number | null;
  westFacingBackyard: boolean | null;

  // Utilities
  internetTier: string | null;
  waterSource: string | null;
  sewerOrSeptic: string | null;

  // Property Features
  poolType: string | null;
  garageCapacity: number | null;
  drivewayType: string | null;
  evCharger: boolean | null;
  solarPanels: boolean | null;
  smartHome: boolean | null;
  hasBasement: boolean | null;

  // Distances (miles)
  distBeachMiles: number | null;
  distSchoolElementaryMiles: number | null;
  distSchoolMiddleMiles: number | null;
  distSchoolHighMiles: number | null;
  distHospitalMiles: number | null;
  distGroceryMiles: number | null;
  distAirportMiles: number | null;
  restaurantCountWithin1Mile: number | null;

  // Schools
  schoolRatingElementary: number | null;
  schoolRatingMiddle: number | null;
  schoolRatingHigh: number | null;
  schoolDistrict: string | null;
}

export interface ApiStats {
  total: number;
  avgPrice: number;
  lowestPrice: number;
  avgWalkScore: number | null;
  avgBeachDist: number | null;
  avgHoaFee: number | null;
  avgCrimeIndex: number | null;
}

export interface Filters {
  region: string;
  // Basic
  minPrice: number;
  maxPrice: number;
  minBeds: number;
  maxBeds: number;
  minBaths: number;
  minSqft: number;
  minLotSize: number;
  maxYearBuilt: number;
  // Location & Proximity
  maxBeachDistance: number;
  maxBeachDist: number;
  // HOA
  maxHoaFee: number;
  isGated: boolean;
  isAgeRestricted: boolean;
  hoaAllowsRentals: boolean;
  hoaAllowsPets: boolean;
  // Financial
  maxPricePerSqft: number;
  maxDaysOnMarket: number;
  // Safety
  maxCrimeIndex: number;
  floodInsuranceRequired: boolean;
  // Environment
  minWalkScore: number;
  maxAqi: number;
  // Property
  hasPool: boolean;
  hasParking: boolean;
  hasGarage: boolean;
  evCharger: boolean;
  solarPanels: boolean;
  // Utilities
  internetTier: string;  // '' | 'fiber' | 'cable' | 'dsl' | 'satellite'
  waterSource: string;   // '' | 'municipal' | 'well'
  sewerOrSeptic: string; // '' | 'sewer' | 'septic'
  // Sort & pagination
  sortBy: string;
}

export const DEFAULT_FILTERS: Filters = {
  region: '',
  minPrice: 0,
  maxPrice: 800000,
  minBeds: 1,
  maxBeds: 0,
  minBaths: 1,
  minSqft: 0,
  minLotSize: 0,
  maxYearBuilt: 0,
  maxBeachDistance: 999,
  maxBeachDist: 999,
  maxHoaFee: 0,
  isGated: false,
  isAgeRestricted: false,
  hoaAllowsRentals: false,
  hoaAllowsPets: false,
  maxPricePerSqft: 0,
  maxDaysOnMarket: 0,
  maxCrimeIndex: 0,
  floodInsuranceRequired: false,
  minWalkScore: 0,
  maxAqi: 0,
  hasPool: false,
  hasParking: false,
  hasGarage: false,
  evCharger: false,
  solarPanels: false,
  internetTier: '',
  waterSource: '',
  sewerOrSeptic: '',
  sortBy: 'newest',
};

export const SORT_OPTIONS = [
  { value: 'newest',           label: 'Newest' },
  { value: 'price_asc',        label: 'Price: Low → High' },
  { value: 'price_desc',       label: 'Price: High → Low' },
  { value: 'beds_desc',        label: 'Most Beds' },
  { value: 'beach_asc',        label: 'Nearest Beach' },
  { value: 'walk_score_desc',  label: 'Best Walk Score' },
  { value: 'crime_asc',        label: 'Lowest Crime' },
  { value: 'price_sqft_asc',   label: 'Best $/sqft' },
  { value: 'hoa_asc',          label: 'Lowest HOA' },
] as const;
