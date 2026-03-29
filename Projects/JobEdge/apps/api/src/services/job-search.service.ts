import { z } from 'zod';
import axios from 'axios';
import { prisma } from '../lib/prisma';
import { cacheGet, cacheSet } from '../lib/redis';

const JobSearchSchema = z.object({
  keywords: z.string().optional(),
  location: z.string().optional(),
  remote: z.boolean().optional(),
  salaryMin: z.number().int().optional(),
  salaryMax: z.number().int().optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(50).default(10),
});

export type JobSearchInput = z.infer<typeof JobSearchSchema>;

const CACHE_TTL = 5 * 60; // 5 minutes
const INDEED_RSS = 'https://www.indeed.com/rss';

interface RawJobListing {
  externalId: string;
  source: 'indeed' | 'linkedin' | 'glassdoor' | 'other';
  title: string;
  company: string;
  location: string | null;
  remote: boolean;
  description: string;
  requirements: string[];
  salaryMin: number | null;
  salaryMax: number | null;
  salaryText: string | null;
  url: string | null;
  postedAt: Date | null;
}

function buildCacheKey(input: JobSearchInput): string {
  return `jobs:search:${input.keywords ?? ''}:${input.location ?? ''}:${input.remote ?? ''}:${input.salaryMin ?? ''}:${input.salaryMax ?? ''}:${input.page}:${input.pageSize}`;
}

async function fetchFromIndeed(keywords: string, location: string): Promise<RawJobListing[]> {
  try {
    const params = new URLSearchParams({
      q: keywords,
      l: location,
      format: 'rss',
    });
    const response = await axios.get(`${INDEED_RSS}?${params}`, {
      timeout: 5000,
      headers: { 'User-Agent': 'JobEdge/1.0' },
    });

    // Parse RSS XML — minimal parser for title/link/description
    const items: RawJobListing[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match: RegExpExecArray | null;

    while ((match = itemRegex.exec(response.data as string)) !== null) {
      const itemXml = match[1];
      const title = extractXmlText(itemXml, 'title');
      const link = extractXmlText(itemXml, 'link');
      const description = extractXmlText(itemXml, 'description') ?? '';
      const pubDate = extractXmlText(itemXml, 'pubDate');
      const company = extractXmlText(itemXml, 'source') ?? 'Unknown';

      if (!title) continue;

      items.push({
        externalId: link ?? title,
        source: 'indeed',
        title,
        company,
        location: location || null,
        remote: /remote/i.test(title + description),
        description: stripHtml(description),
        requirements: extractRequirements(description),
        salaryMin: null,
        salaryMax: null,
        salaryText: extractSalary(description),
        url: link,
        postedAt: pubDate ? new Date(pubDate) : null,
      });
    }

    return items;
  } catch {
    return [];
  }
}

function extractXmlText(xml: string, tag: string): string | null {
  const match = new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?(.*?)(?:\\]\\]>)?<\\/${tag}>`, 's').exec(xml);
  return match ? match[1].trim() : null;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractRequirements(description: string): string[] {
  const reqs: string[] = [];
  const lines = description.split(/\n|<li>/);
  for (const line of lines) {
    const clean = stripHtml(line).trim();
    if (clean.length > 10 && clean.length < 200) {
      reqs.push(clean);
    }
  }
  return reqs.slice(0, 10);
}

function extractSalary(text: string): string | null {
  const match = /\$[\d,]+(?:\s*[-–]\s*\$[\d,]+)?(?:\s*(?:\/|per)\s*(?:year|yr|hour|hr))?/i.exec(text);
  return match ? match[0] : null;
}

async function deduplicateAndStore(listings: RawJobListing[]): Promise<string[]> {
  const ids: string[] = [];
  for (const listing of listings) {
    try {
      const existing = await prisma.jobListing.findUnique({
        where: { source_externalId: { source: listing.source, externalId: listing.externalId } },
      });
      if (existing) {
        ids.push(existing.id);
      } else {
        const created = await prisma.jobListing.create({ data: listing });
        ids.push(created.id);
      }
    } catch {
      // Skip listings that fail dedup
    }
  }
  return ids;
}

export async function searchJobs(input: JobSearchInput) {
  JobSearchSchema.parse(input);

  const cacheKey = buildCacheKey(input);
  const cached = await cacheGet<{ listings: unknown[]; total: number }>(cacheKey);
  if (cached) {
    return paginate(cached.listings, input.page, input.pageSize, cached.total);
  }

  // Fetch from sources
  const keywords = input.keywords ?? '';
  const location = input.location ?? '';
  const rawListings = await fetchFromIndeed(keywords, location);

  // Store and dedup in DB
  await deduplicateAndStore(rawListings);

  // Query DB with filters
  const where: Record<string, unknown> = {};
  if (input.keywords) {
    where.title = { contains: input.keywords, mode: 'insensitive' };
  }
  if (input.location) {
    where.location = { contains: input.location, mode: 'insensitive' };
  }
  if (input.remote !== undefined) {
    where.remote = input.remote;
  }
  if (input.salaryMin !== undefined) {
    where.salaryMin = { gte: input.salaryMin };
  }
  if (input.salaryMax !== undefined) {
    where.salaryMax = { lte: input.salaryMax };
  }

  const [listings, total] = await Promise.all([
    prisma.jobListing.findMany({
      where,
      orderBy: { fetchedAt: 'desc' },
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
    }),
    prisma.jobListing.count({ where }),
  ]);

  await cacheSet(cacheKey, { listings, total }, CACHE_TTL);

  return paginate(listings, input.page, input.pageSize, total);
}

function paginate<T>(items: T[], page: number, pageSize: number, total: number) {
  return {
    success: true,
    data: items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}
