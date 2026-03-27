# /publish-to-dx

Deploy Central Cortex to production (`cortex.denominatorx.com`).

## Steps

1. **Build the frontend**
   ```bash
   cd apps/frontend && npm run build
   ```

2. **Deploy frontend to Cloudflare Pages**
   ```bash
   wrangler pages deploy dist --project-name central-cortex-frontend
   ```

3. **Deploy the API Worker**
   ```bash
   cd ../worker && wrangler deploy
   ```

4. **Print smoke-test checklist**

---

## Pre-flight Checklist

Before deploying, confirm:
- [ ] `wrangler.toml` — D1 `database_id` is set (run `wrangler d1 create central-cortex` if not)
- [ ] `wrangler.toml` — KV `id` is set (run `wrangler kv:namespace create CC_KV` if not)
- [ ] Secrets are set via `wrangler secret put`:
  - `CC_JWT_SECRET`
  - `CC_KV_ENCRYPTION_KEY`
  - `CC_BCRYPT_SEED_HASH`
- [ ] D1 migrations applied: `wrangler d1 migrations apply CC_DB --remote`
- [ ] Cloudflare Pages project `central-cortex-frontend` exists (create in dashboard if not)
- [ ] Custom domain `cortex.denominatorx.com` attached to the Pages project
- [ ] Worker Route `cortex.denominatorx.com/api/*` → `central-cortex-api` configured in Workers dashboard

## Post-Deploy Smoke Tests

- [ ] `https://cortex.denominatorx.com` loads (200 OK, React app renders)
- [ ] `https://cortex.denominatorx.com/api/health` returns `{ "status": "ok" }`
- [ ] Owner can log in with seed credentials (`kevinelane@gmail.com` / `Password123!`)
- [ ] Setup wizard appears on first login
- [ ] DX portal back-end tile at `denominatorx.com` links to `https://cortex.denominatorx.com`

## Notes

- `VITE_API_URL` should be set to `/api` (relative) in Pages project env vars — uses the Worker Route without hardcoding the worker URL.
- SPA routing is handled by `apps/frontend/public/_redirects` (`/* /index.html 200`).
- DNS propagation for a new custom domain takes 1–5 minutes after first Pages deploy.
- Worker Routes require the domain to be proxied through Cloudflare (orange cloud icon in DNS settings).
