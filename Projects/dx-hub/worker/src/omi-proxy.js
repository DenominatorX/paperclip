/**
 * Omi API proxy.
 *
 * Forwards requests (any method) to https://api.omi.me/*, preserving
 * the Authorization header, request body, and query string.
 */

import { corsHeaders } from './cors.js';

const OMI_BASE = 'https://api.omi.me';

/**
 * Proxy a request to the Omi API.
 *
 * @param {Request} request  - Incoming request.
 * @param {object}  env      - Worker environment bindings.
 * @param {string}  subpath  - Everything after /api/omi/ (e.g. "v2/memories").
 * @returns {Response}
 */
export async function handleOmiProxy(request, env, subpath) {
  const url = new URL(request.url);
  const targetUrl = `${OMI_BASE}/${subpath}${url.search}`;

  // Build upstream headers — inject API key from env (never exposed to browser)
  const headers = new Headers();
  headers.set('Authorization', `Bearer ${env.OMI_API_KEY}`);
  const contentType = request.headers.get('Content-Type');
  if (contentType) {
    headers.set('Content-Type', contentType);
  }

  // Forward body for methods that support it
  const hasBody = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method);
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
