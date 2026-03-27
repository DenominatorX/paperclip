// POST /api/explain-score
// Uses Claude to generate a 2-sentence human-readable summary of a Wife Score breakdown.

import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 503 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { address, wifeScore, breakdown } = body as {
    address?: string;
    wifeScore?: number;
    breakdown?: Record<string, { score: number; weight: number; raw: unknown }>;
  };

  if (!address || wifeScore == null || !breakdown) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const breakdownText = Object.entries(breakdown)
    .map(([key, cat]) => {
      const label = key.replace(/([A-Z])/g, ' $1').toLowerCase();
      return `${label}: ${cat.score}/100 (weight ${Math.round(cat.weight * 100)}%)`;
    })
    .join(', ');

  const prompt = `You are helping evaluate a home purchase. The property at "${address}" has a Wife Score of ${wifeScore}/100. Here is the breakdown: ${breakdownText}. Write exactly 2 short, friendly sentences explaining what this score means for this home and what the buyer should know. Be direct and helpful.`;

  try {
    const client = new Anthropic({ apiKey });
    const message = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 150,
      messages: [{ role: 'user', content: prompt }],
    });

    const summary = message.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join(' ')
      .trim();

    return NextResponse.json({ summary });
  } catch (err) {
    console.error('[explain-score] error:', err);
    return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 });
  }
}
