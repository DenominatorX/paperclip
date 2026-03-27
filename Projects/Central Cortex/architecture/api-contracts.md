# Central Cortex — API Contracts

**Version:** 1.0
**Framework:** Hono on Cloudflare Workers
**Base URL (local):** `http://localhost:3101`
**Base URL (prod):** `https://cortex.denominatorx.com`
**Content-Type:** `application/json` on all requests/responses

---

## Authentication

All protected endpoints require:
```
Authorization: Bearer <access_token>
```

Access tokens are 15-minute JWTs. Obtain via `POST /api/auth/login` or `POST /api/auth/refresh`.

---

## Phase 1 Endpoints

### Health

#### `GET /api/health`

Returns service status. No authentication required.

**Response 200:**
```json
{
  "status": "ok",
  "version": "1.0.0",
  "timestamp": 1711500000
}
```

---

### Auth

#### `POST /api/auth/login`

Authenticates a user and returns tokens.

**Request:**
```json
{
  "email": "kevinelane@gmail.com",
  "password": "Password123!"
}
```

**Response 200:**
```json
{
  "accessToken": "<jwt>",
  "user": {
    "id": "cc-owner-user-00000-000000000001",
    "email": "kevinelane@gmail.com",
    "role": "owner",
    "displayName": "Kevin",
    "forcePasswordChange": true
  }
}
```
Refresh token set in `HttpOnly` cookie (`cc_refresh`).

**Response 401:**
```json
{ "error": "INVALID_CREDENTIALS" }
```

**Response 403 (when forcePasswordChange = true):**

Login still succeeds and returns `accessToken`, but the token's `fpc` claim is `true`. All subsequent API calls except `POST /api/auth/change-password` return:
```json
{ "error": "PASSWORD_CHANGE_REQUIRED" }
```

---

#### `POST /api/auth/refresh`

Exchanges refresh token cookie for a new access + refresh token pair.

**Request:** No body. Reads `cc_refresh` cookie.

**Response 200:**
```json
{
  "accessToken": "<new_jwt>"
}
```
New refresh token set in cookie. Old token revoked.

**Response 401:**
```json
{ "error": "INVALID_REFRESH_TOKEN" }
```

**Response 401 (reuse detected — all tokens revoked):**
```json
{ "error": "TOKEN_REUSE_DETECTED" }
```

---

#### `POST /api/auth/change-password`

Changes the authenticated user's password. Required on first login when `forcePasswordChange = true`.

**Auth:** Required (accepts token with `fpc: true`).

**Request:**
```json
{
  "currentPassword": "Password123!",
  "newPassword": "MyNewSecurePass1!"
}
```

**Response 200:**
```json
{ "success": true }
```

**Response 400:**
```json
{ "error": "PASSWORD_TOO_WEAK", "requirements": ["min 8 chars", "1 uppercase", "1 number"] }
```

**Response 401:**
```json
{ "error": "CURRENT_PASSWORD_INCORRECT" }
```

---

#### `POST /api/auth/logout`

Revokes the current refresh token.

**Auth:** Required.

**Request:** No body.

**Response 200:**
```json
{ "success": true }
```

---

### Users (Phase 1 — Owner/Admin only)

#### `GET /api/users/me`

Returns the authenticated user's profile.

**Auth:** Required.

**Response 200:**
```json
{
  "id": "cc-owner-user-00000-000000000001",
  "companyId": "cc-owner-company-0000-000000000001",
  "email": "kevinelane@gmail.com",
  "role": "owner",
  "displayName": "Kevin",
  "forcePasswordChange": false,
  "lastLoginAt": 1711500000,
  "createdAt": 1711400000
}
```

---

## Error Response Format

All error responses follow:
```json
{
  "error": "ERROR_CODE",
  "message": "Human-readable description (optional)",
  "details": {}
}
```

### Standard Error Codes

| Code | HTTP Status | Meaning |
|------|------------|---------|
| `UNAUTHORIZED` | 401 | Missing or invalid access token |
| `INVALID_CREDENTIALS` | 401 | Wrong email/password |
| `INVALID_REFRESH_TOKEN` | 401 | Refresh token invalid/expired |
| `TOKEN_REUSE_DETECTED` | 401 | Refresh token reuse — all sessions revoked |
| `FORBIDDEN` | 403 | Authenticated but insufficient role |
| `PASSWORD_CHANGE_REQUIRED` | 403 | Must change password before proceeding |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Duplicate resource (e.g. email already exists) |
| `VALIDATION_ERROR` | 422 | Request body failed schema validation |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

---

## Phase 2 Endpoints (Planned — defined at Phase 2 architecture)

- `POST /api/companies/{companyId}/users` — invite user
- `GET /api/companies/{companyId}/users` — list users
- `PATCH /api/users/{userId}` — update user
- `DELETE /api/users/{userId}` — remove user

## Phase 3 Endpoints (Planned — DX-Framework)

- `POST /api/companies/{companyId}/projects` — create project
- `GET /api/companies/{companyId}/projects` — list projects
- `GET /api/projects/{projectId}` — project detail + pipeline
- `POST /api/projects/{projectId}/phases/{phaseId}/gates` — submit gate evidence
- `PATCH /api/projects/{projectId}/phases/{phaseId}/gates/{gateId}` — approve/reject gate
- `GET /api/projects/{projectId}/worker-packets` — list worker packets
- `POST /api/projects/{projectId}/worker-packets` — create worker packet

## Phase 5 Endpoints (Planned — Provider Hub)

- `GET /api/companies/{companyId}/providers` — list configured providers
- `PUT /api/companies/{companyId}/providers/{providerSlug}/key` — set API key (write to KV)
- `DELETE /api/companies/{companyId}/providers/{providerSlug}/key` — remove key
- `GET /api/companies/{companyId}/providers/{providerSlug}/models` — list available models

---

## Wrangler Environment Config Reference

For CC Backend — `wrangler.toml` (non-secret config):

```toml
name = "central-cortex-api"
main = "src/index.ts"
compatibility_date = "2025-01-01"

[[d1_databases]]
binding = "CC_DB"
database_name = "central-cortex"
database_id = "<set after wrangler d1 create central-cortex>"

[[kv_namespaces]]
binding = "CC_KV"
id = "<set after wrangler kv:namespace create CC_KV>"

[dev]
port = 3101

[vars]
ENVIRONMENT = "development"
```

Secrets set separately (never in wrangler.toml):
```bash
wrangler secret put CC_JWT_SECRET
wrangler secret put CC_KV_ENCRYPTION_KEY
```
