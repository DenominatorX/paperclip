/**
 * Govee API proxy.
 *
 * Forwards requests to https://openapi.api.govee.com/*, passing the
 * Govee-API-Key header from the client for authentication.
 */

import { corsHeaders } from './cors.js';

const GOVEE_BASE = 'https://openapi.api.govee.com';

/**
 * Proxy a request to the Govee Open API.
 *
 * @param {Request} request  - Incoming request (Govee-API-Key header required).
 * @param {object}  env      - Worker environment bindings.
 * @param {string}  subpath  - Everything after /api/govee/ (e.g. "router/api/v1/device/state").
 * @returns {Response}
 */
export async function handleGoveeProxy(request, env, subpath) {
  const url = new URL(request.url);
  const targetUrl = `${GOVEE_BASE}/${subpath}${url.search}`;

  // Build upstream headers — inject API key from env (never exposed to browser)
  const headers = new Headers();
  headers.set('Govee-API-Key', env.GOVEE_API_KEY);
  headers.set('Content-Type', 'application/json');

  // Forward body for POST requests
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(request.method);
  const body = hasBody ? await request.arrayBuffer() : null;

  const upstreamRes = await fetch(targetUrl, {
    method: request.method,
    headers,
    body,
  });

  const resBody = await upstreamRes.arrayBuffer();

  return new Response(resBody, {
    status: upstreamRes.status,
    headers: {
      'Content-Type': upstreamRes.headers.get('Content-Type') || 'application/json',
      ...corsHeaders(env),
    },
  });
}
