import { useState } from 'react'
import LandingPage from './components/LandingPage'
import LoginPage from './components/LoginPage'
import Dashboard from './components/Dashboard'
import AdminPanel from './components/AdminPanel'
import { useAuth } from './hooks/useAuth'

export default function App() {
  const { user, token, loading, signIn, signOut, resetToken, clearResetToken } = useAuth()
  const [showLogin, setShowLogin] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 animate-spin"
            style={{ borderColor: 'var(--gold-border)', borderTopColor: 'var(--gold)' }} />
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Loading…</p>
        </div>
      </div>
    )
  }

  if (user) {
    if (showAdmin && user.is_admin) {
      return <AdminPanel token={token} onBack={() => setShowAdmin(false)} />
    }
    return (
      <Dashboard
        user={user}
        token={token}
        onSignOut={signOut}
        onAdmin={() => setShowAdmin(true)}
      />
    )
  }

  if (resetToken) {
    return <LoginPage onAuth={signIn} resetToken={resetToken} onResetDone={clearResetToken} />
  }

  if (showLogin) {
    return <LoginPage onAuth={signIn} onBack={() => setShowLogin(false)} />
  }

  return <LandingPage onSignIn={() => setShowLogin(true)} />
}
