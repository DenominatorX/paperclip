import { verifyJWT, hashPassword } from './crypto.js'
import { sendEmail } from './email.js'

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function err(message, status = 400) {
  return json({ error: message }, status)
}

async function requireAdmin(request, env) {
  const auth = request.headers.get('Authorization') || ''
  if (!auth.startsWith('Bearer ')) return null

  const token = auth.slice(7)
  const blocked = await env.SESSIONS.get(`blocklist:${token}`)
  if (blocked) return null

  let payload
  try {
    payload = await verifyJWT(token, env.JWT_SECRET)
  } catch {
    return null
  }

  const user = await env.DB.prepare(
    'SELECT id, email, is_admin FROM users WHERE id = ?'
  ).bind(payload.sub).first()

  if (!user || user.is_admin !== 1) return null
  return user
}

export async function handleAdminListUsers(request, env) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const users = await env.DB.prepare(
    `SELECT id, email, subscription_tier, status, is_admin, created_at FROM users ORDER BY created_at DESC`
  ).all()

  // Fetch tools for each user
  const toolRows = await env.DB.prepare('SELECT user_id, tool_id FROM user_tools').all()
  const toolMap = {}
  for (const row of toolRows.results) {
    if (!toolMap[row.user_id]) toolMap[row.user_id] = []
    toolMap[row.user_id].push(row.tool_id)
  }

  const result = users.results.map(u => ({
    ...u,
    is_admin: u.is_admin === 1,
    tools: u.is_admin === 1 ? null : (toolMap[u.id] || []),
  }))

  return json({ users: result })
}

export async function handleAdminApprove(request, env, userId) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const user = await env.DB.prepare(
    'SELECT id, email, status FROM users WHERE id = ?'
  ).bind(userId).first()
  if (!user) return err('user not found', 404)
  if (user.status === 'active') return err('user already active')

  // Parse optional tools from body
  let tools = []
  try {
    const body = await request.json()
    if (Array.isArray(body.tools)) tools = body.tools
  } catch { /* no body */ }

  // Approve user
  await env.DB.prepare('UPDATE users SET status = ? WHERE id = ?').bind('active', userId).run()

  // Grant tools
  if (tools.length > 0) {
    const now = new Date().toISOString()
    for (const toolId of tools) {
      await env.DB.prepare(
        'INSERT OR IGNORE INTO user_tools (user_id, tool_id, granted_at) VALUES (?, ?, ?)'
      ).bind(userId, toolId, now).run()
    }
  }

  // Notify user
  const origin = env.SITE_URL || 'https://denominatorx.com'
  await sendEmail(env, {
    to: user.email,
    subject: 'Your DenominatorX account is approved',
    html: `
      <div style="font-family:Georgia,serif;background:#0f1117;color:#f0f0f0;padding:40px;max-width:480px;margin:0 auto;border-radius:12px;">
        <div style="text-align:center;margin-bottom:32px;">
          <div style="display:inline-block;width:60px;height:60px;background:rgba(212,175,55,0.15);border:1px solid rgba(212,175,55,0.3);border-radius:16px;line-height:60px;font-size:28px;font-weight:700;color:#d4af37;">X</div>
          <h1 style="color:#d4af37;font-size:22px;margin:16px 0 4px;">DenominatorX</h1>
        </div>
        <p style="color:#b0b8cc;margin-bottom:8px;">Great news — your account has been approved!</p>
        <p style="color:#b0b8cc;margin-bottom:24px;">You can now sign in to access your tools.</p>
        <div style="text-align:center;margin-bottom:32px;">
          <a href="${origin}/login" style="display:inline-block;background:#d4af37;color:#0f1117;padding:14px 36px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">Sign In</a>
        </div>
      </div>
    `,
  }).catch(() => {})

  return json({ ok: true, userId, tools })
}

