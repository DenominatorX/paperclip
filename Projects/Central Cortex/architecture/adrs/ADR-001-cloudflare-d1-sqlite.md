# ADR-001: Cloudflare D1 (SQLite) as Primary Database

**Status:** Accepted
**Date:** 2026-03-27
**Author:** CC Architect

---

## Context

Central Cortex is deployed on Cloudflare Workers. We need a relational database that:
- Works natively with Workers (no TCP connections, only HTTP/fetch)
- Supports SQL queries and transactions
- Has zero infrastructure management overhead
- Scales with the platform without ops burden
- Supports multi-tenant row-level isolation via foreign keys and indexes

Options considered: Cloudflare D1 (SQLite), PlanetScale (MySQL), Neon (PostgreSQL), Turso (SQLite edge), Supabase (PostgreSQL).

---

## Decision

Use **Cloudflare D1** as the primary relational database with **Drizzle ORM** for type-safe queries and migration management.

---

## Consequences

**Positive:**
- Native Workers binding — zero latency overhead, no connection pooling
- SQLite-compatible — familiar SQL dialect, battle-tested
- Drizzle ORM provides type-safe queries and automated migration generation
- D1 replicates globally to Workers edge — reads served locally
- No additional monthly cost beyond Workers plan at our scale
- `wrangler d1 migrations apply` integrates into CI/CD

**Negative:**
- SQLite limitations: no stored procedures, limited full-text search, no `RETURNING` on all platforms
- D1 is eventually consistent on replicas (writes go to primary, reads from regional replicas)
- No connection-level row security (enforced application-side via `company_id` on all queries)
- SQLite's type affinity is permissive — Drizzle schema + Zod validation compensate

---

## Alternatives Considered

| Option | Rejected Because |
|--------|-----------------|
| PlanetScale | Requires TCP connection, no native Workers support |
| Neon (Postgres) | HTTP driver exists but adds latency; serverless billing model complex |
| Turso | Excellent fit but not official Cloudflare integration; D1 preferred for unified stack |
| Supabase | Best for full-stack apps; vendor lock-in on auth/storage layer not desired |

---

## Implementation Notes

- All tables require `company_id` — enforced by Drizzle schema review in PRs
- Migration files in `architecture/migrations/` — CC Backend applies via `wrangler d1 migrations apply CC_DB`
- Production database name: `central-cortex`
- Local dev: `wrangler d1 execute CC_DB --local`
