# Central Cortex — Security Architecture

**Version:** 1.0
**Phase:** 1 Foundation
**Author:** CC Architect

---

## 1. Authentication Architecture

### 1.1 Token Strategy

Two-token pattern:

| Token | TTL | Storage | Purpose |
|-------|-----|---------|---------|
| Access Token (JWT) | 15 minutes | Memory only (never localStorage) | API authorization |
| Refresh Token (opaque) | 30 days | HttpOnly cookie + hashed in D1 | Obtain new access tokens |

**Access token claims (JWT, signed HS256 with `CC_JWT_SECRET` from Workers secret):**

```json
{
  "sub": "<userId>",
  "cid": "<companyId>",
  "role": "owner | admin | member",
  "fpc": true | false,
  "iat": 1234567890,
  "exp": 1234568790
}
```

- `cid` (companyId) embedded in every token — no DB lookup needed for tenant isolation in hot path
- `fpc` (forcePasswordChange) — if `true`, API returns `403 PASSWORD_CHANGE_REQUIRED` on all routes except `POST /api/auth/change-password`
- Signed with `jose` (SubtleCrypto-compatible, runs in Workers edge runtime)

### 1.2 Password Hashing

- Algorithm: **bcrypt**, cost factor **12**
- Library: `bcryptjs` (pure JS, compatible with Workers)
- Owner seed password: `Password123!` — hashed at migration time by CC Backend, never stored in plaintext
- Minimum password requirements (enforced at API layer): 8+ chars, 1 uppercase, 1 number

### 1.3 Refresh Token Rotation

1. Client sends refresh token (HttpOnly cookie)
2. Server looks up `SHA-256(token)` in `refresh_tokens` table
3. Validates: not revoked, not expired, company_id matches
4. Issues new access + refresh token pair
5. Old refresh token is revoked (`revoked_at` set) — **rotation prevents replay**
6. Detects reuse: if token already revoked → revoke ALL tokens for that user (compromise assumed)

### 1.4 Session Cookies

```
Set-Cookie: cc_refresh=<token>; HttpOnly; Secure; SameSite=Strict; Path=/api/auth; Max-Age=2592000
```

- `HttpOnly` — not accessible to JS
- `Secure` — HTTPS only
- `SameSite=Strict` — CSRF protection
- `Path=/api/auth` — scoped to auth endpoints only

---

## 2. Provider Key Vault

### 2.1 Architecture Decision

API keys for LLM providers are **never stored in D1**. They live exclusively in **Cloudflare KV** with AES-256-GCM encryption applied before write.

### 2.2 KV Key Naming Convention

```
cc:providerkey:{companyId}:{providerSlug}
```

Examples:
```
cc:providerkey:3b28e38d-dd9e-4a86-be22-da5c4345ad89:anthropic
cc:providerkey:3b28e38d-dd9e-4a86-be22-da5c4345ad89:openai
cc:providerkey:3b28e38d-dd9e-4a86-be22-da5c4345ad89:openrouter
```

### 2.3 Encryption at Rest

KV values are encrypted **application-side** before writing to KV, in addition to Cloudflare's at-rest encryption:

```
Plaintext API key
  → AES-256-GCM encrypt (key = CC_KV_ENCRYPTION_KEY Workers secret)
  → Base64-encode
  → Store in KV
```

The encryption key `CC_KV_ENCRYPTION_KEY` is a 256-bit random secret set via `wrangler secret put CC_KV_ENCRYPTION_KEY`. It is **never** in `wrangler.toml` or source code.

### 2.4 Key Access Pattern

Provider keys are read only by the backend at model invocation time. They are:
- Never returned in API responses (not even masked)
- Never logged
- The D1 `providers` table stores only `has_key: boolean` to indicate presence

### 2.5 Supported Providers (Phase 5)

| Slug | Provider |
|------|----------|
| `anthropic` | Anthropic (Claude) |
| `openai` | OpenAI |
| `xai` | xAI (Grok) |
| `google` | Google Gemini |
| `openrouter` | OpenRouter |
| `minimax` | Minimax |
| `mistral` | Mistral AI |
| `cohere` | Cohere |
| `groq` | Groq |
| `together` | Together AI |

---

## 3. Multi-Tenant Isolation

### 3.1 Row-Level Isolation

Every D1 table (except `companies`) has a `company_id` column. The Hono middleware extracts `cid` from the verified JWT and injects it into every query via Drizzle `.where(eq(table.companyId, ctx.companyId))`.

**Rule:** No route handler may query data without a `company_id` filter. This is enforced by a custom Drizzle query helper that wraps all table access.

### 3.2 Company ID Validation

On protected routes, middleware:
1. Verifies JWT signature
2. Extracts `cid` from claims
3. Compares `cid` to any `companyId` in the URL path — mismatch → `403 FORBIDDEN`
4. Attaches `{ userId, companyId, role, forcePasswordChange }` to Hono context

### 3.3 Role Authorization

| Role | Capabilities |
|------|-------------|
| `owner` | Full access including user management, billing, provider keys |
| `admin` | Manage projects, users (except owner), all DX-Framework operations |
| `member` | Read/write to assigned projects only |

RBAC middleware applied per route via Hono middleware chain.

---

## 4. Workers Secrets (Required Variables)

All secrets set via `wrangler secret put` — never in `wrangler.toml`:

| Secret Name | Purpose |
|-------------|---------|
| `CC_JWT_SECRET` | HS256 signing key for access tokens (32+ byte random) |
| `CC_KV_ENCRYPTION_KEY` | AES-256-GCM key for provider key vault |
| `CC_BCRYPT_SEED_HASH` | Bcrypt hash of owner seed password (set at deploy) |

---

## 5. Security Headers

Applied globally via Hono middleware on all responses:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Strict-Transport-Security: max-age=31536000; includeSubDomains
Permissions-Policy: geolocation=(), microphone=(), camera=()
```

---

## 6. Input Validation

- All request bodies validated with **Zod** schemas before handler execution
- Hono middleware rejects malformed JSON with `400 BAD_REQUEST`
- SQL injection not possible via Drizzle parameterized queries
- No `eval()` or dynamic code execution anywhere in the API

---

## 7. Rate Limiting

- Implemented via Cloudflare Workers Rate Limiting API (free tier: 1000 req/min/IP)
- Auth endpoints (`/api/auth/*`): stricter limit — 10 req/min/IP
- KV-backed counters for per-user limits in Phase 2+
