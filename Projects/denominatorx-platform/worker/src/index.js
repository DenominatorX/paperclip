import { handleRegister, handleLogin, handleMe, handleLogout, handleChangePassword, handleMagicLinkRequest, handleMagicLinkVerify, handleForgotPassword, handleResetPassword } from './auth.js'
import { handleAdminListUsers, handleAdminApprove, handleAdminReject, handleAdminUpdateTools, handleAdminResetPassword, handleAdminGetFlightSearch, handleAdminSetFlightSearch, handleAdminGetPlatformSetup, handleAdminSetPlatformSetup } from './admin.js'
import { handleGetTools, handleAdminGetTools, handleAdminGetToolAccess, handleAdminCreateTool, handleAdminUpdateTool, handleAdminDeleteTool } from './tools.js'
import { handleLeadgenGetDecisions, handleLeadgenSaveDecision } from './leadgen.js'
import flightSearchHtml from './flight-search.html'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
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
      } else if (path === '/api/auth/forgot-password' && request.method === 'POST') {
        response = await handleForgotPassword(request, env)
      } else if (path === '/api/auth/reset-password' && request.method === 'POST') {
        response = await handleResetPassword(request, env)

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
      } else if (path.match(/^\/api\/admin\/users\/[^/]+\/reset-password$/) && request.method === 'POST') {
        const userId = path.split('/')[4]
        response = await handleAdminResetPassword(request, env, userId)

      // Tools routes
      } else if (path === '/api/tools' && request.method === 'GET') {
        response = await handleGetTools(request, env)
      } else if (path === '/api/admin/tools' && request.method === 'GET') {
        response = await handleAdminGetTools(request, env)
      } else if (path === '/api/admin/tools' && request.method === 'POST') {
        response = await handleAdminCreateTool(request, env)
      } else if (path.match(/^\/api\/admin\/tools\/[^/]+\/access$/) && request.method === 'GET') {
        const toolId = path.split('/')[4]
        response = await handleAdminGetToolAccess(request, env, toolId)
      } else if (path.match(/^\/api\/admin\/tools\/[^/]+$/) && request.method === 'PATCH') {
        const toolId = path.split('/')[4]
        response = await handleAdminUpdateTool(request, env, toolId)
      } else if (path.match(/^\/api\/admin\/tools\/[^/]+$/) && request.method === 'DELETE') {
        const toolId = path.split('/')[4]
        response = await handleAdminDeleteTool(request, env, toolId)

      // LeadGen decision routes (any authenticated user)
      } else if (path === '/api/leadgen/decisions' && request.method === 'GET') {
        response = await handleLeadgenGetDecisions(request, env)
      } else if (path === '/api/leadgen/decisions' && request.method === 'POST') {
        response = await handleLeadgenSaveDecision(request, env)

      // Platform setup routes
      } else if (path === '/api/admin/platform-setup' && request.method === 'GET') {
        response = await handleAdminGetPlatformSetup(request, env)
      } else if (path === '/api/admin/platform-setup' && request.method === 'PUT') {
        response = await handleAdminSetPlatformSetup(request, env)

      // Admin settings routes
      } else if (path === '/api/admin/settings/flight-search' && request.method === 'GET') {
        response = await handleAdminGetFlightSearch(request, env)
      } else if (path === '/api/admin/settings/flight-search' && request.method === 'PATCH') {
        response = await handleAdminSetFlightSearch(request, env)

      // Flight search tool (feature-flagged)
      } else if (path === '/tools/flight-search' && request.method === 'GET') {
        const val = await env.SESSIONS.get('feature:flight-search')
        if (val !== 'true') {
          response = new Response(JSON.stringify({ error: 'not found' }), {
            status: 404,
            headers: { 'Content-Type': 'application/json' },
          })
        } else {
          response = new Response(flightSearchHtml, {
            headers: { 'Content-Type': 'text/html;charset=UTF-8' },
          })
        }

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
