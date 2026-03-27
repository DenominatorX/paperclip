import { hashPassword, verifyPassword, signJWT, verifyJWT } from './crypto.js'
import { sendEmail } from './email.js'

const JWT_TTL = 60 * 60 * 24 * 30 // 30 days
const TOKEN_BLOCKLIST_TTL = JWT_TTL + 60
const MAGIC_TTL = 60 * 15 // 15 minutes

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function err(message, status = 400) {
  return json({ error: message }, status)
}

function newId() {
  return crypto.randomUUID()
}

async function getBearerToken(request) {
  const auth = request.headers.get('Authorization') || ''
  if (!auth.startsWith('Bearer ')) return null
  return auth.slice(7)
}

// Fetch tool IDs for a user. Admins get null (all tools).
async function getUserTools(env, userId, isAdmin) {
  if (isAdmin) return null // null = all tools
  const rows = await env.DB.prepare(
    'SELECT tool_id FROM user_tools WHERE user_id = ?'
  ).bind(userId).all()
  return rows.results.map(r => r.tool_id)
}

export async function handleRegister(request, env) {
  let body
  try { body = await request.json() } catch { return err('invalid JSON') }

  const { email, password } = body || {}
  if (!email || !password) return err('email and password required')
  if (password.length < 8) return err('password must be at least 8 characters')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return err('invalid email')

  const existing = await env.DB.prepare(
    'SELECT id, status FROM users WHERE email = ?'
  ).bind(email.toLowerCase()).first()

  if (existing) {
    if (existing.status === 'pending') return err('registration pending approval', 409)
    if (existing.status === 'rejected') return err('this email address is not eligible for registration', 409)
    return err('email already registered', 409)
  }

  const id = newId()
  const hash = await hashPassword(password)
  const now = new Date().toISOString()

  await env.DB.prepare(
    'INSERT INTO users (id, email, password_hash, created_at, subscription_tier, status, is_admin) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(id, email.toLowerCase(), hash, now, 'free', 'pending', 0).run()

  // Notify admin
  const adminEmail = env.ADMIN_EMAIL || 'kevinelane@gmail.com'
  const origin = env.SITE_URL || 'https://denominatorx.com'
  await sendEmail(env, {
    to: adminEmail,
    subject: `New registration request — ${email}`,
    html: `
      <div style="font-family:Georgia,serif;background:#0f1117;color:#f0f0f0;padding:40px;max-width:480px;margin:0 auto;border-radius:12px;">
        <h2 style="color:#d4af37;">New Registration Request</h2>
        <p style="color:#b0b8cc;margin:16px 0;"><strong style="color:#f0f0f0;">${email}</strong> has requested access to DenominatorX.</p>
        <p style="color:#b0b8cc;">Review and approve or reject this request from your admin panel:</p>
        <div style="text-align:center;margin:28px 0;">
          <a href="${origin}/?admin=1" style="display:inline-block;background:#d4af37;color:#0f1117;padding:14px 36px;border-radius:10px;text-decoration:none;font-weight:700;">Open Admin Panel</a>
        </div>
      </div>
    `,
  }).catch(() => {}) // non-blocking

  return json({ pending: true, message: 'Registration request submitted. You will be notified when your account is approved.' }, 202)
}

export async function handleLogin(request, env) {
  let body
  try { body = await request.json() } catch { return err('invalid JSON') }

  const { email, password } = body || {}
  if (!email || !password) return err('email and password required')

  const user = await env.DB.prepare(
    'SELECT id, email, password_hash, subscription_tier, status, is_admin FROM users WHERE email = ?'
  ).bind(email.toLowerCase()).first()

  if (!user) return err('invalid email or password', 401)

  const valid = await verifyPassword(password, user.password_hash)
  if (!valid) return err('invalid email or password', 401)

  if (user.status === 'pending') return err('your account is pending approval', 403)
  if (user.status === 'rejected') return err('access denied', 403)

  const token = await signJWT(
    { sub: user.id, email: user.email, exp: Math.floor(Date.now() / 1000) + JWT_TTL },
    env.JWT_SECRET,
  )

  const tools = await getUserTools(env, user.id, user.is_admin === 1)

  return json({
    token,
    user: {
      id: user.id,
      email: user.email,
      subscription_tier: user.subscription_tier,
      is_admin: user.is_admin === 1,
      tools,
    },
  })
}

export async function handleMe(request, env) {
  const token = await getBearerToken(request)
  if (!token) return err('missing token', 401)

  const blocked = await env.SESSIONS.get(`blocklist:${token}`)
  if (blocked) return err('token revoked', 401)

  let payload
  try {
    payload = await verifyJWT(token, env.JWT_SECRET)
  } catch (e) {
    return err(e.message, 401)
  }

  const user = await env.DB.prepare(
    'SELECT id, email, subscription_tier, status, is_admin FROM users WHERE id = ?'
  ).bind(payload.sub).first()

  if (!user) return err('user not found', 404)
  if (user.status !== 'active') return err('account not active', 403)

  const tools = await getUserTools(env, user.id, user.is_admin === 1)

  return json({
    user: {
      id: user.id,
      email: user.email,
      subscription_tier: user.subscription_tier,
      is_admin: user.is_admin === 1,
      tools,
    },
  })
}

export async function handleLogout(request, env) {
  const token = await getBearerToken(request)
  if (!token) return err('missing token', 401)
  await env.SESSIONS.put(`blocklist:${token}`, '1', { expirationTtl: TOKEN_BLOCKLIST_TTL })
  return json({ ok: true })
}

export async function handleChangePassword(request, env) {
  const token = await getBearerToken(request)
  if (!token) return err('missing token', 401)

  const blocked = await env.SESSIONS.get(`blocklist:${token}`)
  if (blocked) return err('token revoked', 401)

  let payload
  try {
    payload = await verifyJWT(token, env.JWT_SECRET)
  } catch (e) {
    return err(e.message, 401)
  }

  let body
  try { body = await request.json() } catch { return err('invalid JSON') }

  const { currentPassword, newPassword } = body || {}
  if (!currentPassword || !newPassword) return err('currentPassword and newPassword required')
  if (newPassword.length < 8) return err('new password must be at least 8 characters')

  const user = await env.DB.prepare(
    'SELECT id, password_hash FROM users WHERE id = ?'
  ).bind(payload.sub).first()
  if (!user) return err('user not found', 404)

  const valid = await verifyPassword(currentPassword, user.password_hash)
  if (!valid) return err('current password is incorrect', 401)

  const newHash = await hashPassword(newPassword)
  await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(newHash, user.id).run()
  await env.SESSIONS.put(`blocklist:${token}`, '1', { expirationTtl: TOKEN_BLOCKLIST_TTL })

  return json({ ok: true })
}

export async function handleForgotPassword(request, env) {
  let body
  try { body = await request.json() } catch { return err('invalid JSON') }
  const { email } = body || {}
  if (!email) return err('email required')

  const user = await env.DB.prepare(
    'SELECT id, email, status FROM users WHERE email = ?'
  ).bind(email.toLowerCase()).first()

  // Always return success — prevents user enumeration
  if (!user || user.status !== 'active') return json({ ok: true })

  const resetToken = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString() // 1 hour

  await env.DB.prepare(
    'INSERT INTO magic_tokens (token, user_id, expires_at, type) VALUES (?, ?, ?, ?)'
  ).bind(resetToken, user.id, expiresAt, 'reset').run()

  const origin = env.SITE_URL || 'https://denominatorx.com'
  const link = `${origin}/?reset=${resetToken}`

  await sendEmail(env, {
    to: user.email,
    subject: 'Reset your DenominatorX password',
    html: `
      <div style="font-family:Georgia,serif;background:#0f1117;color:#f0f0f0;padding:40px;max-width:480px;margin:0 auto;border-radius:12px;">
        <div style="text-align:center;margin-bottom:32px;">
          <div style="display:inline-block;width:60px;height:60px;background:rgba(212,175,55,0.15);border:1px solid rgba(212,175,55,0.3);border-radius:16px;line-height:60px;font-size:28px;font-weight:700;color:#d4af37;">X</div>
          <h1 style="color:#d4af37;font-size:22px;margin:16px 0 4px;">DenominatorX</h1>
        </div>
        <p style="color:#b0b8cc;margin-bottom:24px;">You requested a password reset. Click the button below to choose a new password. This link expires in 1 hour.</p>
        <div style="text-align:center;margin-bottom:32px;">
          <a href="${link}" style="display:inline-block;background:#d4af37;color:#0f1117;padding:14px 36px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">Reset Password</a>
        </div>
        <p style="color:#6b7585;font-size:12px;text-align:center;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  }).catch(() => {})

  return json({ ok: true })
}

export async function handleResetPassword(request, env) {
  let body
  try { body = await request.json() } catch { return err('invalid JSON') }
  const { token: resetToken, newPassword } = body || {}
  if (!resetToken || !newPassword) return err('token and newPassword required')
  if (newPassword.length < 8) return err('password must be at least 8 characters')

  const row = await env.DB.prepare(
    'SELECT user_id, expires_at, used, type FROM magic_tokens WHERE token = ?'
  ).bind(resetToken).first()

  if (!row) return err('invalid or expired link', 401)
  if (row.type !== 'reset') return err('invalid token', 401)
  if (row.used) return err('link already used', 401)
  if (new Date(row.expires_at) < new Date()) return err('link expired', 401)

  const newHash = await hashPassword(newPassword)
  await env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(newHash, row.user_id).run()
  await env.DB.prepare('UPDATE magic_tokens SET used = 1 WHERE token = ?').bind(resetToken).run()

  return json({ ok: true })
}

export async function handleMagicLinkRequest(request, env) {
  let body
  try { body = await request.json() } catch { return err('invalid JSON') }

  const { email } = body || {}
  if (!email) return err('email required')

  const user = await env.DB.prepare(
    'SELECT id, email, status FROM users WHERE email = ?'
  ).bind(email.toLowerCase()).first()

  if (!user) return json({ ok: true }) // user enumeration protection
  if (user.status === 'pending') return err('your account is pending approval', 403)
  if (user.status === 'rejected') return err('access denied', 403)

  const mlToken = crypto.randomUUID()
  const expiresAt = new Date(Date.now() + MAGIC_TTL * 1000).toISOString()

  await env.DB.prepare(
    'INSERT INTO magic_tokens (token, user_id, expires_at) VALUES (?, ?, ?)'
  ).bind(mlToken, user.id, expiresAt).run()

  const origin = env.SITE_URL || 'https://denominatorx.com'
  const link = `${origin}/?ml=${mlToken}`

  await sendEmail(env, {
    to: user.email,
    subject: 'Your DenominatorX sign-in link',
    html: `
      <div style="font-family:Georgia,serif;background:#0f1117;color:#f0f0f0;padding:40px;max-width:480px;margin:0 auto;border-radius:12px;">
        <div style="text-align:center;margin-bottom:32px;">
          <div style="display:inline-block;width:60px;height:60px;background:rgba(212,175,55,0.15);border:1px solid rgba(212,175,55,0.3);border-radius:16px;line-height:60px;font-size:28px;font-weight:700;color:#d4af37;">X</div>
          <h1 style="color:#d4af37;font-size:22px;margin:16px 0 4px;">DenominatorX</h1>
        </div>
        <p style="color:#b0b8cc;margin-bottom:24px;">Click the button below to sign in. This link expires in 15 minutes.</p>
        <div style="text-align:center;margin-bottom:32px;">
          <a href="${link}" style="display:inline-block;background:#d4af37;color:#0f1117;padding:14px 36px;border-radius:10px;text-decoration:none;font-weight:700;font-size:15px;">Sign In to DenominatorX</a>
        </div>
        <p style="color:#6b7585;font-size:12px;text-align:center;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  })

  return json({ ok: true })
}

export async function handleMagicLinkVerify(request, env) {
  const url = new URL(request.url)
  const mlToken = url.searchParams.get('token')
  if (!mlToken) return err('token required')

  const row = await env.DB.prepare(
    'SELECT user_id, expires_at, used, type FROM magic_tokens WHERE token = ?'
  ).bind(mlToken).first()

  if (!row) return err('invalid or expired link', 401)
  if (row.type === 'reset') return err('invalid token', 401)
  if (row.used) return err('link already used', 401)
  if (new Date(row.expires_at) < new Date()) return err('link expired', 401)

  await env.DB.prepare('UPDATE magic_tokens SET used = 1 WHERE token = ?').bind(mlToken).run()

  const user = await env.DB.prepare(
    'SELECT id, email, subscription_tier, status, is_admin FROM users WHERE id = ?'
  ).bind(row.user_id).first()

  if (!user) return err('user not found', 404)
  if (user.status === 'pending') return err('your account is pending approval', 403)
  if (user.status === 'rejected') return err('access denied', 403)

  const jwt = await signJWT(
    { sub: user.id, email: user.email, exp: Math.floor(Date.now() / 1000) + JWT_TTL },
    env.JWT_SECRET,
  )

  const tools = await getUserTools(env, user.id, user.is_admin === 1)

  return json({
    token: jwt,
    user: {
      id: user.id,
      email: user.email,
      subscription_tier: user.subscription_tier,
      is_admin: user.is_admin === 1,
      tools,
    },
  })
}
