/**
 * CORS utilities for the DX Hub Worker.
 *
 * Returns permissive CORS headers scoped to the configured frontend origin
 * (falls back to wildcard for local development).
 */

/**
 * Build the standard CORS headers object.
 * @param {object} env - Worker environment bindings.
 * @returns {Record<string, string>}
 */
export function corsHeaders(env) {
  return {
    'Access-Control-Allow-Origin': env.FRONTEND_URL || '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, Govee-API-Key',
    'Access-Control-Max-Age': '86400',
  };
}

/**
 * Handle an OPTIONS pre-flight request.
 * @param {Request} request
 * @param {object} env
 * @returns {Response} 204 No Content with CORS headers.
 */
export function handleOptions(request, env) {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(env),
  });
}
