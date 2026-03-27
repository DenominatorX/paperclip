# ADR-003: JWT + bcrypt Auth Architecture

**Status:** Accepted
**Date:** 2026-03-27
**Author:** CC Architect

---

## Context

Central Cortex needs an authentication system that:
- Works on Cloudflare Workers (SubtleCrypto only — no Node.js `crypto`)
- Supports multi-tenant sessions (company_id embedded in token)
- Enables stateless API authorization without per-request DB lookups on hot path
- Supports forced password change on first login (owner account seed)
- Allows session revocation (logout, compromise response)

---

## Decision

Use **stateless JWT access tokens** (15 min, HS256, signed with `jose`) combined with **rotating opaque refresh tokens** (30 day, stored hashed in D1).

Password hashing: **bcrypt cost 12** via `bcryptjs`.

---

## Token Flow

```
1. POST /api/auth/login
   → verify password (bcrypt compare)
   → issue access token (JWT, 15min) + refresh token (UUID, 30d)
   → store SHA-256(refresh_token) in D1 refresh_tokens
   → set refresh token in HttpOnly Strict SameSite cookie
   → return access token in JSON body

2. API call
   → client sends Authorization: Bearer <access_token>
   → Hono middleware verifies with jose
   → extracts { sub, cid, role, fpc } — no DB lookup

3. POST /api/auth/refresh (every 15 min)
   → read cc_refresh cookie
   → lookup SHA-256(token) in D1
   → if valid: issue new pair, revoke old token
   → if revoked token presented: revoke ALL user tokens (replay attack)

4. POST /api/auth/logout
   → revoke current refresh token only
```

---

## Consequences

**Positive:**
- Access token auth is O(1) — no DB round-trip per API call
- `companyId` in JWT claim means tenant context is always available without DB lookup
- `forcePasswordChange` in JWT enables middleware-level gate without DB
- Refresh token rotation means stolen tokens expire quickly and reuse is detectable
- `bcrypt` cost 12 is appropriate for 2026 hardware — ~300ms hash time acceptable on login only

**Negative:**
- Access tokens cannot be immediately revoked (15 min window after logout/compromise)
- bcrypt is slow in Workers — login endpoint may approach 50ms CPU time limit; mitigated by Workers' 30-second wall clock and bcryptjs's pure-JS implementation (typically 200-300ms)
- Refresh token storage requires D1 write on every login/refresh — adds one DB op to auth path

---

## Alternatives Considered

| Option | Rejected Because |
|--------|-----------------|
| Session-based auth | Requires DB lookup on every request — not suitable for edge/Workers |
| Long-lived JWTs only | Cannot revoke sessions; unacceptable for security |
| Argon2 | Not available in pure-JS Workers-compatible form; bcrypt is sufficient |
| OAuth2 external provider | Adds third-party dependency; owner wants self-hosted auth for full control |

---

## Security Properties

- **Confidentiality:** Refresh tokens in HttpOnly Secure SameSite=Strict cookies — inaccessible to JS
- **CSRF protection:** SameSite=Strict on cookie; access token in Authorization header not readable cross-origin
- **Replay protection:** Refresh token rotation with reuse detection
- **Tenant isolation:** `cid` claim validated against URL-path companyId on every request
- **Forced change:** `fpc` claim gates all routes except `POST /api/auth/change-password`
