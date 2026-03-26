import { request } from './client'

// ---------------------------------------------------------------------------
// Conversations — API key is injected server-side by the Worker proxy
// ---------------------------------------------------------------------------

export const getConversations = (params) =>
  request(`/api/omi/v1/dev/user/conversations?${qs(params)}`)

export const getConversation = (id) =>
  request(`/api/omi/v1/dev/user/conversations/${id}`)

export const deleteConversation = (id) =>
  request(`/api/omi/v1/dev/user/conversations/${id}`, { method: 'DELETE' })

// ---------------------------------------------------------------------------
// Memories
// ---------------------------------------------------------------------------

export const getMemories = (params) =>
  request(`/api/omi/v1/dev/user/memories?${qs(params)}`)

export const createMemory = (data) =>
  request('/api/omi/v1/dev/user/memories', {
    method: 'POST',
    body: JSON.stringify(data),
  })

export const deleteMemory = (id) =>
  request(`/api/omi/v1/dev/user/memories/${id}`, { method: 'DELETE' })

// ---------------------------------------------------------------------------
// Action Items
// ---------------------------------------------------------------------------

export const getActionItems = (params) =>
  request(`/api/omi/v1/dev/user/action-items?${qs(params)}`)

export const updateActionItem = (id, data) =>
  request(`/api/omi/v1/dev/user/action-items/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })

export const deleteActionItem = (id) =>
  request(`/api/omi/v1/dev/user/action-items/${id}`, { method: 'DELETE' })

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function qs(params) {
  if (!params) return ''
  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value != null) searchParams.set(key, value)
  }
  return searchParams.toString()
}
