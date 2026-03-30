import { useAppStore } from '../store/app'
import { useAuthStore } from '../store/auth'

type Theme =
  | 'default'
  | 'ivory'
  | 'champagne'
  | 'slate'
  | 'onyx'
  | 'ember'
  | 'arctic'
  | 'bronze'
  | 'cobalt'
  | 'midnight'

const THEMES: { value: Theme; label: string; description: string; bg: string; accent: string }[] = [
  { value: 'default', label: 'Onyx (Default)', description: 'Deep black with gold accents', bg: '#111111', accent: '#d4af37' },
  { value: 'ivory', label: 'Ivory', description: 'Warm cream with amber tones', bg: '#f5f0e8', accent: '#8b6914' },
  { value: 'champagne', label: 'Champagne', description: 'Soft gold with rounded edges', bg: '#faf6ec', accent: '#c9a84c' },
  { value: 'slate', label: 'Slate', description: 'Cool blue-grey palette', bg: '#182230', accent: '#7eb8d8' },
  { value: 'onyx', label: 'Onyx', description: 'Sharp black with ember accent', bg: '#161616', accent: '#e05520' },
  { value: 'ember', label: 'Ember', description: 'Warm dark amber glow', bg: '#1e1006', accent: '#e88820' },
  { value: 'arctic', label: 'Arctic', description: 'Clean white with blue accents', bg: '#f8fbff', accent: '#2880c8' },
  { value: 'bronze', label: 'Bronze', description: 'Rich copper tones', bg: '#181008', accent: '#cd7f32' },
  { value: 'cobalt', label: 'Cobalt', description: 'Deep navy with blue highlights', bg: '#0a1830', accent: '#4a9cd8' },
  { value: 'midnight', label: 'Midnight', description: 'Dark purple with violet accents', bg: '#0a0818', accent: '#8b5cf6' },
]

export function SettingsPage() {
  const { theme, setTheme, issueAutoScroll, setIssueAutoScroll } = useAppStore()
  const user = useAuthStore((s) => s.user)

  return (
    <div>
      <div className="page-heading">Settings</div>
      <div className="page-subheading">Appearance and account preferences</div>

      <div style={{ maxWidth: '640px' }}>
        {/* Theme selector */}
        <div className="card mb-6">
          <div className="card-header">
            <div className="card-title">Theme</div>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
              gap: '8px',
            }}
          >
            {THEMES.map((t) => (
              <button
                key={t.value}
                onClick={() => setTheme(t.value)}
                style={{
                  background: theme === t.value ? 'var(--accent-glow)' : 'var(--bg-tertiary)',
                  border: `1px solid ${theme === t.value ? 'var(--accent)' : 'var(--border-light)'}`,
                  borderRadius: 'var(--radius-sm)',
                  padding: '8px 10px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all var(--transition)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
                aria-pressed={theme === t.value}
                aria-label={`Select ${t.label} theme`}
              >
                {/* Color swatch */}
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '3px',
                    background: t.bg,
                    border: `2px solid ${t.accent}`,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '8px',
                    color: t.accent,
                  }}
                  aria-hidden="true"
                >
                  {theme === t.value ? '◆' : ''}
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-ui)',
                      fontSize: '11px',
                      color: theme === t.value ? 'var(--accent)' : 'var(--text-primary)',
                      fontWeight: theme === t.value ? '600' : '400',
                      lineHeight: 1.2,
                      marginBottom: '2px',
                    }}
                  >
                    {t.label}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-ui)',
                      fontSize: '9px',
                      color: 'var(--text-muted)',
                      lineHeight: 1.3,
                    }}
                  >
                    {t.description}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Behavior */}
        <div className="card mb-6">
          <div className="card-header">
            <div className="card-title">Behavior</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div className="card-label">Auto-scroll to bottom on issue open</div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Jumps to the latest comments when you open an issue
              </div>
            </div>
            <button
              onClick={() => setIssueAutoScroll(!issueAutoScroll)}
              aria-pressed={issueAutoScroll}
              aria-label="Toggle auto-scroll to bottom"
              style={{
                flexShrink: 0,
                width: '40px',
                height: '22px',
                borderRadius: '11px',
                border: 'none',
                cursor: 'pointer',
                background: issueAutoScroll ? 'var(--accent)' : 'var(--bg-tertiary)',
                position: 'relative',
                transition: 'background var(--transition)',
                outline: '1px solid var(--border-light)',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: '3px',
                  left: issueAutoScroll ? '21px' : '3px',
                  width: '16px',
                  height: '16px',
                  borderRadius: '50%',
                  background: 'var(--text-primary)',
                  transition: 'left var(--transition)',
                }}
              />
            </button>
          </div>
        </div>

        {/* Account */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Account</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <div className="card-label">Email</div>
              <div
                style={{
                  fontFamily: 'var(--font-ui)',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                }}
              >
                {user?.email}
              </div>
            </div>
            <div>
              <div className="card-label">Role</div>
              <div
                style={{
                  fontFamily: 'var(--font-ui)',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                  textTransform: 'capitalize',
                }}
              >
                {user?.role}
              </div>
            </div>
            <div>
              <div className="card-label">Display Name</div>
              <div
                style={{
                  fontFamily: 'var(--font-ui)',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                }}
              >
                {user?.displayName}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
