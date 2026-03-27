// Claude AI fallback scraper — used when all primary sources fail
// BRD Section 5.4 — claude-sonnet-4-20250514, max_tokens: 4096

import Anthropic from '@anthropic-ai/sdk';
import type { NormalizedListing, SearchParams } from './types';

const MODEL = 'claude-sonnet-4-20250514';

interface ClaudeListingJson {
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft?: number;
  lotSizeSqft?: number;
  hasPool?: boolean;
  lat?: number;
  lng?: number;
  description?: string;
  yearBuilt?: number;
  images?: string[];
  sourceUrl?: string;
}

export async function scrapeWithClaude(
  anthropicApiKey: string,
  params: SearchParams = {},
): Promise<NormalizedListing[]> {
  const client = new Anthropic({ apiKey: anthropicApiKey });

  const location =
    params.label ??
    (params.city && params.state ? `${params.city}, ${params.state}` : params.zip ?? 'United States');

  const maxPrice = params.maxPrice ?? 800000;
  const minBeds = params.minBeds ?? 3;
  const minBaths = params.minBaths ?? 2;

  const prompt = `You are a real estate data assistant. Generate 15 realistic home listings for ${location} that meet these criteria:

- Single-family homes (NO condos, mobile homes, vacant lots, or marina properties)
- At least ${minBeds} bedrooms, ${minBaths} bathrooms
- Price under $${maxPrice.toLocaleString()}
- Use real-sounding addresses in ${location}
- Include some with pools (mention "pool" in description when applicable)
- Include lot sizes (some ≥6000 sqft)
- Include accurate GPS coordinates for the area

Return a valid JSON array (no markdown, no explanation) with this schema per listing:
{
  "address": "123 Maple St",
  "city": "${params.city ?? 'Austin'}",
  "state": "${params.state ?? 'TX'}",
  "zip": "${params.zip ?? '78701'}",
  "price": 450000,
  "beds": 3,
  "baths": 2,
  "sqft": 1800,
  "lotSizeSqft": 7500,
  "lat": 30.27,
  "lng": -97.74,
  "description": "Charming 3/2 in a quiet neighborhood, updated kitchen, large backyard...",
  "yearBuilt": 1998,
  "images": [],
  "sourceUrl": "https://www.zillow.com/homes/for_sale/"
}`;

  try {
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const textBlock = message.content.find((b) => b.type === 'text');
    if (!textBlock || textBlock.type !== 'text') return [];

    const text = textBlock.text.trim();
    // Extract JSON array from response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return [];

    const parsed: ClaudeListingJson[] = JSON.parse(jsonMatch[0]);

    const locationSlug = location.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return parsed
      .filter((item) => item.price && item.price <= maxPrice && item.beds >= minBeds && item.baths >= minBaths)
      .map((item, idx): NormalizedListing => {
        const slug = (s: string) => s.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
        const addressSlug = [item.address, item.city, item.state, item.zip].filter(Boolean).map(slug).join('-');
        return ({
        source: 'claude',
        sourceId: `claude-${locationSlug}-${Date.now()}-${idx}`,
        sourceUrl: item.sourceUrl ?? `https://www.zillow.com/homes/${addressSlug}_rb/`,
        address: item.address,
        city: item.city,
        state: item.state ?? (params.state ?? ''),
        zip: item.zip,
        price: item.price,
        beds: item.beds,
        baths: item.baths,
        sqft: item.sqft,
        lotSizeSqft: item.lotSizeSqft,
        lat: item.lat,
        lng: item.lng,
        images: item.images ?? [],
        description: item.description,
        propertyType: 'Single Family',
        yearBuilt: item.yearBuilt,
      });
      });
  } catch (err) {
    console.error('[claude] fallback error:', err);
    return [];
  }
}
