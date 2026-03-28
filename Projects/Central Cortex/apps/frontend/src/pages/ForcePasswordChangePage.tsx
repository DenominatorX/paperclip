import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuthStore } from '../store/auth'

export function ForcePasswordChangePage() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (next.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (!/[A-Z]/.test(next)) {
      setError('Password must contain at least one uppercase letter.')
      return
    }
    if (!/[0-9]/.test(next)) {
      setError('Password must contain at least one number.')
      return
    }
    if (next !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setIsLoading(true)
    try {
      await api.changePassword(current, next)
      // Refresh user from mock (forcePasswordChange is now false)
      const updated = await api.getMe()
      useAuthStore.setState((s) => ({ ...s, user: updated }))
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'CHANGE_FAILED'
      setError(
        msg === 'INVALID_CURRENT_PASSWORD'
          ? 'Current password is incorrect.'
          : 'Password change failed. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-logo">Central Cortex</div>
        <div className="auth-tagline">Password Change Required</div>

        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            marginBottom: '24px',
            lineHeight: 1.6,
          }}
        >
          Your account requires a password change before you can continue.
          Please choose a strong new password.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="current-password">
              Current Password
            </label>
            <input
              id="current-password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={current}
              onChange={(e) => { setCurrent(e.target.value); setError(null) }}
              autoComplete="current-password"
              required
              aria-required="true"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="new-password">
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              className="form-input"
              placeholder="Min 8 chars, uppercase, number"
              value={next}
              onChange={(e) => { setNext(e.target.value); setError(null) }}
              autoComplete="new-password"
              required
              aria-required="true"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirm-password">
              Confirm New Password
            </label>
            <input
              id="confirm-password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={confirm}
              onChange={(e) => { setConfirm(e.target.value); setError(null) }}
              autoComplete="new-password"
              required
              aria-required="true"
            />
          </div>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div style={{ marginTop: '28px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={isLoading || !current || !next || !confirm}
              aria-busy={isLoading}
            >
              {isLoading ? 'Saving…' : 'Set New Password'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-full"
              onClick={logout}
              style={{ fontSize: '11px' }}
            >
              Sign out
            </button>
          </div>
        </form>

        <div
          style={{
            marginTop: '20px',
            padding: '10px 12px',
            background: 'var(--bg-tertiary)',
            borderRadius: 'var(--radius-md)',
            fontFamily: 'var(--font-mono)',
            fontSize: '9px',
            color: 'var(--text-muted)',
            letterSpacing: '0.04em',
          }}
        >
          Signed in as {user?.email}
        </div>
      </div>
    </div>
  )
}
