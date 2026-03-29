import { vi } from 'vitest';

// Mock prisma so pure-function tests don't need a real DB connection
vi.mock('../lib/prisma', () => ({
  prisma: {
    userProfile: { findUnique: vi.fn(), create: vi.fn() },
    jobListing: { findUnique: vi.fn(), findMany: vi.fn(), count: vi.fn(), create: vi.fn() },
    fitScore: { create: vi.fn() },
    tailoredResume: { findUnique: vi.fn(), create: vi.fn() },
  },
}));
