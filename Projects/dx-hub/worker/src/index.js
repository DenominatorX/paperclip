/**
 * DX Hub - Cloudflare Worker entry point.
 *
 * A lightweight URL-pattern router that handles CORS, Oura OAuth,
 * and proxies requests to Oura, Omi, and Govee APIs.
 *
 * Route map:
 *   OPTIONS *                → CORS preflight (204)
 *   GET  /api/health         → health check
 *   GET  /api/oura/authorize → redirect to Oura OAuth consent
 *   GET  /api/oura/callback  → exchange auth code for tokens
 *   POST /api/oura/refresh   → refresh Oura access token
 *   GET  /api/oura/v2/*      → proxy to Oura v2 API
 *   *    /api/omi/*          → proxy to Omi API
 *   *    /api/govee/*        → proxy to Govee API
 */

import { corsHeaders, handleOptions } from './cors.js';
import { handleAuthorize, handleCallback, handleRefresh } from './oura-oauth.js';
import { handleOuraProxy } from './oura-proxy.js';
import { handleOmiProxy } from './omi-proxy.js';
import { handleGoveeProxy } from './govee-proxy.js';

export default {
  /**
   * Main fetch handler.
   * @param {Request} request
   * @param {object}  env
   * @param {object}  ctx
   * @returns {Response}
   */
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    // --- CORS preflight ------------------------------------------------
    if (method === 'OPTIONS') {
      return handleOptions(request, env);
    }

    try {
      // --- Health check ------------------------------------------------
      if (pathname === '/api/health' && method === 'GET') {
        return json({ ok: true }, env);
      }

      // --- Oura OAuth --------------------------------------------------
      if (pathname === '/api/oura/authorize' && method === 'GET') {
        return handleAuthorize(request, env);
      }

      if (pathname === '/api/oura/callback' && method === 'GET') {
        return handleCallback(request, env);
      }

      if (pathname === '/api/oura/refresh' && method === 'POST') {
        return handleRefresh(request, env);
      }

      // --- Oura v2 proxy -----------------------------------------------
      if (pathname.startsWith('/api/oura/v2/') && method === 'GET') {
        const subpath = pathname.replace('/api/oura/v2/', '');
        return handleOuraProxy(request, env, subpath);
      }

      // --- Omi proxy ---------------------------------------------------
      if (pathname.startsWith('/api/omi/')) {
        const subpath = pathname.replace('/api/omi/', '');
        return handleOmiProxy(request, env, subpath);
      }

      // --- Govee proxy -------------------------------------------------
      if (pathname.startsWith('/api/govee/')) {
        const subpath = pathname.replace('/api/govee/', '');
        return handleGoveeProxy(request, env, subpath);
      }

      // --- 404 ---------------------------------------------------------
      return json({ error: 'Not found' }, env, 404);

    } catch (err) {
      console.error('Worker error:', err);
      return json({ error: 'Internal server error' }, env, 500);
    }
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Return a JSON response with CORS headers.
 * @param {any}    data
 * @param {object} env
 * @param {number} [status=200]
 * @returns {Response}
 */
function json(data, env, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(env),
    },
  });
}
