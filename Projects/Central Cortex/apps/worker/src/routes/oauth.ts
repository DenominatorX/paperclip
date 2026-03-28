/**
 * Phase 5 — OAuth Flow for Providers (OpenAI + Google)
 *
 * GET  /api/companies/:companyId/providers/:providerId/oauth/authorize  — start OAuth
 * GET  /api/companies/:companyId/providers/:providerId/oauth/callback   — handle callback
 *
 * State is stored in KV with 10-minute TTL (PKCE pattern).
 * Refresh tokens stored at: cc:oauth:refresh:{companyId}:{providerId}
 */

import { Hono } from "hono";
import { randomToken, aesEncrypt, aesDecrypt } from "../utils/crypto";
import type { Env } from "../types";

const oauth = new Hono<{ Bindings: Env }>();

// ---------------------------------------------------------------------------
// Provider OAuth config
// ---------------------------------------------------------------------------

interface OAuthProviderConfig {
  authUrl: string;
  tokenUrl: string;
  scopes: string[];
  clientIdEnvKey: string;
  clientSecretEnvKey: string;
}

const OAUTH_PROVIDERS: Record<string, OAuthProviderConfig> = {
  openai: {
    authUrl: "https://auth.openai.com/oauth/authorize",
    tokenUrl: "https://auth.openai.com/oauth/token",
    scopes: ["openid", "email", "profile"],
    clientIdEnvKey: "CC_OPENAI_CLIENT_ID",
    clientSecretEnvKey: "CC_OPENAI_CLIENT_SECRET",
  },
  google: {
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: ["https://www.googleapis.com/auth/generative-language.tuning"],
    clientIdEnvKey: "CC_GOOGLE_CLIENT_ID",
    clientSecretEnvKey: "CC_GOOGLE_CLIENT_SECRET",
  },
};

/** Tenant isolation guard */
function assertTenant(authCompanyId: string, routeCompanyId: string): boolean {
  return authCompanyId === routeCompanyId;
}

// ---------------------------------------------------------------------------
// GET /:providerId/oauth/authorize — redirect to provider OAuth page
// ---------------------------------------------------------------------------

