import { useState, useEffect, useCallback } from 'react'
import { getMe, logout as apiLogout, verifyMagicLink } from '../api/auth'

const TOKEN_KEY = 'dx_token'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(true)
  const [resetToken, setResetToken] = useState(null)

  useEffect(() => {
    // Check for magic link token in URL (?ml=<token>)
    const params = new URLSearchParams(window.location.search)
    const mlToken = params.get('ml')
    const rstToken = params.get('reset')

    if (rstToken) {
      // Password reset link — remove from URL and surface the token
      const cleanUrl = window.location.pathname + (params.toString().replace(/reset=[^&]*&?/, '').replace(/^&/, '') ? '?' + params.toString().replace(/reset=[^&]*&?/, '').replace(/^&/, '') : '')
      window.history.replaceState({}, '', cleanUrl)
      setResetToken(rstToken)
      setLoading(false)
      return
    }

    if (mlToken) {
      // Remove the token from URL without reload
      const cleanUrl = window.location.pathname + (params.toString().replace(/ml=[^&]*&?/, '').replace(/^&/, '') ? '?' + params.toString().replace(/ml=[^&]*&?/, '').replace(/^&/, '') : '')
      window.history.replaceState({}, '', cleanUrl)

      verifyMagicLink(mlToken)
        .then(data => {
          localStorage.setItem(TOKEN_KEY, data.token)
          setToken(data.token)
          setUser(data.user)
        })
        .catch(() => {})
        .finally(() => setLoading(false))
      return
    }

    if (!token) {
      setLoading(false)
      return
    }

    getMe(token)
      .then(data => setUser(data.user))
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        setToken(null)
      })
      .finally(() => setLoading(false))
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const signIn = useCallback((newToken, userData) => {
    localStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)
    setUser(userData)
  }, [])

  const signOut = useCallback(async () => {
    const t = localStorage.getItem(TOKEN_KEY)
    if (t) {
      try { await apiLogout(t) } catch {}
    }
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const clearResetToken = useCallback(() => setResetToken(null), [])

  return { user, token, loading, signIn, signOut, resetToken, clearResetToken }
}
