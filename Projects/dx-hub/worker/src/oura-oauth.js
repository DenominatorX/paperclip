/**
 * Oura Ring OAuth 2.0 helpers.
 *
 * Implements the Authorization Code flow:
 *   1. handleAuthorize  - redirects the user to Oura's consent screen
 *   2. handleCallback   - exchanges the auth code for tokens
 *   3. handleRefresh    - refreshes an expired access token
 */

import { corsHeaders } from './cors.js';

// ---------- 1. Authorize ---------------------------------------------------

/**
 * Redirect the user to Oura's OAuth authorization endpoint.
 * @param {Request} request
 * @param {object}  env
 * @returns {Response} 302 redirect.
 */
export function handleAuthorize(request, env) {
  const redirectUri = `${env.FRONTEND_URL}/api/oura/callback`;
  const scope = 'daily personal heartrate workout tag session spo2 ring_configuration';

  // Generate a random state value to protect against CSRF
  const state = crypto.randomUUID();

  const params = new URLSearchParams({
    client_id: env.OURA_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope,
    state,
  });

  const authorizeUrl = `https://cloud.ouraring.com/oauth/authorize?${params.toString()}`;

  return Response.redirect(authorizeUrl, 302);
}

// ---------- 2. Callback ----------------------------------------------------

/**
 * Exchange the authorization code for access & refresh tokens,
 * then redirect the user back to the frontend settings page with
 * the tokens embedded in the URL hash (not query params).
 *
 * @param {Request} request
 * @param {object}  env
 * @returns {Response}
 */
export async function handleCallback(request, env) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  if (error) {
    return Response.redirect(
      `${env.FRONTEND_URL}/oura/settings?error=${encodeURIComponent(error)}`,
      302,
    );
  }

  if (!code) {
    return new Response(JSON.stringify({ error: 'Missing authorization code' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders(env) },
    });
  }

  const redirectUri = `${env.FRONTEND_URL}/api/oura/callback`;

  // Exchange the code for tokens
  const tokenRes = await fetch('https://api.ouraring.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      client_id: env.OURA_CLIENT_ID,
      client_secret: env.OURA_CLIENT_SECRET,
    }),
  });

  const tokenData = await tokenRes.json();

  if (!tokenRes.ok) {
    return new Response(JSON.stringify(tokenData), {
      status: tokenRes.status,
      headers: { 'Content-Type': 'application/json', ...corsHeaders(env) },
    });
  }

  // Redirect to frontend with tokens in the hash fragment so they
  // never hit a server log as query parameters.
  const hash = new URLSearchParams({
    connected: 'true',
    access_token: tokenData.access_token,
    refresh_token: tokenData.refresh_token,
    expires_in: String(tokenData.expires_in),
  });

  return Response.redirect(
    `${env.FRONTEND_URL}/oura/settings#${hash.toString()}`,
    302,
  );
}

// ---------- 3. Refresh -----------------------------------------------------

/**
 * Refresh an expired Oura access token.
 * Expects a JSON body: { refresh_token: "..." }
 *
 * @param {Request} request
 * @param {object}  env
 * @returns {Response} JSON with new token set.
 */
export async function handleRefresh(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders(env) },
    });
  }

  const { refresh_token } = body;

  if (!refresh_token) {
    return new Response(JSON.stringify({ error: 'Missing refresh_token' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders(env) },
    });
  }

  const tokenRes = await fetch('https://api.ouraring.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token,
      client_id: env.OURA_CLIENT_ID,
      client_secret: env.OURA_CLIENT_SECRET,
    }),
  });

  const tokenData = await tokenRes.json();

  return new Response(JSON.stringify(tokenData), {
    status: tokenRes.ok ? 200 : tokenRes.status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(env) },
  });
}
