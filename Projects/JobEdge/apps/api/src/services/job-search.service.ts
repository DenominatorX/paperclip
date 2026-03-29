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
const REMOTIVE_API = 'https://remotive.com/api/remote-jobs';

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

interface RemotiveJob {
  id: number;
  url: string;
  title: string;
  company_name: string;
  company_logo: string;
  category: string;
  tags: string[];
  job_type: string;
  publication_date: string;
  candidate_required_location: string;
  salary: string;
  description: string;
}

function buildCacheKey(input: JobSearchInput): string {
  return `jobs:search:${input.keywords ?? ''}:${input.location ?? ''}:${input.remote ?? ''}:${input.salaryMin ?? ''}:${input.salaryMax ?? ''}:${input.page}:${input.pageSize}`;
}

async function fetchFromRemotive(keywords: string): Promise<RawJobListing[]> {
  try {
    const params: Record<string, string> = {};
    if (keywords) params.search = keywords;

    const response = await axios.get<{ jobs: RemotiveJob[] }>(REMOTIVE_API, {
      params,
      timeout: 8000,
      headers: { 'User-Agent': 'JobEdge/1.0' },
    });

    return (response.data.jobs ?? []).map((job) => ({
      externalId: String(job.id),
      source: 'other' as const,
      title: job.title,
      company: job.company_name,
      location: job.candidate_required_location || null,
      remote: true, // Remotive is a remote-only board
      description: stripHtml(job.description),
      requirements: extractRequirements(job.description),
      salaryMin: null,
      salaryMax: null,
      salaryText: job.salary || null,
      url: job.url,
      postedAt: job.publication_date ? new Date(job.publication_date) : null,
    }));
  } catch (err) {
    console.warn('[job-search] Remotive fetch failed, falling back to mock data:', (err as Error).message);
    return getMockListings(keywords);
  }
}

function getMockListings(keywords: string): RawJobListing[] {
  const base = [
    { title: 'Senior Software Engineer', company: 'Acme Corp', description: 'Build and maintain scalable software systems. Requirements: 5+ years experience, TypeScript, Node.js.' },
    { title: 'Frontend Developer', company: 'TechStart Inc', description: 'React and TypeScript development. Requirements: 3+ years React, CSS, REST APIs.' },
    { title: 'Backend Engineer', company: 'DataFlow LLC', description: 'Python and Go services. Requirements: 4+ years backend, SQL, microservices.' },
    { title: 'Full Stack Engineer', company: 'GridWave', description: 'Full stack development with Next.js and PostgreSQL. Requirements: 3+ years full stack.' },
    { title: 'DevOps Engineer', company: 'CloudScale', description: 'Kubernetes and CI/CD. Requirements: Docker, Terraform, AWS.' },
  ];

  const filtered = keywords
    ? base.filter((j) => j.title.toLowerCase().includes(keywords.toLowerCase()) || j.description.toLowerCase().includes(keywords.toLowerCase()))
    : base;

  return filtered.map((job, i) => ({
    externalId: `mock-${i}-${job.title.replace(/\s+/g, '-').toLowerCase()}`,
    source: 'other' as const,
    title: job.title,
    company: job.company,
    location: 'Remote',
    remote: true,
    description: job.description,
    requirements: extractRequirements(job.description),
    salaryMin: null,
    salaryMax: null,
    salaryText: null,
    url: null,
    postedAt: new Date(),
  }));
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

async function deduplicateAndStore(listings: RawJobListing[]): Promise<void> {
  for (const listing of listings) {
    try {
      await prisma.jobListing.upsert({
        where: { source_externalId: { source: listing.source, externalId: listing.externalId } },
        update: { title: listing.title, description: listing.description, url: listing.url },
        create: listing,
      });
    } catch {
      // Skip listings that fail dedup
    }
  }
}

export async function searchJobs(input: JobSearchInput) {
  JobSearchSchema.parse(input);

  const cacheKey = buildCacheKey(input);
  const cached = await cacheGet<{ listings: unknown[]; total: number }>(cacheKey);
  if (cached) {
    return paginate(cached.listings, input.page, input.pageSize, cached.total);
  }

  // Fetch from Remotive (free, no API key required) with mock fallback
  const keywords = input.keywords ?? '';
  const rawListings = await fetchFromRemotive(keywords);

  // Store and dedup in DB
  await deduplicateAndStore(rawListings);

  // Query DB with filters
  const where: Record<string, unknown> = {};
  if (input.keywords) {
    where.OR = [
      { title: { contains: input.keywords, mode: 'insensitive' } },
      { description: { contains: input.keywords, mode: 'insensitive' } },
    ];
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
