const WORKER_URL = 'https://denominatorx-worker.kevinelane.workers.dev'

export async function onRequest(context) {
  const { request } = context
  const url = new URL(request.url)

  // Build the target URL on the worker
  const targetUrl = `${WORKER_URL}${url.pathname}${url.search}`

  // Clone the request to forward it
  const init = {
    method: request.method,
    headers: request.headers,
    body: request.method !== 'GET' && request.method !== 'HEAD' ? request.body : undefined,
  }

  const response = await fetch(targetUrl, init)
  return response
}
