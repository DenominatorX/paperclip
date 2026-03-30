import { useState } from 'react'
import { THEMES, THEME_ORDER } from '../themes'
import { useTheme } from '../contexts/ThemeContext'
import './ThemeSwitcher.css'

export default function ThemeSwitcher() {
  const { themeId, setThemeId } = useTheme()
  const [open, setOpen] = useState(false)

  return (
    <div className="theme-switcher">
      <button
        className="theme-switcher__trigger"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-label="Switch theme"
      >
        <span className="theme-switcher__swatch" style={{ background: THEMES[themeId].primaryColor }} />
        <span className="theme-switcher__current">{THEMES[themeId].name}</span>
        <svg className={`theme-switcher__caret ${open ? 'open' : ''}`} width="12" height="12" viewBox="0 0 12 12">
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
        </svg>
      </button>

      {open && (
        <div className="theme-switcher__panel" role="dialog" aria-label="Theme selection">
          <div className="theme-switcher__header">SELECT YOUR ERA</div>
          <div className="theme-switcher__grid">
            {THEME_ORDER.map(id => {
              const t = THEMES[id]
              return (
                <button
                  key={id}
                  className={`theme-card ${themeId === id ? 'active' : ''}`}
                  onClick={() => { setThemeId(id); setOpen(false) }}
                  style={{ '--card-primary': t.primaryColor, '--card-bg': t.bgColor } as React.CSSProperties}
                >
                  <div className="theme-card__preview" style={{ background: t.previewGradient }}>
                    <div className="theme-card__org">{t.org}</div>
                  </div>
                  <div className="theme-card__info">
                    <div className="theme-card__name">{t.name}</div>
                    <div className="theme-card__era">{t.era}</div>
                  </div>
                  {id === 'gazette' && <div className="theme-card__home-badge">HOME</div>}
                  {themeId === id && <div className="theme-card__active-dot" />}
                </button>
              )
            })}
          </div>
          <button className="theme-switcher__close" onClick={() => setOpen(false)}>✕ CLOSE</button>
        </div>
      )}

      {open && <div className="theme-switcher__backdrop" onClick={() => setOpen(false)} />}
    </div>
  )
}