oauth.get("/:providerId/oauth/authorize", async (c) => {
  const companyId = c.req.param("companyId")!;
  const providerId = c.req.param("providerId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const providerConfig = OAUTH_PROVIDERS[providerId];
  if (!providerConfig) {
    return c.json({ error: "OAUTH_NOT_SUPPORTED", code: "PROVIDER_NO_OAUTH" }, 400);
  }

  // Generate and store PKCE state
  const state = randomToken(16);
  const stateKvKey = `cc:oauth:state:${state}`;
  await c.env.CC_KV.put(
    stateKvKey,
    JSON.stringify({ companyId, providerId, createdAt: Date.now() }),
    { expirationTtl: 600 } // 10 minutes
  );

  // Build OAuth redirect URL
  const clientId = (c.env as unknown as Record<string, string>)[providerConfig.clientIdEnvKey];
  if (!clientId) {
    return c.json({ error: "OAUTH_NOT_CONFIGURED", code: "MISSING_CLIENT_ID" }, 503);
  }

  const redirectUri = `${c.req.url.split("/oauth/")[0]}/oauth/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: providerConfig.scopes.join(" "),
    state,
    access_type: "offline",
    prompt: "consent",
  });

  return c.redirect(`${providerConfig.authUrl}?${params.toString()}`);
});

// ---------------------------------------------------------------------------
// GET /:providerId/oauth/callback — exchange code for tokens, store in KV
// ---------------------------------------------------------------------------

oauth.get("/:providerId/oauth/callback", async (c) => {
  const companyId = c.req.param("companyId")!;
  const providerId = c.req.param("providerId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const code = c.req.query("code");
  const state = c.req.query("state");
  const error = c.req.query("error");

  if (error) {
    return c.json({ error: "OAUTH_DENIED", code: "OAUTH_ERROR", detail: error }, 400);
  }

  if (!code || !state) {
    return c.json({ error: "MISSING_PARAMS", code: "OAUTH_CALLBACK_INVALID" }, 400);
  }

  // Validate state
  const stateKvKey = `cc:oauth:state:${state}`;
  const stateRaw = await c.env.CC_KV.get(stateKvKey);
  if (!stateRaw) {
    return c.json({ error: "INVALID_STATE", code: "OAUTH_STATE_EXPIRED" }, 400);
  }

  const stateData = JSON.parse(stateRaw) as { companyId: string; providerId: string };
  if (stateData.companyId !== companyId || stateData.providerId !== providerId) {
    return c.json({ error: "STATE_MISMATCH", code: "OAUTH_STATE_MISMATCH" }, 400);
  }

  // Delete used state
  await c.env.CC_KV.delete(stateKvKey);

  const providerConfig = OAUTH_PROVIDERS[providerId];
  if (!providerConfig) {
    return c.json({ error: "OAUTH_NOT_SUPPORTED", code: "PROVIDER_NO_OAUTH" }, 400);
  }

  const clientId = (c.env as unknown as Record<string, string>)[providerConfig.clientIdEnvKey];
  const clientSecret = (c.env as unknown as Record<string, string>)[providerConfig.clientSecretEnvKey];

  if (!clientId || !clientSecret) {
    return c.json({ error: "OAUTH_NOT_CONFIGURED", code: "MISSING_CLIENT_CREDENTIALS" }, 503);
  }

  const redirectUri = `${c.req.url.split("?")[0]}`;

  // Exchange code for tokens
  const tokenRes = await fetch(providerConfig.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!tokenRes.ok) {
    const errBody = await tokenRes.text();
    console.error(`[OAuth] Token exchange failed for ${providerId}:`, errBody);
    return c.json({ error: "TOKEN_EXCHANGE_FAILED", code: "OAUTH_TOKEN_ERROR" }, 502);
  }

  const tokens = await tokenRes.json() as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  };

  // Encrypt and store refresh token in KV
  if (tokens.refresh_token) {
    const encryptedRefresh = await aesEncrypt(tokens.refresh_token, c.env.CC_KV_ENCRYPTION_KEY);
    await c.env.CC_KV.put(
      `cc:oauth:refresh:${companyId}:${providerId}`,
      encryptedRefresh
    );
  }

  // Encrypt and store access token as the API key (so it works with existing key vault)
  const encryptedAccess = await aesEncrypt(tokens.access_token, c.env.CC_KV_ENCRYPTION_KEY);
  await c.env.CC_KV.put(`cc:providerkey:${companyId}:${providerId}`, encryptedAccess);

  return c.json({
    success: true,
    providerId,
    hasRefreshToken: !!tokens.refresh_token,
    expiresIn: tokens.expires_in ?? null,
  });
});

// ---------------------------------------------------------------------------
// GET /:providerId/oauth/status — check if OAuth is configured
// ---------------------------------------------------------------------------

oauth.get("/:providerId/oauth/status", async (c) => {
  const companyId = c.req.param("companyId")!;
  const providerId = c.req.param("providerId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const supported = providerId in OAUTH_PROVIDERS;
  const hasToken = !!(await c.env.CC_KV.get(`cc:oauth:refresh:${companyId}:${providerId}`));
  const hasAccessKey = !!(await c.env.CC_KV.get(`cc:providerkey:${companyId}:${providerId}`));

  return c.json({ supported, hasRefreshToken: hasToken, hasAccessKey });
});

// ---------------------------------------------------------------------------
// POST /:providerId/oauth/refresh — exchange refresh token for new access token
// ---------------------------------------------------------------------------

oauth.post("/:providerId/oauth/refresh", async (c) => {
  const companyId = c.req.param("companyId")!;
  const providerId = c.req.param("providerId")!;
  const auth = c.get("auth");

  if (!assertTenant(auth.companyId, companyId)) {
    return c.json({ error: "FORBIDDEN", code: "TENANT_MISMATCH" }, 403);
  }

  const providerConfig = OAUTH_PROVIDERS[providerId];
  if (!providerConfig) {
    return c.json({ error: "OAUTH_NOT_SUPPORTED", code: "PROVIDER_NO_OAUTH" }, 400);
  }

  const encryptedRefresh = await c.env.CC_KV.get(`cc:oauth:refresh:${companyId}:${providerId}`);
  if (!encryptedRefresh) {
    return c.json({ error: "NOT_FOUND", code: "NO_REFRESH_TOKEN" }, 404);
  }

  const refreshToken = await aesDecrypt(encryptedRefresh, c.env.CC_KV_ENCRYPTION_KEY);
  const clientId = (c.env as unknown as Record<string, string>)[providerConfig.clientIdEnvKey];
  const clientSecret = (c.env as unknown as Record<string, string>)[providerConfig.clientSecretEnvKey];

  if (!clientId || !clientSecret) {
    return c.json({ error: "OAUTH_NOT_CONFIGURED", code: "MISSING_CLIENT_CREDENTIALS" }, 503);
  }

  const tokenRes = await fetch(providerConfig.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!tokenRes.ok) {
    return c.json({ error: "REFRESH_FAILED", code: "OAUTH_REFRESH_ERROR" }, 502);
  }

  const tokens = await tokenRes.json() as {
    access_token: string;
    refresh_token?: string;
    expires_in?: number;
  };

  // Update access key in KV
  const encryptedAccess = await aesEncrypt(tokens.access_token, c.env.CC_KV_ENCRYPTION_KEY);
  await c.env.CC_KV.put(`cc:providerkey:${companyId}:${providerId}`, encryptedAccess);

  // Update refresh token if rotated
  if (tokens.refresh_token) {
    const encryptedNewRefresh = await aesEncrypt(tokens.refresh_token, c.env.CC_KV_ENCRYPTION_KEY);
    await c.env.CC_KV.put(`cc:oauth:refresh:${companyId}:${providerId}`, encryptedNewRefresh);
  }

  return c.json({ success: true, expiresIn: tokens.expires_in ?? null });
});

export default oauth;
