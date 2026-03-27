import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/auth'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { login, isLoading, error, user, clearError } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true })
  }, [user, navigate])

  useEffect(() => {
    clearError()
  }, [email, password, clearError])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await login(email, password)
  }

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-logo">Central Cortex</div>
        <div className="auth-tagline">Intelligence Platform</div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              aria-required="true"
              aria-describedby={error ? 'auth-error' : undefined}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              aria-required="true"
            />
          </div>

          {error && (
            <div id="auth-error" className="form-error" role="alert">
              {error === 'INVALID_CREDENTIALS'
                ? 'Invalid email or password.'
                : 'Login failed. Please try again.'}
            </div>
          )}

          <div style={{ marginTop: '28px' }}>
            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={isLoading || !email || !password}
              aria-busy={isLoading}
            >
              {isLoading ? 'Signing in…' : 'Sign In'}
            </button>
          </div>
        </form>

        <div
          style={{
            marginTop: '24px',
            padding: '12px',
            background: 'var(--bg-tertiary)',
            borderRadius: 'var(--radius-md)',
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            color: 'var(--text-muted)',
            textAlign: 'center',
          }}
        >
          Demo: kevinelane@gmail.com / Password123!
        </div>
      </div>
    </div>
  )
}
