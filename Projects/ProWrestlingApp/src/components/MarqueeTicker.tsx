import { useTheme } from '../contexts/ThemeContext'
import './MarqueeTicker.css'

export default function MarqueeTicker() {
  const { theme, toggles } = useTheme()

  if (!toggles.marquee) return null

  const messages = [...theme.marqueeMessages, ...theme.marqueeMessages]

  return (
    <div className="marquee-ticker" style={{ borderColor: `var(--primary)` }}>
      <div className="marquee-label">BREAKING</div>
      <div className="marquee-track-wrapper">
        <div className="marquee-track">
          {messages.map((msg, i) => (
            <span key={i} className="marquee-item">
              <span className="marquee-bullet">★</span>
              {msg}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
