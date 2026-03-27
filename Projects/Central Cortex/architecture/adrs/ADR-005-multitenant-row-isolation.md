# ADR-005: Multi-Tenant Row-Level Isolation via company_id

**Status:** Accepted
**Date:** 2026-03-27
**Author:** CC Architect

---

## Context

Central Cortex is a multi-tenant SaaS platform. Multiple companies' data will coexist in the same D1 database. We must prevent data leakage between tenants at the application layer.

Options: separate database per tenant, schema-per-tenant, row-level isolation with `company_id`.

---

## Decision

Use **row-level isolation**: every table (except `companies`) has a `company_id` column. All queries are filtered by `company_id` extracted from the authenticated JWT.

**Enforcement rule:** No Drizzle query in any route handler may omit `.where(eq(table.companyId, ctx.companyId))`. This is enforced via:
1. A custom `tenantQuery(ctx, table)` helper that always injects the `company_id` filter
2. Code review requirement: any query without the helper must be explicitly justified in PR

---

## Consequences

**Positive:**
- Simple, proven pattern — used by virtually all SaaS platforms at this scale
- Single D1 database — no per-tenant provisioning overhead
- `company_id` in JWT means tenant context is always available without additional DB lookup
- Easy to add cross-tenant analytics for owner (query without `company_id` filter, owner only)

**Negative:**
- Application-layer enforcement only — a bug in middleware could expose cross-tenant data
  - Mitigation: `tenantQuery` helper is the only way to query tenant data; direct Drizzle access is linted against
- Shared database means one tenant's heavy queries can impact others
  - Mitigation: D1 has per-account query quotas; Cloudflare handles resource isolation at infra level
- No cryptographic tenant separation (unlike separate databases)
  - Acceptable for Phase 1 scope; separate-DB option can be evaluated for enterprise tier in future

---

## Alternatives Considered

| Option | Rejected Because |
|--------|-----------------|
| Separate D1 database per tenant | D1 has account-level limits; provisioning/migration overhead; overkill at launch scale |
| Schema per tenant | Not supported by SQLite/D1 (no schema namespacing) |
| Encryption per tenant | Adds complexity without meaningful benefit given application-layer isolation |

---

## Verification

Phase gate for Phase 1: CC Backend must demonstrate that a request authenticated as Tenant A cannot read Tenant B's data. Integration test required:
1. Seed two companies with one user each
2. Login as Tenant A user
3. Attempt `GET /api/users/me` with Tenant A token — assert success
4. Manually forge JWT with Tenant B's `cid` — assert `403 FORBIDDEN`
