import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '../../store/app'

const THEMES = [
  { value: 'default', label: 'Onyx (default)' },
  { value: 'ivory', label: 'Ivory' },
  { value: 'champagne', label: 'Champagne' },
  { value: 'slate', label: 'Slate' },
  { value: 'onyx', label: 'Onyx' },
  { value: 'ember', label: 'Ember' },
  { value: 'arctic', label: 'Arctic' },
  { value: 'bronze', label: 'Bronze' },
  { value: 'cobalt', label: 'Cobalt' },
  { value: 'midnight', label: 'Midnight' },
] as const

interface TopbarProps {
  title?: string
  titleAccent?: string
  onHelpOpen?: () => void
}

export function Topbar({ title = 'Central', titleAccent = 'Cortex', onHelpOpen }: TopbarProps) {
  const [search, setSearch] = useState('')
  const { theme, setTheme } = useAppStore()
  const navigate = useNavigate()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      navigate(`/search?q=${encodeURIComponent(search.trim())}`)
    }
  }

  return (
    <header className="topbar" role="banner">
      <span className="topbar-title">
        {title} <span>{titleAccent}</span>
      </span>

      <form className="topbar-search" onSubmit={handleSearch} role="search">
        <input
          type="search"
          placeholder="Search issues, projects, agents…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search"
        />
      </form>

      <div className="topbar-actions">
        <select
          className="theme-select"
          value={theme}
          onChange={(e) => setTheme(e.target.value as typeof theme)}
          aria-label="Select theme"
        >
          {THEMES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>

        {onHelpOpen && (
          <button
            onClick={onHelpOpen}
            aria-label="Open help and documentation"
            title="Help & Documentation"
            style={{
              width: '32px',
              height: '32px',
              background: 'none',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
              fontFamily: 'var(--font-ui)',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'border-color var(--transition), color var(--transition)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent)'
              e.currentTarget.style.color = 'var(--accent)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border)'
              e.currentTarget.style.color = 'var(--text-secondary)'
            }}
          >
            ?
          </button>
        )}
      </div>
    </header>
  )
}
