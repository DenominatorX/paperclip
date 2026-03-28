const BASE = (import.meta.env.VITE_API_URL || '') + '/api/leadgen'

async function request(path, token, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
  return data
}

export function getDecisions(token) {
  return request('/decisions', token)
}

export function saveDecision(token, key, value) {
  return request('/decisions', token, {
    method: 'POST',
    body: JSON.stringify({ key, value }),
  })
}
