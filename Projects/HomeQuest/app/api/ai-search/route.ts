// POST /api/ai-search
// Accepts a natural-language home search query, uses Claude to parse it into
// structured filter params, then returns the parsed filters + interpretation.

import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export const dynamic = 'force-dynamic';

const SYSTEM = `You are a real estate search assistant. Given a natural language query about a home purchase, extract structured search filters and return valid JSON.

Return ONLY a JSON object with these optional fields (omit fields not mentioned):
{
  "maxPrice": number,
  "minBeds": number,
  "minBaths": number,
  "minSqft": number,
  "maxBeachDistance": number,    // miles
  "hasPool": boolean,
  "maxHoaFee": number,           // per month
  "isGated": boolean,
  "hoaAllowsPets": boolean,
  "hoaAllowsRentals": boolean,
  "maxCrimeIndex": number,       // 0-100, lower is safer
  "minWalkScore": number,        // 0-100
  "maxDaysOnMarket": number,
  "solarPanels": boolean,
  "evCharger": boolean,
  "floodInsuranceRequired": boolean,
  "interpretation": string       // 1 sentence friendly summary of what you searched for
}

Examples:
- "3 bed near the beach under 500k" → {"maxPrice":500000,"minBeds":3,"maxBeachDistance":5,"interpretation":"3+ bed homes within 5 miles of the beach under $500K"}
- "pool home no HOA under 400k" → {"maxPrice":400000,"hasPool":true,"maxHoaFee":0,"interpretation":"Pool homes with no HOA under $400K"}`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 503 });
  }

  let body: { query?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { query } = body;
  if (!query?.trim()) {
    return NextResponse.json({ error: 'query is required' }, { status: 400 });
  }

  try {
    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      system: SYSTEM,
      messages: [{ role: 'user', content: query }],
    });

    const text = message.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map(b => b.text)
      .join('')
      .trim();

    // Extract JSON from the response (may be wrapped in code fences)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'No JSON in response' }, { status: 500 });
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const { interpretation, ...filters } = parsed;

    return NextResponse.json({ filters, interpretation: interpretation ?? query });
  } catch (err) {
    console.error('[ai-search] error:', err);
    return NextResponse.json({ error: 'Failed to parse search query' }, { status: 500 });
  }
}
