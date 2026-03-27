// HOA enrichment — best-effort from listing data
// HOA fees are typically embedded in listing descriptions or structured fields.
// This module attempts to extract HOA data from listing descriptions when not
// directly available from the scraper.

export interface HoaResult {
  hoaMonthlyFee?: number;
  hoaSentimentScore?: number;
  cddFee?: number;
  isGated?: boolean;
  isAgeRestricted?: boolean;
  hoaAllowsRentals?: boolean;
  hoaAllowsPets?: boolean;
}

// Patterns to detect HOA fee from description text
const HOA_FEE_PATTERNS = [
  /hoa[:\s]+\$?([\d,]+)\s*(?:\/mo|per month|monthly)/i,
  /\$?([\d,]+)\s*(?:\/mo|per month|monthly)\s*hoa/i,
  /homeowner[s']? association[:\s]+\$?([\d,]+)/i,
  /hoa fee[:\s]+\$?([\d,]+)/i,
];

const CDD_FEE_PATTERNS = [
  /cdd[:\s]+\$?([\d,]+)/i,
  /community development district[:\s]+\$?([\d,]+)/i,
];

function extractFee(text: string, patterns: RegExp[]): number | undefined {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const fee = parseFloat(match[1].replace(/,/g, ''));
      if (!isNaN(fee) && fee > 0 && fee < 10000) return fee;
    }
  }
  return undefined;
}

export function parseHoaFromDescription(description: string): HoaResult {
  const text = description.toLowerCase();
  const result: HoaResult = {};

  result.hoaMonthlyFee = extractFee(description, HOA_FEE_PATTERNS);
  result.cddFee = extractFee(description, CDD_FEE_PATTERNS);

  if (/gated\s+community|gated\s+entrance|guard\s+gate/i.test(text)) {
    result.isGated = true;
  }

  if (/55\+|age.restricted|active\s+adult|55\s+and\s+over|retirement\s+community/i.test(text)) {
    result.isAgeRestricted = true;
  }

  if (/no\s+rental|rental\s+restriction|no\s+short.term/i.test(text)) {
    result.hoaAllowsRentals = false;
  } else if (/rental\s+allowed|can\s+rent|rentals?\s+ok|investor\s+friendly/i.test(text)) {
    result.hoaAllowsRentals = true;
  }

  if (/no\s+pets|pets?\s+not\s+allowed|no\s+animals/i.test(text)) {
    result.hoaAllowsPets = false;
  } else if (/pet.friendly|pets?\s+allowed|dogs?\s+welcome/i.test(text)) {
    result.hoaAllowsPets = true;
  }

  return result;
}
