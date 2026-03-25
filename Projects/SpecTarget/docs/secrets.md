# Secrets Management

## Rules

1. **Never commit credentials.** `.env` is in `.gitignore`. Only `.env.example` (with empty values) is committed.
2. **No secrets in agent prompts.** AGENTS.md files must never contain real API keys.
3. **No secrets in Paperclip comments.** Never post credentials to issue threads.

## Pattern

All integrations read credentials from environment variables at runtime:

```typescript
// Good — read from env at runtime
const client = new IQMClient({
  apiKey: process.env.IQM_API_KEY,
  baseUrl: process.env.IQM_BASE_URL,
});

// Bad — hardcoded
const client = new IQMClient({ apiKey: 'sk-live-abc123' });
```

## Env Var Template

See `.env.example` in the project root for the full list of required variables.

## Local Development

1. Copy `.env.example` → `.env`
2. Fill in real values from the SpecTarget credentials store (ask Andy Walton or Spec/CEO)
3. Never share `.env` via chat, email, or git

## Production / Agent Runtime

Paperclip agents receive `PAPERCLIP_*` vars automatically. All other credentials (IQM, Simpli.fi, TTD, GA4, CRM) must be set in the agent's adapter environment config by the board (DX-1/Andy Walton).

## Rotation

When rotating a credential:
1. Update the value in the adapter environment config
2. Verify the affected integration is working
3. Revoke the old credential at the source

## Incident Response

If a credential is exposed (committed, logged, shared):
1. Revoke immediately at the source platform
2. Rotate and redistribute via secure channel
3. Post incident summary to Spec (CEO) via Paperclip
