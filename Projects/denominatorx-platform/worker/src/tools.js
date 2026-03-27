import { verifyJWT } from './crypto.js'

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function err(message, status = 400) {
  return json({ error: message }, status)
}

async function requireAuth(request, env) {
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

  return env.DB.prepare(
    'SELECT id, email, is_admin FROM users WHERE id = ?'
  ).bind(payload.sub).first()
}

async function requireAdmin(request, env) {
  const user = await requireAuth(request, env)
  if (!user || user.is_admin !== 1) return null
  return user
}

// GET /api/tools
// Non-admin: returns only tools the user has been granted (via user_tools).
// Admin: returns all active tools + access_count + access_users[].
export async function handleGetTools(request, env) {
  const user = await requireAuth(request, env)
  if (!user) return err('unauthorized', 401)

  const url = new URL(request.url)
  const category = url.searchParams.get('category')
  const sort = url.searchParams.get('sort') || 'sort_order'
  const order = url.searchParams.get('order') === 'desc' ? 'DESC' : 'ASC'

  const allowedSorts = { name: 'name', sort_order: 'sort_order', dateAdded: 'created_at', dateModified: 'updated_at' }
  const sortCol = allowedSorts[sort] || 'sort_order'

  if (user.is_admin === 1) {
    // Admin: all active tools
    let query = 'SELECT * FROM tools WHERE is_active = 1'
    const params = []
    if (category) { query += ' AND category = ?'; params.push(category) }
    query += ` ORDER BY ${sortCol} ${order}`

    const toolRows = await env.DB.prepare(query).bind(...params).all()

    // Fetch access info for all tools in one query
    const accessRows = await env.DB.prepare(
      `SELECT ut.tool_id, ut.user_id, ut.granted_at, u.email
       FROM user_tools ut
       JOIN users u ON u.id = ut.user_id
       ORDER BY ut.granted_at ASC`
    ).all()

    const accessMap = {}
    for (const row of accessRows.results) {
      if (!accessMap[row.tool_id]) accessMap[row.tool_id] = []
      accessMap[row.tool_id].push({ user_id: row.user_id, email: row.email, granted_at: row.granted_at })
    }

    const tools = toolRows.results.map(t => ({
      ...t,
      is_active: t.is_active === 1,
      access_count: (accessMap[t.id] || []).length,
      access_users: accessMap[t.id] || [],
    }))

    return json(tools)
  }

  // Non-admin: only granted tools
  let query = `
    SELECT t.*
    FROM tools t
    JOIN user_tools ut ON ut.tool_id = t.id
    WHERE ut.user_id = ? AND t.is_active = 1
  `
  const params = [user.id]
  if (category) { query += ' AND t.category = ?'; params.push(category) }
  query += ` ORDER BY t.${sortCol} ${order}`

  const toolRows = await env.DB.prepare(query).bind(...params).all()
  const tools = toolRows.results.map(t => ({ ...t, is_active: t.is_active === 1 }))

  return json(tools)
}

// GET /api/admin/tools — admin: full list with access stats
export async function handleAdminGetTools(request, env) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const url = new URL(request.url)
  const category = url.searchParams.get('category')
  const includeInactive = url.searchParams.get('includeInactive') === 'true'

  let query = 'SELECT * FROM tools'
  const params = []
  const conditions = []
  if (!includeInactive) conditions.push('is_active = 1')
  if (category) { conditions.push('category = ?'); params.push(category) }
  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ')
  query += ' ORDER BY sort_order ASC'

  const toolRows = await env.DB.prepare(query).bind(...params).all()

  const accessRows = await env.DB.prepare(
    `SELECT ut.tool_id, COUNT(*) as access_count
     FROM user_tools ut
     GROUP BY ut.tool_id`
  ).all()

  const countMap = {}
  for (const row of accessRows.results) {
    countMap[row.tool_id] = row.access_count
  }

  const tools = toolRows.results.map(t => ({
    ...t,
    is_active: t.is_active === 1,
    access_count: countMap[t.id] || 0,
  }))

  return json(tools)
}

// GET /api/admin/tools/:toolId/access — users who have access to a tool
export async function handleAdminGetToolAccess(request, env, toolId) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const tool = await env.DB.prepare('SELECT id, name FROM tools WHERE id = ?').bind(toolId).first()
  if (!tool) return err('tool not found', 404)

  const rows = await env.DB.prepare(
    `SELECT ut.user_id, ut.granted_at, ut.granted_by, u.email, u.subscription_tier
     FROM user_tools ut
     JOIN users u ON u.id = ut.user_id
     WHERE ut.tool_id = ?
     ORDER BY ut.granted_at ASC`
  ).bind(toolId).all()

  return json({ tool_id: toolId, tool_name: tool.name, users: rows.results })
}

// POST /api/admin/tools — create a new tool
export async function handleAdminCreateTool(request, env) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  let body
  try { body = await request.json() } catch { return err('invalid JSON') }

  const { id, name, description, icon, color, badge, path, category, project_id, requestor_info, sort_order } = body || {}
  if (!id) return err('id required')
  if (!name) return err('name required')
  if (!icon) return err('icon required')
  if (!path) return err('path required')

  const existing = await env.DB.prepare('SELECT id FROM tools WHERE id = ?').bind(id).first()
  if (existing) return err('tool id already exists', 409)

  const now = new Date().toISOString()
  await env.DB.prepare(
    `INSERT INTO tools (id, name, description, icon, color, badge, path, category, project_id, requestor_info, sort_order, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`
  ).bind(
    id, name, description || null, icon,
    color || '#888888', badge || null, path,
    category || 'General', project_id || null,
    requestor_info || null, sort_order || 0,
    now, now
  ).run()

  const tool = await env.DB.prepare('SELECT * FROM tools WHERE id = ?').bind(id).first()
  return json({ ...tool, is_active: true }, 201)
}

// PATCH /api/admin/tools/:toolId — update tool metadata
export async function handleAdminUpdateTool(request, env, toolId) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const tool = await env.DB.prepare('SELECT * FROM tools WHERE id = ?').bind(toolId).first()
  if (!tool) return err('tool not found', 404)

  let body
  try { body = await request.json() } catch { return err('invalid JSON') }

  const allowed = ['name', 'description', 'icon', 'color', 'badge', 'path', 'category', 'project_id', 'requestor_info', 'sort_order', 'is_active']
  const updates = {}
  for (const key of allowed) {
    if (key in body) updates[key] = body[key]
  }

  if (Object.keys(updates).length === 0) return err('no valid fields to update')

  updates.updated_at = new Date().toISOString()

  const setClauses = Object.keys(updates).map(k => `${k} = ?`).join(', ')
  const values = [...Object.values(updates), toolId]

  await env.DB.prepare(`UPDATE tools SET ${setClauses} WHERE id = ?`).bind(...values).run()

  const updated = await env.DB.prepare('SELECT * FROM tools WHERE id = ?').bind(toolId).first()
  return json({ ...updated, is_active: updated.is_active === 1 })
}

// DELETE /api/admin/tools/:toolId — soft delete (is_active = 0)
export async function handleAdminDeleteTool(request, env, toolId) {
  const admin = await requireAdmin(request, env)
  if (!admin) return err('unauthorized', 401)

  const tool = await env.DB.prepare('SELECT id FROM tools WHERE id = ?').bind(toolId).first()
  if (!tool) return err('tool not found', 404)

  const now = new Date().toISOString()
  await env.DB.prepare('UPDATE tools SET is_active = 0, updated_at = ? WHERE id = ?').bind(now, toolId).run()

  return json({ ok: true, toolId, is_active: false })
}
