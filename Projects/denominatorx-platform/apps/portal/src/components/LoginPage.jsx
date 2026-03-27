import { useState } from 'react'
import { Eye, EyeOff, LogIn, ArrowLeft, Mail, CheckCircle, UserPlus } from 'lucide-react'
import { login, register, requestMagicLink } from '../api/auth'

export default function LoginPage({ onAuth, onBack }) {
  const [tab, setTab] = useState('login') // 'login' | 'signup' | 'magic'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [magicSent, setMagicSent] = useState(false)
  const [signupPending, setSignupPending] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (tab === 'magic') {
        await requestMagicLink(email.trim().toLowerCase())
        setMagicSent(true)
      } else if (tab === 'signup') {
        await register(email.trim().toLowerCase(), password)
        setSignupPending(true)
      } else {
        const data = await login(email.trim().toLowerCase(), password)
        onAuth(data.token, data.user)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { key: 'login', label: 'Sign In' },
    { key: 'signup', label: 'Request Access' },
    { key: 'magic', label: 'Magic Link' },
  ]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative"
      style={{ background: 'var(--bg)' }}>
      {onBack && (
        <button
          onClick={onBack}
          className="absolute top-5 left-5 flex items-center gap-1.5 text-xs transition-colors"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <ArrowLeft size={13} /> Back
        </button>
      )}

      {/* Logo */}
      <div className="mb-8 text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'var(--gold-dim)', border: '1px solid var(--gold-border)' }}>
          <span className="text-3xl font-bold" style={{ color: 'var(--gold)', fontFamily: 'Georgia, serif' }}>X</span>
        </div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text)', fontFamily: 'Georgia, serif' }}>
          DenominatorX
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Private platform access</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm rounded-2xl p-6"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>

        {/* Tab toggle */}
        <div className="flex rounded-lg overflow-hidden mb-6"
          style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
          {tabs.map((t, i) => (
            <button
              key={t.key}
              onClick={() => { setTab(t.key); setError(''); setMagicSent(false); setSignupPending(false) }}
              className="flex-1 py-2 text-xs font-semibold transition-colors"
              style={{
                background: tab === t.key ? 'var(--gold-dim)' : 'transparent',
                color: tab === t.key ? 'var(--gold)' : 'var(--text-muted)',
                borderRight: i < tabs.length - 1 ? '1px solid var(--border)' : 'none',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Signup pending */}
        {tab === 'signup' && signupPending ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <CheckCircle size={40} style={{ color: 'var(--gold)' }} />
            <div>
              <p className="font-semibold text-sm mb-1" style={{ color: 'var(--text)' }}>Request submitted</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Your account request for <strong style={{ color: 'var(--text)' }}>{email}</strong> is pending approval.
                You'll receive an email once your access is granted.
              </p>
            </div>
            <button onClick={() => { setTab('login'); setSignupPending(false); setEmail(''); setPassword('') }}
              className="text-xs underline" style={{ color: 'var(--text-muted)' }}>
              Back to sign in
            </button>
          </div>

        /* Magic link sent */
        ) : tab === 'magic' && magicSent ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <CheckCircle size={40} style={{ color: 'var(--gold)' }} />
            <div>
              <p className="font-semibold text-sm mb-1" style={{ color: 'var(--text)' }}>Check your inbox</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                We sent a magic sign-in link to <strong style={{ color: 'var(--text)' }}>{email}</strong>.
                The link expires in 15 minutes.
              </p>
            </div>
            <button onClick={() => { setMagicSent(false); setEmail('') }}
              className="text-xs underline" style={{ color: 'var(--text-muted)' }}>
              Use a different email
            </button>
          </div>

        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {tab === 'signup' && (
              <p className="text-xs text-center rounded-lg px-3 py-2" style={{ color: 'var(--text-muted)', background: 'var(--bg)', border: '1px solid var(--border)' }}>
                Account access is by approval only. Submit your request and you'll be notified.
              </p>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-colors"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}
                onFocus={e => e.target.style.borderColor = 'var(--gold-border)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            {/* Password (login + signup) */}
            {(tab === 'login' || tab === 'signup') && (
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
                    placeholder={tab === 'signup' ? 'Choose a password (min 8 chars)' : '••••••••'}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-colors pr-10"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text)' }}
                    onFocus={e => e.target.style.borderColor = 'var(--gold-border)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  />
                  <button type="button" onClick={() => setShowPass(v => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5"
                    style={{ color: 'var(--text-muted)' }} tabIndex={-1}>
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-lg px-3 py-2.5 text-sm"
                style={{ background: 'var(--error-dim)', color: 'var(--error)', border: '1px solid rgba(232,85,85,0.2)' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-opacity"
              style={{ background: 'var(--gold)', color: '#0f1117', opacity: loading ? 0.6 : 1 }}
            >
              {tab === 'login' && <><LogIn size={15} /> {loading ? 'Signing in…' : 'Sign In'}</>}
              {tab === 'signup' && <><UserPlus size={15} /> {loading ? 'Submitting…' : 'Request Access'}</>}
              {tab === 'magic' && <><Mail size={15} /> {loading ? 'Sending…' : 'Send Magic Link'}</>}
            </button>
          </form>
        )}
      </div>

      <p className="mt-6 text-xs" style={{ color: 'var(--text-muted)' }}>
        DenominatorX · Private Access
      </p>
    </div>
  )
}
