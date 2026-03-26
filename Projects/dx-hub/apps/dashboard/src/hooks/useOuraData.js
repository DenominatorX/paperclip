import { useState, useEffect, useCallback } from 'react'
import { format, subDays } from 'date-fns'
import useOuraStore from '@/stores/useOuraStore'
import { refreshToken as refreshTokenApi } from '@/api/oura'

/**
 * Custom hook for fetching Oura API data with token management,
 * loading/error states, and automatic token refresh on 401.
 *
 * @param {Function|Function[]} fetchers - API function(s) from @/api/oura.
 *   Each receives (token, { start_date, end_date }).
 * @param {object} options
 * @param {number} [options.days=30] - How many days back to query.
 * @param {boolean} [options.noDates=false] - Skip date params (e.g. personalInfo).
 * @param {boolean} [options.enabled=true] - Set false to skip fetching.
 * @returns {{ data: any[], loading: boolean, error: string|null, isAuthError: boolean, refetch: Function }}
 */
export default function useOuraData(fetchers, options = {}) {
  const { days = 30, noDates = false, enabled = true } = options

  const accessToken = useOuraStore((s) => s.accessToken)
  const refreshTkn = useOuraStore((s) => s.refreshToken)
  const isConnected = useOuraStore((s) => s.isConnected)
  const isTokenExpired = useOuraStore((s) => s.isTokenExpired)
  const setTokens = useOuraStore((s) => s.setTokens)
  const clearTokens = useOuraStore((s) => s.clearTokens)

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [isAuthError, setIsAuthError] = useState(false)

  const fetchData = useCallback(async () => {
    if (!isConnected || !accessToken || !enabled) return

    setLoading(true)
    setError(null)
    setIsAuthError(false)

    let token = accessToken

    // Proactively refresh if token is about to expire
    if (isTokenExpired() && refreshTkn) {
      try {
        const res = await refreshTokenApi(refreshTkn)
        setTokens(res.access_token, res.refresh_token, res.expires_in)
        token = res.access_token
      } catch {
        setIsAuthError(true)
        setError('Session expired. Please reconnect your Oura Ring.')
        clearTokens()
        setLoading(false)
        return
      }
    }

    const dateParams = noDates
      ? undefined
      : {
          start_date: format(subDays(new Date(), days), 'yyyy-MM-dd'),
          end_date: format(new Date(), 'yyyy-MM-dd'),
        }

    const fetcherArr = Array.isArray(fetchers) ? fetchers : [fetchers]

    try {
      const results = await Promise.all(
        fetcherArr.map((fn) => fn(token, dateParams))
      )
      // If single fetcher, return its result directly; otherwise return array
      setData(fetcherArr.length === 1 ? results[0] : results)
    } catch (err) {
      if (err?.status === 401 || err?.name === 'AuthError') {
        setIsAuthError(true)
        setError('Session expired. Please reconnect your Oura Ring.')
        clearTokens()
      } else {
        setError(err?.message || 'Failed to load data from Oura.')
      }
    } finally {
      setLoading(false)
    }
  }, [accessToken, refreshTkn, isConnected, isTokenExpired, setTokens, clearTokens, fetchers, days, noDates, enabled])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return { data, loading, error, isAuthError, refetch: fetchData }
}
