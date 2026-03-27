const BASE = (import.meta.env.VITE_API_URL || '') + '/api/admin'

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

export function listUsers(token) {
  return request('/users', token)
}

export function approveUser(token, userId, tools = []) {
  return request(`/users/${userId}/approve`, token, {
    method: 'POST',
    body: JSON.stringify({ tools }),
  })
}

export function rejectUser(token, userId) {
  return request(`/users/${userId}/reject`, token, {
    method: 'POST',
  })
}

export function updateUserTools(token, userId, tools) {
  return request(`/users/${userId}/tools`, token, {
    method: 'PATCH',
    body: JSON.stringify({ tools }),
  })
}

export function adminResetPassword(token, userId, newPassword) {
  return request(`/users/${userId}/reset-password`, token, {
    method: 'POST',
    body: JSON.stringify({ newPassword }),
  })
}

export function getFlightSearchSetting(token) {
  return request('/settings/flight-search', token)
}

export function setFlightSearchSetting(token, enabled) {
  return request('/settings/flight-search', token, {
    method: 'PATCH',
    body: JSON.stringify({ enabled }),
  })
}

export function getPlatformSetup(token) {
  return request('/platform-setup', token)
}

export function setPlatformSetup(token, platform, credentials) {
  return request('/platform-setup', token, {
    method: 'PUT',
    body: JSON.stringify({ platform, credentials }),
  })
}
