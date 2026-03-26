import { request } from './client'

// ---------------------------------------------------------------------------
// OAuth helpers
// ---------------------------------------------------------------------------

export const getAuthorizeUrl = () => '/api/oura/authorize'

export const refreshToken = (refreshTkn) =>
  request('/api/oura/refresh', {
    method: 'POST',
    body: JSON.stringify({ refresh_token: refreshTkn }),
  })

// ---------------------------------------------------------------------------
// Data endpoints – all accept (token, params?) where params has start_date,
// end_date
// ---------------------------------------------------------------------------

export const getDailySleep = (token, params) =>
  request(`/api/oura/v2/daily_sleep?${qs(params)}`, { token })

export const getSleep = (token, params) =>
  request(`/api/oura/v2/sleep?${qs(params)}`, { token })

export const getDailyReadiness = (token, params) =>
  request(`/api/oura/v2/daily_readiness?${qs(params)}`, { token })

export const getDailyActivity = (token, params) =>
  request(`/api/oura/v2/daily_activity?${qs(params)}`, { token })

export const getHeartRate = (token, params) =>
  request(`/api/oura/v2/heartrate?${qs(params)}`, { token })

export const getDailyStress = (token, params) =>
  request(`/api/oura/v2/daily_stress?${qs(params)}`, { token })

export const getDailySpo2 = (token, params) =>
  request(`/api/oura/v2/daily_spo2?${qs(params)}`, { token })

export const getDailyResilience = (token, params) =>
  request(`/api/oura/v2/daily_resilience?${qs(params)}`, { token })

export const getDailyCardiovascularAge = (token, params) =>
  request(`/api/oura/v2/daily_cardiovascular_age?${qs(params)}`, { token })

export const getVo2Max = (token, params) =>
  request(`/api/oura/v2/vo2_max?${qs(params)}`, { token })

export const getWorkout = (token, params) =>
  request(`/api/oura/v2/workout?${qs(params)}`, { token })

export const getSession = (token, params) =>
  request(`/api/oura/v2/session?${qs(params)}`, { token })

export const getTag = (token, params) =>
  request(`/api/oura/v2/tag?${qs(params)}`, { token })

export const getEnhancedTag = (token, params) =>
  request(`/api/oura/v2/enhanced_tag?${qs(params)}`, { token })

export const getPersonalInfo = (token) =>
  request('/api/oura/v2/personal_info', { token })

export const getRingConfiguration = (token) =>
  request('/api/oura/v2/ring_configuration', { token })

export const getRestModePeriod = (token, params) =>
  request(`/api/oura/v2/rest_mode_period?${qs(params)}`, { token })

export const getSleepTime = (token, params) =>
  request(`/api/oura/v2/sleep_time?${qs(params)}`, { token })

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
