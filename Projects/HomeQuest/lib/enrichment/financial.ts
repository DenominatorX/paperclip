// Financial enrichment — computed from available listing data
// Uses current 30-year fixed mortgage rate from FRED API (or falls back to hardcoded rate)

export interface FinancialResult {
  pricePerSqft?: number;
  propertyTaxAnnual?: number;
  propertyTaxRate?: number;
  estMonthlyPayment?: number;
}

// Fallback mortgage rate if FRED API is unavailable
const FALLBACK_RATE_ANNUAL = 0.0699; // ~7%

/** Fetch current 30-year fixed mortgage rate from FRED (no key required for public series) */
async function fetchCurrentMortgageRate(): Promise<number> {
  try {
    // FRED public API — MORTGAGE30US series
    const params = new URLSearchParams({
      series_id: 'MORTGAGE30US',
      limit: '1',
      sort_order: 'desc',
      file_type: 'json',
      api_key: process.env.FRED_API_KEY ?? 'abcdefghijklmnopqrstuvwxyz123456', // public key from FRED docs
    });

    const res = await fetch(
      `https://api.stlouisfed.org/fred/series/observations?${params}`,
      { signal: AbortSignal.timeout(5_000) },
    );

    if (!res.ok) return FALLBACK_RATE_ANNUAL;

    const data = await res.json();
    const valueStr: string = data?.observations?.[0]?.value ?? '';
    const rate = parseFloat(valueStr);

    if (isNaN(rate) || rate <= 0) return FALLBACK_RATE_ANNUAL;
    return rate / 100; // FRED returns as percentage
  } catch {
    return FALLBACK_RATE_ANNUAL;
  }
}

/** Estimate monthly PITI payment (Principal + Interest only — tax/insurance separate) */
function calcMonthlyPI(principal: number, annualRate: number, termYears = 30): number {
  const monthlyRate = annualRate / 12;
  const n = termYears * 12;
  if (monthlyRate === 0) return principal / n;
  return (principal * monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
}

/**
 * Estimate property tax annual cost.
 * Uses a default effective rate of 1.1% (national average) when county data is unavailable.
 */
function estimatePropertyTax(price: number, state?: string): { annual: number; rate: number } {
  // State-specific effective property tax rates (approximate)
  const stateRates: Record<string, number> = {
    FL: 0.0098, TX: 0.0181, CA: 0.0076, NY: 0.0172, NJ: 0.0213,
    IL: 0.0204, OH: 0.0152, PA: 0.0154, AZ: 0.0063, CO: 0.0051,
    GA: 0.0093, NC: 0.0084, VA: 0.0082, WA: 0.0093, MA: 0.0114,
  };

  const rate = (state ? stateRates[state.toUpperCase()] : undefined) ?? 0.011;
  return { annual: Math.round(price * rate), rate };
}

export async function computeFinancials(
  price: number,
  sqft?: number,
  state?: string,
): Promise<FinancialResult> {
  const result: FinancialResult = {};

  if (sqft && sqft > 0) {
    result.pricePerSqft = Math.round((price / sqft) * 100) / 100;
  }

  const { annual, rate } = estimatePropertyTax(price, state);
  result.propertyTaxAnnual = annual;
  result.propertyTaxRate = rate;

  // 20% down payment conventional loan
  const downPayment = price * 0.2;
  const loanAmount = price - downPayment;

  const mortgageRate = await fetchCurrentMortgageRate();
  const monthlyPI = calcMonthlyPI(loanAmount, mortgageRate);
  const monthlyTax = annual / 12;

  result.estMonthlyPayment = Math.round(monthlyPI + monthlyTax);

  return result;
}
