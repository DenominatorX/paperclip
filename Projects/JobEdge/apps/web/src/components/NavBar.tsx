import { NavLink, useNavigate } from 'react-router-dom'
import { useProfileStore } from '../store/profileStore'

const NAV_LINKS = [
  { to: '/profile', label: 'Profile' },
  { to: '/jobs',    label: 'Jobs' },
]

export default function NavBar() {
  const { hasProfile } = useProfileStore()
  const navigate = useNavigate()

  return (
    <nav
      style={{
        background: 'rgba(15,23,42,0.85)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(148,163,184,0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px',
          height: 60,
          display: 'flex',
          alignItems: 'center',
          gap: 32,
        }}
      >
        {/* Logo */}
        <button
          onClick={() => navigate('/')}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: 0,
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              background: 'linear-gradient(135deg, #22C55E, #16A34A)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
              fontWeight: 800,
              color: '#fff',
            }}
          >
            J
          </div>
          <span style={{ fontWeight: 700, fontSize: 16, color: '#F1F5F9', letterSpacing: '-0.3px' }}>
            JobEdge
          </span>
        </button>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: 4, flex: 1 }}>
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                padding: '6px 14px',
                borderRadius: 8,
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: 500,
                color: isActive ? '#22C55E' : '#94A3B8',
                background: isActive ? 'rgba(34,197,94,0.1)' : 'transparent',
                transition: 'all 0.15s',
              })}
            >
              {label}
            </NavLink>
          ))}
        </div>

        {/* Profile badge */}
        {hasProfile && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 12px',
              borderRadius: 20,
              background: 'rgba(34,197,94,0.1)',
              border: '1px solid rgba(34,197,94,0.2)',
            }}
          >
            <div
              style={{
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #22C55E, #16A34A)',
              }}
            />
            <span style={{ fontSize: 13, color: '#22C55E', fontWeight: 500 }}>
              Profile Active
            </span>
          </div>
        )}
      </div>
    </nav>
  )
}
