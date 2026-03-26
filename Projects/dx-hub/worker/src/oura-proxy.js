/**
 * Oura API v2 proxy.
 *
 * Forwards authenticated requests to the Oura user-collection endpoints,
 * keeping the frontend from needing to talk directly to api.ouraring.com.
 */

import { corsHeaders } from './cors.js';

const OURA_BASE = 'https://api.ouraring.com/v2/usercollection';

/**
 * Proxy a request to the Oura v2 user-collection API.
 *
 * @param {Request} request  - Incoming request (Authorization header required).
 * @param {object}  env      - Worker environment bindings.
 * @param {string}  subpath  - Everything after /api/oura/v2/ (e.g. "daily_activity").
 * @returns {Response}
 */
export async function handleOuraProxy(request, env, subpath) {
  const url = new URL(request.url);
  const targetUrl = `${OURA_BASE}/${subpath}${url.search}`;

  const headers = new Headers();
  // Forward the bearer token from the client
  const auth = request.headers.get('Authorization');
  if (auth) {
    headers.set('Authorization', auth);
  }

  const upstreamRes = await fetch(targetUrl, {
    method: 'GET',
    headers,
  });

  const body = await upstreamRes.arrayBuffer();

  return new Response(body, {
    status: upstreamRes.status,
    headers: {
      'Content-Type': upstreamRes.headers.get('Content-Type') || 'application/json',
      ...corsHeaders(env),
    },
  });
}