export async function handleAdminReject(request, env, userId) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const user = await env.DB.prepare('SELECT id, email FROM users WHERE id = ?').bind(userId).first()
  if (!user) return err('user not found', 404)

  await env.DB.prepare('UPDATE users SET status = ? WHERE id = ?').bind('rejected', userId).run()

  // Optionally notify
  await sendEmail(env, {
    to: user.email,
    subject: 'DenominatorX — registration update',
    html: `
      <div style="font-family:Georgia,serif;background:#0f1117;color:#f0f0f0;padding:40px;max-width:480px;margin:0 auto;border-radius:12px;">
        <p style="color:#b0b8cc;">Thank you for your interest in DenominatorX. Unfortunately your registration request was not approved at this time.</p>
      </div>
    `,
  }).catch(() => {})

  return json({ ok: true })
}

export async function handleAdminResetPassword(request, env, userId) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const user = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first()
  if (!user) return err('user not found', 404)

  let body
  try { body = await request.json() } catch { return err('invalid JSON') }
  const { newPassword } = body || {}
  if (!newPassword) return err('newPassword required')
  if (newPassword.length < 8) return err('password must be at least 8 characters')

  const newHash = await hashPassword(newPassword)
  await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(newHash, userId).run()

  return json({ ok: true })
}

const FLIGHT_SEARCH_KEY = 'feature:flight-search'

export async function handleAdminGetFlightSearch(request, env) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const val = await env.SESSIONS.get(FLIGHT_SEARCH_KEY)
  return json({ enabled: val === 'true' })
}

export async function handleAdminSetFlightSearch(request, env) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  let body
  try { body = await request.json() } catch { return err('invalid JSON') }
  const { enabled } = body || {}
  if (typeof enabled !== 'boolean') return err('enabled must be a boolean')

  await env.SESSIONS.put(FLIGHT_SEARCH_KEY, enabled ? 'true' : 'false')
  return json({ ok: true, enabled })
}

const PLATFORM_CONFIG = {
  google_ads: ['mcc_id', 'client_email'],
  meta: ['system_user_token', 'business_id'],
  iqm: ['api_key', 'account_id'],
  hubspot: ['private_app_token'],
  callrail: ['api_key', 'account_id'],
  ga4: ['measurement_id', 'api_secret'],
}

export async function handleAdminGetPlatformSetup(request, env) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const platforms = {}
  for (const [platform, fields] of Object.entries(PLATFORM_CONFIG)) {
    platforms[platform] = {}
    for (const field of fields) {
      const val = await env.SESSIONS.get(`config:platform:${platform}_${field}`)
      platforms[platform][field] = val ? 'set' : null
    }
  }
  return json({ platforms })
}

export async function handleAdminSetPlatformSetup(request, env) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  let body
  try { body = await request.json() } catch { return err('invalid JSON') }
  const { platform, credentials } = body || {}

  if (!platform || !PLATFORM_CONFIG[platform]) return err('invalid platform')
  if (!credentials || typeof credentials !== 'object') return err('credentials required')

  for (const field of PLATFORM_CONFIG[platform]) {
    const value = credentials[field]
    if (typeof value === 'string' && value.trim()) {
      await env.SESSIONS.put(`config:platform:${platform}_${field}`, value.trim())
    }
  }
  return json({ ok: true, platform })
}

export async function handleAdminUpdateTools(request, env, userId) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const user = await env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first()
  if (!user) return err('user not found', 404)

  let body
  try { body = await request.json() } catch { return err('invalid JSON') }
  const { tools } = body || {}
  if (!Array.isArray(tools)) return err('tools must be an array')

  // Replace tool set: delete existing, insert new
  await env.DB.prepare('DELETE FROM user_tools WHERE user_id = ?').bind(userId).run()

  if (tools.length > 0) {
    const now = new Date().toISOString()
    for (const toolId of tools) {
      await env.DB.prepare(
        'INSERT INTO user_tools (user_id, tool_id, granted_at) VALUES (?, ?, ?)'
      ).bind(userId, toolId, now).run()
    }
  }

  return json({ ok: true, userId, tools })
}
