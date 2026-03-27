import { NavLink } from 'react-router-dom'
import { useAuthStore } from '../../store/auth'

const ECO_APPS = [
  { label: 'Central Cortex', to: '/', active: true },
  { label: 'Iron Circuit', to: '#', disabled: true },
  { label: 'DenominatorX', to: '#', disabled: true },
  { label: 'SpecTarget', to: '#', disabled: true },
]

export function EcosystemNav() {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  return (
    <nav className="ecosystem-nav" role="navigation" aria-label="Ecosystem navigation">
      <div className="eco-brand">
        Central Cortex <span>by DenominatorX</span>
      </div>
      <div className="eco-divider" />
      <div className="eco-links">
        {ECO_APPS.map((app) => (
          <NavLink
            key={app.label}
            to={app.to}
            className={({ isActive }) =>
              ['eco-link', app.disabled ? 'disabled' : '', isActive && !app.disabled ? 'active' : '']
                .filter(Boolean)
                .join(' ')
            }
            aria-disabled={app.disabled}
          >
            {app.label}
          </NavLink>
        ))}
      </div>
      {user && (
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span
            style={{
              fontFamily: 'var(--font-ui)',
              fontSize: '10px',
              color: 'var(--nav-text)',
              letterSpacing: '0.05em',
            }}
          >
            {user.displayName}
          </span>
          <button
            onClick={logout}
            className="btn btn-ghost btn-sm"
            aria-label="Log out"
            style={{ fontSize: '9px', letterSpacing: '0.15em' }}
          >
            LOGOUT
          </button>
        </div>
      )}
    </nav>
  )
}
