import { request } from './client'

// ---------------------------------------------------------------------------
// Devices — API key is injected server-side by the Worker proxy
// ---------------------------------------------------------------------------

export const getDevices = () =>
  request('/api/govee/router/api/v1/user/devices')

export const getDeviceState = ({ sku, device }) =>
  request('/api/govee/router/api/v1/device/state', {
    method: 'POST',
    body: JSON.stringify({
      requestId: crypto.randomUUID(),
      payload: { sku, device },
    }),
  })

export const controlDevice = ({ sku, device, capability }) =>
  request('/api/govee/router/api/v1/device/control', {
    method: 'POST',
    body: JSON.stringify({
      requestId: crypto.randomUUID(),
      payload: { sku, device, capability },
    }),
  })

export const getDeviceScenes = ({ sku, device }) =>
  request('/api/govee/router/api/v1/device/scenes', {
    method: 'POST',
    body: JSON.stringify({
      requestId: crypto.randomUUID(),
      payload: { sku, device },
    }),
  })
