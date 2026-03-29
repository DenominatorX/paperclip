// Prisma client — D1 adapter for Cloudflare Pages/Workers, standard SQLite for local dev
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type D1Database = any;

import { PrismaClient } from '@prisma/client';

// In Cloudflare edge runtime, use PrismaD1 adapter with the D1 binding.
// In local dev (Node.js), use the standard PrismaClient with DATABASE_URL.

function createD1Prisma(d1Binding: D1Database): PrismaClient {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { PrismaD1 } = require('@prisma/adapter-d1');
  const adapter = new PrismaD1(d1Binding);
  return new PrismaClient({ adapter } as never);
}

// Returns a Prisma client for the current environment.
// In Cloudflare edge (Pages/Workers), reads the D1 binding from the CF request context.
// Falls back to the standard singleton for local dev.
export function getPrisma(d1Binding?: D1Database): PrismaClient {
  if (d1Binding) {
    return createD1Prisma(d1Binding);
  }

  // Try to get D1 binding from Cloudflare request context (edge runtime)
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getRequestContext } = require('@cloudflare/next-on-pages');
    const ctx = getRequestContext();
    if (ctx?.env?.DB) {
      return createD1Prisma(ctx.env.DB);
    }
  } catch {
    // Not in a Cloudflare edge context — fall through to local dev
  }

  return prisma;
}

// Local dev singleton (Node.js only — not used in Cloudflare edge)
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  (() => {
    try {
      return new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
      });
    } catch {
      // In edge runtime, PrismaClient can't be instantiated without a driver adapter.
      // Routes must use getPrisma() with a D1 binding instead.
      return null as unknown as PrismaClient;
    }
  })();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
