export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export class AuthError extends ApiError {
  constructor(message = 'Unauthorized') {
    super(401, message)
    this.name = 'AuthError'
  }
}

/**
 * Base fetch wrapper for all API calls.
 *
 * @param {string} path - Relative path starting with /api/
 * @param {object} options
 * @param {string} [options.token] - Bearer token for Authorization header
 * @param {string} [options.goveeKey] - Govee API key header
 * @param {string} [options.method] - HTTP method (default GET)
 * @param {string} [options.body] - Request body (JSON string)
 * @param {object} [options.headers] - Additional headers
 * @returns {Promise<any>} Parsed JSON response
 */
export async function request(path, options = {}) {
  const { token, goveeKey, headers: extraHeaders, ...fetchOptions } = options

  const headers = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  if (goveeKey) {
    headers['Govee-API-Key'] = goveeKey
  }

  const res = await fetch(path, {
    ...fetchOptions,
    headers,
  })

  if (res.status === 401) {
    throw new AuthError()
  }

  if (!res.ok) {
    let message
    try {
      const body = await res.json()
      message = body.message || body.error || res.statusText
    } catch {
      message = res.statusText
    }
    throw new ApiError(res.status, message)
  }

  // Handle 204 No Content
  if (res.status === 204) {
    return null
  }

  return res.json()
}
