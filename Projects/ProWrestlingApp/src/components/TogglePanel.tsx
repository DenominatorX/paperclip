import { useState } from 'react'
import { useTheme } from '../contexts/ThemeContext'
import './TogglePanel.css'

export default function TogglePanel() {
  const { toggles, setToggle } = useTheme()
  const [open, setOpen] = useState(false)

  const toggleItems = [
    { key: 'marquee' as const, label: 'Marquee Ticker', icon: '📰', desc: 'Scrolling news ticker' },
    { key: 'bgEffects' as const, label: 'BG Effects', icon: '✨', desc: 'Theme background patterns' },
    { key: 'scanlines' as const, label: 'Scanlines', icon: '📺', desc: 'CRT scanline overlay' },
    { key: 'glowEffects' as const, label: 'Neon Glow', icon: '💡', desc: 'Extra glow animations' },
  ]

  const activeCount = Object.values(toggles).filter(Boolean).length

  return (
    <div className="toggle-panel">
      <button
        className={`toggle-panel__trigger ${activeCount > 0 ? 'has-active' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-label="Toggle effects panel"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M11.54 4.46l-1.41 1.41M4.95 11.54l-1.41 1.41" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        {activeCount > 0 && <span className="toggle-panel__badge">{activeCount}</span>}
      </button>

      {open && (
        <>
          <div className="toggle-panel__panel">
            <div className="toggle-panel__header">EFFECTS</div>
            <div className="toggle-panel__items">
              {toggleItems.map(item => (
                <label key={item.key} className="toggle-item">
                  <div className="toggle-item__left">
                    <span className="toggle-item__icon">{item.icon}</span>
                    <div>
                      <div className="toggle-item__label">{item.label}</div>
                      <div className="toggle-item__desc">{item.desc}</div>
                    </div>
                  </div>
                  <div
                    className={`toggle-switch ${toggles[item.key] ? 'on' : 'off'}`}
                    role="switch"
                    aria-checked={toggles[item.key]}
                    onClick={() => setToggle(item.key, !toggles[item.key])}
                  >
                    <div className="toggle-switch__thumb" />
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div className="toggle-panel__backdrop" onClick={() => setOpen(false)} />
        </>
      )}
    </div>
  )
}
