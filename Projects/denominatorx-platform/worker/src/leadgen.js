import { verifyJWT } from './crypto.js'

const DECISION_KEYS = [
  'political_go_no_go',
  'fec_entity',
  'budget_ohio_gop',
  'hipaa_baa_platforms',
  'hipaa_baa_hubspot',
]

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function err(message, status = 400) {
  return json({ error: message }, status)
}

async function requireUser(request, env) {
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
    'SELECT id, email, status FROM users WHERE id = ?'
  ).bind(payload.sub).first()

  if (!user || user.status !== 'active') return null
  return user
}

export async function handleLeadgenGetDecisions(request, env) {
  const user = await requireUser(request, env)
  if (!user) return err('unauthorized', 401)

  const decisions = {}
  for (const key of DECISION_KEYS) {
    const val = await env.SESSIONS.get(`leadgen:decision:${key}`)
    decisions[key] = val ?? null
  }

  return json({ decisions })
}

export async function handleLeadgenSaveDecision(request, env) {
  const user = await requireUser(request, env)
  if (!user) return err('unauthorized', 401)

  let body
  try { body = await request.json() } catch { return err('invalid JSON') }

  const { key, value } = body || {}
  if (!key) return err('key required')
  if (!DECISION_KEYS.includes(key)) return err('invalid decision key')
  if (value === undefined) return err('value required')

  await env.SESSIONS.put(`leadgen:decision:${key}`, String(value))
  return json({ ok: true, key })
}
