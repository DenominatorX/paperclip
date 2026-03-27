import { handleRegister, handleLogin, handleMe, handleLogout, handleChangePassword, handleMagicLinkRequest, handleMagicLinkVerify } from './auth.js'
import { handleAdminListUsers, handleAdminApprove, handleAdminReject, handleAdminUpdateTools } from './admin.js'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

function withCors(response) {
  const res = new Response(response.body, response)
  Object.entries(CORS_HEADERS).forEach(([k, v]) => res.headers.set(k, v))
  return res
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS })
    }

    const url = new URL(request.url)
    const path = url.pathname

    try {
      let response

      // Auth routes
      if (path === '/api/auth/register' && request.method === 'POST') {
        response = await handleRegister(request, env)
      } else if (path === '/api/auth/login' && request.method === 'POST') {
        response = await handleLogin(request, env)
      } else if (path === '/api/auth/me' && request.method === 'GET') {
        response = await handleMe(request, env)
      } else if (path === '/api/auth/logout' && request.method === 'POST') {
        response = await handleLogout(request, env)
      } else if (path === '/api/auth/change-password' && request.method === 'POST') {
        response = await handleChangePassword(request, env)
      } else if (path === '/api/auth/magic-link' && request.method === 'POST') {
        response = await handleMagicLinkRequest(request, env)
      } else if (path === '/api/auth/magic-link/verify' && request.method === 'GET') {
        response = await handleMagicLinkVerify(request, env)

      // Admin routes
      } else if (path === '/api/admin/users' && request.method === 'GET') {
        response = await handleAdminListUsers(request, env)
      } else if (path.match(/^\/api\/admin\/users\/[^/]+\/approve$/) && request.method === 'POST') {
        const userId = path.split('/')[4]
        response = await handleAdminApprove(request, env, userId)
      } else if (path.match(/^\/api\/admin\/users\/[^/]+\/reject$/) && request.method === 'POST') {
        const userId = path.split('/')[4]
        response = await handleAdminReject(request, env, userId)
      } else if (path.match(/^\/api\/admin\/users\/[^/]+\/tools$/) && request.method === 'PATCH') {
        const userId = path.split('/')[4]
        response = await handleAdminUpdateTools(request, env, userId)

      } else if (path === '/api/health') {
        response = new Response(JSON.stringify({ ok: true }), {
          headers: { 'Content-Type': 'application/json' },
        })
      } else {
        response = new Response(JSON.stringify({ error: 'not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        })
      }

      return withCors(response)
    } catch (e) {
      console.error(e)
      return withCors(new Response(
        JSON.stringify({ error: 'internal server error' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } },
      ))
    }
  },
}
