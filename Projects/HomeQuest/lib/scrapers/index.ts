// Orchestrator — runs all scrapers, saves results, then enriches
// Respects per-source rate limits (BRD §5.1-5.4)

import { scrapeZillow } from './zillow';
import { scrapeRedfin } from './redfin';
import { scrapeRealtor } from './realtor';
import { scrapeWithClaude } from './claude';
import { saveListings, type SaveResult } from './normalizer';
import { enrichListing } from '@/lib/enrichment';
import { getPrisma } from '@/lib/prisma';
import type { SearchParams } from './types';

export type { SearchParams };

export interface ScrapeAllResult {
  zillow: SaveResult;
  redfin: SaveResult;
  realtor: SaveResult;
  claude: SaveResult;
  totals: SaveResult;
  enriched: number;
}

const ZERO: SaveResult = { created: 0, updated: 0, skipped: 0 };
function add(a: SaveResult, b: SaveResult): SaveResult {
  return {
    created: a.created + b.created,
    updated: a.updated + b.updated,
    skipped: a.skipped + b.skipped,
  };
}

export async function runAllScrapers(params: SearchParams): Promise<ScrapeAllResult> {
  const rapidApiKey = process.env.RAPIDAPI_KEY ?? '';
  const anthropicKey = process.env.ANTHROPIC_API_KEY ?? '';

  const regionLabel = params.label
    ?? (params.city && params.state ? `${params.city}, ${params.state}` : params.city ?? params.zip ?? 'All');

  const results: ScrapeAllResult = {
    zillow:  { ...ZERO },
    redfin:  { ...ZERO },
    realtor: { ...ZERO },
    claude:  { ...ZERO },
    totals:  { ...ZERO },
    enriched: 0,
  };

  // ── Zillow ────────────────────────────────────────────────────────────────
  if (rapidApiKey) {
    const runId = await startRun('zillow');
    try {
      const listings = await scrapeZillow(rapidApiKey, params);
      results.zillow = await saveListings(listings, regionLabel);
      await finishRun(runId, 'done', listings.length, results.zillow.created + results.zillow.updated);
    } catch (err) {
      await finishRun(runId, 'error', 0, 0, String(err));
      console.error('[zillow] run error:', err);
    }
  } else {
    console.warn('[zillow] skipped — RAPIDAPI_KEY not set');
  }

  // ── Redfin ────────────────────────────────────────────────────────────────
  {
    const runId = await startRun('redfin');
    try {
      const listings = await scrapeRedfin(params);
      results.redfin = await saveListings(listings, regionLabel);
      await finishRun(runId, 'done', listings.length, results.redfin.created + results.redfin.updated);
    } catch (err) {
      await finishRun(runId, 'error', 0, 0, String(err));
      console.error('[redfin] run error:', err);
    }
  }

  // ── Realtor.com ───────────────────────────────────────────────────────────
  if (rapidApiKey) {
    const runId = await startRun('realtor');
    try {
      const listings = await scrapeRealtor(rapidApiKey, params);
      results.realtor = await saveListings(listings, regionLabel);
      await finishRun(runId, 'done', listings.length, results.realtor.created + results.realtor.updated);
    } catch (err) {
      await finishRun(runId, 'error', 0, 0, String(err));
      console.error('[realtor] run error:', err);
    }
  } else {
    console.warn('[realtor] skipped — RAPIDAPI_KEY not set');
  }

  // ── Claude fallback ───────────────────────────────────────────────────────
  const primaryTotal = results.zillow.created + results.redfin.created + results.realtor.created;
  if (primaryTotal === 0 && anthropicKey) {
    console.log('[claude] primary sources empty — activating fallback');
    const runId = await startRun('claude');
    try {
      const listings = await scrapeWithClaude(anthropicKey, params);
      results.claude = await saveListings(listings, regionLabel);
      await finishRun(runId, 'done', listings.length, results.claude.created + results.claude.updated);
    } catch (err) {
      await finishRun(runId, 'error', 0, 0, String(err));
      console.error('[claude] run error:', err);
    }
  }

  results.totals = [results.zillow, results.redfin, results.realtor, results.claude].reduce(add, { ...ZERO });

  // ── Enrichment pass — run on newly-saved listings ─────────────────────────
  const newlyCreated = results.totals.created;
  if (newlyCreated > 0) {
    results.enriched = await enrichNewListings(regionLabel);
  }

  return results;
}

/** Run enrichment on unenriched listings in a given region */
async function enrichNewListings(regionLabel: string): Promise<number> {
  const listings = await getPrisma().listing.findMany({
    where: {
      region: regionLabel,
      isActive: true,
      enrichedAt: null,
    },
    select: { id: true, lat: true, lng: true, address: true, city: true, state: true, zip: true, price: true, sqft: true },
    take: 100,
  });

  let enriched = 0;
  for (const listing of listings) {
    try {
      const updates = await enrichListing({
        id: listing.id,
        lat: listing.lat ?? undefined,
        lng: listing.lng ?? undefined,
        address: listing.address,
        city: listing.city,
        state: listing.state,
        zip: listing.zip,
        price: listing.price,
        sqft: listing.sqft ?? undefined,
      });

      if (Object.keys(updates).length > 0) {
        await getPrisma().listing.update({ where: { id: listing.id }, data: updates });
        enriched++;
      }
    } catch (err) {
      console.error(`[enrichment] listing ${listing.id} error:`, err);
    }
  }

  return enriched;
}

async function startRun(source: string): Promise<string> {
  const run = await getPrisma().scrapeRun.create({
    data: { source, status: 'running' },
  });
  return run.id;
}

async function finishRun(
  id: string,
  status: 'done' | 'error',
  found: number,
  saved: number,
  error?: string,
): Promise<void> {
  await getPrisma().scrapeRun.update({
    where: { id },
    data: { status, found, saved, error: error ?? null, finishedAt: new Date() },
  });
}

/** Check if any scrape run has completed in the last 24 hours */
export async function isDataFresh(): Promise<boolean> {
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recent = await getPrisma().scrapeRun.findFirst({
    where: { status: 'done', finishedAt: { gte: yesterday } },
    orderBy: { finishedAt: 'desc' },
  });
  return !!recent;
}
