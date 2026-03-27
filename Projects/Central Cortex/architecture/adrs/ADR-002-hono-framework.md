# ADR-002: Hono as API Framework

**Status:** Accepted
**Date:** 2026-03-27
**Author:** CC Architect

---

## Context

We need an HTTP API framework that:
- Runs natively on Cloudflare Workers (Web Standards API only — no Node.js built-ins)
- Supports middleware chains for auth, RBAC, validation
- Has TypeScript-first design with strong type inference
- Performs well at edge (small bundle, fast cold starts)

Options considered: Hono, Itty Router, Express (with compatibility shim), Elysia (Bun-only).

---

## Decision

Use **Hono v4** as the API framework.

---

## Consequences

**Positive:**
- Built for Cloudflare Workers — first-class compatibility, no polyfills needed
- Middleware system is composable: `app.use()` for global, `app.use('/api/auth/*', ...)` for scoped
- `c.var` context variables thread `userId`, `companyId`, `role` through the request lifecycle
- Zod validator middleware (`@hono/zod-validator`) provides request body validation out of the box
- ~14kb bundle size — minimal cold start impact
- `HonoRequest` and `Context` are fully typed

**Negative:**
- Smaller ecosystem than Express — fewer third-party middleware options
- Error handling requires explicit `app.onError()` definition
- No built-in session management (intentional — we handle JWT manually)

---

## Alternatives Considered

| Option | Rejected Because |
|--------|-----------------|
| Express | Requires Node.js compatibility shim; adds 200KB+ to bundle; not Workers-native |
| Itty Router | Minimal and fast but lacks middleware chains and TypeScript inference |
| Elysia | Bun-only runtime, not compatible with Workers |

---

## Route Structure

```
/api/health                          — public
/api/auth/*                          — auth middleware (lighter)
/api/users/*                         — auth + RBAC middleware
/api/companies/:companyId/*          — auth + companyId validation middleware
/api/projects/*                      — auth + project ownership check
```

## Middleware Chain (per protected route)

```
verifyJWT → injectTenantContext → enforceRole(minRole) → handler
```

- `verifyJWT`: validates `Authorization: Bearer` header with `jose`, attaches decoded claims
- `injectTenantContext`: sets `c.var.companyId`, `c.var.userId`, `c.var.role`
- `enforceRole`: rejects if user role is insufficient for the operation
